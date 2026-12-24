import { openFileSubmenu } from "./helpers/menus";
import { mkdirSync, writeFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { workshopFixture } from "./helpers/workshop-fixture";

for (const {zoom,renderDelay} of [{zoom:125,renderDelay:0},{zoom:150,renderDelay:0},{zoom:125,renderDelay:80}]) test(`brand header and continuous centered motion at ${zoom} percent${renderDelay?' with delayed CSS start':''}`, async ({ page }, info) => {
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "Synthetische Bewegungsprobe.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#zoom").selectOption(String(zoom));
  await page.evaluate(async () => { await document.fonts.ready; });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await page.waitForTimeout(700);
  // Model a late CSS start without changing the existing 550 ms endpoint bound.
  if(renderDelay)await page.addStyleTag({content:`#workshop,body.workshop-moving :is(header,.refinement,#document-tabs,main,#workshop-heading,#workshop-content){transition-delay:${renderDelay}ms;}`});
  // Idea Lab is now the first row above Script, as requested. Read one layout epoch.
  // Separate evaluate calls can straddle a deferred
  // chrome-height update on WebKit; keep the exact alignment requirement.
  await expect.poll(()=>page.evaluate(()=>{
    const main=document.querySelector('main')!.getBoundingClientRect(),row=document.querySelector('#workshop-section-7')!.getBoundingClientRect(),brand=document.querySelector('#workshop-brand')!.getBoundingClientRect();
    return [row.top-main.top-row.height,brand.bottom-main.top-row.height];
  })).toEqual([0,0]);
  const alignment = await page.locator("#workshop-brand").evaluate(el => {
    const brand = el.getBoundingClientRect(), image = el.querySelector("img")!.getBoundingClientRect(), name = el.querySelector("strong")!.getBoundingClientRect();
    return { x: (image.x + image.width / 2) - (name.x + name.width / 2), y: (image.y + name.bottom) / 2 - (brand.y + brand.height / 2) };
  });
  expect(Math.abs(alignment.x)).toBeLessThan(1); expect(Math.abs(alignment.y)).toBeLessThan(1);
  await expect(page.locator("#workshop-brand strong").getByRole("img",{name:"STROMSCRIPT",exact:true})).toBeVisible();
  await expect(page.locator("#workshop-brand strong img")).toHaveAttribute("src",/stromscript-wordmark-segoe-white\.png$/);
  await expect(page.locator("#workshop-brand strong")).toHaveCSS("text-transform", "none");
  await expect(page.locator("#workshop-brand strong")).toHaveCSS("font-variant", "normal");
  await expect(page.locator("#workshop-brand")).not.toContainText("Synthetische");
  await expect(page.locator("#toolbar-more,.toolbar-overflow,.toolbar-brand,#workshop-project")).toHaveCount(0);
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const w = window as any;
    w.before = { doc: editor.state.doc, selection: editor.state.selection.toJSON(), top: document.querySelector("main")!.scrollTop };
    w.scans = w.serializations = w.paragraphMeasures = w.writes = w.horizontalWrites = 0;
    const main = document.querySelector("main")!;
    const scroll = Object.getOwnPropertyDescriptor(Element.prototype, "scrollLeft")!;
    Object.defineProperty(main, "scrollLeft", { configurable: true, get() { return scroll.get!.call(main); }, set(value) { w.horizontalWrites++; scroll.set!.call(main, value); } });
    const scan = editor.state.doc.forEach.bind(editor.state.doc); editor.state.doc.forEach = (...args: any[]) => { w.scans++; return scan(...args); };
    const json = editor.getJSON.bind(editor); editor.getJSON = () => { w.serializations++; return json(); };
    const rect = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function() { if (this.matches(".tiptap p,.script-measure p")) w.paragraphMeasures++; return rect.call(this); };
    const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function(...args: any[]) { w.writes++; return put.apply(this, args as any); };
  });
  // Arm passive geometry sampling before the first real input. Scheduling RAF
  // and toggling in the same task can miss the beginning of a cold WebKit
  // transition: the failed run first observed x=75 instead of the visible x=252.
  await page.evaluate(() => {
    const samples: any[] = [], positions: any[] = [], inputs: any[] = [];
    const main = document.querySelector<HTMLElement>("main")!, paper = document.querySelector("#paper")!, toggle = document.querySelector("#workshop-toggle")!;
    let direction = -1, start = 0, armedAt = 0, clicked = false, started = false, frame = 0, sampling = true;
    const sample = () => {
      if (!started) return;
      const sheet = paper.getBoundingClientRect(), viewport = main.getBoundingClientRect();
      samples.push({ direction, phase: clicked ? "after-input" : "before-input", time: clicked ? performance.now() - start : -1, armedElapsed: performance.now() - armedAt, left: viewport.x, width: viewport.width,
        sheetWidth: sheet.width, centerError: sheet.x + sheet.width / 2 - (viewport.x + main.clientWidth / 2),
        chrome: ["header", ".refinement", "#document-tabs"].map(s => document.querySelector(s)!.getBoundingClientRect().x), top: main.scrollTop });
    };
    const observer = new ResizeObserver(sample); observer.observe(main);
    const tick = (timestamp: number) => {
      if (direction >= 0) positions.push({ direction, timestamp, measuredAt: performance.now(), left: main.getBoundingClientRect().x });
      if (sampling) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const input = (event: Event) => { start = performance.now(); clicked = true; started = true; inputs.push({ direction, trusted: event.isTrusted }); };
    toggle.addEventListener("click", input, true);
    (window as any).motionRecorder = {
      async arm(next: number) {
        direction = next; armedAt = start = performance.now(); clicked = false; started = true;
        // Reproduce the cold WebKit pre-input delay (1317 ms in the failed run).
        // It must never count against the unchanged 550 ms AFTER the real click.
        if (next === 0) await new Promise(resolve => setTimeout(resolve, 1400));
        await new Promise(requestAnimationFrame); sample(); started = false; return main.getBoundingClientRect().x;
      },
      sample,
      stop() { sampling = false; cancelAnimationFrame(frame); observer.disconnect(); toggle.removeEventListener("click", input, true); return { frames: samples, positions, inputs }; },
    };
  });
  const initialPositions: number[] = [];
  for (const direction of [0, 1]) {
    initialPositions.push(await page.evaluate(direction => (window as any).motionRecorder.arm(direction), direction));
    await page.locator("#workshop-toggle").click();
    for (const delay of [550, 80, 90]) {
      await page.waitForTimeout(delay);
      await page.evaluate(() => (window as any).motionRecorder.sample());
    }
  }
  const { frames, positions, inputs } = await page.evaluate(() => (window as any).motionRecorder.stop()) as {
    frames: any[], positions: { direction: number, timestamp: number, measuredAt: number, left: number }[], inputs: { direction: number, trusted: boolean }[]
  };
  expect(inputs).toEqual([{ direction: 0, trusted: true }, { direction: 1, trusted: true }]);
  expect(frames.some(f => f.direction === 0 && f.phase === "before-input" && f.armedElapsed >= 1300)).toBe(true);
  for (const f of frames.filter(f => f.phase === "before-input")) expect(f.time).toBe(-1);
  for (const direction of [0, 1]) expect(positions.find(p => p.direction === direction)!.left).toBe(initialPositions[direction]);
  mkdirSync(info.outputDir, { recursive: true }); writeFileSync(info.outputPath("motion.json"), JSON.stringify({ zoom, frames, positions, inputs, initialPositions }, null, 2));
  await info.attach("motion-frames", { body: JSON.stringify({ zoom, frames, positions, inputs, initialPositions }, null, 2), contentType: "application/json" });
  console.log("NAVIGATION_FRAME_COUNTS", JSON.stringify([0, 1].map(direction => ({ direction, count: frames.filter(f => f.direction === direction).length, positions: [...new Set(frames.filter(f => f.direction === direction).map(f => Math.round(f.left)))] }))));
  console.log("NAVIGATION_RAF_COUNTS", JSON.stringify([0, 1].map(direction => ({ direction, initial: initialPositions[direction], positions: [...new Set(positions.filter(f => f.direction === direction).map(f => Math.round(f.left)))] }))));
  for (const frame of frames) {
    for (const chrome of frame.chrome) expect(Math.abs(chrome - frame.left)).toBeLessThan(1);
    expect(Math.abs(frame.sheetWidth - frames[0].sheetWidth)).toBeLessThan(.05);
    expect(Math.abs(frame.centerError)).toBeLessThan(1.6);
    expect(frame.top).toBe(frames[0].top);
  }
  for (const direction of [0, 1]) {
    const path = frames.filter(f => f.direction === direction);
    expect(new Set(positions.filter(f => f.direction === direction).map(f => Math.round(f.left))).size).toBeGreaterThan(8);
    const finished = path.filter(f => f.time >= 550);
    expect(finished.length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...finished.map(f => f.left)) - Math.min(...finished.map(f => f.left))).toBeLessThan(.1);
  }
  const horizontalWrites = await page.evaluate(() => (window as any).horizontalWrites);
  console.log("NAVIGATION_SCROLL_WRITES", JSON.stringify({ zoom, horizontalWrites }));
  if (zoom === 125) expect(horizontalWrites).toBe(0);
  expect(await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const w = window as any;
    return { doc: editor.state.doc === w.before.doc, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(w.before.selection), scans: w.scans, json: w.serializations, paragraphMeasures: w.paragraphMeasures, writes: w.writes };
  })).toEqual({ doc: true, selection: true, scans: 0, json: 0, paragraphMeasures: 0, writes: 0 });
});

test("all former overflow commands remain reachable in ordinary menus on a narrow window", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 650 }); await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  for (const [menu, selectors] of [
    ["Datei", ["#new", "#open", "#save", "#menu-pdf", "#fountain-export", "#preview", "#print"]],
    ["Bearbeiten", ["#undo", "#redo", "#cut", "#copy", "#paste", "#spelling-settings-open"]],
    ["Ansicht", ["#profile", "#menu-zoom", "#focus", "#cast-position", "#take-position", "#format-colors"]],
    ["Werkzeuge", ["#runtime-model-comparison"]],
  ] as const) {
    await page.getByText(menu, { exact: true }).click();
    for (const selector of selectors) {
      if (["#menu-pdf", "#fountain-export"].includes(selector)) await openFileSubmenu(page, "Exportieren");
      else if (await page.locator("#file-export-menu[open]").count()) { await page.locator("#file-export-menu > summary").focus(); await page.keyboard.press("ArrowLeft"); }
      await expect(page.locator(selector)).toBeVisible(); await page.locator(selector).focus(); await expect(page.locator(selector)).toBeInViewport(); }
    await page.keyboard.press("Escape");
  }
});
