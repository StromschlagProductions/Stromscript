import { test, expect, type Page } from "@playwright/test";
const fixture = (text: string) => ({ format: "stromscript", version: 1, blocks: [{ id: "82000000-0000-4000-8000-000000000001", kind: 3, runs: [[text, false, false]] }] });
async function start(page: Page) { await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); }
async function add(page: Page, name: string, text = name) {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture(text))) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function recent(page: Page) {
  await page.getByText("Datei", { exact: true }).click(); await page.locator("#recent-projects").click();
  const panel = page.getByRole("group", { name: "Letzte Projekte", exact: true });
  await expect(panel).toBeVisible(); await expect(page.getByRole("dialog", { name: "Letzte Projekte", exact: true })).toHaveCount(0);
  return panel;
}
test("recent submenu activates the existing tab and keeps unsaved text, selection and independent undo histories", async ({ page }) => {
  await start(page); await add(page, "PROJEKT ALPHA", "ALPHA");
  await page.locator(".tiptap").press("Control+End"); await page.locator(".tiptap").pressSequentially(" AENDERUNG A");
  await add(page, "PROJEKT BETA", "BETA");
  await page.locator(".tiptap").press("Control+End"); await page.locator(".tiptap").pressSequentially(" AENDERUNG B");
  let panel = await recent(page); await panel.getByRole("button", { name: /PROJEKT ALPHA/ }).click();
  await expect(page.getByRole("tab", { selected: true })).toContainText("PROJEKT ALPHA");
  await expect(page.locator(".tiptap")).toHaveText("ALPHA AENDERUNG A");
  await expect(page.locator(".tiptap")).toBeFocused(); await page.keyboard.press("Control+z");
  await expect(page.locator(".tiptap")).toHaveText("ALPHA");
  panel = await recent(page); await panel.getByRole("button", { name: /PROJEKT BETA/ }).click();
  await expect(page.locator(".tiptap")).toHaveText("BETA AENDERUNG B");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).toHaveText("BETA");
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("empty and closed projects are represented directly; reopened identity and edited saved contents stay intact", async ({ page }) => {
  await start(page); let panel = await recent(page);
  await expect(panel.getByRole("button", { name: "Keine letzten Projekte", exact: true })).toBeDisabled();
  await page.keyboard.press("Escape");
  await add(page, "GESICHERTE FASSUNG", "SYNTHETISCHE FASSUNG");
  await page.keyboard.press("Control+s"); const save = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await save.getByLabel("Speicherziel", { exact: true }).selectOption("local"); await save.getByRole("button", { name: "Speichern", exact: true }).click();
  panel = await recent(page); const id = await panel.getByRole("button", { name: /GESICHERTE FASSUNG/ }).getAttribute("data-entry-id");
  await panel.getByRole("button", { name: /GESICHERTE FASSUNG/ }).click();
  await page.getByRole("button", { name: "GESICHERTE FASSUNG schließen", exact: true }).click();
  await expect(page.getByRole("tab")).toHaveCount(0);
  panel = await recent(page); await expect(panel.getByRole("button", { name: /GESICHERTE FASSUNG/ })).toHaveAttribute("data-entry-id", id!);
  await panel.getByRole("button", { name: /GESICHERTE FASSUNG/ }).click();
  await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCHE FASSUNG"); await expect(page.getByRole("tab")).toHaveCount(1);
  await expect(page.locator(".recent-projects-list button")).toHaveCount(0);
});
test("submenu keyboard entry and viewport edges retain all long names and vertical scrolling at UI 100/150/200", async ({ page }) => {
  await start(page);
  const long = "SYNTHETISCH " + "Ein sehr langer Projektname mit vielen lesbaren Woertern ".repeat(3);
  await add(page, long); for (let i = 0; i < 13; i++) await add(page, `SYNTHETISCHE FASSUNG ${i}`);
  for (const [width, height] of [[1600, 1000], [420, 650]]) for (const scale of [100, 150, 200]) {
    await page.setViewportSize({ width, height });
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    await page.getByText("Datei", { exact: true }).click(); await page.locator("#recent-projects").focus();
    await page.keyboard.press("ArrowRight");
    const panel = page.getByRole("group", { name: "Letzte Projekte", exact: true });
    await expect(panel.getByRole("button").first()).toBeFocused();
    const box = await panel.boundingBox(); expect(box!.x).toBeGreaterThanOrEqual(7); expect(box!.y).toBeGreaterThanOrEqual(7);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width - 7); expect(box!.y + box!.height).toBeLessThanOrEqual(height - 7);
    expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await expect(panel.locator(".recent-project-name").filter({ hasText: long.trim() })).toHaveText(long.trim());
    await page.keyboard.press("End"); await expect(panel.getByRole("button").last()).toBeFocused();
    const scrolling = await panel.evaluate(el => ({ top: el.scrollTop, needed: el.scrollHeight > el.clientHeight }));
    if (scrolling.needed) expect(scrolling.top).toBeGreaterThan(0);
    await page.keyboard.press("Home"); await expect(panel.getByRole("button").first()).toBeFocused();
    await page.keyboard.press("ArrowLeft"); await expect(panel).not.toBeVisible(); await expect(page.locator("#recent-projects")).toBeFocused();
    await page.keyboard.press("Escape");
  }
});
test("retired submenu actions cannot open old entries after list release", async ({ page }) => {
  await start(page); await add(page, "ERSTES PROJEKT"); await add(page, "AKTUELLES PROJEKT");
  const panel = await recent(page);
  await panel.getByRole("button", { name: /ERSTES PROJEKT/ }).evaluate(element => { (window as any).retiredRecent = element; });
  await panel.getByRole("button").first().focus(); await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await expect(page.locator(".recent-projects-list button")).toHaveCount(0);
  await page.evaluate(() => (window as any).retiredRecent.click());
  await expect(page.getByRole("tab", { selected: true })).toContainText("AKTUELLES PROJEKT");
});

test("layout hover cannot steal keyboard ownership; a genuine pointer movement resumes normal menu hover", async ({ page }) => {
  await start(page); await add(page, "TASTATURPROBE");
  await page.getByText("Datei", { exact: true }).click(); await page.locator("#recent-projects").focus(); await page.keyboard.press("ArrowRight");
  const panel = page.getByRole("group", { name: "Letzte Projekte", exact: true });
  await expect(panel.getByRole("button").first()).toBeFocused();
  await page.locator("#save").dispatchEvent("pointerover", { pointerType: "mouse" });
  await expect(panel).toBeVisible(); await expect(panel.getByRole("button").first()).toBeFocused();
  await page.locator("#save").hover(); await expect(panel).not.toBeVisible();
});
