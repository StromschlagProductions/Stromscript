import { selectLayoutProfile } from "./helpers/menus";
import { test, expect } from "./helpers/platform-test";
import type { Page, TestInfo } from "@playwright/test";
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ensureDocument } from "./helpers/document";
import { openFileSubmenu } from "./helpers/menus";
import type { NativeApp } from "./helpers/native-app";

/* Story Forge idea list and "Ideenpool". Synthetic data only. */
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
const ideas = (page: Page) => page.locator(".ideas .idea");
const doc = (page: Page) => page.locator(".ideas-doc");

async function start(page: Page, document?: object, name = "IDEENPROBE") {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_FORGE_BUILT) {
    await page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange",resolve,{once:true})); });
    await page.context().setOffline(true);
  }
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (document) {
    await page.locator("#file").setInputFiles({ name: `${name}.stromscript`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(document)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  } else await ensureDocument(page);
}
async function plan(page: Page) {
  await page.locator("#side-tab-plan").click();
  await expect(page.locator("#plan-panel")).toBeVisible();
}
/** Visible entry texts; a line break inside an entry is \n. */
const texts = (page: Page) => page.locator(".ideas .idea .idea-text").evaluateAll(elements => elements.map(element => {
  let text = "";
  const walk = (node: Node) => node.childNodes.forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) text += child.textContent;
    else if (child.nodeName === "BR" && !(child as Element).classList.contains("ProseMirror-trailingBreak")) text += "\n";
    else walk(child);
  });
  walk(element);
  return text;
}));
const ids = (page: Page) => ideas(page).evaluateAll(elements => elements.map(element => element.getAttribute("data-idea-id")!));
async function settled(page: Page) {
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 15000 });
}
/** The stored project file, through the existing "save copy" path. */
async function saved(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, label = "kopie") {
  await settled(page);
  if (nativeApp) {
    const target = info.outputPath(`${label}.stromscript`); nativeApp.dialogs([target]);
    await page.getByText("Datei", { exact: true }).click(); await page.locator("#download-copy").click();
    await expect.poll(() => { try { return JSON.parse(readFileSync(target, "utf8")).format; } catch { return ""; } }).toBe("stromscript");
    return JSON.parse(readFileSync(target, "utf8"));
  }
  await page.getByText("Datei", { exact: true }).click();
  const pending = page.waitForEvent("download"); await page.locator("#download-copy").click();
  const chunks: Buffer[] = []; for await (const chunk of (await (await pending).createReadStream())!) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function clipboard(page: Page, type: "copy" | "cut") {
  // Like a real Ctrl+C: the editor has taken over the latest DOM selection.
  await page.waitForTimeout(100);
  return doc(page).evaluate((element, type) => {
    const data = new DataTransfer();
    element.dispatchEvent(new ClipboardEvent(type, { clipboardData: data, bubbles: true, cancelable: true }));
    return { html: data.getData("text/html"), text: data.getData("text/plain") };
  }, type);
}
async function paste(page: Page, value: { html?: string; text?: string }) {
  await page.waitForTimeout(100);
  await doc(page).evaluate((element, value) => {
    const data = new DataTransfer();
    if (value.html) data.setData("text/html", value.html);
    if (value.text !== undefined) data.setData("text/plain", value.text);
    element.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, value);
}
/** Click into an entry and put the caret at its very start or end (Home/End
 * alone go to the visual line edge of a wrapped entry, as in any editor). */
async function caretIn(page: Page, index: number, where: "Home" | "End" = "End") {
  await ideas(page).nth(index).locator(".idea-text").click();
  await ideas(page).nth(index).locator(".idea-text").evaluate((element, where) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    range.collapse(where === "Home");
    getSelection()!.removeAllRanges(); getSelection()!.addRange(range);
  }, where);
  await page.waitForTimeout(100);
}
async function shot(page: Page, name: string) {
  const dir = process.env.STROM_FORGE_SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(dir, `${name}.png`) });
}
async function delivered(page: Page, nativeApp: NativeApp | undefined, info: TestInfo, name: string, action: () => Promise<unknown>) {
  const path = info.outputPath(name);
  if (nativeApp) {
    nativeApp.dialogs([path]); await action();
    await expect.poll(() => existsSync(path) && readFileSync(path).length > 0).toBe(true);
  } else { const download = page.waitForEvent("download"); await action(); await (await download).saveAs(path); }
  return path;
}
const pdfText = (path: string) => {
  const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import sys,fitz;print(' '.join(p.get_text() for p in fitz.open(sys.argv[1])))", path], { encoding: "utf8" });
  expect(result.status, result.stderr).toBe(0);
  return result.stdout;
};

test("empty project: write, split, join, line break and reorder keep identities; only planning data changes", async ({ page, nativeApp }, info) => {
  await start(page);
  await plan(page);
  await expect(ideas(page)).toHaveCount(1);
  await expect(ideas(page).first()).toHaveAttribute("data-placeholder", "Ersten Gedanken schreiben …");
  await doc(page).click();
  await page.keyboard.type("Erster Gedanke");
  await page.keyboard.press("Enter"); await page.keyboard.type("Zweiter");
  await page.keyboard.press("Shift+Enter"); await page.keyboard.type("zweite Zeile");
  await page.keyboard.press("Enter"); await page.keyboard.type("Dritter");
  expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  const [first, second, third] = await ids(page);
  expect(new Set([first, second, third]).size).toBe(3);
  // Backspace at the start joins with the previous entry, which keeps its identity.
  await page.keyboard.press("Home"); await page.keyboard.press("Backspace");
  expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite ZeileDritter"]);
  expect(await ids(page)).toEqual([first, second]);
  // Enter at the cursor splits again; the first part keeps the identity, the rest is new.
  await page.keyboard.press("Enter");
  expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  const split = await ids(page);
  expect(split.slice(0, 2)).toEqual([first, second]); expect(split[2]).not.toBe(third); expect(split[2]).not.toBe(second);
  // Delete at the end joins with the following entry.
  await caretIn(page, 0, "End"); await page.keyboard.press("Delete");
  expect(await texts(page)).toEqual(["Erster GedankeZweiter\nzweite Zeile", "Dritter"]);
  await page.keyboard.press("ControlOrMeta+z");
  expect(await texts(page)).toEqual(["Erster Gedanke", "Zweiter\nzweite Zeile", "Dritter"]);
  // Alt+Up/Down move the current entry with its identity.
  await caretIn(page, 0); await page.keyboard.press("Alt+ArrowDown");
  expect(await texts(page)).toEqual(["Zweiter\nzweite Zeile", "Erster Gedanke", "Dritter"]);
  await page.keyboard.press("Alt+ArrowDown");
  expect(await ids(page)).toEqual([second, split[2], first]);
  await page.keyboard.type(" (verschoben)");
  expect((await texts(page))[2]).toBe("Erster Gedanke (verschoben)");
  // Pointer drag on the subtle handle moves an entry as well.
  const handle = ideas(page).nth(2).locator(".idea-handle"), target = ideas(page).nth(0);
  const from = (await handle.boundingBox())!, to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down();
  await page.mouse.move(from.x + 4, from.y - 20, { steps: 4 }); await page.mouse.move(to.x + 10, to.y + 3, { steps: 8 }); await page.mouse.up();
  expect(await ids(page)).toEqual([first, second, split[2]]);
  // The script stays untouched; the native project file carries the list.
  await expect(page.locator(".tiptap")).toHaveText("");
  const file = await saved(page, nativeApp, info);
  expect(file.blocks).toHaveLength(1); expect(file.blocks[0].runs.map((r: unknown[]) => r[0]).join("")).toBe("");
  expect(file.project.ideas).toEqual([
    { id: first, text: "Erster Gedanke (verschoben)" }, { id: second, text: "Zweiter\nzweite Zeile" }, { id: split[2], text: "Dritter" }]);
  // Restart: the same list continues.
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.locator("#plan-panel")).toBeVisible();
  expect(await ids(page)).toEqual([first, second, split[2]]);
  expect(await texts(page)).toEqual(["Erster Gedanke (verschoben)", "Zweiter\nzweite Zeile", "Dritter"]);
});

test("copies get new identities; cut and paste moves whole entries with theirs; plain text becomes entries", async ({ page }) => {
  test.skip(!!process.env.STROM_TAURI_EXE, "Clipboard events are identical in the shared editor; covered in the browsers.");
  await start(page); await plan(page);
  await doc(page).click();
  for (const [i, word] of ["Alpha", "Beta", "Gamma", "Delta"].entries()) { if (i) await page.keyboard.press("Enter"); await page.keyboard.type(word); }
  const original = await ids(page);
  // Select Beta..Gamma completely and copy.
  await caretIn(page, 1, "Home"); await page.keyboard.press("Shift+ArrowDown"); await page.keyboard.press("Shift+End");
  const copied = await clipboard(page, "copy");
  expect(copied.html).toContain("data-idea-id");
  await caretIn(page, 3, "End"); await paste(page, copied);
  expect(await texts(page)).toEqual(["Alpha", "Beta", "Gamma", "Delta", "Beta", "Gamma"]);
  const afterCopy = await ids(page);
  expect(afterCopy.slice(0, 4)).toEqual(original);
  expect(new Set(afterCopy).size).toBe(6);
  // Cut Beta..Gamma (originals) and paste them after the copies: identities move along.
  await caretIn(page, 1, "Home"); await page.keyboard.press("Shift+ArrowDown"); await page.keyboard.press("Shift+End");
  const cut = await clipboard(page, "cut");
  expect(await texts(page)).toEqual(["Alpha", "Delta", "Beta", "Gamma"]);
  await caretIn(page, 3, "End"); await paste(page, cut);
  expect(await texts(page)).toEqual(["Alpha", "Delta", "Beta", "Gamma", "Beta", "Gamma"]);
  expect((await ids(page)).slice(4)).toEqual([original[1], original[2]]);
  // Text from another application: one entry per line; an empty entry is filled.
  await page.locator(".ideas-next").click();
  await paste(page, { text: "Eins\r\nZwei\nDrei" });
  expect((await texts(page)).slice(6)).toEqual(["Eins", "Zwei", "Drei"]);
  expect(new Set(await ids(page)).size).toBe(9);
  // Part of an entry is ordinary text and is pasted into the target entry.
  await caretIn(page, 0, "End"); for (let i = 0; i < 3; i++) await page.keyboard.press("Shift+ArrowLeft");
  const part = await clipboard(page, "copy");
  expect(part.text).toBe("pha");
  await caretIn(page, 1, "End"); await paste(page, part);
  expect((await texts(page))[1]).toBe("Deltapha");
  expect(await ideas(page).count()).toBe(9);
  // The complete text of one entry is that entry: Ctrl+X / Ctrl+V moves it with its identity.
  const before = await ids(page);
  await caretIn(page, 0, "End"); await page.keyboard.press("Shift+Home");
  const single = await clipboard(page, "cut");
  expect(await texts(page)).toEqual(["Deltapha", "Beta", "Gamma", "Beta", "Gamma", "Eins", "Zwei", "Drei"]);
  await caretIn(page, 7, "End"); await paste(page, single);
  expect((await texts(page)).at(-1)).toBe("Alpha");
  expect((await ids(page)).at(-1)).toBe(before[0]);
});

test("fifty longer entries: short view shows one line, the current entry opens, keyboard and selection keep working; unknown data stays", async ({ page, nativeApp }, info) => {
  const lorem = "Eine synthetische Beobachtung über Lieferwagen, Kühlaggregate und nächtliche Funksprüche";
  const entries = Array.from({ length: 50 }, (_, i) => ({ id: uuid(9000 + i),
    text: `${String(i + 1).padStart(2, "0")} ${lorem.slice(0, 20 + (i * 7) % 70)}${i % 5 === 0 ? "\nzweite Zeile mit Zusatz" : ""}${i % 7 === 0 ? " " + lorem : ""}`,
    ...(i === 3 ? { zukunft: { behalten: true } } : {}) }));
  const fixture = structuredClone(studio);
  fixture.project = { ...fixture.project, ideas: entries, kuenftigesFeld: { wert: 42 } };
  await start(page, fixture, "FUENFZIG");
  await plan(page);
  await expect(ideas(page)).toHaveCount(50);
  expect(await ids(page)).toEqual(entries.map(e => e.id));
  const heights = () => page.locator(".ideas .idea .idea-text").evaluateAll(els => els.map(el => Math.round(el.getBoundingClientRect().height)));
  const line = await page.locator(".ideas .idea .idea-text").first().evaluate(el => parseFloat(getComputedStyle(el).lineHeight));
  await expect(page.locator(".ideas")).toHaveClass(/short/);
  // Only the current entry (the first by default) may be taller than one line.
  expect((await heights()).slice(1).every(h => h <= line * 1.2)).toBe(true);
  await shot(page, "mein-plan-kurzansicht-50");
  await ideas(page).nth(35).locator(".idea-text").click();
  await expect(ideas(page).nth(35)).toHaveClass(/current/);
  expect((await heights())[35]).toBeGreaterThan(line * 1.5);
  // Move on with the keyboard: the previous one closes, text stays intact.
  for (let i = 0; i < 40 && /current/.test(await ideas(page).nth(35).getAttribute("class") ?? ""); i++) await page.keyboard.press("ArrowDown");
  await expect(ideas(page).nth(36)).toHaveClass(/current/);
  await expect(ideas(page).nth(35)).not.toHaveClass(/current/);
  expect((await heights())[35]).toBeLessThanOrEqual(line * 1.2);
  expect(await texts(page)).toEqual(entries.map(e => e.text));
  // A selection across collapsed entries copies their full text.
  await caretIn(page, 10, "Home");
  for (let i = 0; i < 20 && !/current/.test(await ideas(page).nth(12).getAttribute("class") ?? ""); i++) await page.keyboard.press("Shift+ArrowDown");
  await expect(ideas(page).nth(12)).toHaveClass(/current/);
  const selected = (await clipboard(page, "copy")).text;
  for (const entry of [entries[10], entries[11]]) for (const line of entry.text.split("\n")) expect(selected).toContain(line);
  // Full view in the sidebar: every entry complete.
  await page.locator("#plan-panel .ideas-short-toggle").click();
  await expect(page.locator(".ideas")).not.toHaveClass(/short/);
  expect((await heights())[0]).toBeGreaterThan(line * 1.5);
  await page.locator("#plan-panel .ideas-short-toggle").click();
  await expect(page.locator(".ideas")).toHaveClass(/short/);
  // Edit one entry; unknown project data and entry fields are preserved.
  await caretIn(page, 3, "End"); await page.keyboard.type(" ergänzt");
  const file = await saved(page, nativeApp, info, "fuenfzig");
  expect(file.project.kuenftigesFeld).toEqual({ wert: 42 });
  expect(file.project.ideas[3]).toEqual({ ...entries[3], text: entries[3].text + " ergänzt" });
  expect(file.project.ideas.map((e: { id: string }) => e.id)).toEqual(entries.map(e => e.id));
  expect(file.blocks).toEqual(studio.blocks);
});

test("Ideenpool and Story Forge show one list: same entries, same entry, one history; timeline stays available", async ({ page }) => {
  await start(page, studio, "ANSICHTEN");
  await plan(page);
  await doc(page).click();
  await page.keyboard.type("Leuchtturm ist seit Jahren unbemannt");
  await page.keyboard.press("Enter"); await page.keyboard.type("Nachts kommt Funk");
  await page.keyboard.press("Enter"); await page.keyboard.type("Schluss offen");
  await caretIn(page, 1);
  const side = await ids(page);
  await shot(page, "mein-plan-neben-skript");
  await page.locator(".plan-open-forge").click();
  await expect(page.locator(".forge-ideas")).toBeVisible();
  await expect(page.locator("#forge-view-ideas")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('.forge-views button')).toHaveText(['Ideenpool', 'Zeitleiste']);
  await expect(page.locator('.forge-head h1')).toHaveText('Ideenpool'); // common Story Forge head (19.12.2026)
  await expect(page.locator('.forge-ideas')).toHaveAttribute('aria-label','Ideenpool');
  await expect(page.locator("#workshop-section-6")).toHaveText("Story Forge");
  expect(await ids(page)).toEqual(side);
  await expect(ideas(page).nth(1)).toHaveClass(/current/);
  await expect(page.locator(".forge-ideas .ideas")).not.toHaveClass(/short/);
  await expect(doc(page)).toBeFocused();
  await page.keyboard.type(" und wiederholt einen Satz");
  await shot(page, "story-forge-ideen");
  // Direct switch to the existing timeline and back.
  await page.locator("#forge-view-timeline").click();
  await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  await expect(page.locator(".forge-ideas")).toHaveCount(0);
  await page.locator("#forge-view-ideas").click();
  expect((await texts(page))[1]).toBe("Nachts kommt Funk und wiederholt einen Satz");
  // Back to the script: Ideenpool shows the same state; history continues there.
  await page.locator("#workshop-section-0").click();
  await expect(page.locator("#plan-panel .ideas")).toBeVisible();
  expect((await texts(page))[1]).toBe("Nachts kommt Funk und wiederholt einen Satz");
  await expect(ideas(page).nth(1)).toHaveClass(/current/);
  await doc(page).focus();
  await page.keyboard.press("ControlOrMeta+z");
  expect((await texts(page))[1]).toBe("Nachts kommt Funk");
  // Story Forge remembers the chosen view on this device.
  await page.locator("#workshop-section-6").click();
  await expect(page.locator(".forge-ideas")).toBeVisible();
});

test("script and plan keep separate undo; plan text never reaches the script, PDF, Fountain or reports", async ({ page, nativeApp }, info) => {
  await start(page, studio, "AUSGABEN");
  await plan(page);
  await doc(page).click(); await page.keyboard.type("PLANUNGSNOTIZ Zollstation");
  const scriptBefore = await page.locator(".tiptap").innerText();
  // Continue writing in the script right after adding the thought.
  await page.locator(".tiptap p[data-kind='3']").first().click(); await page.keyboard.press("End");
  await page.keyboard.type(" SKRIPTERGAENZUNG");
  await expect(page.locator(".tiptap")).toContainText("SKRIPTERGAENZUNG");
  // Script undo takes back only script text.
  await page.keyboard.press("ControlOrMeta+z");
  await expect(page.locator(".tiptap")).not.toContainText("SKRIPTERGAENZUNG");
  expect(await texts(page)).toEqual(["PLANUNGSNOTIZ Zollstation"]);
  // A script history step that rewrites project metadata (profile) cannot take back ideas.
  await selectLayoutProfile(page, "classic");
  await caretIn(page, 0, "End"); await page.keyboard.type(" zwei");
  await page.locator(".tiptap p[data-kind='3']").first().click();
  await page.keyboard.press("ControlOrMeta+z"); await page.keyboard.press("ControlOrMeta+z");
  expect(await texts(page)).toEqual(["PLANUNGSNOTIZ Zollstation zwei"]);
  // Plan undo/redo, also through the menu, takes back only plan text.
  await caretIn(page, 0, "End");
  await page.keyboard.press("ControlOrMeta+z");
  expect(await texts(page)).toEqual(["PLANUNGSNOTIZ Zollstation"]);
  await page.getByText("Bearbeiten", { exact: true }).click(); await page.locator("#redo").click();
  expect(await texts(page)).toEqual(["PLANUNGSNOTIZ Zollstation zwei"]);
  await page.getByText("Bearbeiten", { exact: true }).click(); await page.locator("#undo").click();
  expect(await texts(page)).toEqual(["PLANUNGSNOTIZ Zollstation"]);
  await expect(page.locator(".tiptap")).not.toContainText("PLANUNGSNOTIZ");
  const file = await saved(page, nativeApp, info, "ausgaben");
  expect(file.project.ideas.map((e: { text: string }) => e.text)).toEqual(["PLANUNGSNOTIZ Zollstation"]);
  expect(JSON.stringify(file.blocks)).not.toContain("PLANUNGSNOTIZ");
  expect(await page.locator(".tiptap").innerText()).toBe(scriptBefore);
  for (const [command, extension] of [["menu-pdf", "pdf"], ["fountain-export", "fountain"]]) {
    await openFileSubmenu(page, "Exportieren");
    const path = await delivered(page,nativeApp,info,`ausgabe.${extension}`,()=>page.locator("#"+command).click());
    const text = extension === "pdf" ? pdfText(path) : readFileSync(path, "utf8");
    expect(text.replace(/\s+/g, " ")).toContain("LEUCHTTURM");
    expect(text).not.toContain("PLANUNGSNOTIZ");
    expect(text).not.toContain("Zollstation");
  }
  await page.locator("#workshop-section-5").click();
  const report = page.locator("#workshop-content select").first();
  await report.selectOption("Szenen");
  const path = await delivered(page,nativeApp,info,"szenen.pdf",()=>page.getByRole("button", { name: "PDF ↓", exact: true }).click());
  expect(pdfText(path)).not.toContain("PLANUNGSNOTIZ");
});

test("each document keeps its own list and history across switching, restart and reopening a saved copy", async ({ page, nativeApp }, info) => {
  await start(page); await plan(page);
  await doc(page).click(); await page.keyboard.type("A-Gedanke");
  const aId = (await ids(page))[0];
  await page.locator("#quick-new").click(); await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(ideas(page)).toHaveCount(1); expect(await texts(page)).toEqual([""]);
  await doc(page).click(); await page.keyboard.type("B-Gedanke");
  await settled(page);
  await page.getByRole("tab").first().click();
  expect(await texts(page)).toEqual(["A-Gedanke"]);
  expect(await ids(page)).toEqual([aId]);
  // Undo history belongs to the document.
  await doc(page).click(); await page.keyboard.press("End"); await page.keyboard.press("ControlOrMeta+z");
  expect(await texts(page)).toEqual([""]);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  expect(await texts(page)).toEqual(["A-Gedanke"]);
  await page.getByRole("tab").nth(1).click();
  expect(await texts(page)).toEqual(["B-Gedanke"]);
  await settled(page);
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  expect(await texts(page)).toEqual(["B-Gedanke"]);
  await page.getByRole("tab").first().click();
  expect(await texts(page)).toEqual(["A-Gedanke"]);
  // Save a copy and open it again as a project file.
  const file = await saved(page, nativeApp, info, "a");
  expect(file.project.ideas).toEqual([{ id: aId, text: "A-Gedanke" }]);
  await page.locator("#file").setInputFiles({ name: "A-WIEDER.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.getByRole("tab")).toHaveCount(3);
  expect(await texts(page)).toEqual(["A-Gedanke"]);
  expect(await ids(page)).toEqual([aId]);
  // An older file without a plan opens with an empty, writable list.
  const legacy = structuredClone(studio); delete legacy.project?.ideas;
  await page.locator("#file").setInputFiles({ name: "ALT.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(legacy)) });
  await expect(page.getByRole("tab")).toHaveCount(4);
  expect(await texts(page)).toEqual([""]);
  const untouched = await saved(page, nativeApp, info, "alt");
  expect(untouched.project?.ideas).toBeUndefined();
});

test("scene navigation, collapsing and writing are unchanged with Ideenpool", async ({ page }) => {
  await start(page, studio, "NAVIGATION");
  await expect(page.locator("#scenes")).toBeVisible();
  await expect(page.locator("#side-tab-scenes")).toHaveAttribute("aria-pressed", "true");
  const scenes = page.locator("#scenes button");
  const count = await scenes.count(); expect(count).toBeGreaterThan(1);
  await scenes.nth(count - 1).click();
  await expect(scenes.nth(count - 1)).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".tiptap")).toBeFocused();
  await page.keyboard.type("X");
  await expect(page.locator(".tiptap")).toContainText("X");
  await plan(page);
  await expect(page.locator("#scenes")).toBeHidden();
  await doc(page).click(); await page.keyboard.type("Gedanke neben dem Skript");
  // Collapse and reopen the sidebar: the chosen view stays.
  await page.keyboard.press("F6");
  await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeLessThan(1);
  await page.keyboard.press("F6");
  await expect.poll(() => page.locator("aside").evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(100);
  await expect(page.locator("#plan-panel")).toBeVisible();
  await page.locator("#side-tab-scenes").click();
  await expect(scenes).toHaveCount(count);
  await scenes.first().click();
  await expect(scenes.first()).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".tiptap")).toBeFocused();
  await page.keyboard.type("Y");
  await expect(page.locator(".tiptap")).toContainText("Y");
  expect(await texts(page)).toEqual(["Gedanke neben dem Skript"]);
});

test.afterAll(() => {
  const dir = process.env.STROM_FORGE_SHOTS;
  if (dir) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "SOURCE.txt"), `${process.env.GITHUB_SHA ?? "local"}\n`); }
});

test("Drive contract: plan-only edits are a document change, uploaded with the project and without script changes", async ({ page }) => {
  test.skip(!!process.env.STROM_FORGE_BUILT, "Drive requires connectivity; the synthetic Drive contract is qualified separately");
  test.skip(!!process.env.STROM_TAURI_EXE, "Synthetic Drive endpoints run in the shared browser path.");
  const { fakeGoogle, connect, manager, manualSync } = await import("./helpers/drive");
  const google = await fakeGoogle(page);
  await start(page, studio, "DRIVE-IDEEN");
  await plan(page);
  await doc(page).click(); await page.keyboard.type("Drive-Gedanke eins");
  await settled(page);
  await connect(page);
  const dialog = await manager(page);
  await dialog.getByRole("button", { name: "Aktuelles lokales Dokument nach Drive übernehmen", exact: true }).click();
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
  const revisions = () => [...google.files.values()].filter(f => f.revision?.application).map(f => f.revision.document);
  expect(revisions()).toHaveLength(1);
  expect(revisions()[0].project.ideas.map((e: { text: string }) => e.text)).toEqual(["Drive-Gedanke eins"]);
  expect(revisions()[0].blocks).toEqual(studio.blocks);
  await page.getByRole("dialog").getByRole("button", { name: "Schließen", exact: true }).click();
  // Only the plan changes: still an unsaved document change until it is stored and uploaded.
  await caretIn(page, 0, "End"); await page.keyboard.press("Enter"); await page.keyboard.type("Drive-Gedanke zwei");
  await settled(page);
  await manualSync(page);
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
  expect(revisions()).toHaveLength(2);
  const latest = revisions().find(d => d.project.ideas.length === 2)!;
  expect(latest.project.ideas.map((e: { text: string }) => e.text)).toEqual(["Drive-Gedanke eins", "Drive-Gedanke zwei"]);
  expect(latest.blocks).toEqual(studio.blocks);
});
