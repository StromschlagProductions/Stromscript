# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: story-forge-ideas.spec.ts >> script and plan keep separate undo; plan text never reaches the script, PDF, Fountain or reports
- Location: tests\story-forge-ideas.spec.ts:299:1

# Error details

```
Error: Traceback (most recent call last):
  File "<string>", line 1, in <module>
ModuleNotFoundError: No module named 'fitz'


expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
```

# Test source

```ts
  9   | 
  10  | /* Story Forge idea list and "Ideenpool". Synthetic data only. */
  11  | const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  12  | const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  13  | const ideas = (page: Page) => page.locator(".ideas .idea");
  14  | const doc = (page: Page) => page.locator(".ideas-doc");
  15  | 
  16  | async function start(page: Page, document?: object, name = "IDEENPROBE") {
  17  |   await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  18  |   await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  19  |   if (process.env.STROM_FORGE_BUILT) {
  20  |     await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange",resolve,{once:true})); });
  21  |     await page.context().setOffline(true);
  22  |   }
  23  |   await page.setViewportSize({ width: 1600, height: 1000 });
  24  |   if (document) {
  25  |     await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
  26  |     await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  27  |   } else await ensureDocument(page);
  28  | }
  29  | async function plan(page: Page) {
  30  |   await page.locator("#side-tab-plan").click();
  31  |   await expect(page.locator("#plan-panel")).toBeVisible();
  32  | }
  33  | /** Visible entry texts; a line break inside an entry is \n. */
  34  | const texts = (page: Page) => page.locator(".ideas .idea .idea-text").evaluateAll(elements => elements.map(element => {
  35  |   let text = "";
  36  |   const walk = (node: Node) => node.childNodes.forEach(child => {
  37  |     if (child.nodeType === Node.TEXT_NODE) text += child.textContent;
  38  |     else if (child.nodeName === "BR" && !(child as Element).classList.contains("ProseMirror-trailingBreak")) text += "\n";
  39  |     else walk(child);
  40  |   });
  41  |   walk(element);
  42  |   return text;
  43  | }));
  44  | const ids = (page: Page) => ideas(page).evaluateAll(elements => elements.map(element => element.getAttribute("data-idea-id")!));
  45  | async function settled(page: Page) {
  46  |   await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 15000 });
  47  | }
  48  | /** The stored project file, through the existing "save copy" path. */
  49  | async function saved(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, label = "kopie") {
  50  |   await settled(page);
  51  |   if (nativeApp) {
  52  |     const target = info.outputPath(`${label}.stromscript`); nativeApp.dialogs([target]);
  53  |     await page.getByText("Datei", { exact: true }).click(); await page.locator("#download-copy").click();
  54  |     await expect.poll(() => { try { return JSON.parse(readFileSync(target, "utf8")).format; } catch { return ""; } }).toBe("stromscript");
  55  |     return JSON.parse(readFileSync(target, "utf8"));
  56  |   }
  57  |   await page.getByText("Datei", { exact: true }).click();
  58  |   const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
  59  |   const chunks: Buffer[] = []; for await (const chunk of (await (await pending).createReadStream())!) chunks.push(chunk as Buffer);
  60  |   return JSON.parse(Buffer.concat(chunks).toString());
  61  | }
  62  | async function clipboard(page: Page, type: "copy" | "cut") {
  63  |   // Like a real Ctrl+C: the editor has taken over the latest DOM selection.
  64  |   await page.waitForTimeout(100);
  65  |   return doc(page).evaluate((element, type) => {
  66  |     const data = new DataTransfer();
  67  |     element.dispatchEvent(new ClipboardEvent(type, { clipboardData: data, bubbles: true, cancelable: true }));
  68  |     return { html: data.getData("text/html"), text: data.getData("text/plain") };
  69  |   }, type);
  70  | }
  71  | async function paste(page: Page, value: { html?: string; text?: string }) {
  72  |   await page.waitForTimeout(100);
  73  |   await doc(page).evaluate((element, value) => {
  74  |     const data = new DataTransfer();
  75  |     if (value.html) data.setData("text/html", value.html);
  76  |     if (value.text !== undefined) data.setData("text/plain", value.text);
  77  |     element.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  78  |   }, value);
  79  | }
  80  | /** Click into an entry and put the caret at its very start or end (Home/End
  81  |  * alone go to the visual line edge of a wrapped entry, as in any editor). */
  82  | async function caretIn(page: Page, index: number, where: "Home" | "End" = "End") {
  83  |   await ideas(page).nth(index).locator(".idea-text").click();
  84  |   await ideas(page).nth(index).locator(".idea-text").evaluate((element, where) => {
  85  |     const range = document.createRange();
  86  |     range.selectNodeContents(element);
  87  |     range.collapse(where === "Home");
  88  |     getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  89  |   }, where);
  90  |   await page.waitForTimeout(100);
  91  | }
  92  | async function shot(page: Page, name: string) {
  93  |   const dir = process.env.STROM_FORGE_SHOTS;
  94  |   if (!dir) return;
  95  |   mkdirSync(dir, { recursive: true });
  96  |   await page.waitForTimeout(600);
  97  |   await page.screenshot({ path: join(dir, `${name}.png`) });
  98  | }
  99  | async function delivered(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, name: string, action: () => Promise<unknown>) {
  100 |   const path = info.outputPath(name);
  101 |   if (nativeApp) {
  102 |     nativeApp.dialogs([path]); await action();
  103 |     await expect.poll(() => existsSync(path) && readFileSync(path).length > 0).toBe(true);
  104 |   } else { const download = page.waitForEvent("download"); await action(); await (await download).saveAs(path); }
  105 |   return path;
  106 | }
  107 | const pdfText = (path: string) => {
  108 |   const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import sys,fitz;print(' '.join(p.get_text() for p in fitz.open(sys.argv[1])))", path], { encoding: "utf8" });
> 109 |   expect(result.status, result.stderr).toBe(0);
      |                                        ^ Error: Traceback (most recent call last):
  110 |   return result.stdout;
  111 | };
  112 | 
  113 | test("empty project: write, split, join, line break and reorder keep identities; only planning data changes", async ({ page, nativeApp }, info) => {
  114 |   await start(page);
  115 |   await plan(page);
  116 |   await expect(ideas(page)).toHaveCount(1);
  117 |   await expect(ideas(page).first()).toHaveAttribute("data-placeholder", "Ersten Gedanken schreiben …");
  118 |   await doc(page).click();
  119 |   await page.keyboard.type("Erster Gedanke");
  120 |   await page.keyboard.press("Enter"); await page.keyboard.type("Zweiter");
  121 |   await page.keyboard.press("Shift+Enter"); await page.keyboard.type("zweite Zeile");
  122 |   await page.keyboard.press("Enter"); await page.keyboard.type("Dritter");
  123 |   expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  124 |   const [first, second, third] = await ids(page);
  125 |   expect(new Set([first, second, third]).size).toBe(3);
  126 |   // Backspace at the start joins with the previous entry, which keeps its identity.
  127 |   await page.keyboard.press("Home"); await page.keyboard.press("Backspace");
  128 |   expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite ZeileDritter"]);
  129 |   expect(await ids(page)).toEqual([first, second]);
  130 |   // Enter at the cursor splits again; the first part keeps the identity, the rest is new.
  131 |   await page.keyboard.press("Enter");
  132 |   expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  133 |   const split = await ids(page);
  134 |   expect(split.slice(0, 2)).toEqual([first, second]); expect(split[2]).not.toBe(third); expect(split[2]).not.toBe(second);
  135 |   // Delete at the end joins with the following entry.
  136 |   await caretIn(page, 0, "End"); await page.keyboard.press("Delete");
  137 |   expect(await texts(page)).toEqual(["Erster GedankeZweiter\nzweite Zeile", "Dritter"]);
  138 |   await page.keyboard.press("ControlOrMeta+z");
  139 |   expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  140 |   // Alt+Up/Down move the current entry with its identity.
  141 |   await caretIn(page, 0); await page.keyboard.press("Alt+ArrowDown");
  142 |   expect(await texts(page)).toEqual(["Zweiter\nzweite Zeile", "Erster Gedanke", "Dritter"]);
  143 |   await page.keyboard.press("Alt+ArrowDown");
  144 |   expect(await ids(page)).toEqual([second, split[2], first]);
  145 |   await page.keyboard.type(" (verschoben)");
  146 |   expect((await texts(page))[2]).toBe("Erster Gedanke (verschoben)");
  147 |   // Pointer drag on the subtle handle moves an entry as well.
  148 |   const handle = ideas(page).nth(2).locator(".idea-handle"), target = ideas(page).nth(0);
  149 |   const from = (await handle.boundingBox())!, to = (await target.boundingBox())!;
  150 |   await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down();
  151 |   await page.mouse.move(from.x + 4, from.y - 20, { steps: 4 }); await page.mouse.move(to.x + 10, to.y + 3, { steps: 8 }); await page.mouse.up();
  152 |   expect(await ids(page)).toEqual([first, second, split[2]]);
  153 |   // The script stays untouched; the native project file carries the list.
  154 |   await expect(page.locator(".tiptap")).toHaveText("");
  155 |   const file = await saved(page, nativeApp, info);
  156 |   expect(file.blocks).toHaveLength(1); expect(file.blocks[0].runs.map((r: unknown[]) => r[0]).join("")).toBe("");
  157 |   expect(file.project.ideas).toEqual([
  158 |     { id: first, text: "Erster Gedanke (verschoben)" }, { id: second, text: "Zweiter\nzweite Zeile" }, { id: split[2], text: "Dritter" }]);
  159 |   // Restart: the same list continues.
  160 |   await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  161 |   await expect(page.locator("#plan-panel")).toBeVisible();
  162 |   expect(await ids(page)).toEqual([first, second, split[2]]);
  163 |   expect(await texts(page)).toEqual(["Erster Gedanke (verschoben)", "Zweiter\nzweite Zeile", "Dritter"]);
  164 | });
  165 | 
  166 | test("copies get new identities; cut and paste moves whole entries with theirs; plain text becomes entries", async ({ page }) => {
  167 |   test.skip(!!process.env.STROM_TAURI_EXE, "Clipboard events are identical in the shared editor; covered in the browsers.");
  168 |   await start(page); await plan(page);
  169 |   await doc(page).click();
  170 |   for (const [i, word] of ["Alpha", "Beta", "Gamma", "Delta"].entries()) { if (i) await page.keyboard.press("Enter"); await page.keyboard.type(word); }
  171 |   const original = await ids(page);
  172 |   // Select Beta..Gamma completely and copy.
  173 |   await caretIn(page, 1, "Home"); await page.keyboard.press("Shift+ArrowDown"); await page.keyboard.press("Shift+End");
  174 |   const copied = await clipboard(page, "copy");
  175 |   expect(copied.html).toContain("data-idea-id");
  176 |   await caretIn(page, 3, "End"); await paste(page, copied);
  177 |   expect(await texts(page)).toEqual(["Alpha", "Beta", "Gamma", "Delta", "Beta", "Gamma"]);
  178 |   const afterCopy = await ids(page);
  179 |   expect(afterCopy.slice(0, 4)).toEqual(original);
  180 |   expect(new Set(afterCopy).size).toBe(6);
  181 |   // Cut Beta..Gamma (originals) and paste them after the copies: identities move along.
  182 |   await caretIn(page, 1, "Home"); await page.keyboard.press("Shift+ArrowDown"); await page.keyboard.press("Shift+End");
  183 |   const cut = await clipboard(page, "cut");
  184 |   expect(await texts(page)).toEqual(["Alpha", "Delta", "Beta", "Gamma"]);
  185 |   await caretIn(page, 3, "End"); await paste(page, cut);
  186 |   expect(await texts(page)).toEqual(["Alpha", "Delta", "Beta", "Gamma", "Beta", "Gamma"]);
  187 |   expect((await ids(page)).slice(4)).toEqual([original[1], original[2]]);
  188 |   // Text from another application: one entry per line; an empty entry is filled.
  189 |   await page.locator(".ideas-next").click();
  190 |   await paste(page, { text: "Eins\r\nZwei\nDrei" });
  191 |   expect((await texts(page)).slice(6)).toEqual(["Eins", "Zwei", "Drei"]);
  192 |   expect(new Set(await ids(page)).size).toBe(9);
  193 |   // Part of an entry is ordinary text and is pasted into the target entry.
  194 |   await caretIn(page, 0, "End"); for (let i = 0; i < 3; i++) await page.keyboard.press("Shift+ArrowLeft");
  195 |   const part = await clipboard(page, "copy");
  196 |   expect(part.text).toBe("pha");
  197 |   await caretIn(page, 1, "End"); await paste(page, part);
  198 |   expect((await texts(page))[1]).toBe("Deltapha");
  199 |   expect(await ideas(page).count()).toBe(9);
  200 |   // The complete text of one entry is that entry: Ctrl+X / Ctrl+V moves it with its identity.
  201 |   const before = await ids(page);
  202 |   await caretIn(page, 0, "End"); await page.keyboard.press("Shift+Home");
  203 |   const single = await clipboard(page, "cut");
  204 |   expect(await texts(page)).toEqual(["Deltapha", "Beta", "Gamma", "Beta", "Gamma", "Eins", "Zwei", "Drei"]);
  205 |   await caretIn(page, 7, "End"); await paste(page, single);
  206 |   expect((await texts(page)).at(-1)).toBe("Alpha");
  207 |   expect((await ids(page)).at(-1)).toBe(before[0]);
  208 | });
  209 | 
```