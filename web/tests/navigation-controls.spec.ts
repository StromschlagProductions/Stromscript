import { selectLayoutProfile } from "./helpers/menus";
import { test, expect, nativeHostFor } from "./helpers/platform-test";
import { browseToAuthorParagraph } from "./helpers/author-scroll";
import { writingFixture } from "./helpers/writing";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { spawnSync } from "node:child_process";
import type { Page } from "@playwright/test";

async function windowSize(page: Page, width: number, height: number) {
  const native = nativeHostFor(page);
  if (!native) { await page.setViewportSize({ width, height }); return; }
  width = Math.max(900, width); // actual desktop minimum, no CDP viewport emulation
  const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "resize", String(width), String(height)], { encoding: "utf8", timeout: 15000 });
  expect(r.status, r.stdout + r.stderr).toBe(0);
  await expect.poll(() => page.evaluate(() => innerWidth)).toBe(width);
  await expect.poll(() => page.evaluate(() => innerHeight)).toBe(height);
}
async function start(page: Page, fixture: any) {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await windowSize(page, 1600, 1000);
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_NAV_BUILT) {
    await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); });
    await page.context().setOffline(true);
  }
  await load(page, fixture);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#workshop")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
}
async function load(page: Page, fixture: any, name = "NAVIGATIONSPROBE") {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
const frames = (page: Page) => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
async function snapshot(page: Page, initial = false) {
  return page.evaluate(initial => {
    const e = (document.querySelector(".tiptap") as any).editor;
    if (initial) (window as any).navDoc = e.state.doc;
    return { sameDocument: e.state.doc === (window as any).navDoc, selection: e.state.selection.toJSON(),
      tab: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
      pages: (document.querySelector("#paper") as HTMLElement).dataset.pages,
      breaks: [...document.querySelectorAll(".page-break")].map(el => e.view.posAtDOM(el, 0)),
      font: getComputedStyle(document.querySelector(".tiptap")!).fontSize };
  }, initial);
}
async function readingPoint(page: Page) {
  return page.evaluate(() => {
    const dom = document.querySelector(".tiptap")!, e = (dom as any).editor, main = document.querySelector("main")!, box = main.getBoundingClientRect();
    for (const p of dom.querySelectorAll("p")) {
      const b = p.getBoundingClientRect(); if (b.bottom <= box.top || b.top >= box.bottom) continue;
      const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        if (walk.currentNode.parentElement?.closest('[contenteditable="false"]')) continue;
        for (let i = 0; i < walk.currentNode.textContent!.length; i++) {
          const range = document.createRange(); range.setStart(walk.currentNode, i); range.setEnd(walk.currentNode, i + 1);
          const r = range.getBoundingClientRect();
          if (!r.width || r.top < box.top + 2 || r.bottom > box.bottom || r.right <= box.left || r.left >= box.right) continue;
          const pos = e.view.posAtDOM(walk.currentNode, i);
          const sample = () => { const at = e.view.domAtPos(pos, 1), glyph = document.createRange(); glyph.setStart(at.node, at.offset); glyph.setEnd(at.node, at.offset + 1); return glyph.getBoundingClientRect().top - main.getBoundingClientRect().top; };
          (window as any).navPoint = { sample, height: sample() }; return sample();
        }
      }
    }
    throw Error("No actual visible authored glyph");
  });
}
async function readingStable(page: Page) { await expect.poll(() => page.evaluate(() => { const p = (window as any).navPoint; return Math.abs(p.sample() - p.height); })).toBeLessThanOrEqual(1); }
async function shot(page: Page, label: string, platform: string) {
  if (!process.env.STROM_NAV_SHOTS) return;
  mkdirSync(process.env.STROM_NAV_SHOTS, { recursive: true });
  await page.screenshot({ path: join(process.env.STROM_NAV_SHOTS, `${label}-${platform}.png`) });
  const native = nativeHostFor(page);
  if (native) {
    const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "shot", join(process.env.STROM_NAV_SHOTS, `${label}-${platform}-OS.png`)], { encoding: "utf8", timeout: 15000 });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    writeFileSync(join(process.env.STROM_NAV_SHOTS, `${label}-${platform}-window.json`), r.stdout);
  }
}
async function wheel(page: Page, selector: string, delta: number) {
  const area = page.locator(selector), b = (await area.boundingBox())!, previous = await area.evaluate(el => el.scrollTop);
  await page.mouse.move(b.x + b.width / 2, b.y + Math.min(120, b.height / 2)); await page.mouse.wheel(0, delta);
  await expect.poll(() => area.evaluate(el => el.scrollTop)).not.toBe(previous);
  await area.evaluate(el => new Promise<void>((resolve, reject) => {
    let previous = el.scrollTop, stable = 0, count = 0;
    const sample = () => { const now = el.scrollTop; stable = now === previous ? stable + 1 : 0; previous = now;
      if (stable >= 3) resolve(); else if (++count > 120) reject(Error("Native wheel scroll did not settle")); else requestAnimationFrame(sample); };
    requestAnimationFrame(sample);
  }));
}
async function sceneClick(page: Page, index: number) {
  const row = page.locator("#scenes button").nth(index);
  for (let n = 0; n < 40; n++) {
    const r = (await row.boundingBox())!, b = (await page.locator("#scenes").boundingBox())!;
    if (r.y >= b.y - 1 && r.y + r.height <= b.y + b.height + 1) break;
    await wheel(page, "#scenes", (r.y < b.y ? -1 : 1) * b.height * .8);
  }
  const before = await page.locator("#scenes").evaluate(el => el.scrollTop), id = (await row.getAttribute("data-drag-id"))!;
  await row.click(); await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  const measure = () => measureScene(page, id);
  await expect.poll(async () => Math.abs((await measure()).top - 8)).toBeLessThanOrEqual(1);
  await frames(page); const actual = await measure(); expect(Math.abs(actual.top - 8)).toBeLessThanOrEqual(1);
  expect(actual.bottom).toBeLessThan(actual.height); expect(actual.selection).toBe(actual.expected);
  // Focus visibility may round a fractional list edge by one device pixel.
  expect(Math.abs(await page.locator("#scenes").evaluate(el => el.scrollTop) - before)).toBeLessThanOrEqual(1);
  return { id, ...actual };
}
async function measureScene(page: Page, id: string) {
  return page.evaluate(id => {
    const e = (document.querySelector(".tiptap") as any).editor, v = document.querySelector("main")!.getBoundingClientRect();
    let pos = -1; e.state.doc.forEach((node: any, at: number) => { if (node.attrs.id === id) pos = at; });
    if (pos < 0) throw Error("Scene target not in active manuscript");
    const dom = e.view.nodeDOM(pos) as HTMLElement, walk = document.createTreeWalker(dom, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (!walk.currentNode.textContent || walk.currentNode.parentElement?.closest('[contenteditable="false"]')) continue;
      const r = document.createRange(); r.setStart(walk.currentNode, 0); r.setEnd(walk.currentNode, 1);
      const first = r.getBoundingClientRect(), all = document.createRange(); all.selectNodeContents(dom);
      return { top: first.top - v.top, bottom: all.getBoundingClientRect().bottom - v.top, height: v.height, selection: e.state.selection.head, expected: pos + 1 };
    }
    throw Error("Scene heading has no text");
  }, id);
}
async function pdf(page: Page, nativeApp: any, path: string) {
  let bytes: Buffer;
  if (nativeApp) { nativeApp.dialogs([path]); await page.locator("#pdf").click(); await expect.poll(() => { try { return readFileSync(path).length; } catch { return 0; } }).toBeGreaterThan(20); bytes = readFileSync(path); }
  else { const result = page.waitForEvent("download"); await page.locator("#pdf").click(); const stream = await (await result).createReadStream(); const parts: Buffer[] = []; for await (const p of stream!) parts.push(p); bytes = Buffer.concat(parts); }
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map(p => { const c = p.node.Contents(), refs = c instanceof PDFArray ? c.asArray() : [c];
    const data = refs.map(ref => decodePDFRawStream(doc.context.lookup(ref!) as PDFRawStream).decode());
    return { size: p.getSize(), hash: createHash("sha256").update(Buffer.concat(data)).digest("hex") }; });
}

test("B24 panel width, real reversible motion, device preferences and reading selection stay independent", async ({ page, nativeApp }, info) => {
  test.setTimeout(180000); await start(page, JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8")));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const zoom of nativeApp ? [125, 150] : [150]) {
    await page.locator("#zoom").selectOption(String(zoom));
    const p = page.locator('.tiptap p[data-kind="3"]').first(), { point } = await browseToAuthorParagraph(page, p);
    await page.mouse.click(point.x, point.y); await page.keyboard.press("Shift+ArrowLeft");
    await expect.poll(() => page.locator(".tiptap").evaluate(el => (el as any).editor.state.selection.empty)).toBe(false);
    const panelPdf = await pdf(page, nativeApp, info.outputPath(`before-panel-${zoom}.pdf`));
    const before = await snapshot(page, true); await readingPoint(page);
    const headerHeight = await page.locator("header").evaluate(el => el.getBoundingClientRect().height);
    const grip = page.locator("#workspace-separator"), g = (await grip.boundingBox())!;
    await page.mouse.move(g.x + 3, g.y + 80); await page.mouse.down(); await page.mouse.move(1600 - 380 - 3, g.y + 80, { steps: 10 }); await page.mouse.up();
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    expect(await snapshot(page)).toEqual(before);
    expect(await page.locator("#navigator-toggle").evaluate(el => Math.abs(el.getBoundingClientRect().right - document.querySelector("aside")!.getBoundingClientRect().left))).toBeLessThanOrEqual(1);
    const platform = `${zoom}-${nativeApp ? "Windows" : info.project.name}`;
    await shot(page, "01-rechts-offen", platform);
    await page.evaluate(() => { const w = window as any; w.panelFrames = []; w.panelTrace = true;
      const sample = () => { const r = document.querySelector("aside")!.getBoundingClientRect(); w.panelFrames.push({ width: r.width, x: r.x }); if (w.panelTrace) requestAnimationFrame(sample); }; sample(); });
    await page.locator("#navigator-toggle").click();
    await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeLessThan(1);
    const trace: any[] = await page.evaluate(() => { (window as any).panelTrace = false; return (window as any).panelFrames; });
    expect(new Set(trace.map(f => f.width.toFixed(1))).size).toBeGreaterThan(8); expect(trace[0].width).toBeCloseTo(380, 0);
    await readingStable(page); expect(await snapshot(page)).toEqual(before);
    expect(await page.locator("header").evaluate(el => el.getBoundingClientRect().height)).toBe(headerHeight);
    await expect(page.locator("#navigator-toggle")).toHaveAttribute("aria-expanded", "false");
    await shot(page, "02-rechts-geschlossen", platform);
    await page.locator("#workshop-toggle").click(); await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => page.locator("#workshop").evaluate(el => el.getBoundingClientRect().right)).toBeLessThanOrEqual(1);
    await readingStable(page); await shot(page, "03-beide-geschlossen", platform);
    await page.keyboard.press("F6"); await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    // Reverse the running transition from its real current position.
    await page.locator("#navigator-toggle").click(); await page.waitForTimeout(100); await page.locator("#navigator-toggle").click();
    await expect(page.locator("body")).not.toHaveClass(/navigator-moving/); await readingStable(page);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    const last = (await grip.boundingBox())!;
    await page.mouse.move(last.x + 3, last.y + 80); await page.mouse.down(); await page.mouse.move(1599, last.y + 80, { steps: 10 }); await page.mouse.up();
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeLessThan(1);
    await page.keyboard.press("F6"); await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    await page.locator("#navigator-toggle").click(); await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await windowSize(page, 600, 760); await page.keyboard.press("F6");
    await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    await expect(page.locator("#navigator-toggle")).toBeVisible(); await shot(page, "04-schmal", platform);
    await page.getByText("Datei", { exact: true }).click(); await page.keyboard.press("Escape");
    await page.keyboard.press("F11"); await expect(page.locator("#navigator-toggle")).toBeHidden();
    await page.keyboard.press("F6"); await expect(page.locator("#navigator-toggle")).toBeVisible();
    await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
    await windowSize(page, 1600, 1000); await frames(page);
    await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(380, 0);
    expect(await page.evaluate(() => localStorage.getItem("stromscript-navigator-open-width"))).toBe("380");
    await page.locator("#navigator-toggle").focus();
    for (let n = 0; n < 2; n++) {
      await page.keyboard.press("Enter"); await expect(page.locator("body")).not.toHaveClass(/navigator-moving/);
      await expect(page.locator("#navigator-toggle")).toBeFocused();
    }
    expect(await snapshot(page)).toEqual(before);
    expect(await pdf(page, nativeApp, info.outputPath(`after-panel-${zoom}.pdf`))).toEqual(panelPdf);
    if (await page.locator("#workshop-toggle").getAttribute("aria-expanded") === "false") await page.locator("#workshop-toggle").click();
    await expect(page.locator("body")).not.toHaveClass(/workshop-moving/);
    await sceneClick(page, 0); await shot(page, "05-szene-oben", platform);
    writeFileSync(info.outputPath(`panel-${zoom}.json`), JSON.stringify({ zoom, trace, selection: before.selection, preferredWidth: 380 }, null, 2));
  }
});

test("B24 reduced motion, narrow clamping, persisted closed state and status access", async ({ page, nativeApp }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const preference = nativeApp ? 1100 : 780;
  await page.addInitScript(preference => { localStorage.setItem("stromscript-navigator-width", "0"); localStorage.setItem("stromscript-navigator-open-width", String(preference)); }, preference);
  await start(page, JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8")));
  await windowSize(page, 600, 760); await page.locator("#navigator-toggle").click(); await frames(page);
  await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo((nativeApp ? 900 : 600) - 6, 0);
  await page.locator("#navigator-toggle").click(); await frames(page);
  await windowSize(page, 1200, 900); await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.locator("#navigator-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("F6"); await frames(page);
  await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeCloseTo(preference, 0);
  await page.locator("#navigator-toggle").click(); await frames(page);
  await page.evaluate(() => { document.querySelector("#status")!.textContent = "SYNTHETISCHER KONFLIKT – Ablage verweigert"; });
  await expect(page.locator("#workspace-status")).toBeVisible(); await expect(page.locator("#workspace-status")).toContainText("KONFLIKT");
  await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
  await page.locator("#ui-scale").fill("200"); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
  for (const width of nativeApp ? [900] : [600, 900]) {
    await windowSize(page, width, 760); await frames(page);
    expect(await page.locator("header nav > details > summary").evaluateAll(items => items.every(el => {
      const r = el.getBoundingClientRect(), button = document.querySelector("#navigator-toggle")!.getBoundingClientRect();
      return r.left >= 0 && r.right <= button.left && r.bottom <= document.querySelector("header")!.getBoundingClientRect().bottom;
    }))).toBe(true);
    await page.getByText("Datei", { exact: true }).click(); await page.keyboard.press("Escape");
    await expect(page.locator("#workspace-status")).toBeVisible();
  }
});

function longFixture() {
  const doc: any = writingFixture(7);
  doc.blocks.unshift({ id: "23000000-0000-4000-8000-000000000001", kind: 0, runs: [["INT. KURZER ANFANG – TAG", false, false]] }, { id: "23000000-0000-4000-8000-000000000002", kind: 1, runs: [["Ein kurzer Auftakt.", false, false]] });
  doc.blocks.push({ id: "23000000-0000-4000-8000-000000000003", kind: 0, runs: [["EXT. LETZTE KURZE SZENE – NACHT", false, false]] }, { id: "23000000-0000-4000-8000-000000000004", kind: 1, runs: [["Die letzte Zeile bleibt Teil derselben Druckseite.", false, false]] });
  return doc;
}
for (const profile of ["classic", "compact"]) for (const mode of ["pages", "continuous"]) test(`B23 ${profile}/${mode}: every zoom, final scene, repeated direction and genuine PDF invariants`, async ({ page, nativeApp }, info) => {
  test.setTimeout(300000); await start(page, longFixture());
  await selectLayoutProfile(page, profile);
  if (mode === "continuous") await page.locator("#view-mode").click();
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await page.evaluate(() => { (window as any).navOriginal = (document.querySelector(".tiptap") as any).editor.state.doc; });
  const action = page.locator('.tiptap p[data-kind="1"]').first(), { point } = await browseToAuthorParagraph(page, action);
  await page.mouse.click(point.x, point.y); await page.keyboard.press("End"); await page.keyboard.type(" NAV-UNDO ");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  const before = await snapshot(page, true), output = await pdf(page, nativeApp, info.outputPath("before.pdf"));
  const count = await page.locator("#scenes button").count(), records: any[] = [];
  for (const zoom of nativeApp ? [125, 150] : [50, 75, 100, 125, 150, 200]) {
    await page.locator("#zoom").selectOption(String(zoom));
    for (const target of [count - 1, 0, Math.floor(count / 2), Math.floor(count / 2)]) {
      records.push({ zoom, target, ...await sceneClick(page, target) });
      await expect(page.locator("#zoom")).toHaveValue(String(zoom));
      const actual = await snapshot(page); expect(actual.sameDocument).toBe(true); expect(actual.pages).toBe(before.pages); expect(actual.breaks).toEqual(before.breaks); expect(actual.font).toBe(before.font); expect(actual.tab).toBe(before.tab);
    }
  }
  // Late layout and an obsolete pixel answer are timing perturbations, not user scrolling.
  await page.evaluate(() => { document.querySelector("main")!.scrollTop += 900; window.dispatchEvent(new Event("strom-layout")); }); await frames(page);
  expect(Math.abs((await measureScene(page, records.at(-1).id)).top - 8)).toBeLessThanOrEqual(1);
  const final = await sceneClick(page, Math.floor(count / 2));
  await wheel(page, "main", 250); const scrolled = await page.locator("main").evaluate(el => el.scrollTop);
  await page.evaluate(() => window.dispatchEvent(new Event("strom-layout"))); await frames(page);
  expect(await page.locator("main").evaluate(el => el.scrollTop)).toBeCloseTo(scrolled, 0);
  await readingPoint(page); await page.locator("#zoom").selectOption("125"); await readingStable(page);
  expect(await pdf(page, nativeApp, info.outputPath("after.pdf"))).toEqual(output);
  await page.locator(".tiptap").focus(); await page.keyboard.press("Control+z");
  expect(await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.state.doc.eq((window as any).navOriginal))).toBe(true);
  writeFileSync(info.outputPath("scene-positions.json"), JSON.stringify({ profile, mode, records, final, manualScrollReleased: true, exactPdf: true }, null, 2));
});

test("B23 last real click wins across delayed font replies, tab activation and Ctrl-wheel", async ({ page, nativeApp }, info) => {
  await start(page, JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8")));
  await page.locator("#zoom").selectOption("150");
  await load(page, longFixture(), "ZWEITES");
  const second = await sceneClick(page, 0);
  await page.getByRole("tab", { name: /^NAVIGATIONSPROBE/ }).click();
  let release!: () => void; const gate = new Promise<void>(resolve => release = resolve);
  await page.route("**/*?nav-late", async route => { await gate; await route.fulfill({ contentType: "font/ttf", body: readFileSync("public/fonts/CourierPrime-Regular.ttf") }); });
  await page.evaluate(() => {
    const face = new FontFace("NavigationLate", `url("${new URL("fonts/CourierPrime-Regular.ttf?nav-late", location.href)}")`);
    document.fonts.add(face); (window as any).navLate = face.load();
  });
  // Deliberately do not wait for layout between these real pointer clicks.
  for (const index of [1, 0, 1]) await page.locator("#scenes button").nth(index).click();
  const id = (await page.locator("#scenes button").nth(1).getAttribute("data-drag-id"))!;
  await frames(page); expect(Math.abs((await measureScene(page, id)).top - 8)).toBeLessThanOrEqual(1);
  await page.getByRole("tab", { name: /^ZWEITES/ }).click();
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready"); await frames(page);
  const before = await snapshot(page, true), top = await page.locator("main").evaluate(el => el.scrollTop);
  // The pending response belongs to the old activation and must not navigate B.
  release(); await page.evaluate(() => (window as any).navLate); await frames(page);
  await page.evaluate(() => window.dispatchEvent(new Event("strom-layout"))); await frames(page);
  expect(await snapshot(page)).toEqual(before);
  expect(await page.locator("main").evaluate(el => el.scrollTop)).toBeCloseTo(top, 0);
  await sceneClick(page, 0); await readingPoint(page);
  const b = (await page.locator("main").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + 120); await page.keyboard.down("Control");
  await page.mouse.wheel(0, -180); await page.keyboard.up("Control");
  await expect(page.locator("#zoom")).toHaveValue("200"); await readingStable(page);
  writeFileSync(info.outputPath("latest-activation.json"), JSON.stringify({ second, lateFontLoaded: true, lastRealTarget: id, currentTabUnaffected: true, ctrlWheelAnchor: true, native: !!nativeApp }, null, 2));
});
