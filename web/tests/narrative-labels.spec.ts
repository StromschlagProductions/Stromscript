import { test, expect, nativeHostFor } from "./helpers/platform-test";
import { spawnSync } from "node:child_process";
import type {Page} from '@playwright/test';
import { mkdirSync, writeFileSync } from "node:fs";
import { storyAnalysisFixture, storyId } from "./helpers/story-room-fixture";

// Use the owned, fully visible Windows window, never a CDP viewport substitute.
async function windowSize(page: Page, width: number, height: number) {
  const native = nativeHostFor(page);
  if (!native) { await page.setViewportSize({ width, height }); return; }
  width = Math.max(900, width); // actual desktop minimum; 420 px remains a browser case
  const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "resize", String(width), String(height)], { encoding: "utf8", timeout: 15000 });
  expect(r.status, r.stdout + r.stderr).toBe(0);
  await expect.poll(() => page.evaluate(() => innerWidth)).toBe(width);
  await expect.poll(() => page.evaluate(() => innerHeight)).toBe(height);
}
async function shot(page: Page, name: string) {
  if (!process.env.STROM_ZOOM_MEDIA) return;
  mkdirSync(process.env.STROM_ZOOM_MEDIA, { recursive: true });
  const native = nativeHostFor(page), path = `${process.env.STROM_ZOOM_MEDIA}/StoryRoom-${name}-${native ? "Windows" : "Browser"}`;
  await page.screenshot({ path: path + ".png" });
  if (native) {
    const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "shot", path + "-OS.png"], { encoding: "utf8", timeout: 15000 });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    writeFileSync(path + "-window.json", r.stdout);
  }
}
async function start(page: Page) {
  await windowSize(page, 1600, 1000);
  const fixture = storyAnalysisFixture(); fixture.blocks = [
    { id: storyId(501), kind: 0, runs: [["INT. BESCHRIFTUNG – NACHT", false, false]] },
    { id: storyId(502), kind: 7, runs: [["Musik [Dauer: 3600 s] [solo]", false, false]] },
    { id: storyId(503), kind: 0, runs: [["INT. ZWEITE SZENE – MORGEN", false, false]] },
    { id: storyId(504), kind: 7, runs: [["Musik [Dauer: 3658 s] [solo]", false, false]] },
  ];
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_ZOOM_BUILT) {
    await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); });
    await page.context().setOffline(true);
  }
  await page.locator("#file").setInputFiles({ name: "PHASENBELEG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#workshop-section-6").click(); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  await expect(page.locator(".timeline-total")).toHaveText("Geschätzte Spielzeit · 121 Min. 00 Sek.");
}
async function geometry(page: Page) {
  return page.locator(".timeline-bar").evaluateAll(els => els.map(el => {
    const r = el.getBoundingClientRect(), plot = el.closest(".timeline-plot")!.getBoundingClientRect();
    return { left: Math.round((r.left - plot.left) / plot.width * 1000), width: Math.round(r.width / plot.width * 1000) };
  }));
}
async function labels(page: Page) {
  return page.locator(".narrative-phase").evaluateAll(elements => elements.map(el => {
    const p = el as HTMLElement, box = p.getBoundingClientRect(), s = getComputedStyle(p), full = document.createRange(); full.selectNodeContents(p);
    const text = full.getBoundingClientRect(), words: any[] = [], walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) for (const match of walk.currentNode.textContent!.matchAll(/\S+/gu)) {
      const r = document.createRange(); r.setStart(walk.currentNode, match.index!); r.setEnd(walk.currentNode, match.index! + match[0].length);
      const w = r.getBoundingClientRect(); words.push({ text: match[0], pieces: r.getClientRects().length,
        left: w.left - box.left, right: box.right - w.right, top: w.top - box.top, bottom: box.bottom - w.bottom });
    }
    return { label: p.textContent, height: box.height, font: s.fontSize,
      minimum: parseFloat(s.lineHeight) * 2 + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + 2,
      centerX: Math.abs(text.left + text.right - box.left - box.right) / 2,
      centerY: Math.abs(text.top + text.bottom - box.top - box.bottom) / 2,
      markerGap: document.querySelector(".narrative-markers")!.getBoundingClientRect().top - box.bottom, words };
  }));
}
function verify(items: Awaited<ReturnType<typeof labels>>) {
  expect(new Set(items.map(x => x.height.toFixed(2))).size).toBe(1);
  for (const b of items) {
    expect(b.font).toBe("14px"); expect(b.height).toBeGreaterThanOrEqual(b.minimum - .5);
    expect(b.centerX).toBeLessThan(1.5); expect(b.centerY).toBeLessThan(2); expect(b.markerGap).toBeGreaterThanOrEqual(3.5);
    for (const w of b.words) {
      expect(w.pieces, w.text).toBe(1);
      expect(w.left, w.text).toBeGreaterThanOrEqual(5.5); expect(w.right, w.text).toBeGreaterThanOrEqual(5.5);
      expect(w.top, w.text).toBeGreaterThanOrEqual(5.5); expect(w.bottom, w.text).toBeGreaterThanOrEqual(5.5);
    }
  }
}
test("all model words stay whole at 14 px, equal centered boxes at each UI scale, unchanged time and scene proportions", async ({ page }, info) => {
  await start(page); const records: any[] = [];
  for (const width of (nativeHostFor(page) ? [1600, 900] : [1600, 900, 420])) for (const scale of [100, 150, 200]) {
    await windowSize(page, width, width === 1600 ? 1000 : 900);
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    await page.waitForTimeout(700); const before = await geometry(page);
    for (const model of ["save-cat", "hero", "three-act", "circle", "custom"]) {
      await page.getByLabel("Erzählmodell", { exact: true }).selectOption(model);
      if (model === "hero") await expect(page.locator(".narrative-phase")).toHaveCount(12);
      const measured = await labels(page); verify(measured); expect(await geometry(page)).toEqual(before);
      records.push({ width, scale, model, boxes: measured });
      if (model === "hero" && process.env.STROM_ZOOM_MEDIA) {
        mkdirSync(process.env.STROM_ZOOM_MEDIA, { recursive: true });
        const name = `${process.env.STROM_ZOOM_MEDIA}/Heldenreise-${width}-UI${scale}-${info.project.name}`;
        await page.locator(".timeline-chart-scroll").evaluate(el => { el.scrollLeft = 0; }); await page.screenshot({ path: name + "-Anfang.png" });
        await page.locator(".timeline-chart-scroll").evaluate(el => { el.scrollLeft = el.scrollWidth - el.clientWidth; }); await page.screenshot({ path: name + "-Ende.png" });
        await page.locator(".timeline-chart-scroll").evaluate(el => { el.scrollLeft = 0; });
      }
    }
  }
  writeFileSync(info.outputPath("phase-words.json"), JSON.stringify(records, null, 2));
});
test("narrow custom phase and a long unbreakable name stay readable without moving time boundaries", async ({ page }) => {
  await start(page); await windowSize(page, 420, 900); await page.waitForTimeout(700);
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("custom"); const before = await geometry(page);
  await page.locator(".narrative-settings > summary").click(); await page.locator(".narrative-custom > summary").click();
  const phase = page.getByRole("group", { name: "Phase", exact: true }).first();
  await phase.getByLabel("Name", { exact: true }).fill("W".repeat(100)); await phase.getByLabel("Ende %", { exact: true }).fill("1");
  await page.getByRole("button", { name: "Schema übernehmen", exact: true }).click();
  verify(await labels(page)); expect(await geometry(page)).toEqual(before);
  const strips = page.locator(".narrative-phase");
  await expect(page.locator(".narrative-time-phase")).toHaveCount(0);
  expect(await strips.first().evaluate(el => el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width)).toBeCloseTo(.01 * 7260 / 8400, 4);
  expect(await page.locator(".timeline-chart-scroll").evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
});

test("shared axis, growing table and scene jumps", async ({ page }) => {
 await start(page);
 for(const width of (nativeHostFor(page) ? [1600,900] : [1600,420])) for(const zoom of [125,150]) {
  await windowSize(page, 1600, 1000);await page.locator('#zoom').selectOption(String(zoom));await windowSize(page, width, 1000);
  for(const model of ['hero','save-cat','three-act','circle','custom']) {
   await page.getByLabel('Erzählmodell',{exact:true}).selectOption(model);await expect(page.locator('.narrative-time-phases')).toHaveCount(0);
   if(model==='hero') {
    await page.locator('.timeline-chart-scroll').evaluate(el=>{el.scrollLeft=0;});
    await shot(page, `Phasen-${width}-z${zoom}-Anfang`);
    await page.locator('.timeline-chart-scroll').evaluate(el=>{el.scrollLeft=el.scrollWidth-el.clientWidth;});
    await shot(page, `Phasen-${width}-z${zoom}-Ende`);
   }
   await page.locator('.timeline-chart-scroll').evaluate(el=>el.scrollLeft=Math.min(100,el.scrollWidth-el.clientWidth));
   expect(await page.locator('.timeline-plot').evaluate(plot=>{const box=plot.getBoundingClientRect();return ['.narrative-phases','.timeline-axis','.timeline-bars'].every(s=>{const r=plot.querySelector(s)!.getBoundingClientRect();return Math.abs(r.left-box.left)<1&&Math.abs(r.width-box.width)<1;});})).toBe(true);
  }
 }
 await page.getByLabel('Erzählmodell',{exact:true}).selectOption('none');
 await expect.poll(()=>page.locator('.timeline-plot').evaluate(el=>el.style.minWidth)).toBe('640px');
 await windowSize(page, 1600, 1000);
 for(const count of [2,80]) {
  const fixture=storyAnalysisFixture();fixture.blocks=[];
  for(let i=0;i<count;i++)fixture.blocks.push({id:storyId(1000+i*2),kind:0,runs:[['INT. PROBE '+i+' – TAG',false,false]]},{id:storyId(1001+i*2),kind:7,runs:[['Musik [Dauer: 10 s] [solo]',false,false]]});
  await page.locator('#file').setInputFiles({name:'LANG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();await page.locator('#workshop-section-6').click();await expect(page.locator('.timeline-table tbody tr')).toHaveCount(count);
  expect(await page.locator('.timeline-table-scroll').evaluate(el=>({overflow:getComputedStyle(el).overflowY,max:getComputedStyle(el).maxHeight,inner:el.scrollHeight-el.clientHeight}))).toEqual({overflow:'visible',max:'none',inner:0});
  await shot(page, `Tabelle-${count}-Anfang`);
  const last=page.locator('.timeline-table tbody button').last();await last.click();await expect(last).toHaveAttribute('aria-pressed','true');await shot(page, `Tabelle-${count}-Ende`);await last.dblclick();await expect(page.locator('body')).not.toHaveClass(/production-area/);if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();await page.locator('#workshop-section-6').click();
 }
});
