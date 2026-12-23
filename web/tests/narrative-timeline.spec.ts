import {showForge} from './helpers/forge-ui';
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { analyze } from "../../shared/runtime-analysis/index.js";
import { timelineContext } from "../src/timeline/axis";
import { models, mystery } from "../src/narrative-timeline/models";
import { readPreferences, validateCustom } from "../src/narrative-timeline/preferences";
import { projectModel } from "../src/narrative-timeline/projection";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
function fixture(prefix = "SYNTHETISCH") {
  return { format: "stromscript", version: 2, blocks: Array.from({ length: 6 }, (_, i) => [
    { id: uuid(5 * i + 1), kind: 0, runs: [[`${prefix} · ${["HAFEN", "SIGNAL", "AUFBRUCH", "STURM", "SPUREN", "HEIMKEHR"][i]}`, false, false]] },
    { id: uuid(5 * i + 2), kind: 2, role: uuid(100), runs: [["MARA", false, false]] },
    { id: uuid(5 * i + 3), kind: 3, runs: [["Wir hören das Signal. Es führt uns über das Wasser. ".repeat(8 + i), false, false]] },
    { id: uuid(5 * i + 4), kind: 6, runs: [[`Wasser [parallel] [Dauer: ${60 + i * 15} s]`, false, false]] },
    { id: uuid(5 * i + 5), kind: 7, runs: [["Musik klingt aus", false, false]] },
  ]).flat() } as any;
}
async function load(page: Page, name = "MODELL-PROBE", doc = fixture()) {
  await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function start(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await load(page);
}
const section = (page: Page, i: number) => page.locator(`#workshop-section-${i}`).click();
async function open(page: Page) { await showForge(page,true); await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready"); }

test("catalog and shared coordinates distinguish target, estimate, no basis and open bounds", () => {
  const analysis = analyze(fixture()); analysis.total.high = null;
  const runtime = { status: "ready", documentId: "synthetic", contentRevision: 3, analysis, sceneNames: {} } as const;
  for (const m of models) {
    expect(m.source.length).toBeGreaterThan(20); let end = 0;
    for (const p of m.phases) { expect(p.start).toBeGreaterThanOrEqual(end); expect(p.end).toBeGreaterThan(p.start); expect(p.end).toBeLessThanOrEqual(1); end = p.end; }
    for (const p of m.landmarks) { expect(p.at).toBeGreaterThanOrEqual(0); expect(p.at).toBeLessThanOrEqual(1); }
    for (const basis of [{ kind: "estimate" }, { kind: "target", seconds: 120 }, { kind: "target", seconds: analysis.total.estimate * 2 }] as const) {
      const c = timelineContext(runtime, basis), result = projectModel(m, c);
      for (const [i, p] of result.phases.entries()) {
        expect(p.start).toBeCloseTo(m.phases[i].start * c.timeBasis.seconds! / c.axis.endSeconds! * 100, 10);
        expect(p.width).toBeCloseTo((m.phases[i].end - m.phases[i].start) * c.timeBasis.seconds! / c.axis.endSeconds! * 100, 10);
      }
      expect(c.axis.endSeconds).toBeGreaterThanOrEqual(Math.max(analysis.total.estimate, c.timeBasis.seconds!));
    }
    expect(projectModel(m, timelineContext(runtime, { kind: "none" }))).toEqual({ phases: [], landmarks: [] });
    expect(projectModel(m, timelineContext({ status: "empty", documentId: null, contentRevision: null }, { kind: "estimate" }))).toEqual({ phases: [], landmarks: [] });
  }
  expect(analysis.total.high).toBeNull();
  const target = projectModel(models.find(m => m.id === "three-act")!, timelineContext(runtime, { kind: "target", seconds: 120 }));
  expect(target.landmarks.map(p => p.seconds)).toEqual([30, 60, 90]);
});

test("untrusted preferences and own ranges preserve gaps and reject overlaps or missing values", () => {
  expect(readPreferences({ modelId: "fake", basis: { kind: "target", seconds: -1 }, custom: {} }).modelId).toBe("none");
  expect(readPreferences({ basis: { kind: "target", seconds: Infinity } }).basis).toEqual({ kind: "estimate" });
  const custom = { ...mystery, phases: [{ ...mystery.phases[0], start: .2, end: .4 }], landmarks: [] };
  expect(validateCustom(custom).phases[0].start).toBe(.2);
  for (const start of [-.1, 1, NaN, undefined]) expect(() => validateCustom({ ...custom, phases: [{ ...custom.phases[0], start }] })).toThrow();
  expect(() => validateCustom({ ...custom, phases: [custom.phases[0], custom.phases[0]] })).toThrow(/überlappen/);
  expect(() => validateCustom({ ...custom, phases: [], landmarks: [] })).toThrow();
});

test("real model choice, visibility, target overflow and qualitative reference without LLM", async ({ page, context }) => {
  const remote: string[] = [];
  await context.route(/https?:\/\/(?!127\.0\.0\.1|localhost)/, route => { remote.push(route.request().url()); return route.abort(); });
  await start(page); await open(page); const before = await page.locator(".timeline-bars").innerHTML();
  await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("none");
  for (const model of models) {
    await page.getByLabel("Erzählmodell", { exact: true }).selectOption(model.id);
    await expect(page.locator(".narrative-phase")).toHaveCount(model.phases.length);
    await expect(page.locator(".narrative-marker")).toHaveCount(model.landmarks.length);
    await expect(page.locator(".narrative-info")).toContainText(model.variant);
  }
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("target"); await expect(page.locator(".narrative-bands")).toBeHidden();
  await page.getByLabel("Zielspielzeit in Minuten").fill("2"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  await expect(page.locator(".narrative-basis")).toContainText("über das Ziel hinaus");
  const positions = await page.locator(".narrative-phase").evaluateAll(els => els.map(el => ({ left: (el as HTMLElement).style.left, width: (el as HTMLElement).style.width })));
  const axis = Number(await page.locator(".timeline-plot").getAttribute("data-axis-end"));
  expect(parseFloat(positions[0].width)).toBeCloseTo(30 / axis * 100, 4); expect(parseFloat(positions[2].left)).toBeCloseTo(90 / axis * 100, 4);
  await page.getByText("Modelloptionen und Details", { exact: true }).click();
  await page.getByLabel("Schema einblenden").uncheck(); await expect(page.locator(".narrative-bands")).toBeHidden();
  await page.getByLabel("Schema einblenden").check(); await expect(page.locator(".narrative-bands")).toBeVisible();
  await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("none"); await expect(page.locator(".narrative-bands")).toBeHidden();
  await page.getByText("Phasen, Orientierungspunkte und Herkunft", { exact: true }).click();
  await expect(page.locator(".narrative-controls")).toContainText("Akt I · Einrichtung · 0 %–25 %");
  expect(await page.locator(".timeline-bars").innerHTML()).toBe(before); expect(remote.filter(url => /ollama|11434/.test(url))).toEqual([]);
});

test("model views preserve manuscript, actual selection, scroll, undo and project preferences", async ({ page }) => {
  await start(page); await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End"); await page.keyboard.type(" MODELLTEST");
  await page.keyboard.press("Shift+ArrowLeft"); await page.keyboard.press("Shift+ArrowLeft");
  // WebKit reports native selectionchange after the arrow's default action.
  // The baseline must contain the actual two selected characters, not the
  // previous PM state (the same contract as combined-runtime/writing-flow).
  await expect.poll(() => page.evaluate(() => {
    const e = (document.querySelector(".tiptap") as any).editor, s = getSelection();
    const { anchor, head, from, to } = e.state.selection;
    return { model: e.state.doc.textBetween(from, to), native: s?.toString(), synced: !!s?.anchorNode && !!s?.focusNode && anchor === e.view.posAtDOM(s.anchorNode, s.anchorOffset) && head === e.view.posAtDOM(s.focusNode, s.focusOffset) };
  })).toEqual({ model: "ST", native: "ST", synced: true });
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    (window as any).narrativeBefore = { doc: editor.state.doc.toJSON(), selection: editor.state.selection.toJSON(), top: document.querySelector("main")!.scrollTop };
  });
  await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("hero");
  await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("target"); await page.getByLabel("Zielspielzeit in Minuten").fill("60"); await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
  await section(page, 0);
  expect(await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const b = (window as any).narrativeBefore;
    const actual=editor.state.doc.toJSON(),expected=structuredClone(b.doc),library=actual.attrs.native.project.forgePlan.modelLibrary;
    expected.attrs.native.project={...expected.attrs.native.project,forgePlan:{...expected.attrs.native.project?.forgePlan,modelLibrary:library}};
    return { doc: JSON.stringify(actual) === JSON.stringify(expected),model:library.preferences.modelId,basis:library.preferences.basis,format:library.format, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(b.selection), scroll: document.querySelector("main")!.scrollTop === b.top };
  })).toEqual({ doc: true,model:'hero',basis:{kind:'target',seconds:3600},format:'stromscript.narrative-library', selection: true, scroll: true });
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe("ST");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("MODELLTEST");
  await page.keyboard.press("Control+y"); await expect(page.locator(".tiptap")).toContainText("MODELLTEST");
  await load(page, "ZWEITES-MODELL", fixture("ANDERES")); await open(page); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("none");
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("circle");
  await page.getByRole("tab", { name: /MODELL-PROBE/ }).click();
  await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("hero"); await expect(page.getByLabel("Zielspielzeit in Minuten")).toHaveValue("60");
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await open(page); await expect(page.getByLabel("Erzählmodell", { exact: true })).toHaveValue("hero");
});

test("custom Mystery editor validates, renders text safely and persists with its project library", async ({ page }) => {
  await start(page); await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("custom"); await page.getByText("Modelloptionen und Details", { exact: true }).click(); await page.locator(".narrative-custom summary").click();
  await page.getByLabel("Schemaname").fill("MEINE SPURENFOLGE"); const first = page.locator(".narrative-custom fieldset").first();
  await first.getByLabel("Ende %").fill("90"); await page.getByRole("button", { name: "Schema übernehmen", exact: true }).click();
  await expect(page.locator(".narrative-custom [role=alert]")).toContainText("überlappen");
  await first.getByLabel("Ende %").fill("20"); await first.getByLabel("Name", { exact: true }).fill("<img src=x>");
  await page.getByRole("button", { name: "Schema übernehmen", exact: true }).click(); await expect(page.locator(".narrative-info")).toContainText("MEINE SPURENFOLGE");
  await expect(page.locator(".narrative-bands img")).toHaveCount(0); await section(page, 0); await open(page); await expect(page.locator(".narrative-info")).toContainText("MEINE SPURENFOLGE");
  await expect.poll(()=>page.evaluate(async()=>{const {activeEntry}=await import('/Stromscript/src/workspace.ts' as string);return (activeEntry()?.document.project?.forgePlan?.modelLibrary as any)?.preferences?.custom?.name;})).toBe('MEINE SPURENFOLGE');
  const stored = await page.evaluate(async () => {
    const { currentView, activeEntry } = await import("/Stromscript/src/workspace.ts" as string); const { editor } = await import("/Stromscript/src/main.ts" as string);
    return { preference: currentView().narrativeTimeline.custom.name, native: JSON.stringify(editor.state.doc.attrs.native), file: JSON.stringify(activeEntry().document) };
  });
  expect(stored.preference).toBe("MEINE SPURENFOLGE"); expect(JSON.parse(stored.native).project.forgePlan.modelLibrary.preferences.custom.name).toBe("MEINE SPURENFOLGE"); expect(JSON.parse(stored.file).project.forgePlan.modelLibrary.preferences.custom.name).toBe("MEINE SPURENFOLGE");
});

test("injected lifecycle handles no data, pending, error and inert disposed controls", async ({ page }) => {
  await start(page);
  expect(await page.evaluate(async () => {
    const { createNarrativeComponent } = await import("/Stromscript/src/narrative-timeline/view.ts" as string); const { timelineContext } = await import("/Stromscript/src/timeline/axis.ts" as string);
    const controlsHost = document.createElement("div"), bandsHost = document.createElement("div"); document.body.append(controlsHost, bandsHost); let saved = 0;
    const component = createNarrativeComponent({ controlsHost, bandsHost, preferences: { modelId: "circle" }, setTimeBasis() {}, savePreferences() { saved++; } });
    const empty = timelineContext({ status: "empty", documentId: null, contentRevision: null }, { kind: "none" }); component.update(empty); const qualitative = controlsHost.textContent!.includes("Keine Zeitbasis");
    for (const status of ["analyzing", "error"] as const) component.update(timelineContext({ status, documentId: "other", contentRevision: 3 }, { kind: "estimate" }));
    const noPositions = bandsHost.querySelectorAll("button").length, old = controlsHost.querySelector<HTMLSelectElement>("select")!;
    component.dispose(); component.dispose(); old.value = "hero"; old.dispatchEvent(new Event("change")); component.update(empty);
    const remaining = controlsHost.children.length + bandsHost.children.length; controlsHost.remove(); bandsHost.remove(); return { qualitative, noPositions, remaining, saved };
  })).toEqual({ qualitative: true, noPositions: 0, remaining: 0, saved: 0 });
});

test("an injected component mounts onto a shared axis after construction and releases its width on disposal", async ({ page }) => {
  await start(page);
  const runtime = { status: "ready", documentId: "late-mount", contentRevision: 1, analysis: analyze(fixture()), sceneNames: {} } as const;
  const result = await page.evaluate(async runtime => {
    const { createNarrativeComponent } = await import("/Stromscript/src/narrative-timeline/view.ts" as string);
    const { timelineContext } = await import("/Stromscript/src/timeline/axis.ts" as string);
    const context = timelineContext(runtime, { kind: "estimate" });
    const controlsHost = document.createElement("div"), bandsHost = document.createElement("div"), plot = document.createElement("div");
    const component = createNarrativeComponent({ controlsHost, bandsHost, preferences: { modelId: "hero" }, setTimeBasis() {}, savePreferences() { throw Error("Mounting must not save preferences"); } });
    plot.className = "timeline-plot"; plot.append(bandsHost); document.body.append(controlsHost, plot);
    component.update(context);
    const phases = bandsHost.querySelector<HTMLElement>(".narrative-phases")!;
    const shared = plot.style.minWidth, local = phases.style.minWidth, count = phases.children.length;
    component.dispose(); component.dispose();
    document.fonts.dispatchEvent(new Event("loadingdone"));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const released = plot.style.minWidth, remaining = controlsHost.children.length + bandsHost.children.length;
    controlsHost.remove(); plot.remove(); return { shared, local, count, released, remaining };
  }, runtime);
  expect(result.shared).toBe(""); expect(result.local).toBe(""); expect(result.count).toBe(12);
  expect(result.released).toBe(""); expect(result.remaining).toBe(0);
});

test("keyboard explanations and narrow layout remain usable with real app captures", async ({ page }) => {
  await start(page); await open(page); await page.getByLabel("Erzählmodell", { exact: true }).selectOption("three-act");
  await page.locator(".narrative-phase").first().focus(); await page.keyboard.press("Enter"); await expect(page.locator(".narrative-detail")).toContainText("Einrichtung");
  if (process.env.STROM_NARRATIVE_SHOTS) { mkdirSync(process.env.STROM_NARRATIVE_SHOTS, { recursive: true }); await page.screenshot({ path: `${process.env.STROM_NARRATIVE_SHOTS}/Modelle-Web.png` }); }
  await page.setViewportSize({ width: 420, height: 800 }); await page.waitForTimeout(700);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await expect(page.getByLabel("Erzählmodell", { exact: true })).toBeVisible();
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("circle");
  await page.locator(".timeline-chart-scroll").scrollIntoViewIfNeeded();
  if (process.env.STROM_NARRATIVE_SHOTS) await page.screenshot({ path: `${process.env.STROM_NARRATIVE_SHOTS}/Modelle-Schmal.png` });
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("none"); await expect(page.locator(".narrative-bands")).toBeHidden();
});
