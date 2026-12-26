import { selectLayoutProfile } from "./helpers/menus";

import {showForge} from './helpers/forge-ui';
import { recordSceneJump } from "./helpers/scene-jump-recording";
import { test, expect } from "./helpers/platform-test";
import type { Page } from "@playwright/test";
import { analyze, type AnalysisDocument } from "../../shared/runtime-analysis/index.js";
import { sceneFacts, timeBreakdown, occupied } from "../src/timeline/analysis";
import { storyAnalysisFixture, storyId, storyRoles } from "./helpers/story-room-fixture";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

async function start(page: Page, fixture = storyAnalysisFixture()) {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await load(page, fixture);
}
async function load(page: Page, fixture: any, name = "SZENENANALYSE") {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function room(page: Page) { await showForge(page,true); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready"); }
async function script(page: Page) {
  if (await page.locator("#workshop-toggle").getAttribute("aria-expanded") !== "true") await page.locator("#workshop-toggle").click();
  await page.locator("#workshop-section-0").click();
}
const bar = (page: Page, n: number) => page.locator(`.timeline-bar[data-scene-id='${storyId(n)}']`);
const row = (page: Page, n: number) => page.locator(`.timeline-table tr[data-scene-id='${storyId(n)}']`);
async function selectionId(page: Page) { return page.evaluate(() => (document.querySelector(".tiptap") as any)?.editor?.state.selection.$head.parent.attrs.id); }
async function settled(page: Page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function shot(page: Page, name: string, platform: string) {
  if (!process.env.STROM_ANALYSIS_MEDIA) return;
  mkdirSync(process.env.STROM_ANALYSIS_MEDIA, { recursive: true });
  await page.screenshot({ path: join(process.env.STROM_ANALYSIS_MEDIA, `${name}-${platform}.png`) });
}

test("category occupancy preserves parallel ten-second atmosphere, actual speech, takes, zero and unknown values", () => {
  const fixture = storyAnalysisFixture(), analysis = analyze(fixture as AnalysisDocument);
  const facts = sceneFacts(analysis, Object.fromEntries(Object.entries(fixture.project.roles).map(([id, role]) => [id, role.name])));
  expect([...facts.scenes.get(storyId(10))!.roleIds]).toEqual([storyRoles.lotte]);
  expect(facts.scenes.get(storyId(10))!.takes).toBe(1); // two dialogue paragraphs, one take
  expect(facts.roles.find(role => role.id === storyRoles.lotte)!.scenes).toEqual([storyId(10), storyId(30)]);
  expect(facts.roles.find(role => role.id === storyRoles.reserve)!.scenes).toEqual([]);
  const data = timeBreakdown(analysis, storyId(10));
  expect(data.total!.estimate).toBe(10); expect(data.overlapping).toBe(true);
  expect(data.rows.find(row => row.id === "speech")!.seconds).toBe(10);
  expect(data.rows.find(row => row.id === "atmosphere")!.seconds).toBe(10);
  expect(data.rows.find(row => row.id === "sfx")!.seconds).toBe(0);
  expect(data.rows.find(row => row.id === "music")!.events).toBe(0);
  expect(timeBreakdown(analysis, storyId(20)).rows.find(row => row.id === "sfx")!.uncertain).toBe(1);
  expect(occupied([[0, 10], [2, 8], [5, 15], [20, 20]])).toBe(15);
  const missing = structuredClone(analysis); (missing.events.find(event => event.kind === "atmosphere") as any).start = undefined;
  expect(timeBreakdown(missing, storyId(10)).rows.find(row => row.id === "atmosphere")!.seconds).toBeNull();
  const duplicate = sceneFacts(analysis, { [storyRoles.lotte]: "GLEICH", [storyRoles.clemens]: "GLEICH" });
  expect(duplicate.roles.filter(role => role.name === "GLEICH").map(role => role.label)).toEqual(["GLEICH · 1", "GLEICH · 2"]);
});

test("real scene selection, return and jump preserve writing, active selection end and Undo on both platforms", async ({ page, nativeApp }, info) => {
  await start(page);
  const input = page.locator(".tiptap p[data-kind='3']").nth(2);
  await input.click(); await page.keyboard.press("End"); await page.keyboard.type(" AUSWAHLTEST");
  await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  // The browser reports a keyboard selection asynchronously; the author's
  // selection is the one the editor has taken over before the area changes.
  await expect.poll(() => page.locator(".tiptap").evaluate((el: any) => { const { from, to } = el.editor.state.selection; return to - from; })).toBe(2);
  const text = await page.locator(".tiptap").innerText(), selection = await page.evaluate(() => getSelection()?.toString());
  const top = await page.locator("main").evaluate((el: HTMLElement) => el.scrollTop);
  await room(page); await expect(bar(page, 20)).toHaveAttribute("data-current", "true");
  await expect(page.locator(".timeline-figures")).not.toHaveAttribute("open");
  await expect(page.locator(".timeline-time-analysis")).not.toHaveAttribute("open");
  const handle = await bar(page, 30).elementHandle();
  await bar(page, 30).click(); await expect(row(page, 30)).toHaveAttribute("data-selected", "true");
  expect(await handle!.evaluate((el: Element) => el.isConnected)).toBe(true);
  await expect(page.locator(".timeline-detail")).toContainText("03. INT. TURM");
  await script(page); await settled(page);
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(selection);
  expect(await page.locator("main").evaluate((el: HTMLElement) => el.scrollTop)).toBe(top);
  expect(await page.locator(".tiptap").innerText()).toBe(text);
  await room(page); await bar(page, 30).dblclick(); await settled(page);
  await expect(page.locator(".tiptap")).toBeFocused(); expect(await selectionId(page)).toBe(storyId(30));
  await page.waitForTimeout(200); expect(await selectionId(page)).toBe(storyId(30));
  await page.keyboard.type("SPRUNG "); await expect(page.locator(".tiptap p[data-kind='0']").nth(2)).toContainText("SPRUNG");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap p[data-kind='0']").nth(2)).not.toContainText("SPRUNG");
  await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap p[data-kind='0']").nth(2)).toContainText("SPRUNG");
  await room(page); await bar(page, 10).focus(); await page.keyboard.press("Enter");
  await expect(page.locator(".timeline-tooltip")).toBeHidden(); // selection closes the transient hint
  await expect(page.locator(".timeline-detail")).toContainText("Takes: 1");
  const action = page.getByRole("button", { name: "Im Skript öffnen", exact: true }); await action.focus(); await page.keyboard.press("Enter");
  await settled(page); expect(await selectionId(page)).toBe(storyId(10)); await expect(page.locator(".tiptap")).toBeFocused();
  await page.keyboard.press("Control+Home"); await page.keyboard.press("Control+Shift+End");
  const forwardSelection = await page.evaluate(() => getSelection()?.toString());
  await room(page); await expect(bar(page, 40)).toHaveAttribute("data-current", "true");
  await script(page); expect(await page.evaluate(() => getSelection()?.toString())).toBe(forwardSelection);
});

test("figure tracks use actual speech, shared coordinates and accessible gaps; category tools stay optional", async ({ page, nativeApp }, info) => {
  await start(page); await room(page);
  const platform = nativeApp ? "Windows" : info.project.name;
  await shot(page, "Ausgangsansicht", platform);
  await page.locator(".timeline-figures > summary").click();
  await page.getByRole("checkbox", { name: "LOTTE", exact: true }).check();
  const lotte = page.locator(`.timeline-figure-row[data-role-id='${storyRoles.lotte}']`);
  await expect(lotte.locator(".timeline-figure-marker")).toHaveCount(2);
  await expect(lotte.locator(`[data-scene-id='${storyId(20)}']`)).toHaveCount(0);
  await expect(lotte.locator(".timeline-figure-gap")).toHaveCount(1);
  await page.getByRole("checkbox", { name: "CLEMENS", exact: true }).check();
  await expect(page.locator(".timeline-figure-row")).toHaveCount(2);
  await page.getByRole("checkbox", { name: "RESERVE", exact: true }).check();
  await page.locator(`.timeline-figure-details details[data-role-id='${storyRoles.reserve}'] > summary`).click();
  await expect(page.locator(".timeline-figure-details")).toContainText("Kein auswertbarer Sprecheinsatz");
  await page.getByRole("checkbox", { name: "RESERVE", exact: true }).uncheck();
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await expect(page.locator(".narrative-bands")).toBeVisible(); await expect(lotte).toBeVisible();
  const marker = lotte.locator(".timeline-figure-marker").first(); await marker.click();
  await expect(row(page, 10)).toHaveAttribute("data-selected", "true"); await expect(bar(page, 10)).toHaveAttribute("aria-pressed", "true");
  expect(await marker.evaluate((el: HTMLElement) => el.style.left)).toBe(await bar(page, 10).evaluate((el: HTMLElement) => el.style.left));
  expect(await marker.evaluate((el: HTMLElement) => el.style.width)).toBe(await bar(page, 10).evaluate((el: HTMLElement) => el.style.width));
  await shot(page, "Figuren", platform);
  await page.locator(".timeline-time-analysis > summary").click(); await page.getByLabel("Bereich der Spielzeitanalyse").selectOption("scene");
  // Hörspieltempo: 24 spoken words at 122 words per minute; the scene atmosphere follows the scene.
  await expect(page.locator(".timeline-time-body")).toContainText("Geschätzte Gesamtspielzeit: 0 Min. 12 Sek.");
  for (const id of ["speech", "atmosphere"]) await expect(page.locator(`.timeline-category[data-category='${id}']`)).toContainText("0 Min. 12 Sek.");
  await expect(page.locator(".timeline-category[data-category='sfx']")).toContainText("0 Min. 00 Sek.");
  await expect(page.locator(".timeline-category[data-category='music']")).toContainText("Nicht ausgewiesen");
  await expect(page.locator(".timeline-time-body")).toContainText("Hier überschneiden sich Zeitspuren");
  await page.locator(".timeline-time-analysis").scrollIntoViewIfNeeded();
  await shot(page, "Spielzeitdetails", platform);
  await page.setViewportSize({ width: 420, height: 800 }); await page.waitForTimeout(700);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await shot(page, "Schmales-Fenster", platform);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await script(page); await load(page, storyAnalysisFixture(true), "ANDERES PROJEKT"); await room(page);
  await expect(page.locator(".timeline-figures")).not.toHaveAttribute("open");
  await page.locator(".timeline-figures > summary").click(); await expect(page.getByRole("checkbox", { name: "LOTTE", exact: true })).not.toBeChecked();
  await expect(page.locator(".timeline-figure-marker")).toHaveCount(0);
  await page.locator(".forge-scene-times > summary").click();await page.locator(".timeline-table button").first().click(); await expect(page.locator(".timeline-detail strong")).toHaveText("Vor der ersten Szene");
  await page.getByRole("button", { name: "Im Skript öffnen", exact: true }).click(); await settled(page); expect(await selectionId(page)).toBe(storyId(1));
});

test("one hundred scenes remain reachable through table, graphic and explicit touch/keyboard jump", async ({ page }) => {
  const fixture = storyAnalysisFixture(true); fixture.blocks = fixture.blocks.slice(0, 1);
  for (let i = 0; i < 100; i++) fixture.blocks.push(
    { id: storyId(100 + i * 3), kind: 0, runs: [[`PRÜFSZENE ${i + 1}`, false, false]] },
    { id: storyId(101 + i * 3), kind: 2, role: storyRoles.lotte, runs: [["LOTTE", false, false]] },
    { id: storyId(102 + i * 3), kind: 3, runs: [["Kurz.", false, false]] },
  );
  await start(page, fixture); await room(page);await page.locator(".forge-scene-times > summary").click(); await expect(page.locator(".timeline-table tbody tr")).toHaveCount(101);
  await bar(page, 397).click(); await expect(row(page, 397)).toHaveAttribute("data-selected", "true");
  const visible = await row(page, 397).evaluate((row: Element) => {
    const area = row.closest(".timeline-table-scroll")!.getBoundingClientRect(), box = row.getBoundingClientRect();
    return box.top >= area.top && box.bottom <= area.bottom + 1;
  }); expect(visible).toBe(true);
  await expect(page.locator(".timeline-detail")).toContainText("100. PRÜFSZENE 100");
  await page.getByRole("button", { name: "Im Skript öffnen", exact: true }).click(); await settled(page);
  expect(await selectionId(page)).toBe(storyId(397));
  await page.keyboard.type("WEITER "); await expect(page.locator(".tiptap p[data-kind='0']").last()).toContainText("WEITER");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap p[data-kind='0']").last()).not.toContainText("WEITER");
});

test("shared studio starting view and real recorded scene jump; reusable native layer guard", async ({ page, nativeApp }, info) => {
  const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  await start(page, studio); await selectLayoutProfile(page, { label: "CALVARIA Classic" }); await page.locator("#zoom").selectOption("150");
  await room(page); const platform = nativeApp ? "Windows" : info.project.name;
  const nativeLayer = page.locator("#b17-gdi-surface");
  await expect(nativeLayer).toHaveCount(0);
  if (await nativeLayer.count()) await expect(nativeLayer).toBeHidden();
  await shot(page, "Studio-Ausgangsansicht", platform);
  await script(page); await load(page, storyAnalysisFixture());
  const action = async () => {
    await page.waitForTimeout(600); await room(page); await page.waitForTimeout(800);
    await bar(page, 30).click(); await page.waitForTimeout(800);
    if (await nativeLayer.count()) await expect(nativeLayer).toBeHidden();
    await page.getByRole("button", { name: "Im Skript öffnen", exact: true }).click(); await settled(page);
    expect(await selectionId(page)).toBe(storyId(30));
    await page.waitForTimeout(600); await page.keyboard.type("WEITERSCHREIBEN ", { delay: 75 }); await page.waitForTimeout(800);
    await expect(page.locator(".tiptap p[data-kind='0']").nth(2)).toContainText("WEITERSCHREIBEN");
    await expect(nativeLayer).toHaveCount(0);
    await page.keyboard.press("Control+z");
  };
  if (process.env.STROM_ANALYSIS_MEDIA) await recordSceneJump(page, join(process.env.STROM_ANALYSIS_MEDIA, `Szenensprung-${platform}-frames`), action);
  else await action();
});

test("revision boundary rejects stale actions, retains renamed identity and exposes zero-length speaking scenes", async ({ page }) => {
  test.skip(!!process.env.STROM_TAURI_EXE || !!process.env.STROM_PACKAGED, "Developer module injection only; built/native cases above use the real service");
  const fixture = storyAnalysisFixture();
  const zero = analyze({ format: "stromscript", version: 2, blocks: fixture.blocks.filter(block => [storyId(10), storyId(12), storyId(13)].includes(block.id)) } as AnalysisDocument,
    { annotations: { version: 1, blocks: { [storyId(13)]: { duration: 0 } } } });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.evaluate(async ({ zero, role }) => {
    const { createTimeline } = await import("/Stromscript/src/timeline/view.ts" as string);
    const host = document.createElement("section"); host.id = "revision-contract"; host.style.cssText = "position:fixed;inset:100px 0 0;overflow:auto;z-index:30;background:#15191e;padding:16px"; document.body.append(host);
    let state: any = { status: "ready", documentId: "one", contentRevision: 1, analysis: zero, sceneNames: { [zero.scenes[0].id]: "NULLSZENE" }, roleNames: { [role]: "LOTTE" } };
    const listeners = new Set<(value: any) => void>(), requests: any[] = []; let releases = 0;
    const source = { getSnapshot: () => state, acquire: () => () => releases++, subscribe(fn: (value: any) => void) { listeners.add(fn); fn(state); return () => listeners.delete(fn); } };
    const view = createTimeline(host, source, { openScene(request: any) { requests.push(request); return true; } });
    (window as any).sceneContract = { emit(patch: any) { state = { ...state, ...patch }; for (const fn of listeners) fn(state); }, requests, dispose: () => view.dispose(), stats: () => ({ releases, listeners: listeners.size }) };
  }, { zero, role: storyRoles.lotte });
  const host = page.locator("#revision-contract");
  await host.locator(".timeline-table button").click(); const oldAction = await host.getByRole("button", { name: "Im Skript öffnen", exact: true }).elementHandle();
  await host.locator(".timeline-figures > summary").click(); await host.getByRole("checkbox", { name: "LOTTE", exact: true }).check();
  await host.locator(".timeline-figure-details details > summary").click();
  await expect(host.locator(".timeline-figure-marker")).toHaveCount(0); await expect(host.locator(".timeline-figure-details")).toContainText("ohne messbare Dauer");
  await page.evaluate(() => (window as any).sceneContract.emit({ documentId: "two", contentRevision: 2 }));
  await oldAction!.evaluate((button: HTMLButtonElement) => button.click()); expect(await page.evaluate(() => (window as any).sceneContract.requests)).toEqual([]);
  await expect(host.locator(".timeline-figures")).not.toHaveAttribute("open");
  await host.locator(".timeline-figures > summary").click(); await expect(host.getByRole("checkbox", { name: "LOTTE", exact: true })).not.toBeChecked();
  await host.getByRole("checkbox", { name: "LOTTE", exact: true }).check();
  await page.evaluate(role => (window as any).sceneContract.emit({ contentRevision: 3, roleNames: { [role]: "NEUER NAME" } }), storyRoles.lotte);
  await expect(host.getByRole("checkbox", { name: "NEUER NAME", exact: true })).toBeChecked();
  await host.locator(".timeline-table button").click(); await host.getByRole("button", { name: "Im Skript öffnen", exact: true }).click();
  expect(await page.evaluate(() => (window as any).sceneContract.requests)).toEqual([{ documentId: "two", contentRevision: 3, sceneId: storyId(10) }]);
  const obsolete = await host.getByRole("button", { name: "Im Skript öffnen", exact: true }).elementHandle();
  // A cache may reuse the same analysis object for a new revision. New controls must still be usable.
  await page.evaluate(() => (window as any).sceneContract.emit({ contentRevision: 4 }));
  await host.locator(".timeline-table button").click(); await host.getByRole("button", { name: "Im Skript öffnen", exact: true }).click();
  expect(await page.evaluate(() => (window as any).sceneContract.requests.at(-1))).toEqual({ documentId: "two", contentRevision: 4, sceneId: storyId(10) });
  await page.evaluate(zero => (window as any).sceneContract.emit({ contentRevision: 5, analysis: { ...zero, scenes: [], events: [], takes: [] } }), zero);
  await expect(host.locator(".timeline-table tbody tr")).toHaveCount(0); await expect(host.locator(".timeline-detail")).toBeEmpty();
  await obsolete!.evaluate((button: HTMLButtonElement) => button.click()); expect(await page.evaluate(() => (window as any).sceneContract.requests.length)).toBe(2);
  await page.evaluate(zero => (window as any).sceneContract.emit({ contentRevision: 6, analysis: zero }), zero);
  await host.locator(".timeline-table button").click(); const detached = await host.getByRole("button", { name: "Im Skript öffnen", exact: true }).elementHandle();
  await page.evaluate(() => (window as any).sceneContract.dispose()); await detached!.evaluate((button: HTMLButtonElement) => button.click());
  expect(await page.evaluate(() => ({ requests: (window as any).sceneContract.requests.length, ...(window as any).sceneContract.stats() }))).toEqual({ requests: 2, releases: 1, listeners: 0 });
});

test("all model phase boxes retain full centered text and equal row heights; twelve-step hero at 121 minutes", async ({ page, nativeApp }, info) => {
  const fixture = storyAnalysisFixture(); fixture.blocks = [
    { id: storyId(501), kind: 0, runs: [["INT. PHASENPROBE – NACHT", false, false]] },
    { id: storyId(502), kind: 7, runs: [["Musik [Dauer: 7260 s] [solo]", false, false]] },
  ];
  await start(page, fixture); await room(page);
  await expect(page.locator(".timeline-total")).toHaveText("Geschätzte Spielzeit · 121 Min. 00 Sek.");
  const platform = nativeApp ? "Windows" : info.project.name, measurements: any[] = [];
  for (const width of [1600, 420]) {
    await page.setViewportSize({ width, height: width === 1600 ? 1000 : 800 }); await page.waitForTimeout(700);
    for (const model of ["save-cat", "hero", "three-act", "circle", "custom"]) {
      await page.getByLabel("Erzählmodell", { exact: true }).selectOption(model);
      if (model === "hero") await expect(page.locator(".narrative-phase")).toHaveCount(12);
      const boxes = await page.locator(".narrative-phase").evaluateAll(elements => elements.map(element => {
        const box = element.getBoundingClientRect(), style = getComputedStyle(element), range = document.createRange(); range.selectNodeContents(element);
        const text = range.getBoundingClientRect();
        return { label: element.textContent, width: box.width, height: box.height, font: parseFloat(style.fontSize), line: parseFloat(style.lineHeight),
          minimum: 2 * parseFloat(style.lineHeight) + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth),
          top: text.top - box.top, bottom: box.bottom - text.bottom,
          horizontal: Math.abs((text.left + text.right - box.left - box.right) / 2), vertical: Math.abs((text.top + text.bottom - box.top - box.bottom) / 2),
          paddingTop: parseFloat(style.paddingTop), paddingBottom: parseFloat(style.paddingBottom), boxBottom: box.bottom };
      }));
      const markerTop = await page.locator(".narrative-markers").evaluate(element => element.getBoundingClientRect().top);
      expect(new Set(boxes.map(box => Math.round(box.height * 10))).size).toBe(1);
      expect(new Set(boxes.map(box => box.font)).size).toBe(1);
      for (const box of boxes) {
        expect(box.font).toBeGreaterThanOrEqual(10); expect(box.font).toBeLessThanOrEqual(14); expect(box.height).toBeGreaterThanOrEqual(box.minimum - .5);
        expect(box.top).toBeGreaterThanOrEqual(box.paddingTop); expect(box.bottom).toBeGreaterThanOrEqual(box.paddingBottom);
        expect(box.horizontal).toBeLessThan(1.5); expect(box.vertical).toBeLessThan(2);
        expect(markerTop - box.boxBottom).toBeGreaterThanOrEqual(3.5);
      }
      measurements.push({ width, model, boxes });
      if (model === "hero") {
        await shot(page, width === 1600 ? "Heldenreise-121-Minuten-Breit" : "Heldenreise-121-Minuten-Schmal-Anfang", platform);
        if (width === 420) {
          await page.locator(".timeline-chart-scroll").evaluate(element => { element.scrollLeft = element.scrollWidth - element.clientWidth; });
          await shot(page, "Heldenreise-121-Minuten-Schmal-Ende", platform);
          await page.locator(".timeline-chart-scroll").evaluate(element => { element.scrollLeft = 0; });
        }
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  if (process.env.STROM_ANALYSIS_MEDIA) writeFileSync(join(process.env.STROM_ANALYSIS_MEDIA, `Phasentitel-${platform}.json`), JSON.stringify(measurements, null, 2));
});
