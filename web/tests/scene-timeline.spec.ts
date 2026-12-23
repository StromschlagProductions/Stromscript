import {showForge} from './helpers/forge-ui';
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { analyze } from "../../shared/runtime-analysis/index.js";
import { applyTempo } from "../../shared/runtime-analysis/tempo.js";
import { timelineContext } from "../src/timeline/axis";
import type { RuntimeSnapshot } from "../src/timeline/contracts";

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
function fixture(count = 6, prefix = "SYNTHETISCH") {
  const blocks: any[] = [];
  const names = ["AM HAFEN", "DER FUNKSPRUCH", "DIE ENTSCHEIDUNG", "DURCH DEN STURM", "EIN NEUES SIGNAL", "ANKUNFT"];
  for (let i = 0; i < count; i++) {
    const n = i * 5 + 1;
    blocks.push({ id: uuid(n), kind: 0, runs: [[`${prefix} · ${names[i % 6]} ${i + 1}`, false, false]] },
      { id: uuid(n + 1), kind: 2, role: uuid(900000), runs: [["MARA", false, false]] },
      { id: uuid(n + 2), kind: 3, runs: [["Wir bleiben hier und hören auf das nächste Signal. ".repeat(4 + i % 9), false, false]] },
      { id: uuid(n + 3), kind: 6, runs: [[`Wellen [parallel] [Dauer: ${[86, 140, 38, 190, 75, 111][i % 6]} s]`, false, false]] },
      { id: uuid(n + 4), kind: 7, runs: [["Leise Musik", false, false]] });
  }
  return { format: "stromscript", version: 2, blocks };
}
const select = (page: Page, n: number) => n===6?showForge(page,true):page.locator(`#workshop-section-${n}`).click();
const view = (page: Page) => page.locator(".scene-timeline");
async function load(page: Page, document: any, name = "TIMELINE-PROBE") {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function start(page: Page, document = fixture(), footer = false) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(footer => {
    localStorage.setItem("stromscript-workshop-open", "true");
    localStorage.setItem("stromscript-status-display", JSON.stringify(footer ? ["runtimeTotal"] : []));
    const OriginalWorker = Worker, w = window as any;
    w.runtimeSent = []; w.runtimeAlive = 0; w.held = [];
    w.Worker = class extends OriginalWorker {
      runtime: boolean;
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options); this.runtime = String(url).includes("runtime-worker");
        if (this.runtime) w.runtimeAlive++;
      }
      postMessage(message: any, ...rest: any[]) {
        if (this.runtime && message.type === "runtime/analyze") w.runtimeSent.push(structuredClone(message));
        return (super.postMessage as any)(message, ...rest);
      }
      addEventListener(type: any, listener: any, options?: any) {
        if (type !== "message" || !this.runtime) return super.addEventListener(type, listener, options);
        return super.addEventListener(type, e => {
          if (w.hold && (e as MessageEvent).data?.type === "runtime/result") w.held.push(() => listener.call(this, e));
          else listener.call(this, e);
        }, options);
      }
      terminate() { if (this.runtime) { w.runtimeAlive--; this.runtime = false; } super.terminate(); }
    };
  }, footer);
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await load(page, document);
}
async function ready(page: Page) { await expect(view(page)).toHaveAttribute("data-state", "ready"); }

// The normal display shows the Hörspieltempo projection of the frozen core.
const result = applyTempo(fixture(), analyze(fixture()));
const snapshot: RuntimeSnapshot = { status: "ready", documentId: "synthetic", contentRevision: 1, analysis: result, sceneNames: {} };
test("shared axis maps actual estimates and targets without clipping or invented empty times", () => {
  const empty = { status: "empty", documentId: null, contentRevision: null } as const;
  expect(timelineContext(empty, { kind: "none" }).axis.endSeconds).toBeNull();
  expect(timelineContext(empty, { kind: "estimate" }).axis.percentFor(1)).toBeNull();
  for (const target of [60, result.total.estimate * 2]) {
    const context = timelineContext(snapshot, { kind: "target", seconds: target });
    expect(context.timeBasis.seconds).toBe(target);
    expect(context.axis.endSeconds).toBeGreaterThanOrEqual(Math.max(target, result.total.estimate));
    for (const scene of result.scenes) {
      const scale = 100 / context.axis.endSeconds!;
      expect(context.axis.percentFor(scene.end.estimate)).toBeCloseTo(scene.end.estimate * scale, 10);
      expect(context.axis.percentFor(scene.end.estimate)! - context.axis.percentFor(scene.start.estimate)!).toBeCloseTo(scene.duration.estimate * scale, 10);
    }
  }
  expect(timelineContext(snapshot, { kind: "none" }).timeBasis.seconds).toBeNull();
});

test("actual work area has proportional scenes, minutes and keyboard-readable names/times", async ({ page }) => {
  await start(page); await select(page, 6); await ready(page);
  await expect(page.getByRole("heading", { name: "Story Forge", exact: true })).toBeVisible();
  await expect(page.locator(".timeline-table tbody tr")).toHaveCount(6);
  await expect(page.locator(".timeline-status")).toBeEmpty();
  const values = await page.locator(".timeline-bar").evaluateAll(bars => bars.map(b => ({
    id: (b as HTMLElement).dataset.sceneId, width: b.getBoundingClientRect().width,
    left: b.getBoundingClientRect().left, plotWidth: b.parentElement!.getBoundingClientRect().width,
  })));
  const end = Number(await page.locator(".timeline-plot").getAttribute("data-axis-end"));
  for (const [i, s] of result.scenes.entries()) {
    expect(values[i].id).toBe(s.id);
    expect(values[i].width / values[i].plotWidth).toBeCloseTo(s.duration.estimate / end, 3);
    if (i) expect(values[i].left).toBeCloseTo(values[i - 1].left + values[i - 1].width, 1);
  }
  await page.locator(".forge-scene-times > summary").click();const b = page.locator(".timeline-table button").nth(2);
  await b.focus(); await page.keyboard.press("Enter");
  await expect(b).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".timeline-detail")).toContainText("DIE ENTSCHEIDUNG");
  await page.getByText("Berechnungsdetails zur Szene", { exact: true }).click();
  await expect(page.locator(".timeline-detail")).toContainText("Für kurze und lange Ausführungen");
  const state = await page.evaluate(async () => {
    const { runtime } = await import("/Stromscript/src/main.ts" as string);
    const state = runtime.getSnapshot();
    return { snapshot: state, frozen: Object.isFrozen(state) && Object.isFrozen(state.analysis?.scenes) };
  });
  expect(state.snapshot.analysis).toEqual(result); expect(state.frozen).toBe(true);
  await expect(page.locator(".timeline-overlay-host")).toBeEmpty();
});

test("empty session, zero duration, preamble and unknown upper limits stay honest", async ({ page }) => {
  await start(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    for (const id of [...w.workspace.order]) { w.workspace.documents[id].target = "local"; await w.persistWorkspace(false); await w.closeDocument(id); }
  });
  await select(page, 6); await expect(view(page)).toHaveAttribute("data-state", "empty");
  await expect(page.locator(".timeline-status")).toHaveText("Kein Projekt geöffnet.");
  await page.locator("#quick-new").click(); await ready(page);
  await expect(page.locator(".timeline-total")).toContainText("0 Min. 00 Sek.");
  await expect(page.locator(".timeline-bar")).toHaveCount(0);
  const doc = { format: "stromscript", version: 2, blocks: [
    { id: uuid(77), kind: 3, runs: [["Vor der Szene.", false, false]] },
    { id: uuid(78), kind: 0, runs: [] },
    { id: uuid(79), kind: 1, runs: [["Eine unbestimmte Handlung", false, false]] },
  ] };
  await load(page, doc); await ready(page);
  await expect(page.locator(".timeline-table")).toContainText("Vor der ersten Szene");
  await expect(page.locator(".timeline-table")).toContainText("01. Szene ohne Titel");
  await expect(page.locator(".timeline-total")).not.toContainText("Obergrenze");
  await expect(page.locator(".timeline-table")).not.toContainText("(offen)");
  await page.getByText("Details zur Spielzeit", { exact: true }).click();
  await expect(page.locator(".timeline-calculation")).toContainText("Wie lang die Aufnahme höchstens dauert");
});

test("footer and timeline share one worker and independent demands; closing stops chart work", async ({ page }) => {
  await start(page, fixture(), true);
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈");
  const before = await page.evaluate(() => (window as any).runtimeSent.length);
  await select(page, 6); await ready(page);
  expect(await page.evaluate(() => (window as any).runtimeSent.length)).toBe(before);
  expect(await page.evaluate(() => (window as any).runtimeAlive)).toBe(1);
  await select(page, 0); expect(await page.evaluate(() => (window as any).runtimeAlive)).toBe(1);
  await select(page, 6); await ready(page);
  await page.evaluate(() => {
    localStorage.setItem("stromscript-status-display", "[]"); window.dispatchEvent(new Event("strom-display-changed"));
  });
  expect(await page.evaluate(() => (window as any).runtimeAlive)).toBe(1);
  await select(page, 0); expect(await page.evaluate(() => (window as any).runtimeAlive)).toBe(0);
  const count = await page.evaluate(() => (window as any).runtimeSent.length);
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" Keine Zeichenarbeit");
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).runtimeSent.length)).toBe(count);
  await expect(view(page)).toHaveCount(0);
});

test("editing, late responses and rapid switches never show another revision/project", async ({ page }) => {
  await start(page); await select(page, 6); await ready(page);
  const oldRevision = await view(page).getAttribute("data-content-revision");
  await page.evaluate(async () => {
    (window as any).hold = true;
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    editor.commands.insertContent(" NEUER TEXT ");
  });
  await expect(view(page)).toHaveAttribute("data-state", "analyzing");
  await expect(page.locator(".timeline-table-scroll")).toBeHidden();
  await page.waitForFunction(() => (window as any).held.length > 0);
  await load(page, fixture(2, "ANDERES PROJEKT"), "PROJEKT B");
  await page.evaluate(() => { const w = window as any; w.hold = false; w.held.splice(0).forEach((fn: any) => fn()); });
  await ready(page);
  await expect(page.locator(".timeline-table tbody tr")).toHaveCount(2);
  await expect(page.locator(".timeline-table")).toContainText("ANDERES PROJEKT");
  expect(await view(page).getAttribute("data-content-revision")).not.toBe(oldRevision);
  const state = await page.evaluate(async () => {
    const { runtime } = await import("/Stromscript/src/main.ts" as string);
    const w = await import("/Stromscript/src/workspace.ts" as string);
    for (let i = 0; i < 6; i++) { w.activate(w.workspace.order[0]); w.activate(w.workspace.order.at(-1)); }
    return { active: w.activeEntry().id, snapshot: runtime.getSnapshot() };
  });
  await ready(page);
  expect(await view(page).getAttribute("data-document-id")).toBe(state.active);
  await expect(page.locator(".timeline-table")).toContainText("ANDERES PROJEKT");
});

test("repeated view changes preserve manuscript, selection, vertical scroll, paper geometry and Undo", async ({ page }) => {
  await start(page, fixture(80));
  await page.locator("#zoom").selectOption("150");
  await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" ERHALTUNGSPROBE");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), w = window as any;
    w.beforeTimeline = { doc: editor.state.doc, selection: editor.state.selection.toJSON(), top: document.querySelector("main")!.scrollTop,
      paper: ["width", "fontFamily", "fontSize", "transform"].map(key => (getComputedStyle(document.querySelector("#paper")!) as any)[key]) };
  });
  for (let i = 0; i < 4; i++) { await select(page, 6); await ready(page); await select(page, 0); }
  const same = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), b = (window as any).beforeTimeline;
    return { doc: editor.state.doc === b.doc, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(b.selection),
      scroll: document.querySelector("main")!.scrollTop === b.top,
      paper: JSON.stringify(["width", "fontFamily", "fontSize", "transform"].map(key => (getComputedStyle(document.querySelector("#paper")!) as any)[key])) === JSON.stringify(b.paper) };
  });
  expect(same).toEqual({ doc: true, selection: true, scroll: true, paper: true });
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("ERHALTUNGSPROBE");
  await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap")).toContainText("ERHALTUNGSPROBE");
});

test("many scenes and narrow windows keep the table/chart local and every label reachable", async ({ page }) => {
  await start(page, fixture(300)); await select(page, 6); await ready(page);
  await expect(page.locator(".timeline-table tbody tr")).toHaveCount(300);
  await expect(page.locator("#workshop nav button")).toHaveCount(6);
  await page.setViewportSize({ width: 420, height: 750 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".forge-scene-times > summary").click();const last = page.locator(".timeline-table button").last();
  await last.focus(); await page.keyboard.press("Enter");
  await expect(page.locator(".timeline-detail")).toContainText("300");
  // PR43 replaces inner horizontal scrolling with a fitted shared axis.
  expect(await page.locator(".timeline-chart-scroll").evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
});

test("worker failure is contained and reopening can retry without losing author work", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const original = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function(...args: any[]) {
      if (args[0]?.type === "runtime/analyze") throw Error("Synthetic failure");
      return (original as any).apply(this, args);
    };
  });
  await select(page, 6); await expect(view(page)).toHaveAttribute("data-state", "error");
  await select(page, 0); await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" BLEIBT LOKAL");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload(); await select(page, 6); await ready(page);
  await select(page, 0); await expect(page.locator(".tiptap")).toContainText("BLEIBT LOKAL");
});

test("real synthetic app screenshots", async ({ page }) => {
  test.skip(!process.env.STROM_TIMELINE_SHOTS, "Explicit actual-app capture");
  await start(page); await select(page, 6); await ready(page); await page.evaluate(() => document.fonts.ready);
  mkdirSync(process.env.STROM_TIMELINE_SHOTS!, { recursive: true });
  await page.screenshot({ path: `${process.env.STROM_TIMELINE_SHOTS}/Timeline-Web.png` });
  await page.setViewportSize({ width: 420, height: 800 });
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#workshop")).not.toBeInViewport();
  await page.screenshot({ path: `${process.env.STROM_TIMELINE_SHOTS}/Timeline-Schmal.png` });
});

test("B's injected context/hosts share the axis and dispose without touching the editor or worker", async ({ page }) => {
  await start(page); await select(page, 6); await ready(page);
  const result = await page.evaluate(async () => {
    const { runtime, editor } = await import("/Stromscript/src/main.ts" as string);
    const { createTimeline } = await import("/Stromscript/src/timeline/view.ts" as string);
    const state = runtime.getSnapshot(), manuscript = editor.state.doc;
    const host = document.createElement("div"); document.body.append(host);
    let releaseCount = 0, unsubscribeCount = 0, disposed = 0, calls = 0;
    const component = createTimeline(host, {
      getSnapshot: () => state,
      acquire: () => () => { releaseCount++; },
      subscribe: (listener: any) => { listener(state); return () => { unsubscribeCount++; }; },
    });
    component.overlayHost.append(document.createElement("div"));
    component.overlayControlsHost.append(document.createElement("p"));
    const unlisten = component.subscribe(() => { calls++; });
    component.onDispose(() => { disposed++; unlisten(); });
    component.setTimeBasis({ kind: "target", seconds: 60 });
    const short = component.getContext();
    component.setTimeBasis({ kind: "target", seconds: state.analysis.total.estimate * 2 });
    const long = component.getContext();
    component.setTimeBasis({ kind: "none" });
    const none = component.getContext();
    const keepsHost = component.overlayHost.childElementCount === 1 && component.overlayControlsHost.childElementCount === 1;
    let invalid = false; try { component.setTimeBasis({ kind: "target", seconds: 0 }); } catch { invalid = true; }
    component.dispose(); component.dispose();
    host.remove();
    return { releaseCount, unsubscribeCount, disposed, calls, invalid, keepsHost,
      shortExtent: short.axis.endSeconds, material: state.analysis.total.estimate,
      target: long.timeBasis.seconds, longExtent: long.axis.endSeconds, none: none.timeBasis.seconds,
      manuscript: editor.state.doc === manuscript };
  });
  expect(result).toMatchObject({ releaseCount: 1, unsubscribeCount: 1, disposed: 1, calls: 4,
    invalid: true, keepsHost: true, none: null, manuscript: true });
  expect(result.shortExtent).toBeGreaterThanOrEqual(result.material);
  expect(result.longExtent).toBeGreaterThanOrEqual(result.target);
});

test("a zero-length scene next to timed material has zero graphic width and a full keyboard target", async ({ page }) => {
  await start(page, {format:"stromscript", version:2, blocks:[
    {id:uuid(1),kind:0,runs:[["NULLSZENE",false,false]]},
    {id:uuid(2),kind:0,runs:[["MIT ZEIT",false,false]]},
    {id:uuid(3),kind:1,runs:[["Warten [Dauer: 10 s]",false,false]]},
  ]} as any);
  await select(page, 6); await ready(page);
  expect(await page.locator(".timeline-bar").first().evaluate(e => e.getBoundingClientRect().width)).toBe(0);
  await page.locator(".forge-scene-times > summary").click();const name = page.locator(".timeline-table button").first(); await name.focus(); await page.keyboard.press("Enter");
  await expect(page.locator(".timeline-detail")).toContainText("Geschätzte Dauer: 0 Min. 00 Sek.");
  expect(await name.evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(28);
});

test("returning from Timeline restores an actual selected text range, not just a collapsed cursor", async ({ page }) => {
  await start(page, fixture(20));
  const before = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    let position = 1;
    editor.state.doc.forEach((node: any, pos: number) => { if (node.attrs.id === "00000000-0000-4000-8000-000000000003") position = pos + 1; });
    editor.commands.setTextSelection({from:position + 3, to:position + 18}); editor.view.focus();
    return {selection:editor.state.selection.toJSON(), text:window.getSelection()?.toString()};
  });
  expect(before.text?.length).toBeGreaterThan(0);
  await select(page, 6); await ready(page);
  await page.locator(".forge-scene-times > summary").click();await page.locator(".timeline-table button").first().focus(); await page.keyboard.press("Enter");
  await select(page, 0);
  const after = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    return {selection:editor.state.selection.toJSON(), text:window.getSelection()?.toString()};
  });
  expect(after).toEqual(before);
});
