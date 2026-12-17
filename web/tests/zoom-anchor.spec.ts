import { test, expect, type Page } from "@playwright/test";
import { PDFDocument, PDFArray, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { writingFixture } from "./helpers/writing";

async function start(page: Page, mode: string) {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_ZOOM_BUILT) {
    await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); });
    await page.context().setOffline(true);
  }
  await page.locator("#file").setInputFiles({ name: "ZOOMBELEG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(writingFixture(7))) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  if (mode === "continuous") await page.locator("#view-mode").click();
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.evaluate(() => {
    const e = (document.querySelector(".tiptap") as any).editor;
    (window as any).zoomOriginal = e.state.doc;
    let target = 0; e.state.doc.forEach((n: any, p: number) => { if (!target && n.attrs.kind === 3) target = p + 4; });
    e.commands.setTextSelection(target); e.view.focus();
  });
  await page.keyboard.type(" ZOOMBELEG ");
  await page.evaluate(() => { (window as any).zoomEdited = (document.querySelector(".tiptap") as any).editor.state.doc; });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
async function middle(page: Page, range = false, position = 6) {
  await page.locator("main").dispatchEvent("wheel", { deltaY: 0, ctrlKey: false });
  await page.evaluate(({ range, position }) => {
    const e = (document.querySelector(".tiptap") as any).editor;
    e.commands.setTextSelection(range ? { from: 6, to: 10 } : position); e.view.focus();
    const paragraphs = [...document.querySelectorAll<HTMLElement>(".tiptap p[data-kind='3']")];
    const p = paragraphs[Math.floor(paragraphs.length / 2)], r = document.createRange(); r.selectNodeContents(p);
    const main = document.querySelector<HTMLElement>("main")!;
    main.scrollTop += r.getBoundingClientRect().top - main.getBoundingClientRect().top - 8;
  }, { range, position });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function reference(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector<HTMLElement>("main")!, box = main.getBoundingClientRect();
    const dom = document.querySelector<HTMLElement>(".tiptap")!, e = (dom as any).editor, rect = dom.getBoundingClientRect();
    const left = Math.max(box.left, rect.left), right = Math.min(box.right, rect.right);
    // A caret at a paragraph boundary can map to an empty DOM range in
    // WebKit. Measure a real authored glyph, never a zero-height element edge.
    const native = (document as any).caretRangeFromPoint((left + right) / 2, box.top + 8) as Range;
    let node = native?.startContainer, offset = native?.startOffset ?? 0;
    const valid = () => node?.nodeType === Node.TEXT_NODE && !!node.textContent?.length && dom.contains(node) &&
      !node.parentElement?.closest('[contenteditable="false"]');
    let found = false;
    if (valid()) {
      offset = Math.min(offset, node!.textContent!.length - 1);
      const r = document.createRange(); r.setStart(node!, offset); r.setEnd(node!, offset + 1);
      const c = r.getBoundingClientRect(); found = c.height > 0 && c.bottom > box.top && c.top < box.bottom;
    }
    if (!found) outer: for (const paragraph of dom.querySelectorAll("p")) {
      const p = paragraph.getBoundingClientRect(); if (p.bottom <= box.top || p.top >= box.bottom) continue;
      const walk = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        if (walk.currentNode.parentElement?.closest('[contenteditable="false"]')) continue;
        node = walk.currentNode;
        for (offset = 0; offset < node.textContent!.length; offset++) {
          const r = document.createRange(); r.setStart(node, offset); r.setEnd(node, offset + 1);
          const c = r.getBoundingClientRect();
          if (c.width && c.height && c.top >= box.top && c.bottom <= box.bottom && c.right > left && c.left < right) { found = true; break outer; }
        }
      }
    }
    if (!found) throw Error("No visible authored glyph for zoom measurement");
    const pos = e.view.posAtDOM(node!, offset);
    const resolved = e.state.doc.resolve(pos);
    const sample = () => { const p = e.view.domAtPos(pos, 1), r = document.createRange();
      r.setStart(p.node, p.offset); r.setEnd(p.node, Math.min(p.offset + 1, p.node.nodeType === 3 ? p.node.textContent.length : p.node.childNodes.length));
      return r.getBoundingClientRect().top - main.getBoundingClientRect().top;
    };
    const measured = e.view.domAtPos(pos, 1), glyph = document.createRange();
    glyph.setStart(measured.node, measured.offset); glyph.setEnd(measured.node, measured.offset + 1);
    if (measured.node.nodeType !== Node.TEXT_NODE || glyph.getBoundingClientRect().height <= 0) throw Error("Zoom reference must be a real glyph");
    (window as any).zoomReference = { pos, id: resolved.parent.attrs.id, offset: resolved.parentOffset, sample, height: sample(), selection: e.state.selection.toJSON(), doc: e.state.doc };
    return { id: resolved.parent.attrs.id, offset: resolved.parentOffset, text: resolved.parent.textContent.slice(0, 100), height: sample(), cursorDistance: Math.abs(e.view.coordsAtPos(e.state.selection.head).top - box.top) };
  });
}
async function unchanged(page: Page) {
  return page.evaluate(() => {
    const e = (document.querySelector(".tiptap") as any).editor, r = (window as any).zoomReference;
    return { delta: r.sample() - r.height, sameDoc: r.doc === e.state.doc, selection: e.state.selection.toJSON(), expectedSelection: r.selection };
  });
}
async function stable(page: Page) {
  try { await expect.poll(async () => Math.abs((await unchanged(page)).delta)).toBeLessThanOrEqual(1); }
  catch (error) {
    console.log("ZOOM_FAILURE", JSON.stringify(await page.evaluate(() => {
      const w = window as any, r = w.zoomReference, main = document.querySelector("main")!, dom = document.querySelector(".tiptap")!, e = (dom as any).editor;
      const point = e.view.domAtPos(r.pos, 1); return { reference: { pos: r.pos, id: r.id, offset: r.offset, height: r.height, sample: r.sample() },
        node: point.node.nodeName, offset: point.offset, zoom: (document.querySelector("#zoom") as HTMLSelectElement).value,
        scroll: main.scrollTop, mode: document.body.dataset.view, nodeText: point.node.textContent?.slice(0, 80), input: w.zoomInput };
    }))); throw error;
  }
  const actual = await unchanged(page);
  expect(actual.sameDoc).toBe(true); expect(actual.selection).toEqual(actual.expectedSelection);
  return actual.delta;
}
async function geometry(page: Page) {
  return page.evaluate(() => ({ pages: document.querySelector<HTMLElement>("#paper")!.dataset.pages,
    breaks: document.querySelector<HTMLElement>("#paper")!.dataset.breaks,
    paragraphWidths: [...document.querySelectorAll<HTMLElement>(".tiptap p")].slice(0, 40).map(p => p.offsetWidth),
    font: getComputedStyle(document.querySelector(".tiptap")!).fontSize }));
}
async function pdf(page: Page) {
  const download = page.waitForEvent("download"); await page.locator("#pdf").click();
  const stream = await (await download).createReadStream(), parts: Buffer[] = []; for await (const part of stream!) parts.push(part);
  const doc = await PDFDocument.load(Buffer.concat(parts));
  return doc.getPages().map(page => { const contents = page.node.Contents();
    const refs = contents instanceof PDFArray ? contents.asArray() : [contents];
    const data = refs.map(ref => decodePDFRawStream(doc.context.lookup(ref!) as PDFRawStream).decode());
    return { size: page.getSize(), hash: createHash("sha256").update(Buffer.concat(data)).digest("hex") };
  });
}
for (const mode of ["pages", "continuous"]) for (const route of ["dropdown", "wheel"]) {
  test(`${mode}: visible text survives every ${route} zoom step with distant cursor/range, history and PDF geometry`, async ({ page }, info) => {
    await start(page, mode); await middle(page, mode === "continuous");
    const before = await geometry(page), target = await reference(page); expect(target.cursorDistance).toBeGreaterThan(3000);
    const records: any[] = [], captured = new Set<number>();
    for (const zoom of [100, 125, 150, 200, 150, 125, 100, 75, 50, 75, 100, 125, 150]) {
      if (route === "dropdown") { await page.locator("#zoom").focus(); await page.locator("#zoom").selectOption(String(zoom)); }
      else {
        let current = Number(await page.locator("#zoom").inputValue());
        const main = (await page.locator("main").boundingBox())!;
        await page.mouse.move(main.x + main.width / 2, main.y + 120); await page.keyboard.down("Control");
        while (current !== zoom) {
          const direction = zoom > current ? -100 : 100; await page.mouse.wheel(0, direction);
          const values = [50, 75, 100, 125, 150, 200]; current = values[values.indexOf(current) + (direction < 0 ? 1 : -1)];
          await expect(page.locator("#zoom")).toHaveValue(String(current));
        }
        await page.keyboard.up("Control");
      }
      const delta = await stable(page); records.push({ zoom, delta });
      console.log("ZOOM_ANCHOR_MEASURE", JSON.stringify({ mode, route, zoom, delta }));
      if (route === "dropdown") await expect(page.locator("#zoom")).toBeFocused();
      expect(await geometry(page)).toEqual(before);
      if (process.env.STROM_ZOOM_MEDIA && route === "dropdown" && [100, 125, 150].includes(zoom) && !captured.has(zoom)) {
        captured.add(zoom); mkdirSync(process.env.STROM_ZOOM_MEDIA, { recursive: true });
        await page.screenshot({ path: `${process.env.STROM_ZOOM_MEDIA}/Zoom-${mode}-${zoom}-${info.project.name}.png` });
      }
    }
    await page.waitForTimeout(500); await stable(page);
    if (route === "dropdown") {
      const outputBefore = await pdf(page); await page.locator("#zoom").selectOption("200"); await stable(page);
      expect(await pdf(page)).toEqual(outputBefore);
    }
    await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.view.focus());
    await page.keyboard.press("Control+z"); expect(await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.state.doc.eq((window as any).zoomOriginal))).toBe(true);
    await page.keyboard.press("Control+Shift+z"); expect(await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.state.doc.eq((window as any).zoomEdited))).toBe(true);
    writeFileSync(info.outputPath("zoom-measurements.json"), JSON.stringify({ mode, route, target, records }, null, 2));
  });
}

for (const mode of ["pages", "continuous"]) {
  test(`${mode}: rapid zooms survive genuinely late font/layout replies and release on manual browsing`, async ({ page }, info) => {
    await start(page, mode); await middle(page, true); const target = await reference(page), before = await geometry(page);
    let release!: () => void; const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/fonts/CourierPrime-Regular.ttf?zoom-late", async route => { await gate; await route.continue(); });
    await page.evaluate(() => {
      const w = window as any; w.zoomFrames = []; w.zoomTraceStop = false;
      const sample = () => { if (w.zoomTraceStop) return; w.zoomFrames.push(w.zoomReference.sample() - w.zoomReference.height); requestAnimationFrame(sample); }; requestAnimationFrame(sample);
      const face = new FontFace("ZoomLate", 'url("/Stromscript/fonts/CourierPrime-Regular.ttf?zoom-late")');
      document.fonts.add(face); w.zoomLate = face.load(); window.dispatchEvent(new Event("strom-layout"));
      const zoom = document.querySelector<HTMLSelectElement>("#zoom")!;
      for (const n of [100, 200, 75, 125, 50, 150, 125]) { zoom.value = String(n); zoom.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    await expect(page.locator("#zoom")).toHaveValue("125"); await stable(page);
    await page.waitForTimeout(700); release(); await page.evaluate(() => (window as any).zoomLate);
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready"); await stable(page);
    // An obsolete pixel-only restore arriving after a completed layout must not
    // produce a second visible jump. This is a timing perturbation, not a layout mock.
    await page.evaluate(() => setTimeout(() => { document.querySelector("main")!.scrollTop += 900; }, 180));
    await page.waitForTimeout(450); await stable(page);
    const frames: number[] = await page.evaluate(() => { (window as any).zoomTraceStop = true; return (window as any).zoomFrames; });
    expect(frames.length).toBeGreaterThan(10); expect(Math.max(...frames.map(Math.abs))).toBeLessThanOrEqual(1);
    expect(await geometry(page)).toEqual(before);
    const bounds = (await page.locator("main").boundingBox())!;
    await page.evaluate(() => {
      const main = document.querySelector("main")!, w = window as any; w.zoomInput = [];
      document.addEventListener("wheel", event => w.zoomInput.push({ type: "wheel", delta: event.deltaY, ctrl: event.ctrlKey,
        target: (event.target as Element).tagName, inViewport: main.contains(event.target as Node), top: main.scrollTop }), { capture: true, once: true });
      main.addEventListener("scroll", () => { if (w.zoomInput.length < 12) w.zoomInput.push({ type: "scroll", top: main.scrollTop }); }, { passive: true });
    });
    const beforeBrowse = await page.locator("main").evaluate(el => el.scrollTop);
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 120); await page.mouse.wheel(0, 250);
    await page.waitForTimeout(100);
    console.log("ZOOM_MANUAL_INPUT", JSON.stringify(await page.evaluate(() => (window as any).zoomInput)));
    await expect.poll(async () => Math.abs(await page.locator("main").evaluate(el => el.scrollTop) - beforeBrowse)).toBeGreaterThan(50);
    await expect.poll(async () => Math.abs((await unchanged(page)).delta)).toBeGreaterThan(50);
    await page.waitForTimeout(300); const scrolled = await page.locator("main").evaluate(el => el.scrollTop);
    await page.evaluate(() => window.dispatchEvent(new Event("strom-layout"))); await page.waitForTimeout(200);
    expect(await page.locator("main").evaluate(el => el.scrollTop)).toBeCloseTo(scrolled, 0);
    writeFileSync(info.outputPath("late-frames.json"), JSON.stringify({ mode, target, frames, finalZoom: 125, manualScrollReleased: true }, null, 2));
  });
  test(`${mode}: document tabs keep independent semantic reading positions through queued restores and device-wide zoom`, async ({ page }, info) => {
    await start(page, mode); await middle(page, true); const a = await reference(page);
    await page.evaluate(() => { (window as any).zoomA = (window as any).zoomReference; });
    await page.locator("#file").setInputFiles({ name: "ZWEITES.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(writingFixture(2))) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert"); await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
    if (mode === "pages") await page.locator("#view-mode").click();
    await middle(page); const b = await reference(page);
    await page.evaluate(() => { (window as any).zoomB = (window as any).zoomReference; });
    await page.locator("#zoom").selectOption("200"); await stable(page);
    await page.getByRole("tab", { name: /^ZOOMBELEG/ }).click();
    await page.evaluate(() => { (window as any).zoomReference = (window as any).zoomA; });
    await expect(page.locator("#zoom")).toHaveValue("200"); await stable(page);
    await page.evaluate(() => {
      const zoom = document.querySelector<HTMLSelectElement>("#zoom")!;
      for (const n of [100, 125]) { zoom.value = String(n); zoom.dispatchEvent(new Event("change", { bubbles: true })); }
      [...document.querySelectorAll<HTMLButtonElement>("[role=tab]")].find(b => b.textContent!.startsWith("ZWEITES"))!.click();
      zoom.value = "150"; zoom.dispatchEvent(new Event("change", { bubbles: true }));
      (window as any).zoomReference = (window as any).zoomB;
    });
    await expect(page.getByRole("tab", { name: /^ZWEITES/ })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#zoom")).toHaveValue("150"); await stable(page); await page.waitForTimeout(500); await stable(page);
    expect(await page.evaluate(() => localStorage.getItem("strom-script-zoom"))).toBe("150");
    await page.getByRole("tab", { name: /^ZOOMBELEG/ }).click();
    await page.evaluate(() => { (window as any).zoomReference = (window as any).zoomA; }); await stable(page);
    expect(await page.locator("body").getAttribute("data-view")).toBe(mode);
    writeFileSync(info.outputPath("tab-anchors.json"), JSON.stringify({ mode, a, b, lastDeviceZoom: 150, bothTextPositionsPreserved: true }, null, 2));
  });
}

for (const mode of ["pages", "continuous"]) test(`${mode}: anchor uses DOM geometry with CSS zoom instead of a transform`, async ({ page }) => {
  await start(page, mode);
  await page.addStyleTag({ content: "#paper { transform: none !important; zoom: var(--view-zoom) !important; }" });
  await page.evaluate(() => window.dispatchEvent(new Event("strom-layout")));
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await middle(page, true); await reference(page);
  const { paragraphWidths: initialRoundedWidths, ...before } = await geometry(page), originalPdf = await pdf(page);
  const widthReadbacks: any[] = [];
  for (const zoom of [100, 125, 150, 200, 125, 50, 150]) {
    await page.locator("#zoom").selectOption(String(zoom)); await stable(page);
    const { paragraphWidths, ...authorGeometry } = await geometry(page);
    // WebKit's offsetWidth integers vary by one under injected CSS zoom. That
    // readback is not author geometry: keep exact font, pagination and real PDF
    // content streams as the invariant, and retain the observed integers below.
    widthReadbacks.push({ zoom, paragraphWidths }); expect(authorGeometry).toEqual(before);
  }
  expect(await pdf(page)).toEqual(originalPdf);
  console.log("CSS_ZOOM_READBACK", JSON.stringify({ mode, initialRoundedWidths, widthReadbacks }));
});
test("real scroll boundaries clamp the visible anchor without changing the manuscript", async ({ page }) => {
  await start(page, "pages");
  for (const edge of ["start", "end"]) {
    await page.locator("main").dispatchEvent("wheel", { deltaY: 0, ctrlKey: false });
    await page.locator("main").evaluate((el, edge) => {
      if (edge === "start") el.scrollTop = 0;
      else {
        // Read actual final text, not the possibly empty tail of the last A4 sheet.
        const last = [...document.querySelectorAll(".tiptap p")].at(-1)!;
        el.scrollTop += last.getBoundingClientRect().top - el.getBoundingClientRect().top - 8;
      }
    }, edge);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await reference(page);
    for (const zoom of [50, 200, 75, 150]) {
      await page.locator("#zoom").selectOption(String(zoom));
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const x = await unchanged(page), scroll = await page.locator("main").evaluate(el => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight }));
      expect(x.sameDoc).toBe(true); expect(x.selection).toEqual(x.expectedSelection);
      if (Math.abs(x.delta) > 1) expect(Math.min(Math.abs(scroll.top), Math.abs(scroll.max - scroll.top))).toBeLessThanOrEqual(1);
    }
  }
});

for (const route of ["pointer", "keyboard", "timeline"]) test(`explicit ${route} scene jump wins even when its cursor position was already selected`, async ({ page }) => {
  await start(page, "pages"); await middle(page, false, 1); await reference(page);
  await page.locator("#zoom").selectOption("125"); await stable(page);
  expect(await page.evaluate(() => (document.querySelector(".tiptap") as any).editor.state.selection.head)).toBe(1);
  if (route === "timeline") {
    await page.locator("#workshop-section-6").click(); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    await page.locator(".timeline-bar").first().dblclick();
  } else {
    const scene = page.locator("#scenes button").first();
    if (route === "pointer") await scene.click(); else { await scene.focus(); await page.keyboard.press("Enter"); }
  }
  const visible = () => page.evaluate(() => {
    const e = (document.querySelector(".tiptap") as any).editor, main = document.querySelector("main")!.getBoundingClientRect(), c = e.view.coordsAtPos(1);
    return e.state.selection.head === 1 && c.bottom > main.top && c.top < main.bottom;
  });
  await expect.poll(visible).toBe(true);
  await page.waitForTimeout(300); await page.evaluate(() => window.dispatchEvent(new Event("strom-layout"))); await page.waitForTimeout(200);
  expect(await visible()).toBe(true);
});
