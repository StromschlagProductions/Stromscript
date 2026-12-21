import { selectLayoutProfile } from "./helpers/menus";
import { test, expect, type Page, type TestInfo } from "@playwright/test";
import { roleId } from "./helpers/role-names-fixture";
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const fixture = () => ({ format: "stromscript", version: 2, project: { roles: { [roleId(1)]: { name: "Mara" }, [roleId(2)]: { name: "Andere" } } }, blocks: [] as any[] });
function add(doc: ReturnType<typeof fixture>, kind: number, label: string, role?: string) {
  const id = roleId(2000 + doc.blocks.length);
  doc.blocks.push({ id, kind, runs: [[label, false, false]], ...(role ? { role } : {}) }); return id;
}
const paragraph = (page: Page, id: string) => page.locator(`.tiptap p[id="${id}"]`);
const native = (page: Page) => page.evaluate(async () => { const { editor } = await import("/Stromscript/src/main.ts" as string); return (await import("/Stromscript/src/model.ts" as string)).fromEditor(editor.getJSON()); });
async function open(page: Page, doc: any) {
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); localStorage.setItem("stromscript-status-display", "[]"); });
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHES-KLANGRASTER.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert"); await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
async function margin(page: Page, id: string, expected: number) {
  // Resolve the independent CSS-pixel ruler through this engine's own layout
  // grid (WebKit: 18.4px -> 18.390625px). Compare exactly, including exact zero.
  const resolved = await page.evaluate(px => {
    const ruler = document.createElement("div"); ruler.style.cssText = "position:fixed;visibility:hidden";
    ruler.style.marginTop = `${px}px`; document.body.append(ruler);
    const value = parseFloat(getComputedStyle(ruler).marginTop); ruler.remove(); return value;
  }, expected);
  await expect.poll(() => paragraph(page, id).evaluate(e => parseFloat(getComputedStyle(e).marginTop))).toBe(resolved);
}
async function pdf(page: Page, info: TestInfo, name: string, excerpt = false) {
  const pending = page.waitForEvent("download"); await page.locator("#pdf").click();
  if (excerpt) await page.locator("#solo-pdf-dialog").getByRole("button", { name: "Nur die gefilterte Ansicht", exact: true }).click();
  const path = info.outputPath(name); await (await pending).saveAs(path);
  const read = spawnSync(process.env.PYTHON ?? "python", ["-c", "import fitz,json,sys; d=fitz.open(sys.argv[1]); print(json.dumps({'pages':len(d),'text':[p.get_text() for p in d],'spans':[dict(s,page=i) for i,p in enumerate(d) for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans']]}))", path], { encoding: "utf8" });
  expect(read.status, read.stderr).toBe(0); return JSON.parse(read.stdout);
}
const marker = (data: any, text: string) => { const span = data.spans.find((s: any) => s.text.includes(text)); expect(span, text).toBeTruthy(); return span; };
const distance = (data: any, a: string, b: string) => { const from = marker(data, a), to = marker(data, b); expect(from.page).toBe(to.page); return to.origin[1] - from.origin[1]; };
async function shot(page: Page, name: string) {
  if (!process.env.STROM_ROLE_SHOTS) return; mkdirSync(process.env.STROM_ROLE_SHOTS, { recursive: true });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))); await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
  await page.screenshot({ path: join(process.env.STROM_ROLE_SHOTS, name) });
}

test("all nine adjacent sound-type pairs lose only their inner margin, including Monochrom and manual empty paragraphs", async ({ page }, info) => {
  const doc = fixture(); add(doc, 0, "INT. SYNTHETISCHES KLANGRASTER – TAG");
  const pairs: { before: string; first: string; second: string }[] = [];
  for (const a of [5, 6, 7]) for (const b of [5, 6, 7]) pairs.push({ before: add(doc, 10, `REGIE_${a}_${b}`), first: add(doc, a, `FIRST_${a}_${b} Mara hört zu.`), second: add(doc, b, `SECOND_${a}_${b}`) });
  const role = add(doc, 2, "Mara", roleId(1)), dialogue = add(doc, 3, "Normale Dialogzeile."), single = add(doc, 5, "SINGLE_SOUND");
  const regie = add(doc, 10, "REGIE_BREAK"), afterRegie = add(doc, 6, "AFTER_REGIE"), direction = add(doc, 4, "leise"), afterDirection = add(doc, 7, "AFTER_DIRECTION");
  const empty = add(doc, 1, ""), afterEmpty = add(doc, 6, "AFTER_EMPTY"), soundEmpty = add(doc, 5, ""), afterSoundEmpty = add(doc, 7, "AFTER_SOUND_EMPTY");
  const scene = add(doc, 0, "INT. NÄCHSTE SZENE – TAG"), afterScene = add(doc, 5, "AFTER_SCENE");
  await open(page, doc); const before = await native(page);
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile);
    for (const pair of pairs) { await margin(page, pair.before, 18.4); await margin(page, pair.first, 18.4); await margin(page, pair.second, 0); }
    for (const id of [role, single, regie, afterRegie, afterDirection, afterEmpty, afterScene]) await margin(page, id, 18.4);
    for (const id of [dialogue, direction, soundEmpty, afterSoundEmpty]) await margin(page, id, 0);
    await margin(page, scene, 36.8);
    expect(await paragraph(page, empty).evaluate(e => parseFloat(getComputedStyle(e).height))).toBeGreaterThanOrEqual(16);
    expect(await paragraph(page, soundEmpty).evaluate(e => parseFloat(getComputedStyle(e).height))).toBeGreaterThanOrEqual(16);
  }
  expect(await native(page)).toEqual({ ...before, project: { ...before.project, layout: { ...before.project?.layout, profile: "compact", takePosition: "left" } } });
  await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#format-colors").click(); await page.getByRole("radio", { name: "Monochrom", exact: true }).check(); await page.locator(".format-colors-dialog").getByRole("button", { name: "Schließen", exact: true }).click();
  for (const pair of pairs) await margin(page, pair.second, 0);
  await expect(paragraph(page, pairs[0].first)).toHaveCSS("color", "rgb(0, 0, 0)");
  await page.emulateMedia({ media: "print" }); await margin(page, pairs[0].first, 18.4); await margin(page, pairs[0].second, 0); await page.emulateMedia({ media: "screen" });
  expect((await native(page)).blocks).toEqual(before.blocks);
  await page.locator("#zoom").selectOption("125"); await shot(page, `${info.project.name}-sound-spacing-monochrome.png`);
});

test("actual PDFs retain outside gaps, manual blank lines and normal inner leading of long sound instructions in both profiles", async ({ page }, info) => {
  const doc = fixture(); add(doc, 0, "INT. SYNTHETISCHE ABSTANDSPROBE – TAG"); add(doc, 10, "REGIE_BEFORE");
  add(doc, 5, "FIRST_SOUND Mara wartet."); add(doc, 6, "SECOND_SOUND"); const long = add(doc, 7, `THIRD_SOUND ${"Ein ruhiger synthetischer Ton. ".repeat(12)}\u2028MUSIC_END`);
  add(doc, 2, "Mara", roleId(1)); add(doc, 3, "Normaler Dialog."); add(doc, 6, "BEFORE_EMPTY"); add(doc, 1, ""); add(doc, 7, "AFTER_EMPTY");
  await open(page, doc);
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile); const data = await pdf(page, info, `${profile}-spacing.pdf`);
    expect(distance(data, "REGIE_BEFORE", "FIRST_SOUND")).toBeCloseTo(25.8, 1);
    expect(distance(data, "FIRST_SOUND", "SECOND_SOUND")).toBeCloseTo(12, 1);
    expect(distance(data, "SECOND_SOUND", "THIRD_SOUND")).toBeCloseTo(12, 1);
    expect(distance(data, "BEFORE_EMPTY", "AFTER_EMPTY")).toBeCloseTo(51.6, 1);
    const lastMusic = marker(data, "MUSIC_END");
    const role = data.spans.find((s: any) => s.text.trim() === "MARA" && s.page === lastMusic.page && s.origin[1] > lastMusic.origin[1]);
    expect(role).toBeTruthy(); expect(role.origin[1] - lastMusic.origin[1]).toBeCloseTo(25.8, 1);
    const lines = [...new Set(data.spans.filter((s: any) => s.origin[1] >= marker(data, "THIRD_SOUND").origin[1] && s.origin[1] <= marker(data, "MUSIC_END").origin[1]).map((s: any) => s.origin[1]))].sort((a: any, b: any) => a - b) as number[];
    expect(lines.length).toBeGreaterThan(2); for (let i = 1; i < lines.length; i++) expect(lines[i] - lines[i - 1]).toBeCloseTo(12, 1);
    await expect(paragraph(page, long)).toHaveCSS("line-height", "16px");
  }
  await shot(page, `${info.project.name}-sound-spacing-long.png`);
});

test("long sound groups split naturally across pages and the real full-PDF overview uses the same page count", async ({ page }, info) => {
  const doc = fixture(); add(doc, 0, "INT. SYNTHETISCHE LANGE KLANGGRUPPE – TAG");
  for (let i = 0; i < 125; i++) add(doc, [5, 6, 7][i % 3], `ROW_${String(i).padStart(3, "0")} Mara hört den Ton.`);
  await open(page, doc); const before = await native(page);
  const data = await pdf(page, info, "long-group.pdf"); expect(data.pages).toBeGreaterThan(1); expect(data.pages).toBeLessThan(5);
  const rows = data.text.join(" ").match(/ROW_\d{3}/g); expect(rows).toEqual(Array.from({ length: 125 }, (_, i) => `ROW_${String(i).padStart(3, "0")}`));
  expect((data.text[0].match(/ROW_/g) ?? []).length).toBeGreaterThan(35);
  await page.locator("#page-overview-toggle").click(); await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
  await expect(page.locator(".overview-sheet")).toHaveCount(data.pages); await expect(page.locator('.overview-sheet[data-rendered="true"]').first()).toBeVisible();
  expect(await native(page)).toEqual(before); await shot(page, `${info.project.name}-sound-spacing-overview.png`);
});

test("mute and excerpt spacing follow visible sound neighbours while scene dividers still interrupt groups", async ({ page }, info) => {
  const doc = fixture(); add(doc, 0, "INT. ERSTE SYNTHETISCHE SZENE – TAG"); add(doc, 5, "VISIBLE_ATMO");
  const hidden = add(doc, 2, "Andere", roleId(2)); add(doc, 3, "Ausgeblendeter Dialog."); const music = add(doc, 7, "VISIBLE_MUSIC"); add(doc, 2, "Mara", roleId(1)); add(doc, 3, "Antwort in der ersten Szene.");
  add(doc, 0, "INT. ZWEITE SYNTHETISCHE SZENE – TAG"); const afterScene = add(doc, 6, "SECOND_SCENE_SOUND"); add(doc, 2, "Mara", roleId(1)); add(doc, 3, "Sichtbarer Dialog.");
  await open(page, doc); const before = await native(page);
  await margin(page, music, 18.4); await page.locator("#side-tab-roles").click();
  await page.locator(`#roles-panel .solo-row[data-channel="role:${roleId(2)}"]`).getByRole("button", { name: /^Mute / }).click();
  await expect(paragraph(page, hidden)).toHaveClass(/solo-hidden/); await margin(page, music, 0); await margin(page, afterScene, 18.4);
  await page.emulateMedia({ media: "print" }); await margin(page, music, 0); await page.emulateMedia({ media: "screen" });
  const excerpt = await pdf(page, info, "sound-excerpt.pdf", true); expect(excerpt.text.join(" ")).not.toContain("Ausgeblendeter Dialog");
  expect(distance(excerpt, "VISIBLE_ATMO", "VISIBLE_MUSIC")).toBeCloseTo(12, 1); expect(distance(excerpt, "VISIBLE_MUSIC", "SECOND_SCENE_SOUND")).toBeGreaterThan(25);
  await page.getByLabel("mit Stichwort", { exact: true }).check();
  await expect(paragraph(page, hidden)).toHaveClass(/solo-cue/); await margin(page, music, 18.4);
  const cue = await pdf(page, info, "sound-cue.pdf", true); expect(cue.text.join(" ")).toContain("Ausgeblendeter Dialog"); expect(distance(cue, "VISIBLE_ATMO", "VISIBLE_MUSIC")).toBeCloseTo(63.6, 1);
  for (const channel of ["atmo", "sfx", "musik"]) await page.locator(`#roles-panel .solo-row[data-channel="${channel}"]`).getByRole("button", { name: /^Solo / }).click();
  await margin(page, music, 0); await margin(page, afterScene, 18.4);
  const solo = await pdf(page, info, "sound-solo.pdf", true); expect(distance(solo, "VISIBLE_ATMO", "VISIBLE_MUSIC")).toBeCloseTo(12, 1);
  expect(solo.text.join(" ")).not.toContain("Sichtbarer Dialog");
  expect(await native(page)).toEqual(before); await shot(page, `${info.project.name}-sound-spacing-mute.png`);
});
