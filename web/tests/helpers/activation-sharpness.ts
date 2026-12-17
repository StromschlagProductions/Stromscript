import { expect, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { writingFixture } from "./writing";

// A persisted workspace is prepared on an inert page, BEFORE the application is
// first loaded. No import, new-document command, focus or tab warm-up is allowed
// between reload and the first samples. All text is synthetic.
export async function prepareActivationWorkspace(page: Page, zoom = 150) {
  const native = !!process.env.STROM_TAURI_EXE;
  const id = (n: number) => `88000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const role = id(80), narrator = id(81);
  const small = {
    format: "stromscript", version: 2,
    blocks: [
      { id: id(1), kind: 0, runs: [["SYNTHETISCH · NACHT", false, false]] },
      { id: id(2), kind: 2, role, runs: [["LOTTE", false, false]] },
      { id: id(3), kind: 3, runs: [["Das hat mir keiner erklärt, und ich frage nicht noch einmal.", false, false]] },
      { id: id(4), kind: 2, role: narrator, runs: [["ERZÄHLER", false, false]] },
      { id: id(5), kind: 3, runs: [["Im Dorf brennt noch Licht, obwohl es längst nach Mitternacht ist.", false, false]] },
      { id: id(6), kind: 2, role, runs: [["LOTTE", false, false]] },
      { id: id(7), kind: 3, runs: [["Fahr los. Und sag mir unterwegs, wer das alles erklärt hat.", false, false]] },
    ],
    project: { roles: { [role]: { name: "LOTTE" }, [narrator]: { name: "ERZÄHLER" } },
      layout: { profile: "classic", cast: true } },
  };
  if (native) {
    // The portable host has its own custom protocol. Seed storage on its empty
    // landing page, then perform a complete reload before any document action.
    // Never import/focus/warm up the synthetic document being measured.
    await page.goto('./');
    await expect(page.locator('#status')).toHaveText('Lokal bereit');
    await expect(page.getByRole('tab')).toHaveCount(0);
  } else {
    await page.route("**/activation-seed.html", route => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Synthetic fixture preparation</title>" }));
    await page.goto("http://127.0.0.1:5173/Stromscript/activation-seed.html");
  }
  await page.evaluate(async ({ small, large, first, second, zoom }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("keyval-store", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("keyval");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("keyval", "readwrite");
      const view = { profile: "classic", zoom, mode: "pages", cast: true };
      tx.objectStore("keyval").put({ version: 4, active: first, order: [first, second], documents: {
        [first]: { id: first, name: "Unbenannt", document: small, view },
        [second]: { id: second, name: "CALVARIA · SYNTHETISCH", document: large, view },
      } }, "stromscript-workspace-04");
      tx.oncomplete = () => resolve(); tx.onabort = tx.onerror = () => reject(tx.error);
    });
    db.close(); localStorage.setItem("strom-script-zoom", String(zoom));
  }, { small, large: writingFixture(12), first: id(90), second: id(91), zoom });
  await page.addInitScript(() => {
    const w = window as any;
    w.activationProbe = { phase: "first", frames: [] };
    let previous = "", count = 0;
    const read = () => {
      const probe = w.activationProbe, paper = document.querySelector<HTMLElement>("#paper");
      if (paper) {
        const style = getComputedStyle(paper), tab = document.querySelector('[role=tab][aria-selected=true]');
        const sample = {
          phase: probe.phase, at: performance.now(), active: tab?.textContent,
          pagination: paper.dataset.pagination, surfaces: document.querySelectorAll(".page-surface").length,
          paperHeight: paper.offsetHeight, frameHeight: document.querySelector<HTMLElement>("#script-frame")?.style.height,
          background: style.backgroundColor, transform: style.transform, willChange: style.willChange,
          fonts: document.fonts.status, scroll: document.querySelector("main")?.scrollTop,
          paragraphs: document.querySelectorAll(".tiptap p").length,
        };
        const key = JSON.stringify({ ...sample, at: 0 });
        if (key !== previous && probe.frames.length < 500) { probe.frames.push(sample); previous = key; }
      }
      // A bounded, read-only probe; no DOM writes, font loads or layout changes.
      if (++count < 1800) requestAnimationFrame(read);
    };
    requestAnimationFrame(read);
  });
}

export async function compareInitialActivation(page: Page, folder: string, css = "") {
  mkdirSync(folder, { recursive: true });
  // CSS diagnostic variants must apply before the first app paint, not after a
  // warm-up interaction. The baseline uses no extra style at all.
  if (css) await page.addInitScript(css => {
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style"); style.textContent = css; document.head.append(style);
    }, { once: true });
  }, css);
  const cdp = await page.context().newCDPSession(page);
  const layers: any[] = [];
  let phase = "cold";
  cdp.on("LayerTree.layerTreeDidChange", (event: any) => {
    if (layers.length < 300) layers.push({ phase, at: Date.now(), layers: event.layers?.map((l: any) => ({
      layerId: l.layerId, parentLayerId: l.parentLayerId, backendNodeId: l.backendNodeId,
      width: l.width, height: l.height, paintCount: l.paintCount,
      drawsContent: l.drawsContent, transform: l.transform,
    })) });
  });
  await cdp.send("LayerTree.enable");
  let gpu: unknown;
  const browser = page.context().browser();
  if (browser) {
    const system = await browser.newBrowserCDPSession();
    gpu = await system.send("SystemInfo.getInfo").then(r => r.gpu).catch(e => ({ unavailable: String(e) }));
    await system.detach();
  }
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.goto(process.env.STROM_TAURI_EXE ? './' : "http://127.0.0.1:5173/Stromscript/", { waitUntil: "domcontentloaded" });
  const samples: any[] = [];
  async function shot(label: string) {
    const file = `${label}.png`;
    // Playwright's default hides the caret through a style mutation. Preserve it
    // here: changing caret painting would contaminate the compositor experiment.
    // CDP capture avoids Playwright's implicit document.fonts.ready wait too:
    // loading fonts is part of the initial state being investigated.
    const png = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: false });
    writeFileSync(join(folder, file), Buffer.from(png.data, "base64"));
    samples.push(await page.evaluate(({ label, file }) => ({ label, file, at: performance.now(),
      active: document.querySelector('[role=tab][aria-selected=true]')?.textContent,
      status: document.querySelector("#status")?.textContent,
      pagination: document.querySelector<HTMLElement>("#paper")?.dataset.pagination,
      text: document.querySelector(".tiptap")?.textContent,
      paragraphs: [...document.querySelectorAll<HTMLElement>(".tiptap p,.scene-cast")].map(p => {
        const r = p.getBoundingClientRect(), s = getComputedStyle(p);
        return { text: p.textContent, x: r.x, y: r.y, width: r.width, height: r.height,
          font: s.font, color: s.color, transform: s.transform };
      }), dpr: devicePixelRatio, userAgent: navigator.userAgent,
    }), { label, file }));
  }
  await expect(page.locator(".tiptap")).toContainText("Das hat mir keiner erklärt");
  await shot("00-cold-visible-no-ready-wait");
  await expect(page.locator("#status")).toHaveText(/Lokal bereit|Lokal gespeichert/);
  await shot("00-cold-ready-before-reload");
  const coldFrames = await page.evaluate(() => (window as any).activationProbe.frames);
  // Cache-disabled reload corresponds to Ctrl+F5. No tab or editor command has
  // run on either the cold navigation or this reload.
  phase = "first";
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".tiptap")).toContainText("Das hat mir keiner erklärt");
  await shot("00-first-visible-no-ready-wait");
  await expect(page.locator("#status")).toHaveText(/Lokal bereit|Lokal gespeichert/);
  await shot("01-first-ready-before-cursor");
  const firstText = await page.locator(".tiptap").textContent();
  const order = ["Unbenannt"];
  async function cursors(prefix: string) {
    for (const [i, [selector, word]] of [
      [".tiptap p[data-kind='2']", "LOTTE"],
      [".tiptap p[data-kind='3']", "erklärt"],
      [".scene-cast", "LOTTE"],
    ].entries()) {
      const box = await page.evaluate(({ selector, word }) => {
        const host = [...document.querySelectorAll(selector)].find(p => p.textContent?.includes(word));
        if (!host) throw Error(`Synthetic target missing: ${selector} ${word}`);
        const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          const offset = t.textContent?.indexOf(word) ?? -1;
          if (offset >= 0) {
            const range = document.createRange(); range.setStart(t, offset); range.setEnd(t, offset + word.length);
            const r = range.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
          }
        }
        throw Error("Synthetic word missing");
      }, { selector, word });
      await page.mouse.click(box.x, box.y);
      await shot(`${prefix}-${i}-cursor-immediate`);
      await page.waitForTimeout(120);
      await shot(`${prefix}-${i}-cursor-settled`);
    }
  }
  await cursors("02-first");
  phase = "long";
  await page.evaluate(() => (window as any).activationProbe.phase = "long");
  await page.getByRole("tab", { name: "CALVARIA · SYNTHETISCH", exact: true }).click();
  order.push("CALVARIA · SYNTHETISCH");
  await shot("03-long-immediate");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", { timeout: 60000 });
  await shot("04-long-ready");
  phase = "reactivated";
  await page.evaluate(() => (window as any).activationProbe.phase = "reactivated");
  await page.getByRole("tab", { name: "Unbenannt", exact: true }).click();
  order.push("Unbenannt");
  await shot("05-reactivated-immediate");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await shot("06-reactivated-ready");
  await cursors("07-reactivated");
  expect(await page.locator(".tiptap").textContent()).toBe(firstText);
  expect(samples.filter(s => /first/.test(s.label)).every(s => s.active === "Unbenannt")).toBe(true);
  const frames = await page.evaluate(() => (window as any).activationProbe.frames);
  expect(frames.find((f: any) => f.active)?.active).toBe("Unbenannt");
  writeFileSync(join(folder, "activation.json"), JSON.stringify({ schema: 1,
    sourceCommit: process.env.GITHUB_SHA ?? process.env.STROM_PERF_SOURCE ?? execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    workingTreeDirty: !!execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
    order, samples, coldFrames, frames, layers, layerEventsAvailable: layers.length > 0, gpu, acceptance: "Diagnostic only; equal geometry or pixels do not establish sharpness. Personal B08 acceptance remains open."
  }, null, 2));
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
  await cdp.detach();
  return { order, samples, frames };
}
