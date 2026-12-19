# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: forge-planning.spec.ts >> empty project: collect different kinds of thoughts, write without planning, then place, move, remove and undo
- Location: tests/forge-planning.spec.ts:97:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('.plan-point[data-idea-id="1a4a9bc9-2628-47f6-b73e-a7aae6577ac5"]')
Expected pattern: /bei ca\. 18:\d\d Min\./
Received string:  "Musik: tiefes Cello-Motiv für die Stimme des Bruders · Geplant bei ca. 17:59 Min."
Timeout: 5000ms

Call log:
  - Expect "toHaveAttribute" locator('.plan-point[data-idea-id="1a4a9bc9-2628-47f6-b73e-a7aae6577ac5"]') with timeout 5000ms
  - waiting for locator('.plan-point[data-idea-id="1a4a9bc9-2628-47f6-b73e-a7aae6577ac5"]')
    14 × locator resolved to <button data-row="0" type="button" class="plan-point" aria-pressed="true" data-dragged="true" data-category="klang" data-idea-id="1a4a9bc9-2628-47f6-b73e-a7aae6577ac5" title="Musik: tiefes Cello-Motiv für die Stimme des Bruders · Geplant bei ca. 17:59 Min." aria-label="Planungspunkt: Musik: tiefes Cello-Motiv für die Stimme des Bruders. Geplant bei ca. 17:59 Min..">…</button>
       - unexpected value "Musik: tiefes Cello-Motiv für die Stimme des Bruders · Geplant bei ca. 17:59 Min."

```

```yaml
- 'button "Planungspunkt: Musik: tiefes Cello-Motiv für die Stimme des Bruders. Geplant bei ca. 17:59 Min.." [pressed]': "Musik: tiefes Cello-Motiv für die Stimm…"
```

# Test source

```ts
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
  94  |     expect(box[0] >= plot!.x - 2 && box[1] <= plot!.x + plot!.width + 2, `point ${box} inside plot ${plot!.x}–${plot!.x + plot!.width}`).toBe(true);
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
  153 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:3\d Min\./);
  154 |   // Move by pointer and by keyboard; select and edit the position directly.
  155 |   const dragged = (await point(page, ids[1]).boundingBox())!;
  156 |   await page.mouse.move(dragged.x + 6, dragged.y + dragged.height / 2); await page.mouse.down();
  157 |   await page.mouse.move(plot.x + plot.width * .4, dragged.y + dragged.height / 2, { steps: 10 }); await page.mouse.up();
> 158 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 18:\d\d Min\./);
      |                                     ^ Error: expect(locator).toHaveAttribute(expected) failed
  159 |   await point(page, ids[1]).click();
  160 |   await expect(page.locator(".plan-detail")).toContainText("Musik: tiefes Cello-Motiv");
  161 |   await page.locator(".plan-position input").fill("12:00"); await page.locator(".plan-position input").press("Enter");
  162 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:00 Min\./);
  163 |   await point(page, ids[1]).focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Shift+ArrowRight");
  164 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 Min\./);
  165 |   // Undo/redo of planning stays in the idea history and never touches the script.
  166 |   const script = await page.locator(".tiptap").innerText();
  167 |   await page.keyboard.press("ControlOrMeta+z");
  168 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 12:10 Min\./);
  169 |   await page.keyboard.press("ControlOrMeta+y");
  170 |   await expect(point(page, ids[1])).toHaveAttribute("title", /bei ca\. 13:10 Min\./);
  171 |   expect(await page.locator(".tiptap").innerText()).toBe(script);
  172 |   await shot(page, "02-zeitleiste-platziert");
  173 |   // Removing the assignment keeps the thought; deleting a thought is a different act.
  174 |   await point(page, ids[2]).click();
  175 |   await page.locator(".plan-detail").getByRole("button", { name: "Zuordnung entfernen" }).click();
  176 |   await expect(point(page, ids[2])).toHaveCount(0);
  177 |   await expect(entry(page, ids[2])).toBeVisible();
  178 |   await expect(page.locator(".plan-message")).toContainText("Der Gedanke bleibt im Ideenpool");
  179 |   file = await saved(page, nativeApp, info, "planung");
  180 |   expect(file.project.forgePlan).toEqual({ targetSeconds: 2700 });
  181 |   const byId = Object.fromEntries(file.project.ideas.map((idea: { id: string }) => [idea.id, idea]));
  182 |   expect(byId[ids[1]].plan.at).toBeCloseTo(790 / 2700, 4);
  183 |   expect(byId[ids[0]].plan.at).toBeCloseTo(.02, 5);
  184 |   expect(byId[ids[0]].category).toBe("handlung");
  185 |   expect(byId[ids[2]].plan).toBeUndefined();
  186 |   expect(byId[ids[3]].category).toBe("keine");
  187 |   expect(byId[ids[1]].text).toBe("Musik: tiefes Cello-Motiv für die Stimme des Bruders");
  188 |   expect(file.blocks).toEqual(expect.any(Array));
  189 |   expect(JSON.stringify(file.blocks)).not.toContain("Cello");
  190 | });
  191 | 
  192 | test("target time: 45 and 60 minutes transfer proportionally, relative planning is lossless, a growing script moves nothing", async ({ page, nativeApp }, info) => {
  193 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 2700, futureSetting: { keep: true } }, ideas: [
  194 |     { id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" },
  195 |     { id: uuid(2), text: "Schluss: Das Leuchtfeuer erlischt.", plan: { at: .9 } },
  196 |     { id: uuid(3), text: "Nicht platziert" }] } };
  197 |   await start(page, placed, "ZIELZEIT");
  198 |   await forge(page, "timeline");
  199 |   await expect(target(page)).toHaveValue("45");
  200 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 22:30 Min\./);
  201 |   await page.locator(".plan-controls").getByRole("button", { name: "60 Min." }).click();
  202 |   await expect(page.locator(".plan-message")).toContainText("proportional von 45:00 auf 60:00 Min. übertragen");
  203 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 30:00 Min\./);
  204 |   await expect(page.locator(".forge .timeline-ends")).toContainText("Planungsziel 60:00");
  205 |   await page.locator(".plan-controls").getByRole("button", { name: "Relativ planen" }).click();
  206 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei 50 % der Gesamtlänge/);
  207 |   await expect(target(page)).toHaveValue("");
  208 |   await page.locator(".plan-controls").getByRole("button", { name: "45 Min." }).click();
  209 |   await expect(point(page, uuid(2))).toHaveAttribute("title", /bei ca\. 40:30 Min\./);
  210 |   // A changed script estimate does not move a planned point at an unchanged target.
  211 |   const before = await point(page, uuid(1)).getAttribute("title");
  212 |   await page.locator("#workshop-section-0").click();
  213 |   await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End");
  214 |   await page.keyboard.type(" Noch ein ganzer weiterer Satz, damit die Schätzung der Spielzeit spürbar wächst und sich ändert.");
  215 |   await forge(page, "timeline");
  216 |   await expect(point(page, uuid(1))).toHaveAttribute("title", before!);
  217 |   // Undo of the target change belongs to the planning history.
  218 |   await target(page).focus(); await page.keyboard.press("ControlOrMeta+z");
  219 |   await expect(target(page)).toHaveValue("");
  220 |   await page.keyboard.press("ControlOrMeta+y");
  221 |   await expect(target(page)).toHaveValue("45");
  222 |   const file = await saved(page, nativeApp, info, "zielzeit");
  223 |   expect(file.project.forgePlan).toEqual({ targetSeconds: 2700, futureSetting: { keep: true } });
  224 |   expect(file.project.ideas[0]).toEqual({ id: uuid(1), text: "Wendepunkt: Das Tonband läuft rückwärts.", plan: { at: .5 }, futureField: "bleibt" });
  225 |   await shot(page, "03-zielzeit");
  226 | });
  227 | 
  228 | test("narrative models are optional orientation on the planning target; a thought may name a model function; switching keeps everything", async ({ page }) => {
  229 |   const placed = { ...studio, project: { ...studio.project, forgePlan: { targetSeconds: 3600 }, ideas: [
  230 |     { id: uuid(1), text: "Der Anruf, der alles in Bewegung setzt", plan: { at: .11 } },
  231 |     { id: uuid(2), text: "Mitte: Der Bruder lebt", plan: { at: .5 } }] } };
  232 |   await start(page, placed, "MODELLE");
  233 |   await forge(page, "timeline");
  234 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  235 |   await page.getByLabel("Modell-Zeitbasis", { exact: true }).selectOption("plan");
  236 |   await expect(page.locator(".narrative-basis")).toContainText("Planungszielzeit: 60 Min. 00 Sek.");
  237 |   await expect(page.locator(".narrative-basis")).toContainText("keine nachgewiesenen Grenzen");
  238 |   await expect(page.locator(".narrative-marker[data-landmark='catalyst']")).toBeVisible();
  239 |   // Selecting a model anchor explains its function.
  240 |   await page.locator(".narrative-marker[data-landmark='catalyst']").click();
  241 |   await expect(page.locator(".narrative-detail")).toContainText("Catalyst:");
  242 |   // No automatic assignment from a time position.
  243 |   await point(page, uuid(1)).click();
  244 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("");
  245 |   await page.getByLabel("Modellfunktion").selectOption("catalyst");
  246 |   await expect(page.locator(".plan-detail-model")).toContainText("Eine Zeitposition allein bestätigt diese Funktion nicht.");
  247 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("hero");
  248 |   await point(page, uuid(1)).click();
  249 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("__other");
  250 |   await expect(point(page, uuid(1))).toHaveAttribute("title", /bei ca\. 6:36 Min\./);
  251 |   await expect(point(page, uuid(2))).toBeVisible();
  252 |   await page.getByLabel("Erzählmodell", { exact: true }).selectOption("save-cat");
  253 |   await point(page, uuid(1)).click();
  254 |   await expect(page.getByLabel("Modellfunktion")).toHaveValue("catalyst");
  255 |   await shot(page, "04-modell");
  256 | });
  257 | 
  258 | test("fifty longer thoughts with crowded points stay reachable, list and time order stay independent, no inner scroll boxes", async ({ page }) => {
```