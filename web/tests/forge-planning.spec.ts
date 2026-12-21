import {showForge} from './helpers/forge-ui';
import { test, expect } from "./helpers/platform-test";
import type { Page, TestInfo } from "@playwright/test";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ensureDocument } from "./helpers/document";
import { openFileSubmenu } from "./helpers/menus";
import type { NativeApp } from "./helpers/native-app";

/* Story Forge planning: collect freely → arrange on a minute timeline → keep using
   the same thoughts while writing. Synthetic data only. */
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
const doc = (page: Page) => page.locator(".ideas-doc");
const entry = (page: Page, id: string) => page.locator(`.ideas .idea[data-idea-id="${id}"]`);
const point = (page: Page, id: string) => page.locator(`.plan-point[data-idea-id="${id}"]`);
const target = (page: Page) => page.locator(".plan-controls input");

async function start(page: Page, document?: object, name = "PLANPROBE") {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("plan-probe-started")) return;
    sessionStorage.setItem("plan-probe-started", "1");
    localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]");
  });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_FORGE_BUILT) {
    await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); });
    await page.context().setOffline(true);
  }
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (document) {
    await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  } else await ensureDocument(page);
}
async function forge(page: Page, view: "ideas" | "timeline") {
  await page.locator("#workshop-section-6").click();
  const toggle=page.locator('.forge-compact-toggle');const graphic=view==='timeline';if((await toggle.getAttribute('aria-pressed')==='true')!==graphic)await toggle.click();await expect(toggle).toHaveAttribute('aria-pressed',String(graphic));
}
async function settled(page: Page) { await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 15000 }); }
async function saved(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, label: string) {
  await settled(page);
  if (nativeApp) {
    const file = info.outputPath(`${label}.stromscript`); nativeApp.dialogs([file]);
    await page.getByText("Datei", { exact: true }).click(); await page.locator("#download-copy").click();
    await expect.poll(() => { try { return JSON.parse(readFileSync(file, "utf8")).format; } catch { return ""; } }).toBe("stromscript");
    return JSON.parse(readFileSync(file, "utf8"));
  }
  await page.getByText("Datei", { exact: true }).click();
  const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
  const chunks: Buffer[] = []; for await (const chunk of (await (await pending).createReadStream())!) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function delivered(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, name: string, action: () => Promise<unknown>) {
  const path = info.outputPath(name);
  if (nativeApp) { nativeApp.dialogs([path]); await action(); await expect.poll(() => existsSync(path) && readFileSync(path).length > 0).toBe(true); }
  else { const download = page.waitForEvent("download"); await action(); await (await download).saveAs(path); }
  return path;
}
const pdfText = (path: string) => {
  const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import sys,fitz;print(' '.join(p.get_text() for p in fitz.open(sys.argv[1])))", path], { encoding: "utf8" });
  expect(result.status, result.stderr).toBe(0);
  return result.stdout;
};
async function caretEnd(page: Page, id: string) {
  await entry(page, id).locator(".idea-text").click();
  await entry(page, id).locator(".idea-text").evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element); range.collapse(false);
    getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  });
  await page.waitForTimeout(100);
}
async function placeByKeyboard(page: Page, id: string, value: string) {
  await caretEnd(page, id);
  await page.locator(".idea-actions").getByRole("button", { name: /Auf Zeitleiste platzieren …|Auf Zeitleiste verschieben …/ }).click();
  const plot=page.locator('.forge .timeline-plot');await expect(plot).toBeFocused();
  await plot.press('Home');const steps=Math.round(Number(value.replace('%','').trim()));
  for(let n=0;n<steps;n++)await plot.press('ArrowRight');await plot.press('Enter');
  await expect(page.locator('.place-form,.plan-position input')).toHaveCount(0);
}
const shotDir = process.env.STROM_PLAN_SHOTS;
async function shot(page: Page, name: string) {
  if (!shotDir) return;
  mkdirSync(shotDir, { recursive: true });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(shotDir, `${name}${process.env.STROM_TAURI_EXE ? "-windows" : ""}.png`), fullPage: true });
}
async function noOverflow(page: Page) {
  expect(await page.locator("#workshop-content").evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  // Settled state: every drawn point lies inside the plot (a redraw may be in flight).
  await expect.poll(async () => {
    const plot = await page.locator(".forge .timeline-plot").first().boundingBox();
    const boxes = await page.locator(".plan-point, .plan-more").evaluateAll(items => items.map(item => {
      const r = item.getBoundingClientRect();
      return { left: r.left, right: r.right, width: r.width, text: item.textContent, className: item.className, connected: item.isConnected,
        display: getComputedStyle(item).display, lane: item.closest(".plan-lane")?.parentElement?.className ?? "" };
    }));
    return boxes.filter(box => !(box.left >= plot!.x - 2 && box.right <= plot!.x + plot!.width + 2)).map(box => ({ ...box, plot: [plot!.x, plot!.x + plot!.width] }));
  }, { timeout: 5000 }).toEqual([]);
}

test("empty project: collect different kinds of thoughts, write without planning, then place, move, remove and undo", async ({ page, nativeApp }, info) => {
  await start(page);
  await forge(page, "ideas");
  await doc(page).click();
  for (const text of ["Cold Open: Der Funkspruch aus dem leeren Leuchtturm", "Musik: tiefes Cello-Motiv für die Stimme des Bruders", "Dialog: „Du warst nie hier oben.“", "offen: Warum geht sie allein hinauf?", "Allgemein: Weniger Erzähler, mehr Funk"])
  { await page.keyboard.type(text); await page.keyboard.press("Enter"); }
  await page.keyboard.press("Backspace");
  const ids = await page.locator(".ideas .idea").evaluateAll(items => items.map(item => item.getAttribute("data-idea-id")!));
  expect(ids).toHaveLength(5);
  // Explicit prefixes only suggest a category; the text stays untouched.
  await expect(entry(page, ids[1])).toHaveAttribute("data-meta", "Klang/Musik (Vorschlag)");
  await expect(entry(page, ids[2])).toHaveAttribute("data-meta", "Dialog (Vorschlag)");
  await expect(entry(page, ids[3])).toHaveAttribute("data-meta", "Notiz/Frage (Vorschlag)");
  await expect(entry(page, ids[0])).not.toHaveAttribute("data-meta", /.+/);
  await expect(entry(page, ids[4])).not.toHaveAttribute("data-meta", /.+/);
  // Writing without any planning: nothing but the list is stored.
  let file = await saved(page, nativeApp, info, "ohne-planung");
  expect(file.project.forgePlan).toBeUndefined();
  expect(file.project.ideas.every((idea: Record<string, unknown>) => Object.keys(idea).sort().join() === "id,text")).toBe(true);
  expect(file.project.ideas[1].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  // An optional explicit category; "keine" can dismiss the suggestion.
  await caretEnd(page, ids[0]);
  await page.locator(".idea-actions select").selectOption("handlung");
  await expect(entry(page, ids[0])).toHaveAttribute("data-meta", "Handlung");
  await caretEnd(page, ids[3]);
  await page.locator(".idea-actions select").selectOption("keine");
  await expect(entry(page, ids[3])).not.toHaveAttribute("data-meta", /.+/);
  // Relative planning: no target, no script time needed.
  await placeByKeyboard(page, ids[0], "2 %");
  await expect(entry(page, ids[0])).toHaveAttribute("data-meta", "Handlung · Geplant bei 2 %");
  await placeByKeyboard(page, ids[2], "50 %");
  await caretEnd(page, ids[4]);
  await page.locator(".idea-actions").getByRole("button", { name: "Auf Zeitleiste platzieren …" }).click();
  await expect(page.locator('.forge .timeline-plot')).toBeFocused();
  await expect(page.locator('.plan-message')).toContainText('Vorschau');
  await expect(page.locator('.plan-message')).not.toContainText(/ca\. \d+:\d\d min/);
  await expect(page.locator('.place-form,.plan-position input')).toHaveCount(0);
  await page.keyboard.press('Escape');
  expect((await page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project.ideas)).find((e:any)=>e.id===ids[4]).plan).toBeUndefined();
  await shot(page, "01-ideenpool-gesammelt");
  // The large view: relative axis, planned points, the rest of the list filtered below.
  await forge(page, "timeline");
  await expect(page.locator(".forge .timeline-plot")).toHaveAttribute("data-relative", "true");
  await expect(page.locator(".forge .timeline-axis span")).toHaveText(["Anfang", "Mitte", "Ende"]);
  await expect(point(page, ids[0])).toBeVisible(); await expect(point(page, ids[2])).toBeVisible();
  await expect(page.locator(".forge-ideas .idea:not(.current)").filter({ hasNot: page.locator("[data-placed]") })).not.toHaveCount(0);
  for (const id of [ids[1], ids[3], ids[4]]) await expect(entry(page, id)).toBeVisible();
  // Minute planning by direct input; the relative arrangement is kept.
  await target(page).fill("45"); await target(page).press("Enter");
  await expect(page.locator(".plan-message")).toContainText("in Minuten bezogen auf 45:00 Min.");
  await expect(point(page, ids[2])).toHaveAttribute("title", /bei ca\. 22:30 min/);
  // Drag a list entry onto the graphic.
  const plot = (await page.locator(".forge .timeline-plot").boundingBox())!;
  const handle = (await entry(page, ids[1]).locator(".idea-handle").boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2); await page.mouse.down();
  await page.mouse.move(handle.x + 20, handle.y - 40, { steps: 5 });
  await page.mouse.move(plot.x + plot.width * .3, plot.y + plot.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(point(page, ids[1])).toBeVisible();
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:\d\d min/);
  // Move by pointer and by keyboard; select and edit the position directly.
  const dragged = (await point(page, ids[1]).boundingBox())!;
  await page.mouse.move(dragged.x + 6, dragged.y + dragged.height / 2); await page.mouse.down();
  await page.mouse.move(plot.x + plot.width * .4, dragged.y + dragged.height / 2, { steps: 10 }); await page.mouse.up();
  // Pointer position to minutes: allow sub-pixel rounding (±30 s at 40 % of 45 min).
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. (17:[3-5]\d|18:[0-2]\d) min/);
  await point(page, ids[1]).click();
  await expect(page.locator(".plan-detail")).toContainText("Musik: tiefes Cello-Motiv");
  await page.locator('.plan-detail').getByRole('button',{name:'Direkt verschieben …',exact:true}).click();
  const directPlot=page.locator('.forge .timeline-plot');await directPlot.press('Home');
  for(let n=0;n<72;n++)await directPlot.press('ArrowRight');await directPlot.press('Enter');
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:00 min/);
  await point(page, ids[1]).focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Shift+ArrowRight");
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 min/);
  // Undo/redo of planning stays in the idea history and never touches the script.
  const script = await page.locator(".tiptap").innerText();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:10 min/);
  await page.keyboard.press("ControlOrMeta+y");
  await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 min/);
  expect(await page.locator(".tiptap").innerText()).toBe(script);
  await shot(page, "02-zeitleiste-platziert");
  // Removing the assignment keeps the thought; deleting a thought is a different act.
  await point(page, ids[2]).click();
  await page.locator(".plan-detail").getByRole("button", { name: "Zuordnung entfernen" }).click();
  await expect(point(page, ids[2])).toHaveCount(0);
  await expect(entry(page, ids[2])).toBeVisible();
  await expect(page.locator(".plan-message")).toContainText("Der Gedanke bleibt im Ideenpool");
  file = await saved(page, nativeApp, info, "planung");
  expect(file.project.forgePlan).toEqual({ targetSeconds: 2700 });
  const byId = Object.fromEntries(file.project.ideas.map((idea: { id: string }) => [idea.id, idea]));
  expect(byId[ids[1]].plan.at).toBeCloseTo(790 / 2700, 4);
  expect(byId[ids[0]].plan.at).toBeCloseTo(.02, 5);
  expect(byId[ids[0]].category).toBe("handlung");
  expect(byId[ids[2]].plan).toBeUndefined();
  expect(byId[ids[3]].category).toBe("keine");
  expect(byId[ids[1]].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  expect(file.blocks).toEqual(expect.any(Array));
  expect(JSON.stringify(file.blocks)).not.toContain("Cello");
});

test("target time: 45 and 60 minutes transfer proportionally, relative planning is lossless, a growing script moves nothing", async ({ page, nativeApp }, info) => {
  const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700, futureSetting: { keep: true } }, ideas: [
    { id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" },
    { id: uuid(2), text: "Schluss: Das Leuchtfeuer erlischt.", plan: { at: .9 } },
    { id: uuid(3), text: "Nicht platziert" }] } };
  await start(page, placed, "ZIELZEIT");
  await forge(page, "timeline");
  await expect(target(page)).toHaveValue("45");
  await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 22:30 min/);
  await page.locator(".plan-controls").getByRole("button", { name: "60 Min." }).click();
  await expect(page.locator(".plan-message")).toContainText("proportional von 45:00 auf 60:00 Min. übertragen");
  await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 30:00 min/);
  await expect(page.locator(".forge .timeline-ends")).toContainText("Planungsziel 60:00");
  await page.locator(".plan-controls").getByRole("button", { name: "Relativ planen" }).click();
  await expect(point(page, uuid(1))).toHaveAttribute("title", /Geplant bei ca\. \d+:\d\d min/);
  await expect(target(page)).toHaveValue("");
  await page.locator(".plan-controls").getByRole("button", { name: "45 Min." }).click();
  await expect(point(page, uuid(2))).toHaveAttribute("title", /bei ca\. 40:30 min/);
  // A changed script estimate does not move a planned point at an unchanged target.
  const before = await point(page, uuid(1)).getAttribute("title");
  await page.locator("#workshop-section-0").click();
  await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End");
  await page.keyboard.type(" Noch ein ganzer weiterer Satz, damit die Schätzung der Spielzeit spürbar wächst und sich ändert.");
  await forge(page, "timeline");
  await expect(point(page, uuid(1))).toHaveAttribute("title", before!);
  // Undo of the target change belongs to the planning history.
  await target(page).focus(); await page.keyboard.press("ControlOrMeta+z");
  await expect(target(page)).toHaveValue("");
  await page.keyboard.press("ControlOrMeta+y");
  await expect(target(page)).toHaveValue("45");
  const file = await saved(page, nativeApp, info, "zielzeit");
  expect(file.project.forgePlan).toEqual({ targetSeconds: 2700, futureSetting: { keep: true } });
  expect(file.project.ideas[0]).toEqual({ id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" });
  await shot(page, "03-zielzeit");
});

test("narrative models are optional orientation on the planning target; a thought may name a model function; switching keeps everything", async ({ page }) => {
  const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 3600 }, ideas: [
    { id: uuid(1), text: "Der Anruf, der alles in Bewegung setzt", plan: { at: .11 } },
    { id: uuid(2), text: "Mitte: Der Bruder lebt", plan: { at: .5 } }] } };
  await start(page, placed, "MODELLE");
  await forge(page, "timeline");
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("plan");
  await expect(page.locator(".narrative-basis")).toContainText("Planungszielzeit: 60 Min. 00 Sek.");
  await expect(page.locator(".narrative-basis")).toContainText("keine nachgewiesenen Grenzen");
  await expect(page.locator(".narrative-marker[data-landmark='catalyst']")).toBeVisible();
  // Selecting a model anchor explains its function.
  await page.locator(".narrative-marker[data-landmark='catalyst']").click();
  await expect(page.locator(".narrative-detail")).toContainText("Catalyst:");
  // No automatic assignment from a time position.
  await point(page, uuid(1)).click();
  await expect(page.getByLabel("Modellfunktion")).toHaveValue("");
  await page.getByLabel("Modellfunktion").selectOption("catalyst");
  await expect(page.locator(".plan-detail-model")).toContainText("Eine Zeitposition allein bestätigt diese Funktion nicht.");
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("hero");
  await point(page, uuid(1)).click();
  await expect(page.getByLabel("Modellfunktion")).toHaveValue("__other");
  await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 6:36 min/);
  await expect(point(page, uuid(2))).toBeVisible();
  await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  await point(page, uuid(1)).click();
  await expect(page.getByLabel("Modellfunktion")).toHaveValue("catalyst");
  await shot(page, "04-modell");
});

test("fifty longer thoughts with crowded points stay reachable, list and time order stay independent, no inner scroll boxes", async ({ page }) => {
  const words = "Sie hört im Rauschen eine zweite Stimme, die etwas weiß, was niemand wissen kann, und der Generator setzt immer an derselben Stelle aus.";
  const many = Array.from({ length: 50 }, (_, i) => ({ id: uuid(i + 1), text: `Gedanke ${i + 1}: ${words}${i % 7 === 0 ? "\nZweite Zeile mit Musik und Atmo." : ""}`,
    ...(i % 3 === 0 ? { plan: { at: i < 18 ? .3 + i * .001 : 1 - i / 60 } } : {}) }));
  await start(page, { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: many } }, "FUENFZIG");
  await forge(page, "timeline");
  const placedIds = many.filter(item => item.plan).map(item => item.id);
  // Every placed thought is either a visible point or listed behind "+n".
  // One browser snapshot: resize/runtime updates may regroup the same points
  // between two separate reads. Never combine counts from different layouts.
  const representation=()=>page.locator('.plan-lane').evaluate(lane=>({visible:[...lane.querySelectorAll('.plan-point')].map(item=>item.getAttribute('data-idea-id')),more:[...lane.querySelectorAll('.plan-more')].reduce((sum,item)=>sum+Number(item.textContent!.slice(1)),0)}));
  await expect.poll(async()=>{const {visible,more}=await representation();return visible.length+more;}).toBe(placedIds.length);
  const {visible,more}=await representation();
  expect(visible.length + more).toBe(placedIds.length);
  if (more) {
    await page.locator(".plan-more").first().click();
    await expect(page.locator(".plan-detail li").first()).toBeVisible();
    await page.locator(".plan-detail li button").first().click();
    await expect(page.locator(".plan-detail h2")).toHaveText("Planungspunkt");
  }
  await noOverflow(page);
  // The list keeps its own order; time order differs.
  await expect(page.locator(".forge-ideas .ideas-doc")).toBeVisible();
  const listOrder = await page.locator(".forge-ideas .idea").evaluateAll(items => items.map(item => item.getAttribute("data-idea-id")));
  expect(listOrder).toEqual(many.map(item => item.id));
  expect(await page.locator(".forge .timeline-chart-scroll").evaluate(element => getComputedStyle(element).overflow)).toBe("visible");
  await shot(page, "05-fuenfzig");
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.waitForTimeout(300);
  await noOverflow(page);
  await shot(page, "06-schmal");
});

test("same thought everywhere: hide the graphic and keep writing, add a thought beside the script, show it in the planning view", async ({ page }) => {
  const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: [
    { id: uuid(1), text: "Funk in der Sturmnacht", plan: { at: .2 } }, { id: uuid(2), text: "Nicht platziert" }] } };
  await start(page, placed, "UEBERALL");
  await forge(page, "ideas");
  const compact = page.locator(".forge-compact-toggle");
  if (await compact.getAttribute("aria-pressed") !== "true") await compact.click();
  await expect(page.locator(".forge .plan-point")).toHaveCount(1);
  // Hiding the graphic keeps the caret and the text in the list.
  await caretEnd(page, uuid(1)); await page.keyboard.type(" mit Echo");
  await compact.click();
  await expect(page.locator(".forge .timeline-plot")).toBeHidden();
  await expect(doc(page)).toBeFocused();
  await page.keyboard.type(" und Rauschen");
  await expect(entry(page, uuid(1)).locator(".idea-text")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen");
  // Beside the script: the same entry with a quiet position hint.
  await page.locator("#workshop-section-0").click();
  await page.locator("#side-tab-plan").click();
  await expect(entry(page, uuid(1))).toHaveAttribute("data-meta", "Geplant bei ca. 9:00 min");
  await caretEnd(page, uuid(2)); await page.keyboard.press("Enter"); await page.keyboard.type("Neu neben dem Skript");
  await caretEnd(page, uuid(1));
  await expect(page.locator("#plan-panel .plan-show-timeline")).toHaveCount(0);await showForge(page,true);await point(page,uuid(1)).click();
  await expect(page.locator(".forge-compact-toggle")).toHaveAttribute("aria-pressed", "true");
  await expect(point(page, uuid(1))).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".plan-detail-text")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen");
  await expect(point(page, uuid(1)).locator(".plan-point-label")).toHaveText("Funk in der Sturmnacht mit Echo und Rauschen".slice(0, 39) + "…");
  await expect(page.locator(".forge-ideas .idea-text").filter({ hasText: "Neu neben dem Skript" })).toBeVisible();
  await shot(page, "07-ueberall");
  // The large view's filter never hides thoughts beside the script.
  await page.locator("#workshop-section-0").click();
  await expect(page.locator("#plan-panel .ideas")).not.toHaveAttribute("data-placed-filter", /.+/);
  for (const id of [uuid(1), uuid(2)]) await expect(entry(page, id)).toBeVisible();
});

test("existing scenes and a target below the material: everything stays visible, the target remains a mark", async ({ page }) => {
  await start(page, { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 6 }, ideas: [{ id: uuid(1), text: "Sehr früh", plan: { at: .5 } }] } }, "UEBERZIEHEN");
  await forge(page, "timeline");
  await expect(page.locator(".forge .timeline-bar")).not.toHaveCount(0);
  const end = Number(await page.locator(".forge .timeline-plot").getAttribute("data-axis-end"));
  expect(end).toBeGreaterThan(6);
  await expect(page.locator(".timeline-boundary[data-kind='plan-target']")).toHaveCount(1);
  await expect(page.locator(".forge .timeline-ends")).toContainText("Planungsziel 0:06 · Geschätztes Szenenende");
  await expect(page.locator(".forge .timeline-table tbody tr")).not.toHaveCount(0);
  await noOverflow(page);
  await shot(page, "08-ueberzogen");
});

test("cut, paste, split and delete keep placements consistent; restart, reopening and outputs keep planning out of the script", async ({ page, nativeApp }, info) => {
  const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700 }, ideas: [
    { id: uuid(1), text: "PLANUNGSIDEE Erster Funk", plan: { at: .1 } }, { id: uuid(2), text: "PLANUNGSIDEE Zweiter Teil", plan: { at: .6 } }, { id: uuid(3), text: "Dritter" }] } };
  await start(page, placed, "KONSISTENZ");
  await forge(page, "ideas");
  // Split a placed thought: the new remainder is a new, unplaced thought.
  await entry(page, uuid(2)).locator(".idea-text").click();
  await entry(page, uuid(2)).locator(".idea-text").evaluate(element => {
    const text = element.firstChild!; const range = document.createRange(); range.setStart(text, "PLANUNGSIDEE Zweiter".length); range.collapse(true);
    getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  });
  await page.keyboard.press("Enter");
  const after = await page.locator(".ideas .idea").evaluateAll(items => items.map(item => [item.getAttribute("data-idea-id"), item.hasAttribute("data-placed")]));
  expect(after).toHaveLength(4);
  expect(after[1]).toEqual([uuid(2), true]);
  expect(after[2][1]).toBe(false);
  // Deleting a whole thought removes its point as well (no orphaned reference).
  await page.keyboard.press("ControlOrMeta+z");
  await caretEnd(page, uuid(1));
  await entry(page, uuid(1)).locator(".idea-text").evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element); getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  });
  await page.waitForTimeout(100);
  await page.keyboard.press("Delete");
  await expect(entry(page, uuid(1)).locator(".idea-text")).toHaveText("");
  await page.keyboard.press("Delete");
  await expect(entry(page, uuid(1))).toHaveCount(0);
  await expect(entry(page, uuid(2)).locator(".idea-text")).toHaveText("PLANUNGSIDEE Zweiter Teil");
  await forge(page, "timeline");
  await expect(point(page, uuid(1))).toHaveCount(0);
  await expect(point(page, uuid(2))).toHaveCount(1);
  let file = await saved(page, nativeApp, info, "konsistenz");
  expect(file.project.ideas.some((idea: { id: string }) => idea.id === uuid(1))).toBe(false);
  expect(file.project.ideas.find((idea: { id: string }) => idea.id === uuid(2)).plan).toEqual({ at: .6 });
  // A regular restart restores list, target and point.
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await forge(page, "timeline");
  await expect(target(page)).toHaveValue("45");
  await expect(point(page, uuid(2))).toHaveAttribute("title", /bei ca\. 27:00 min/);
  // Reopening the saved copy brings the same planning back.
  await page.locator("#workshop-section-0").click();
  await page.locator("#file").setInputFiles({ name: "WIEDER.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await forge(page, "timeline");
  await expect(point(page, uuid(2))).toBeVisible();
  // Planning text and metadata never reach normal production outputs.
  await page.locator("#workshop-section-0").click();
  for (const [command, extension] of [["menu-pdf", "pdf"], ["fountain-export", "fountain"]]) {
    await openFileSubmenu(page, "Exportieren");
    const path = await delivered(page, nativeApp, info, `planung.${extension}`, () => page.locator("#" + command).click());
    const text = extension === "pdf" ? pdfText(path) : readFileSync(path, "utf8");
    expect(text.replace(/\s+/g, " ")).toContain("LEUCHTTURM");
    for (const word of ["PLANUNGSIDEE", "Planungsziel", "geplant bei", "Geplant bei", "forgePlan"]) expect(text).not.toContain(word);
  }
});
