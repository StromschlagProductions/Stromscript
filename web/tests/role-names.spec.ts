import { selectLayoutProfile } from "./helpers/menus";
import { test, expect, type Page } from "@playwright/test";
import { roleNamesFixture, roleId } from "./helpers/role-names-fixture";
import { AcousticNames, acousticRuns } from "../src/acoustic-role-names";
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const block = (page: Page, n: number) => page.locator(`.tiptap p[id="${roleId(n)}"]`);
async function open(page: Page, fixture: any = roleNamesFixture()) {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-ROLLENPROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
const saved = (page: Page) => page.evaluate(async () => { const { editor } = await import("/Stromscript/src/main.ts" as string); return (await import("/Stromscript/src/model.ts" as string)).fromEditor(editor.getJSON()); });
async function end(page: Page, n: number) {
  await page.locator("#workshop-section-0").click();
  await page.evaluate(async id => { const { editor } = await import("/Stromscript/src/main.ts" as string); editor.state.doc.forEach((node: any, pos: number) => { if (node.attrs.id === id) editor.commands.setTextSelection(pos + node.nodeSize - 1); }); editor.view.focus(); }, roleId(n));
}
async function timing(page: Page) {
  await page.evaluate(async () => { const { runtime } = await import("/Stromscript/src/main.ts" as string); (window as any).roleTimingRelease ??= runtime.acquire(); });
  await expect.poll(() => page.evaluate(async () => (await import("/Stromscript/src/main.ts" as string)).runtime.getSnapshot().status)).toBe("ready");
  return page.evaluate(async () => (await import("/Stromscript/src/main.ts" as string)).runtime.getSnapshot().analysis.total);
}
async function list(page: Page, text: string) {
  await page.locator("#workshop-section-1").click();
  await page.getByRole("button", { name: "Rollenliste einfügen …", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Rollenliste einfügen …", exact: true });
  await dialog.getByLabel("Rollenliste", { exact: true }).fill(text);
  return dialog;
}
async function shot(page: Page, name: string) {
  if (!process.env.STROM_ROLE_SHOTS) return;
  mkdirSync(process.env.STROM_ROLE_SHOTS, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))); await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
  await page.screenshot({ path: join(process.env.STROM_ROLE_SHOTS, name) });
}

test("literal Unicode names use complete words, longest multiword names and original offsets across marked runs", () => {
  const names = new AcousticNames(["Barlo", "Dr. Änne Nord", "Straße", "José", "Anna", "Anna Maria"]);
  const text = "XBarlo Barlo2 Barlo_meter (barlo)! Dr. Änne  Nord; STRASSE, Jose\u0301, Anna Maria.";
  expect(names.ranges(text).map(range => text.slice(range.from, range.to))).toEqual(["barlo", "Dr. Änne  Nord", "STRASSE", "Jose\u0301", "Anna Maria"]);
  expect(acousticRuns([["Stra", true, false], ["ße und Bar", false, true, true], ["lo.", false, false]], names)).toEqual([
    ["STRA", true, false], ["SSE", false, true, true], [" und ", false, true, true], ["BAR", false, true, true], ["LO", false, false], [".", false, false],
  ]);
});

test("known project and spoken names are visual only in sound elements; native exchange, cast, takes and channels stay semantic", async ({ page }, info) => {
  await open(page); const before = await saved(page);
  await expect.poll(() => block(page, 103).evaluate(e => (e as HTMLElement).innerText)).toContain("BARLO bellt neben Barlometer, XBarlo, Barlo2 und Barlo_meter. DARIUS’ Tür.");
  expect(await block(page, 104).evaluate(e => (e as HTMLElement).innerText)).toContain("DARIUS schaltet; (BARLO), [DR. ÄNNE NORD]! STRASSE.");
  expect(await block(page, 105).evaluate(e => (e as HTMLElement).innerText)).toContain("Theme DARIUS und IRMGARD.");
  expect(await block(page, 102).evaluate(e => (e as HTMLElement).innerText)).toBe(before.blocks[2].runs[0][0]);
  expect(await block(page, 106).evaluate(e => (e as HTMLElement).innerText)).toBe(before.blocks[6].runs[0][0]);
  await expect(block(page, 103).locator(".acoustic-role-name").filter({ hasText: "Barlo" }).first()).toHaveCSS("font-weight", "400");
  await expect(block(page, 104).locator("strong")).toHaveCSS("font-weight", "700"); await expect(block(page, 104).locator("em")).toHaveCSS("font-style", "italic");
  expect(await saved(page)).toEqual(before);
  const exchange = await page.evaluate(async id => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    editor.state.doc.forEach((node: any, pos: number) => { if (node.attrs.id === id) editor.commands.setTextSelection({ from: pos + 1, to: pos + node.nodeSize - 1 }); });
    const data = new DataTransfer(); editor.view.dom.dispatchEvent(new ClipboardEvent("copy", { bubbles: true, cancelable: true, clipboardData: data }));
    const doc = fromEditor(editor.getJSON()), a = (await import("/Stromscript/src/production.ts" as string)).analyze(doc);
    return { plain: data.getData("text/plain"), html: data.getData("text/html"), fountain: (await import("/Stromscript/src/fountain.ts" as string)).exportFountain(doc), takes: a.takes.length, cast: a.scenes[0].cast, channels: (await import("/Stromscript/src/role-solo.ts" as string)).channels(editor.state.doc) };
  }, roleId(104));
  expect(exchange.plain).toBe(before.blocks[4].runs.map((r: any) => r[0]).join("")); expect(exchange.html).not.toContain("acoustic-role-name");
  expect(exchange.fountain).toContain("Theme darius"); expect(exchange.takes).toBe(1); expect(exchange.cast).toEqual(["IRMGARD"]);
  expect(exchange.channels.filter((channel: string) => channel?.startsWith("role:"))).toHaveLength(2);
  await end(page, 104); await page.locator("#zoom").selectOption("125"); await shot(page, `${info.project.name}-acoustic-125.png`);
});

test("typing, paste, undo and composition preserve author text and selection while updating only the display", async ({ page }) => {
  await open(page); const original = (await saved(page)).blocks[4]; await end(page, 104);
  await page.keyboard.type(" Barlo"); await expect.poll(() => block(page, 104).evaluate(e => (e as HTMLElement).innerText)).toContain(" BARLO");
  expect((await saved(page)).blocks[4].runs.map((r: any) => r[0]).join("")).toContain(" Barlo");
  await page.keyboard.press("Control+z"); expect((await saved(page)).blocks[4]).toEqual(original);
  await end(page, 104);
  await block(page, 104).evaluate(element => { const data = new DataTransfer(); data.setData("text/plain", "Schritte von Darius hörbar."); element.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data })); });
  await expect.poll(() => page.locator('.tiptap p[data-kind="6"]').filter({ hasText: "Schritte von Darius hörbar." }).evaluate(e => (e as HTMLElement).innerText)).toContain("Schritte von DARIUS hörbar."); await page.keyboard.press("Control+z"); expect((await saved(page)).blocks[4]).toEqual(original);
  await end(page, 104);
  await page.evaluate(async () => { const { editor } = await import("/Stromscript/src/main.ts" as string); editor.view.dom.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "" })); editor.view.dispatch(editor.state.tr.insertText(" Barlo")); editor.view.dom.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: " Barlo" })); });
  await expect.poll(() => block(page, 104).evaluate(e => (e as HTMLElement).innerText)).toContain(" BARLO");
  expect((await saved(page)).blocks[4].runs.map((r: any) => r[0]).join("")).toContain(" Barlo");
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    const original = w.activeEntry().id;
    editor.view.dom.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true })); editor.view.dispatch(editor.state.tr.insertText(" Darius"));
    w.addDocument({ format: "stromscript", version: 2, blocks: [{ id: m.newId(), kind: 6, runs: [["Darius wartet.", false, false]] }] }, "KOMPOSITIONSWECHSEL");
    w.activate(original);
    editor.view.dom.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: " Darius" }));
  });
  await expect.poll(() => block(page, 104).evaluate(e => (e as HTMLElement).innerText)).toContain(" BARLO DARIUS");
});

test("bulk preview skips existing and ambiguous identities, shows cleanup and persists new UUIDs for sound display", async ({ page }, info) => {
  await open(page); const before = await saved(page), beforeTiming = await timing(page);
  const d = await list(page, " Darius \nMARA\nbarlo\nNeue Tierrolle\nNEUE TIERROLLE\nDr. Änne Nord\n Irmgard \n• Zoe\n1. Karl von Berg\n\n");
  await expect(d.getByRole("status")).toContainText("3 neu · 4 vorhanden · 1 wiederholt · 1 mehrdeutig");
  await expect(d.locator('tr[data-result="mehrdeutig"]')).toContainText("Mehrere bestehende Rollen"); await expect(d.locator("tbody")).toContainText("• Zoe");
  await shot(page, `${info.project.name}-bulk-preview-wide.png`);
  await d.getByRole("button", { name: "3 Rollen übernehmen", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Rollenliste einfügen …", exact: true })).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert"); const after = await saved(page);
  expect(after.blocks).toEqual(before.blocks); expect(after.speakers).toEqual(before.speakers); expect(after.project.ideas).toEqual(before.project.ideas); expect(after.project.ideaConsultation).toEqual(before.project.ideaConsultation);
  for (const [id, role] of Object.entries(before.project.roles)) expect(after.project.roles[id]).toEqual(role);
  expect(await timing(page)).toEqual(beforeTiming); await page.evaluate(() => (window as any).roleTimingRelease());
  const added = Object.entries(after.project.roles).filter(([, value]: any) => ["NEUE TIERROLLE", "ZOE", "KARL VON BERG"].includes(value.name)); expect(added).toHaveLength(3);
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit"); expect((await saved(page)).project.roles).toEqual(after.project.roles);
  await end(page, 104); await page.keyboard.type(" Zoe und Karl von Berg");
  await expect.poll(() => block(page, 104).evaluate(e => (e as HTMLElement).innerText)).toContain(" ZOE und KARL VON BERG");
});

test("one bulk Undo/Redo preserves later foreign metadata and the explicit return protects edited or used new roles", async ({ page }) => {
  await open(page); const d = await list(page, "Zoe\nKarl\nNora"); await d.getByRole("button", { name: "3 Rollen übernehmen", exact: true }).click();
  const added = Object.entries((await saved(page)).project.roles).filter(([, value]: any) => ["ZOE", "KARL", "NORA"].includes(value.name)) as [string, any][];
  await page.evaluate(async id => { const { editor } = await import("/Stromscript/src/main.ts" as string), n = editor.state.doc.attrs.native; editor.view.dispatch(editor.state.tr.setDocAttribute("native", { ...n, project: { ...n.project, foreignProbe: "ERHALTEN", roles: { ...n.project.roles, [id]: { ...n.project.roles[id], description: "SPÄTER GEÄNDERT" } } } }).setMeta("addToHistory", false)); }, roleId(1));
  await end(page, 104); await page.keyboard.press("Control+z"); let current = await saved(page);
  for (const [id] of added) expect(current.project.roles[id]).toBeUndefined(); expect(current.project.foreignProbe).toBe("ERHALTEN"); expect(current.project.roles[roleId(1)].description).toBe("SPÄTER GEÄNDERT");
  await page.keyboard.press("Control+Shift+z"); current = await saved(page); for (const [id, role] of added) expect(current.project.roles[id]).toEqual(role);
  const second = await list(page, "Uma\nViktor\nWilma"); await second.getByRole("button", { name: "3 Rollen übernehmen", exact: true }).click();
  const secondRoles = Object.entries((await saved(page)).project.roles).filter(([, value]: any) => ["UMA", "VIKTOR", "WILMA"].includes(value.name)) as [string, any][];
  const id = (name: string) => secondRoles.find(([, role]) => role.name === name.toLocaleUpperCase("de"))![0];
  await page.evaluate(async ({ edited, used, person }) => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), n = editor.state.doc.attrs.native;
    editor.view.dispatch(editor.state.tr.setDocAttribute("native", { ...n, project: { ...n.project,
      roles: { ...n.project.roles, [edited]: { ...n.project.roles[edited], description: "Nachträglich bearbeitet" } },
      final: { ...n.project.final, [used]: person } } }).setMeta("addToHistory", false));
  }, { edited: id("Uma"), used: id("Viktor"), person: roleId(20) });
  await page.getByRole("button", { name: "Listenübernahme rückgängig", exact: true }).click();
  await expect(page.getByRole("tabpanel").getByRole("status")).toContainText("1 Rolle entfernt. 2 inzwischen bearbeitete oder verwendete Rollen bleiben geschützt.");
  current = await saved(page); expect(current.project.roles[id("Wilma")]).toBeUndefined(); expect(current.project.roles[id("Uma")].description).toBe("Nachträglich bearbeitet"); expect(current.project.final[id("Viktor")]).toBe(roleId(20));
  for (const [id, role] of added) expect(current.project.roles[id]).toEqual(role);
  await end(page, 104); await page.keyboard.press("Control+z"); current = await saved(page); expect(current.project.roles[id("Wilma")]).toEqual({ name: "WILMA" }); expect(current.project.roles[id("Uma")].description).toBe("Nachträglich bearbeitet"); expect(current.project.foreignProbe).toBe("ERHALTEN");
});

test("cancel and retired forms never change a project; narrow keyboard preview stays usable", async ({ page }, info) => {
  await open(page); const before = await saved(page); let d = await list(page, "Zoe\nKarl von Berg");
  await d.getByRole("button", { name: "Abbrechen", exact: true }).click(); expect(await saved(page)).toEqual(before);
  for (const [width, scale] of [[768, 150], [420, 125]]) {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click(); await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    d = await list(page, "Zoe"); await page.setViewportSize({ width, height: 850 });
    await d.getByLabel("Rollenliste", { exact: true }).focus(); await page.keyboard.press("Tab"); await expect(d.getByRole("region", { name: "Vorschau der Rollenliste", exact: true })).toBeFocused();
    await page.keyboard.press("Tab"); await expect(d.getByRole("button", { name: "Abbrechen", exact: true })).toBeFocused(); await page.keyboard.press("Tab"); await expect(d.getByRole("button", { name: "1 Rolle übernehmen", exact: true })).toBeFocused();
    await expect(d.getByRole("button", { name: "1 Rolle übernehmen", exact: true })).toBeVisible(); await shot(page, `${info.project.name}-bulk-preview-${width}-${scale}.png`);
    if (width !== 420) await d.getByRole("button", { name: "Abbrechen", exact: true }).click();
  }
  await d.getByRole("button", { name: "1 Rolle übernehmen", exact: true }).evaluate(button => { (window as any).retiredRoleApply = button; });
  await page.evaluate(async () => { const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string); w.addDocument({ format: "stromscript", version: 2, blocks: [{ id: m.newId(), kind: 6, runs: [["Zoe wartet.", false, false]] }] }, "ANDERES PROJEKT"); (window as any).retiredRoleApply.click(); });
  await expect(d).toHaveCount(0); expect((await saved(page)).project?.roles).toBeUndefined(); await expect(page.locator(".acoustic-role-name")).toHaveCount(0);
});

test("PDF and print show matching sound names with original fonts, colors and run styles", async ({ page }, info) => {
  await open(page); await page.emulateMedia({ media: "print" }); await expect(block(page, 103).locator(".acoustic-role-name").first()).toHaveCSS("text-transform", "uppercase"); await expect(block(page, 103)).toHaveCSS("color", "rgb(0, 128, 0)"); await page.emulateMedia({ media: "screen" });
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile); const pending = page.waitForEvent("download"); await page.locator("#pdf").click(); const path = info.outputPath(`${profile}-names.pdf`); await (await pending).saveAs(path);
    const result = spawnSync(process.env.PYTHON ?? "python", ["-c", "import fitz,json,sys; d=fitz.open(sys.argv[1]); print(json.dumps({'text':' '.join(p.get_text() for p in d),'spans':[s for p in d for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans']]}))", path], { encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0); const pdf = JSON.parse(result.stdout), text = pdf.text.replace(/\s+/g, " ");
    expect(text).toContain("BARLO bellt neben Barlometer"); expect(text).toContain("Theme DARIUS und IRMGARD"); expect(text).toContain("Darius und Barlo sprechen"); expect(text).toContain("STRASSE");
    expect(pdf.spans.some((s: any) => s.text.includes("DARI") && /Bold/i.test(s.font) && s.color === 0xd00000)).toBe(true);
    expect(pdf.spans.some((s: any) => s.text === "US" && /Italic/i.test(s.font) && s.color === 0xd00000)).toBe(true);
  }
});


test("learning a dictionary word never makes it a role and ordinary typing does not rematch or replace every sound paragraph", async ({ page }) => {
  const fixture = roleNamesFixture(); fixture.blocks[3].runs[0][0] += " zzquendel wartet.";
  for (let i = 0; i < 300; i++) fixture.blocks.push({ id: roleId(1000 + i), kind: 6, runs: [["Barlo hört Darius.", false, false]] });
  await open(page, fixture);
  await page.evaluate(async () => { const dictionary = await import("/Stromscript/src/personal-dictionary.ts" as string); await dictionary.learnWords(["zzquendel"]); });
  await expect(block(page, 103).locator(".acoustic-role-name").filter({ hasText: "zzquendel" })).toHaveCount(0); expect(await block(page, 103).evaluate(e => (e as HTMLElement).innerText)).toContain("zzquendel wartet.");
  await end(page, 102); await page.evaluate(async () => {
    const { AcousticNames } = await import("/Stromscript/src/acoustic-role-names.ts" as string), original = AcousticNames.prototype.ranges;
    (window as any).roleMatchWork = 0; AcousticNames.prototype.ranges = function(text: string) { (window as any).roleMatchWork++; return original.call(this, text); };
    (window as any).stableSoundNodes = [...document.querySelectorAll('.tiptap p[data-kind="6"]')];
  });
  await page.keyboard.type(" Neue Zeile.");
  const work = await page.evaluate(() => ({ matches: (window as any).roleMatchWork, retained: (window as any).stableSoundNodes.every((node: HTMLElement) => node.isConnected) }));
  expect(work).toEqual({ matches: 0, retained: true });
});
