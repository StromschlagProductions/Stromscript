import { writingDevice } from "../writing-device";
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

test("real early I19 screenshots: expanded, collapsed and existing role management", async ({ browser, baseURL }) => {
  test.skip(!process.env.STROM_WORKSHOP_SHOTS, "Explicit synthetic screenshot delivery only");
  const context = await browser.newContext({storageState:writingDevice, baseURL, recordVideo: { dir: process.env.STROM_WORKSHOP_SHOTS!, size: { width: 1600, height: 1000 } } });
  const page = await context.newPage();
  await captureWorkshop(page);
  await context.close();
  await page.video()!.saveAs(process.env.STROM_WORKSHOP_SHOTS! + "/navigation.webm");
});

test("pure navigation opens existing main work areas and returns to script", async ({ page }) => {
  await start(page);
  await expect(page.locator("#workshop-content")).toBeHidden();
  await expect(page.locator("#workshop nav button")).toHaveCount(6);
  await expect(page.locator("#workshop")).not.toContainText("Stimme Nord");
  expect(await page.locator("#workshop").evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
  await section(page, 1).click();
  await expect(page.locator("#role-table tbody tr")).toHaveCount(2);
  await expect(page.locator("#workshop-content .workspace-dialog")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await section(page, 1).click(); await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await expect(page.locator("#workshop-content")).toContainText("Stimme Nord");
  await section(page, 1).click(); await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  await page.getByRole("checkbox", { name: "Takes eingereicht: MARA", exact: true }).check();
  await section(page, 0).click(); await section(page, 1).click(); await page.getByRole("tab", { name: "Aufnahmestand", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Takes eingereicht: MARA", exact: true })).toBeChecked();
  await section(page, 4).click(); await expect(page.getByRole("button", { name: "Castingtext erzeugen", exact: true })).toBeVisible();
  await section(page, 5).click();
  await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Szenen");
  await page.getByLabel("Bericht", { exact: true }).selectOption("Sprecher");
  await expect(page.getByRole("button", { name: "Sprecherskript PDF", exact: true })).toHaveCount(1);
  await section(page, 0).click(); await expect(page.locator(".tiptap")).toBeFocused();
  await expect(page.locator("#workshop-content")).toBeHidden();
});

test("navigation exploration and collapse do not analyze, change text, selection, scroll or undo", async ({ page }) => {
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
  for (const i of [1, 2, 3, 4, 0]) {
    if (i === 2 || i === 3) await page.getByRole("tab", { name: i === 2 ? "Casting & Besetzung" : "Aufnahmestand", exact: true }).click();
    else await section(page, i).click();
  }
  await section(page, 0).focus(); await page.keyboard.press("End"); await page.keyboard.press("Home");
  await page.locator("#workshop-toggle").click(); await page.locator("#workshop-toggle").click();
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => (window as any).workshopScans)).toBe(0);
  expect(await page.evaluate(() => (window as any).workshopJSON)).toBe(0);
  await section(page, 0).click();
  expect(await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const b = (window as any).workshopBefore;
    return { doc: editor.state.doc === b.doc, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(b.selection), scroll: document.querySelector("main")!.scrollTop === b.top };
  })).toEqual({ doc: true, selection: true, scroll: true });
  await section(page, 1).click(); await section(page, 0).click();
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("SYNTHETISCH");
});

test("work area follows project switches and stale forms cannot write to another project", async ({ page }) => {
  await start(page); await section(page, 1).click(); await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await expect(page.locator("#workshop-content")).toContainText("Stimme Nord");
  await section(page, 1).click();
  await page.locator("#role-table").getByRole("button", { name: /umbenennen/i }).first().evaluate(el => (window as any).oldRoleAction = el);
  const other = workshopFixture(); other.project.people[Object.keys(other.project.people)[0]].alias = "Stimme Süd"; other.speakers = {};
  await load(page, "Zweites Projekt", other);
  await expect(page.locator("#document-tabs").getByRole("tab", {selected: true})).toContainText("Zweites Projekt");
  await expect(page.locator("#management-tab-0")).toHaveAttribute("aria-selected", "true");
  await section(page, 1).click(); await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await expect(page.locator("#workshop-content")).toContainText("Stimme Süd");
  await expect(page.locator("#workshop-content")).not.toContainText("Stimme Nord");
  await page.evaluate(() => (window as any).oldRoleAction.click());
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await section(page, 0).click();
  await page.setViewportSize({ width: 420, height: 650 });
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.locator("#workshop-toggle").focus(); await page.keyboard.press("Enter");
  await section(page, 0).focus(); await page.keyboard.press("End"); await expect(section(page, 5)).toBeFocused();
  await page.keyboard.press("Escape"); await expect(page.locator(".tiptap")).toBeFocused();
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.reload(); await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
});

test("slide reverses in place, moves the workspace and respects reduced motion", async ({ page }) => {
  await start(page); await page.waitForTimeout(700);
  const geometry = () => page.evaluate(() => {
    const panel = document.querySelector("#workshop")!, main = document.querySelector("main")!;
    return { panel: panel.getBoundingClientRect().x, main: main.getBoundingClientRect().x, paper: getComputedStyle(document.querySelector("#paper")!).transform };
  });
  const expanded = await geometry();
  const chrome = await page.evaluate(() => ["header", ".refinement", "#document-tabs", "main"].map(s => document.querySelector(s)!.getBoundingClientRect().x));
  expect(chrome).toEqual([expanded.main, expanded.main, expanded.main, expanded.main]);
  expect(await page.locator("#workshop-heading").evaluate(el => el.getBoundingClientRect().y)).toBe(0);
  expect(await page.locator("#workshop").evaluate(el => el.getBoundingClientRect().y)).toBe(0);
  await page.locator("#workshop-toggle").evaluate((el: HTMLButtonElement) => el.click());
  await page.waitForTimeout(70); const moving = await geometry();
  expect(moving.panel).toBeLessThan(0); expect(moving.panel).toBeGreaterThan(-expanded.main);
  expect(moving.main).toBeLessThan(expanded.main); expect(moving.main).toBeGreaterThan(0);
  expect(moving.paper).toBe(expanded.paper);
  await page.locator("#workshop-toggle").evaluate((el: HTMLButtonElement) => el.click());
  await page.waitForTimeout(700); expect(await geometry()).toEqual(expanded);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator("#workshop").evaluate(el => getComputedStyle(el).transitionDuration)).toBe("0s");
  await page.locator("#workshop-toggle").click(); expect((await geometry()).main).toBe(0);
  await expect(page.locator("#workshop-brand")).not.toBeInViewport();
  await expect(page.locator("#toolbar-more,.toolbar-overflow,.toolbar-brand,#workshop-project")).toHaveCount(0);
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
    await page.waitForTimeout(260); await paint(); const screen = await measure();
    await page.emulateMedia({ media: "print" }); await paint(); const print = await measure();
    await page.emulateMedia({ media: "screen" }); await paint();
    return { screen, print };
  };
  await page.getByRole("button", { name: "Projektbereiche einklappen", exact: true }).click();
  await page.keyboard.press("F11"); const closed = await snapshot(); await page.keyboard.press("F11");
  await page.locator("#workshop-toggle").click(); await page.keyboard.press("F11");
  expect(await snapshot()).toEqual(closed);
});

test("horizontal navigation motion does not repeatedly rewrite unchanged workspace geometry", async ({ page }) => {
  await start(page); await page.waitForTimeout(700);
  await page.evaluate(() => {
    const w = window as any; w.geometryWrites = 0;
    w.geometryObserver = new MutationObserver(records => w.geometryWrites += records.length);
    w.geometryObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    w.geometryObserver.observe(document.querySelector("#workspace-separator"), { attributes: true });
  });
  await page.locator("#workshop-toggle").click(); await page.waitForTimeout(350);
  const writes = await page.evaluate(() => { const w = window as any; w.geometryObserver.disconnect(); return w.geometryWrites; });
  console.log("SHELL_GEOMETRY_WRITES " + writes);
  expect(writes).toBeLessThanOrEqual(6);
});

test("loaded empty role paragraphs still protect their referenced production registry", async ({ page }) => {
  await start(page);
  const doc = workshopFixture(), id = Object.entries(doc.project.roles).find(([, role]: any) => role.name === "MARA")![0];
  for (const block of doc.blocks) if (block.kind === 2 && block.role === id) block.runs = [];
  await load(page, "LEERE ROLLENREFERENZ", doc);
  const present = await page.evaluate(async (id: string) => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { scriptIndex } = await import("/Stromscript/src/script-index.ts" as string);
    return scriptIndex(editor.state.doc).roleReferences.has(id);
  }, id);
  expect(present).toBe(true);
  await section(page, 1).click();
  await expect(page.getByRole("button", { name: "Löschen: MARA", exact: true })).toBeDisabled();
});
