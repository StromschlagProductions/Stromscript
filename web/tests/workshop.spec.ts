import { test, expect, type Page } from "@playwright/test";
import { captureWorkshop } from "./helpers/workshop-capture";
import { workshopFixture } from "./helpers/workshop-fixture";
async function start(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await load(page, "Leuchtturmprobe", workshopFixture());
}
async function load(page: Page, name: string, doc: any) {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
const section = (page: Page, i: number) => page.locator(`#workshop-section-${i}`);

test("real early I19 screenshots: expanded, collapsed and existing role management", async ({ page }) => {
  test.skip(!process.env.STROM_WORKSHOP_SHOTS, "Explicit synthetic screenshot delivery only");
  await captureWorkshop(page);
});

test("areas use existing casting, coordination and report commands, preserving project ownership", async ({ page }) => {
  await start(page);
  await expect(page.locator("#workshop-content")).toContainText("Stimme Nord");
  await expect(page.locator("#workshop-content")).toContainText("2 Rollen · 1 besetzt · 1 offen");
  await section(page, 1).click(); await expect(page.locator("#workshop-content")).toContainText("1 Bewerbungen");
  await page.getByRole("button", { name: "Casting und Bewerber verwalten", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Casting", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.locator(".management-dialog").getByRole("button", { name: "Schließen", exact: true }).click();
  await section(page, 2).click(); await page.getByRole("button", { name: "Sprecherkoordination öffnen", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Koordination", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".management-dialog")).toContainText("Stimme Nord");
  await page.getByRole("checkbox", { name: "Takes eingereicht: MARA", exact: true }).check();
  await page.locator(".management-dialog").getByRole("button", { name: "Schließen", exact: true }).click();
  await expect(page.locator("#workshop-content")).toContainText("1 von 1 besetzten Rollen: Takes eingereicht");
  await section(page, 3).click(); await expect(page.locator("#workshop-content")).toContainText("noch nicht vorhanden");
  await section(page, 4).click(); await page.getByRole("button", { name: "Sprecherunterlagen öffnen", exact: true }).click();
  await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Sprecher");
  await expect(page.getByRole("button", { name: "Sprecherskript PDF", exact: true })).toHaveCount(1);
});

test("device-only collapse and navigation preserve text, selection, scroll and independent undo; no document analysis on area choice", async ({ page }) => {
  await start(page);
  await page.locator(".tiptap p[data-kind='3']").last().click(); await page.keyboard.press("End"); await page.keyboard.type(" SYNTHETISCH");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const w = window as any;
    w.workshopBefore = { doc: editor.state.doc, selection: editor.state.selection.toJSON(), top: document.querySelector("main")!.scrollTop };
    w.workshopScans = 0; w.workshopJSON = 0;
    const forEach = editor.state.doc.forEach.bind(editor.state.doc); editor.state.doc.forEach = (...args: any[]) => { w.workshopScans++; return forEach(...args); };
    const getJSON = editor.getJSON.bind(editor); editor.getJSON = () => { w.workshopJSON++; return getJSON(); };
  });
  for (const i of [1, 2, 3, 4, 0]) await section(page, i).click();
  expect(await page.evaluate(() => (window as any).workshopScans)).toBe(0);
  expect(await page.evaluate(() => (window as any).workshopJSON)).toBe(0);
  await page.getByRole("button", { name: "Projektbereiche einklappen", exact: true }).click(); await page.locator("#workshop-toggle").click();
  await page.getByRole("button", { name: "Zurück zum Schreiben", exact: true }).click();
  expect(await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const b = (window as any).workshopBefore;
    return { doc: editor.state.doc === b.doc, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(b.selection), scroll: document.querySelector("main")!.scrollTop === b.top };
  })).toEqual({ doc: true, selection: true, scroll: true });
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("SYNTHETISCH");
});

test("tab switches rebind overview, stale actions and forms cannot change another project; narrow keyboard controls remain reachable", async ({ page }) => {
  await start(page);
  await page.getByRole("button", { name: "Rollen verwalten", exact: true }).evaluate(el => (window as any).oldWorkshopAction = el);
  const other = workshopFixture(); other.project.people[Object.keys(other.project.people)[0]].alias = "Stimme Süd"; other.speakers = {};
  await load(page, "Zweites Projekt", other);
  await expect(page.locator("#workshop-project")).toHaveText("Zweites Projekt");
  await expect(page.locator("#workshop-content")).toContainText("Stimme Süd");
  await expect(page.locator("#workshop-content")).not.toContainText("Stimme Nord");
  await page.evaluate(() => (window as any).oldWorkshopAction.click()); await expect(page.locator(".management-dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Rollen verwalten", exact: true }).click();
  await page.locator("#role-table").getByRole("button", { name: /umbenennen/i }).first().evaluate(el => (window as any).oldRoleAction = el);
  await page.evaluate(async () => { const { workspace, activate } = await import("/Stromscript/src/workspace.ts" as string); activate(workspace.order[0]); });
  await expect(page.locator(".management-dialog[open]")).toHaveCount(0);
  await page.evaluate(() => (window as any).oldRoleAction.click()); await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.setViewportSize({ width: 420, height: 650 });
  await page.getByRole("button", { name: "Projektbereiche einklappen", exact: true }).click();
  await page.locator("#workshop-toggle").focus(); await page.keyboard.press("Enter");
  await expect(section(page, 0)).toBeFocused(); await page.keyboard.press("End");
  await expect(section(page, 4)).toBeFocused(); await page.keyboard.press("Escape"); await expect(page.locator(".tiptap")).toBeFocused();
  await expect(page.locator("#workshop")).toBeHidden(); await page.locator("#workshop-toggle").click();
  await page.getByRole("button", { name: "Projektbereiche einklappen", exact: true }).click();
  await page.reload(); await expect(page.locator("#workshop")).toBeHidden(); await page.locator("#workshop-toggle").click(); await expect(page.locator("#workshop")).toBeVisible();
});

test("printing in focus mode has identical geometry with the workshop open or collapsed", async ({ page }) => {
  await start(page);
  await page.evaluate(async () => { await document.fonts.ready; });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  const snapshot = async () => {
    const paint = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const measure = () => page.evaluate(() => {
      return ["main", "#script-frame", "#paper", ".tiptap"].map(selector => {
        const element = document.querySelector(selector)!, style = getComputedStyle(element), rect = element.getBoundingClientRect();
        return { selector, box: [rect.x, rect.y, rect.width, rect.height], font: style.fontFamily, size: style.fontSize, transform: style.transform };
      });
    });
    await paint(); const screen = await measure();
    await page.emulateMedia({ media: "print" }); await paint(); const print = await measure();
    await page.emulateMedia({ media: "screen" }); await paint();
    return { screen, print };
  };
  await page.getByRole("button", { name: "Projektbereiche einklappen", exact: true }).click();
  await page.keyboard.press("F11"); const closed = await snapshot(); await page.keyboard.press("F11");
  await page.locator("#workshop-toggle").click(); await page.keyboard.press("F11");
  expect(await snapshot()).toEqual(closed);
});
