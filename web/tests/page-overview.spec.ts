import { openProductionSection } from "./helpers/menus";
import { selectLayoutProfile, openRoleTab } from "./helpers/menus";
import { chooseOverviewSize } from "./helpers/overview-controls";
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fixture, id } from "./helpers/overview-fixture";
async function load(page: Page, name = "SEITENPROBE", doc = fixture()) {
  await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 20000 });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}
async function start(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(() => { localStorage.setItem("stromscript-workshop-open", "true"); });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit"); await load(page);
}
async function overview(page: Page) {
  await page.locator("#page-overview-toggle").click();
  await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
  await expect(page.locator('.overview-sheet[data-rendered="true"]').first()).toBeVisible({ timeout: 30000 });
}
async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { soloState } = await import("/Stromscript/src/role-solo.ts" as string);
    const { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    const s = soloState();
    return { doc: fromEditor(editor.getJSON()), selection: editor.state.selection.toJSON(), solo: [...s.solo], mute: [...s.mute] };
  });
}
test("complete PDF pages, simultaneous independent colors, view sizes and stable filtered block navigation", async ({ page }) => {
  test.setTimeout(120000); await start(page);
  await page.locator('#paper p[data-kind="3"]').last().click(); await page.keyboard.press("End"); await page.keyboard.type(" PRÜF-UNDO");
  await openRoleTab(page); await page.getByRole("button", { name: "Solo JONAS", exact: true }).click();
  await page.locator("#view-mode").click();
  await expect(page.locator("body")).toHaveAttribute("data-view", "continuous");
  const before = await snapshot(page), zoom = await page.locator("#zoom").inputValue();
  await overview(page);
  await expect(page.locator("#side-tab-roles")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#zoom")).toBeHidden(); await expect(page.locator("#roles-panel .solo-row button")).toHaveCount(0);
  const count = await page.locator(".overview-page").count(); expect(count).toBeGreaterThan(7);
  await expect(page.locator(".overview-number").first()).toHaveText("Titelblatt");
  for (const name of ["MARA", "JONAS", "ATMO", "SFX", "MUSIK"]) await page.getByRole("checkbox", { name: `Hervorheben ${name}`, exact: true }).check();
  const marked = await page.locator(".overview-sheet svg rect").evaluateAll(nodes => [...new Set(nodes.map(n => (n as SVGElement).dataset.channel))]);
  expect(marked.sort()).toEqual([`role:${id(1)}`, `role:${id(2)}`, "atmo", "sfx", "musik"].sort());
  expect(await page.locator(`rect[data-channel="role:${id(1)}"]`).count()).toBeGreaterThan(9);
  await expect(page.locator(`rect[data-channel="role:${id(1)}"]`).first()).toHaveAttribute("fill", "#d97a9e");
  await chooseOverviewSize(page, "Groß");
  await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "large");
  expect(await page.locator(".overview-page").count()).toBe(count);
  expect(await snapshot(page)).toEqual(before);
  await page.keyboard.type("NICHT EINFÜGEN"); expect((await snapshot(page)).doc).toEqual(before.doc);
  await page.locator("#page-overview-toggle").click();
  await expect(page.locator("body")).toHaveAttribute("data-view", "continuous");
  await expect(page.locator("#zoom")).toHaveValue(zoom); expect(await snapshot(page)).toEqual(before);
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("PRÜF-UNDO");
  await overview(page);
  await expect(page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true })).toBeChecked();
  // This full-script page starts in MARA's continued take, hidden by JONAS Solo.
  await page.getByRole("button", { name: "Seite 2 im Skript öffnen", exact: true }).click();
  expect((await snapshot(page)).solo).toEqual(before.solo);
  expect(await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string); const { modes } = await import("/Stromscript/src/role-solo.ts" as string);
    return modes(editor.state.doc)?.[editor.state.selection.$head.index(0)];
  })).not.toBe("hide");
  await overview(page);
  await page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true }).evaluate(el => (window as any).oldOverviewCheck = el);
  await load(page, "ANDERES DOKUMENT", fixture(2));
  await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
  await expect(page.locator("#roles-panel .solo-row input:checked")).toHaveCount(0);
  await page.evaluate(() => (window as any).oldOverviewCheck.dispatchEvent(new Event("change")));
  await expect(page.locator("#roles-panel .solo-row input:checked")).toHaveCount(0);
  await page.locator("#document-tabs button[role=tab]").first().click();
  await expect(page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true })).toBeChecked();
  await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "large");
});

test("size lives in the checked View submenu and persists before opening documents and after restart", async ({ page }, info) => {
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await chooseOverviewSize(page, "Groß");
  await expect(page.locator("#overview-size-large")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#overview-size-small")).toHaveAttribute("aria-checked", "false");
  await expect(page.locator("#page-overview")).toBeHidden(); await expect(page.locator("#overview-sizes")).toHaveCount(0);
  await expect(page.locator(".refinement")).not.toContainText("Groß"); await expect(page.locator(".refinement")).not.toContainText("Klein");
  await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await load(page, "MENÜPROBE", fixture(2)); await overview(page);
  await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "large");
  await page.locator("header nav > details > summary").filter({ hasText: /^Ansicht$/ }).click();
  await page.locator("#overview-size-menu > summary").click();
  await expect(page.getByRole("menuitemradio", { name: "Groß", exact: true })).toHaveAttribute("aria-checked", "true");
  await page.screenshot({ path: info.outputPath("groessenauswahl-im-ansichtmenue.png") });
  if (process.env.STROM_OVERVIEW_SHOTS) { mkdirSync(process.env.STROM_OVERVIEW_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_OVERVIEW_SHOTS, `${info.project.name}-groessenauswahl-im-ansichtmenue.png`) }); }
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await page.locator("header nav > details > summary").filter({ hasText: /^Ansicht$/ }).click();
  await page.locator("#overview-size-menu > summary").focus(); await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitemradio", { name: "Klein", exact: true })).toBeFocused(); await page.keyboard.press("Enter");
  await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "small");
  await load(page, "WEITERES DOKUMENT", fixture(1)); await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "small");
});

for (const profile of ["classic", "compact"]) test(`exact ${profile} output with cover and continuations; responsive sizes at 125/150 UI percent`, async ({ page }, info) => {
  test.setTimeout(120000); await start(page); await selectLayoutProfile(page, profile);
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  const printGeometry = async () => page.evaluate(() => ["#script-frame", "#editor-cover-frame", "#paper", ".tiptap"].map(selector => {
    const el = document.querySelector(selector)!, style = getComputedStyle(el);
    return { selector, width: style.width, height: style.height, transform: style.transform, visibility: style.visibility, position: style.position };
  }));
  await page.emulateMedia({ media: "print" }); const printed = await printGeometry(); await page.emulateMedia({ media: "screen" });
  const result = await page.evaluate(async (profile) => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const { channels } = await import("/Stromscript/src/role-solo.ts" as string);
    const doc = fromEditor(editor.getJSON());
    const plain = await output(doc, profile), view = await output(doc, profile, undefined, undefined, { overviewChannels: channels(editor.state.doc) });
    return { pages: plain.pageCount, identical: JSON.stringify(plain.placements) === JSON.stringify(view.placements), plainMarks: plain.marks.length,
      viewMarks: view.marks.length, anchors: view.overview.anchors, continued: plain.placements.filter((p: any) => p.text.includes("FORTS")).length };
  }, profile);
  expect(result.identical).toBe(true); expect(result.plainMarks).toBe(0); expect(result.viewMarks).toBe(0);
  expect(result.anchors).toHaveLength(result.pages - 1); expect(result.continued).toBeGreaterThan(0);
  await openRoleTab(page); await overview(page);
  await expect(page.locator(".overview-page")).toHaveCount(result.pages);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#page-overview")).toBeHidden(); expect(await printGeometry()).toEqual(printed);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true }).check();
  await page.getByRole("checkbox", { name: "Hervorheben JONAS", exact: true }).check();
  await page.getByRole("checkbox", { name: "Hervorheben SFX", exact: true }).check();
  for (const scale of [125, 150]) for (const size of ["Klein", "Groß"]) {
    await page.locator("header summary").filter({ hasText: /^Ansicht$/ }).click();
    await page.locator("#ui-scale-settings").click(); await page.locator("#ui-scale-presets").selectOption(String(scale)); await page.locator("#ui-scale-close").click();
    await chooseOverviewSize(page, size);
    await expect(page.locator(".overview-sheet").first()).toHaveCSS("width", size === "Klein" ? "174px" : "270px");
    await expect(page.locator(".overview-sheet").first()).toBeInViewport();
    await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true");
    await page.screenshot({ path: info.outputPath(`${profile}-${scale}-${size}.png`) });
    if (process.env.STROM_OVERVIEW_SHOTS) { mkdirSync(process.env.STROM_OVERVIEW_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_OVERVIEW_SHOTS, `${info.project.name}-${profile}-${scale}-${size}.png`) }); }
  }
  for (const width of [1024, 768, 420]) {
    await page.setViewportSize({ width, height: 1024 });
    if (await page.locator("#workshop-toggle").getAttribute("aria-expanded") === "true") await page.locator("#workshop-toggle").click();
    for (const size of ["Klein", "Groß"]) {
      await chooseOverviewSize(page, size);
      await expect.poll(() => page.locator("main").evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await expect(page.locator(".overview-sheet").first()).toBeInViewport();
    }
    await page.screenshot({ path: info.outputPath(`${profile}-schmal-${width}.png`) });
  }
  await page.locator(".overview-page").nth(2).focus(); await page.keyboard.press("Enter");
  await expect(page.locator(".tiptap")).toBeFocused();
});

test("five navigation entries and all management/report accesses share document-bound work areas", async ({ page }, info) => {
  test.setTimeout(120000); await start(page);
  await expect(page.locator("#workshop nav button")).toHaveText(["Skript", "Story Forge", "Rollen & Besetzung", "Castingtexte", "Unterlagen & Berichte"]);
  await expect(page.locator("#reports")).toHaveCount(0);
  for (const source of ["left", "right", "collapsed"]) {
    if (source === "left") await page.locator("#workshop-section-1").click();
    if (source === "right") { await openRoleTab(page); await page.locator("#solo-open-casting").click(); }
    if (source === "collapsed") { if(await page.locator("body").evaluate(el=>el.classList.contains("workshop-open")))await page.locator("#workshop-toggle").click();await openProductionSection(page,1);await expect(page.locator("#menu-casting")).toHaveCount(0); }
    await expect(page.locator("#workshop-content .management-dialog")).toBeVisible(); await expect(page.locator("dialog:modal")).toHaveCount(0);
    await expect(page.locator(".management-dialog .dialog-tabs button")).toHaveText(["Rollen", "Casting & Besetzung", "Aufnahmestand"]);
    await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
    await page.screenshot({ path: info.outputPath(`gemeinsame-verwaltung-${source}.png`) });
    if (process.env.STROM_OVERVIEW_SHOTS) { mkdirSync(process.env.STROM_OVERVIEW_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_OVERVIEW_SHOTS, `${info.project.name}-verwaltung-${source}.png`) }); }
    await page.locator("#workshop-section-0").click();
  }
  await page.locator("#workshop-section-5").click(); await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Szenen");
  await page.getByLabel("Bericht", { exact: true }).selectOption("Rollen"); await page.locator("#workshop-section-0").click();
  await openProductionSection(page,5);await expect(page.locator("#menu-reports")).toHaveCount(0);
  await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Rollen"); await expect(page.locator("dialog:modal")).toHaveCount(0);
  await load(page, "NEUE BERICHTSART", fixture(1)); await page.locator("#workshop-section-5").click();
  await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Szenen");
});


test("long scripts rasterise progressively and an abandoned generation cannot replace the next view", async ({ page }) => {
  test.setTimeout(120000); await start(page); await load(page, "LANGES SYNTHETISCHES SKRIPT", fixture(160));
  await page.locator("#page-overview-toggle").click();
  await page.locator("#page-overview-toggle").click();
  await expect(page.locator("#page-overview")).toBeHidden();
  await overview(page);
  const count = await page.locator(".overview-page").count(); expect(count).toBeGreaterThan(80);
  expect(await page.locator('.overview-sheet[data-rendered="true"]').count()).toBeLessThan(count);
  await page.locator(".overview-page").last().scrollIntoViewIfNeeded();
  await expect(page.locator(".overview-sheet").last()).toHaveAttribute("data-rendered", "true", { timeout: 30000 });
  await page.locator("#page-overview-toggle").click();
  await expect(page.locator(".tiptap")).toBeFocused();
});


test.describe("touch overview size", () => {
  test.use({ hasTouch: true, viewport: { width: 768, height: 1024 } });
  test("tablet taps choose a persistent size and open a read-only page", async ({ page }) => {
    await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await page.locator("header nav > details > summary").filter({ hasText: /^Ansicht$/ }).tap();
    await page.locator("#overview-size-menu > summary").tap();
    await page.getByRole("menuitemradio", { name: "Groß", exact: true }).tap();
    await expect(page.locator("#overview-size-large")).toHaveAttribute("aria-checked", "true");
    await load(page, "TOUCH-MENÜPROBE", fixture(1)); await page.locator("#page-overview-toggle").tap();
    await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
    await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "large");
    await page.getByRole("button", { name: "Seite 1 im Skript öffnen", exact: true }).tap();
    await expect(page.locator("#page-overview")).toBeHidden(); await expect(page.locator(".tiptap")).toBeFocused();
  });
});

test("Story Forge authoring pauses the hidden overview and returning rebuilds it once", async ({ page }) => {
  test.setTimeout(120000); await start(page); await overview(page);
  let plans = 0;
  page.on("worker", worker => { if (worker.url().includes("output-worker")) plans++; });
  await page.locator("#workshop-section-6").click(); await page.locator("#forge-view-ideas").click();
  await page.locator(".forge-ideas .ideas-doc").click(); await page.keyboard.type("SYNTHETISCHER GEDANKE BEI PAUSIERTER VORSCHAU");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.waitForTimeout(500); // Longer than the overview's idle debounce.
  expect(plans).toBe(0);
  expect(page.workers().filter(worker => /output-worker|pdf\.worker/.test(worker.url()))).toHaveLength(0);
  await page.locator("#workshop-section-0").click();
  await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
  await expect(page.locator('.overview-sheet[data-rendered="true"]').first()).toBeVisible();
  expect(plans).toBe(1);
  expect((await snapshot(page)).doc.project.ideas[0].text).toBe("SYNTHETISCHER GEDANKE BEI PAUSIERTER VORSCHAU");
});
