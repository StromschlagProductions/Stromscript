# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: forge-planning.spec.ts >> fifty longer thoughts with crowded points stay reachable, list and time order stay independent, no inner scroll boxes
- Location: tests\forge-planning.spec.ts:259:1

# Error details

```
Error: point 0,0 inside plot 291.5–1545.5

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Test source

```ts
  1   | import { test, expect } from "./helpers/platform-test";
  2   | import type { Page, TestInfo } from "@playwright/test";
  3   | import { readFileSync, mkdirSync, existsSync } from "node:fs";
  4   | import { join } from "node:path";
  5   | import { spawnSync } from "node:child_process";
  6   | import { ensureDocument } from "./helpers/document";
  7   | import { openFileSubmenu } from "./helpers/menus";
  8   | import type { NativeApp } from "./helpers/native-app";
  9   | 
  10  | /* Story Forge planning: collect freely → arrange on a minute timeline → keep using
  11  |    the same thoughts while writing. Synthetic data only. */
  12  | const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  13  | const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  14  | const doc = (page: Page) => page.locator(".ideas-doc");
  15  | const entry = (page: Page, id: string) => page.locator(`.ideas .idea[data-idea-id="${id}"]`);
  16  | const point = (page: Page, id: string) => page.locator(`.plan-point[data-idea-id="${id}"]`);
  17  | const target = (page: Page) => page.locator(".plan-controls input");
  18  | 
  19  | async function start(page: Page, document?: object, name = "PLANPROBE") {
  20  |   await page.addInitScript(() => {
  21  |     if (sessionStorage.getItem("plan-probe-started")) return;
  22  |     sessionStorage.setItem("plan-probe-started", "1");
  23  |     localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]");
  24  |   });
  25  |   await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  26  |   if (process.env.STROM_FORGE_BUILT) {
  27  |     await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true })); });
  28  |     await page.context().setOffline(true);
  29  |   }
  30  |   await page.setViewportSize({ width: 1600, height: 1000 });
  31  |   if (document) {
  32  |     await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  33  |     await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  34  |   } else await ensureDocument(page);
  35  | }
  36  | async function forge(page: Page, view: "ideas" | "timeline") {
  37  |   await page.locator("#workshop-section-6").click();
  38  |   const switcher = page.locator(`#forge-view-${view}`);
  39  |   if (await switcher.getAttribute("aria-pressed") !== "true") await switcher.click();
  40  |   await expect(switcher).toHaveAttribute("aria-pressed", "true");
  41  | }
  42  | async function settled(page: Page) { await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 15000 }); }
  43  | async function saved(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, label: string) {
  44  |   await settled(page);
  45  |   if (nativeApp) {
  46  |     const file = info.outputPath(`${label}.stromscript`); nativeApp.dialogs([file]);
  47  |     await page.getByText("Datei", { exact: true }).click(); await page.locator("#download-copy").click();
  48  |     await expect.poll(() => { try { return JSON.parse(readFileSync(file, "utf8")).format; } catch { return ""; } }).toBe("stromscript");
  49  |     return JSON.parse(readFileSync(file, "utf8"));
  50  |   }
  51  |   await page.getByText("Datei", { exact: true }).click();
  52  |   const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
  53  |   const chunks: Buffer[] = []; for await (const chunk of (await (await pending).createReadStream())!) chunks.push(chunk as Buffer);
  54  |   return JSON.parse(Buffer.concat(chunks).toString());
  55  | }
  56  | async function delivered(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, name: string, action: () => Promise<unknown>) {
  57  |   const path = info.outputPath(name);
  58  |   if (nativeApp) { nativeApp.dialogs([path]); await action(); await expect.poll(() => existsSync(path) && readFileSync(path).length > 0).toBe(true); }
  59  |   else { const download = page.waitForEvent("download"); await action(); await (await download).saveAs(path); }
  60  |   return path;
  61  | }
  62  | const pdfText = (path: string) => {
  63  |   const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import sys,fitz;print(' '.join(p.get_text() for p in fitz.open(sys.argv[1])))", path], { encoding: "utf8" });
  64  |   expect(result.status, result.stderr).toBe(0);
  65  |   return result.stdout;
  66  | };
  67  | async function caretEnd(page: Page, id: string) {
  68  |   await entry(page, id).locator(".idea-text").click();
  69  |   await entry(page, id).locator(".idea-text").evaluate(element => {
  70  |     const range = document.createRange(); range.selectNodeContents(element); range.collapse(false);
  71  |     getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  72  |   });
  73  |   await page.waitForTimeout(100);
  74  | }
  75  | async function placeByKeyboard(page: Page, id: string, value: string) {
  76  |   await caretEnd(page, id);
  77  |   await page.locator(".idea-actions").getByRole("button", { name: /Auf Zeitleiste platzieren …|Position ändern …/ }).click();
  78  |   const field = page.locator(".place-form input");
  79  |   await expect(field).toBeFocused();
  80  |   await field.fill(value); await field.press("Enter");
  81  |   await expect(page.locator(".place-form")).toHaveCount(0);
  82  | }
  83  | const shotDir = process.env.STROM_PLAN_SHOTS;
  84  | async function shot(page: Page, name: string) {
  85  |   if (!shotDir) return;
  86  |   mkdirSync(shotDir, { recursive: true });
  87  |   await page.waitForTimeout(500);
  88  |   await page.screenshot({ path: join(shotDir, `${name}${process.env.STROM_TAURI_EXE ? "-windows" : ""}.png`), fullPage: true });
  89  | }
  90  | async function noOverflow(page: Page) {
  91  |   expect(await page.locator("#workshop-content").evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  92  |   const plot = await page.locator(".forge .timeline-plot").first().boundingBox();
  93  |   for (const box of await page.locator(".plan-point, .plan-more").evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.left, r.right]; })))
> 94  |     expect(box[0] >= plot!.x - 2 && box[1] <= plot!.x + plot!.width + 2, `point ${box} inside plot ${plot!.x}–${plot!.x + plot!.width}`).toBe(true);
      |                                                                                                                                          ^ Error: point 0,0 inside plot 291.5–1545.5
  95  | }
  96  | 
  97  | test("empty project: collect different kinds of thoughts, write without planning, then place, move, remove and undo", async ({ page, nativeApp }, info) => {
  98  |   await start(page);
  99  |   await forge(page, "ideas");
  100 |   await doc(page).click();
  101 |   for (const text of ["Cold Open: Der Funkspruch aus dem leeren Leuchtturm", "Musik: tiefes Cello-Motiv für die Stimme des Bruders", "Dialog: „Du warst nie hier oben.“", "offen: Warum geht sie allein hinauf?", "Allgemein: Weniger Erzähler, mehr Funk"])
  102 |   { await page.keyboard.type(text); await page.keyboard.press("Enter"); }
  103 |   await page.keyboard.press("Backspace");
  104 |   const ids = await page.locator(".ideas .idea").evaluateAll(items => items.map(item => item.getAttribute("data-idea-id")!));
  105 |   expect(ids).toHaveLength(5);
  106 |   // Explicit prefixes only suggest a category; the text stays untouched.
  107 |   await expect(entry(page, ids[1])).toHaveAttribute("data-meta", "Klang/Musik (Vorschlag)");
  108 |   await expect(entry(page, ids[2])).toHaveAttribute("data-meta", "Dialog (Vorschlag)");
  109 |   await expect(entry(page, ids[3])).toHaveAttribute("data-meta", "Notiz/Frage (Vorschlag)");
  110 |   await expect(entry(page, ids[0])).not.toHaveAttribute("data-meta", /.+/);
  111 |   await expect(entry(page, ids[4])).not.toHaveAttribute("data-meta", /.+/);
  112 |   // Writing without any planning: nothing but the list is stored.
  113 |   let file = await saved(page, nativeApp, info, "ohne-planung");
  114 |   expect(file.project.forgePlan).toBeUndefined();
  115 |   expect(file.project.ideas.every((idea: Record<string, unknown>) => Object.keys(idea).sort().join() === "id,text")).toBe(true);
  116 |   expect(file.project.ideas[1].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  117 |   // An optional explicit category; "keine" can dismiss the suggestion.
  118 |   await caretEnd(page, ids[0]);
  119 |   await page.locator(".idea-actions select").selectOption("handlung");
  120 |   await expect(entry(page, ids[0])).toHaveAttribute("data-meta", "Handlung");
  121 |   await caretEnd(page, ids[3]);
  122 |   await page.locator(".idea-actions select").selectOption("keine");
  123 |   await expect(entry(page, ids[3])).not.toHaveAttribute("data-meta", /.+/);
  124 |   // Relative planning: no target, no script time needed.
  125 |   await placeByKeyboard(page, ids[0], "2 %");
  126 |   await expect(entry(page, ids[0])).toHaveAttribute("data-meta", "Handlung · geplant bei 2 %");
  127 |   await placeByKeyboard(page, ids[2], "50 %");
  128 |   await caretEnd(page, ids[4]);
  129 |   await page.locator(".idea-actions").getByRole("button", { name: "Auf Zeitleiste platzieren …" }).click();
  130 |   await page.locator(".place-form input").fill("12:00"); await page.locator(".place-form input").press("Enter");
  131 |   await expect(page.locator(".place-form .plan-error")).toContainText("Ohne Zielzeit");
  132 |   await page.locator(".place-form").getByRole("button", { name: "Abbrechen" }).click();
  133 |   await shot(page, "01-ideenpool-gesammelt");
  134 |   // The large view: relative axis, planned points, the rest of the list filtered below.
  135 |   await forge(page, "timeline");
  136 |   await expect(page.locator(".forge .timeline-plot")).toHaveAttribute("data-relative", "true");
  137 |   await expect(page.locator(".forge .timeline-axis span")).toHaveText(["Anfang", "Mitte", "Ende"]);
  138 |   await expect(point(page, ids[0])).toBeVisible(); await expect(point(page, ids[2])).toBeVisible();
  139 |   await expect(page.locator(".forge-plan-ideas .idea:not(.current)").filter({ hasNot: page.locator("[data-placed]") })).not.toHaveCount(0);
  140 |   for (const id of [ids[1], ids[3], ids[4]]) await expect(entry(page, id)).toBeVisible();
  141 |   // Minute planning by direct input; the relative arrangement is kept.
  142 |   await target(page).fill("45"); await target(page).press("Enter");
  143 |   await expect(page.locator(".plan-message")).toContainText("in Minuten bezogen auf 45:00 Min.");
  144 |   await expect(point(page, ids[2])).toHaveAttribute("title", /bei ca\. 22:30 Min\./);
  145 |   // Drag a list entry onto the graphic.
  146 |   const plot = (await page.locator(".forge .timeline-plot").boundingBox())!;
  147 |   const handle = (await entry(page, ids[1]).locator(".idea-handle").boundingBox())!;
  148 |   await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2); await page.mouse.down();
  149 |   await page.mouse.move(handle.x + 20, handle.y - 40, { steps: 5 });
  150 |   await page.mouse.move(plot.x + plot.width * .3, plot.y + plot.height / 2, { steps: 12 });
  151 |   await page.mouse.up();
  152 |   await expect(point(page, ids[1])).toBeVisible();
  153 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:\d\d Min\./);
  154 |   // Move by pointer and by keyboard; select and edit the position directly.
  155 |   const dragged = (await point(page, ids[1]).boundingBox())!;
  156 |   await page.mouse.move(dragged.x + 6, dragged.y + dragged.height / 2); await page.mouse.down();
  157 |   await page.mouse.move(plot.x + plot.width * .4, dragged.y + dragged.height / 2, { steps: 10 }); await page.mouse.up();
  158 |   // Pointer position to minutes: allow sub-pixel rounding (±30 s at 40 % of 45 min).
  159 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. (17:[3-5]\d|18:[0-2]\d) Min\./);
  160 |   await point(page, ids[1]).click();
  161 |   await expect(page.locator(".plan-detail")).toContainText("Musik: tiefes Cello-Motiv");
  162 |   await page.locator(".plan-position input").fill("12:00"); await page.locator(".plan-position input").press("Enter");
  163 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:00 Min\./);
  164 |   await point(page, ids[1]).focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Shift+ArrowRight");
  165 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 Min\./);
  166 |   // Undo/redo of planning stays in the idea history and never touches the script.
  167 |   const script = await page.locator(".tiptap").innerText();
  168 |   await page.keyboard.press("ControlOrMeta+z");
  169 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:10 Min\./);
  170 |   await page.keyboard.press("ControlOrMeta+y");
  171 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 Min\./);
  172 |   expect(await page.locator(".tiptap").innerText()).toBe(script);
  173 |   await shot(page, "02-zeitleiste-platziert");
  174 |   // Removing the assignment keeps the thought; deleting a thought is a different act.
  175 |   await point(page, ids[2]).click();
  176 |   await page.locator(".plan-detail").getByRole("button", { name: "Zuordnung entfernen" }).click();
  177 |   await expect(point(page, ids[2])).toHaveCount(0);
  178 |   await expect(entry(page, ids[2])).toBeVisible();
  179 |   await expect(page.locator(".plan-message")).toContainText("Der Gedanke bleibt im Ideenpool");
  180 |   file = await saved(page, nativeApp, info, "planung");
  181 |   expect(file.project.forgePlan).toEqual({ targetSeconds: 2700 });
  182 |   const byId = Object.fromEntries(file.project.ideas.map((idea: { id: string }) => [idea.id, idea]));
  183 |   expect(byId[ids[1]].plan.at).toBeCloseTo(790 / 2700, 4);
  184 |   expect(byId[ids[0]].plan.at).toBeCloseTo(.02, 5);
  185 |   expect(byId[ids[0]].category).toBe("handlung");
  186 |   expect(byId[ids[2]].plan).toBeUndefined();
  187 |   expect(byId[ids[3]].category).toBe("keine");
  188 |   expect(byId[ids[1]].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  189 |   expect(file.blocks).toEqual(expect.any(Array));
  190 |   expect(JSON.stringify(file.blocks)).not.toContain("Cello");
  191 | });
  192 | 
  193 | test("target time: 45 and 60 minutes transfer proportionally, relative planning is lossless, a growing script moves nothing", async ({ page, nativeApp }, info) => {
  194 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700, futureSetting: { keep: true } }, ideas: [
```