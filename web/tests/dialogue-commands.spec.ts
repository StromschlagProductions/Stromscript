import { selectLayoutProfile } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";
const id = (n: number) => `97000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const fixture = { format: "stromscript", version: 1, future: { retained: true }, blocks: [
  { id: id(1), kind: 0, runs: [["SYNTHETISCH", false, false]] },
  { id: id(2), kind: 2, role: id(20), runs: [["ALPHA", false, false]] },
  { id: id(3), kind: 3, opaque: "retained", runs: [["Vorher.", true, false], [" Nachher.", false, false]] },
] };
async function snapshot(page: any) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    return fromEditor(editor.getJSON());
  });
}
for (const profile of ["classic", "compact"]) test(`B12 inserts a direction inside one take without losing tail, marks or undo: ${profile}`, async ({ page }) => {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "DIALOG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await selectLayoutProfile(page, profile);
  const original = await snapshot(page);
  await page.locator('.tiptap p[data-kind="3"]').click();
  await page.keyboard.press("Home");
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Control+Enter");
  await expect(page.locator("#kind")).toHaveValue("4");
  await expect(page.locator('.tiptap p[data-kind="4"]')).toHaveText("()");
  expect((await snapshot(page)).blocks[3].runs).toEqual([]);
  await page.keyboard.type("laechelnd");
  await page.keyboard.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("3");
  await page.keyboard.type("Weiter. ");
  const changed = await snapshot(page);
  expect(changed.blocks.map((b: any) => b.kind)).toEqual([0, 2, 3, 4, 3]);
  expect(changed.blocks[1]).toEqual(original.blocks[1]);
  expect(changed.blocks[2].id).toBe(id(3));
  expect(changed.blocks[2].opaque).toBe("retained");
  expect(changed.blocks[2].runs).toEqual([["Vorher.", true, false], [" ", false, false]]);
  expect(changed.blocks[3].runs).toEqual([["laechelnd", false, false]]);
  expect(changed.blocks[4].runs).toEqual([["Weiter. Nachher.", false, false]]);
  await expect(page.locator('.tiptap p[data-kind="2"][data-take="1"]')).toHaveCount(1);
  for (let i = 0; i < 3; i++) await page.keyboard.press("Control+z");
  expect(await snapshot(page)).toEqual(original);
  for (let i = 0; i < 3; i++) await page.keyboard.press("Control+Shift+z");
  expect(await snapshot(page)).toEqual(changed);
});

test("B12 unconfirmed role proposal never becomes direction text; explicit text remains", async ({ page }) => {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "DIALOG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator('.tiptap p[data-kind="3"]').click();
  await page.keyboard.press("End"); await page.keyboard.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("2");
  await expect(page.locator("#suggestions")).toBeHidden();
  await expect(page.locator("#hint")).not.toContainText("ALPHA");
  await page.locator("#kind").selectOption("4");
  expect((await snapshot(page)).blocks.at(-1).runs).toEqual([]);
  await page.locator("#kind").selectOption("2");
  await expect(page.locator(".tiptap")).toBeFocused();
  await page.keyboard.type("A");
  await expect(page.locator("#suggestions")).toBeVisible();
  await expect(page.locator("#hint")).toContainText("ALPHA");
  await page.locator("#kind").selectOption("4");
  expect((await snapshot(page)).blocks.at(-1).runs[0][0]).toBe("A");
  await page.locator('.tiptap p[data-kind="4"]').click();
  await page.keyboard.press("Home"); await page.keyboard.press("Shift+End");
  await page.keyboard.type("Bewusst eingegeben");
  expect((await snapshot(page)).blocks.at(-1).runs[0][0]).toBe("Bewusst eingegeben");
  await page.locator("#kind").selectOption("2");
  expect((await snapshot(page)).blocks.at(-1).runs[0][0]).toBe("BEWUSST EINGEGEBEN");
  await page.locator("#kind").selectOption("4");
  expect((await snapshot(page)).blocks.at(-1).runs[0][0]).toBe("BEWUSST EINGEGEBEN");
});

for (const location of ["empty", "start", "end", "selected"] as const)
test(`B12 direction boundaries and selection replacement preserve one take: ${location}`, async ({ page }) => {
  await ready(page);
  const data = structuredClone(fixture);
  if (location === "empty") data.blocks[2].runs = [];
  await page.locator("#file").setInputFiles({ name: "DIALOG.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const original = await snapshot(page);
  await page.locator('.tiptap p[data-kind="3"]').click();
  await page.keyboard.press(location === "end" ? "End" : "Home");
  if (location === "selected") await page.keyboard.press("Shift+End");
  await page.keyboard.press("Control+Enter");
  await expect(page.locator("#kind")).toHaveValue("4");
  const guide = await snapshot(page);
  expect(guide.blocks.filter((b: any) => b.kind === 2)).toHaveLength(1);
  if (location === "selected") {
    expect(guide.blocks.filter((b: any) => [3, 4].includes(b.kind)).flatMap((b: any) => b.runs)).toEqual([]);
    await page.keyboard.press("Control+z");
    expect(await snapshot(page)).toEqual(original);
    return;
  }
  await page.keyboard.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("3");
  const resumed = await snapshot(page);
  expect(resumed.blocks.some((b: any) => b.kind === 4)).toBe(false);
  expect(resumed.blocks.filter((b: any) => b.kind === 2)).toHaveLength(1);
  if (location !== "end") expect(resumed).toEqual(original);
  await page.keyboard.type("Fortsetzung");
  await expect(page.locator('.tiptap p[data-kind="2"][data-take="1"]')).toHaveCount(1);
});

for (const profile of ["classic", "compact"]) test(`B14 role Enter Tab direction remains in the same take, with independent undo: ${profile}`, async ({ page }) => {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "B14.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...fixture, blocks: fixture.blocks.slice(0, 2) })) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await selectLayoutProfile(page, profile);
  await page.locator('.tiptap p[data-kind="2"]').click(); await page.keyboard.press("End"); await page.keyboard.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("3");
  const before = await snapshot(page);
  await page.keyboard.press("Tab"); await expect(page.locator("#kind")).toHaveValue("4");
  const guide = await snapshot(page);
  expect(guide.blocks.filter((b: any) => b.kind === 2)).toHaveLength(1);
  expect(guide.blocks.at(-1).id).toBe(before.blocks.at(-1).id);
  await page.keyboard.press("Control+z"); expect(await snapshot(page)).toEqual(before);
  await page.keyboard.press("Control+Shift+z"); expect(await snapshot(page)).toEqual(guide);
  await page.keyboard.type("flüsternd"); await page.keyboard.press("Enter");
  await expect(page.locator("#kind")).toHaveValue("3");
  await page.keyboard.type("Die Probe bleibt erhalten."); await page.keyboard.press("Tab");
  await expect(page.locator("#kind")).toHaveValue("6");
  const after = await snapshot(page);
  expect(after.blocks.filter((b: any) => b.kind === 2)).toHaveLength(1);
  expect(after.blocks.find((b: any) => b.kind === 2).role).toBe(before.blocks.find((b: any) => b.kind === 2).role);
  expect(after.blocks.filter((b: any) => b.kind === 3).map((b: any) => b.runs.flat().filter((v: any) => typeof v === "string").join(""))).toContain("Die Probe bleibt erhalten.");
});
