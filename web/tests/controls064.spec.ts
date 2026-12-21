import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { sceneSuggestions } from "../src/textflow";
import { nearestZoom, zoomValues } from "../src/script-zoom";
import studio from "../../shared/studio.json" with { type: "json" };
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
async function ready(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
async function load(page: Page) {
  await page.locator("#file").setInputFiles({
    name: "Synthetisch.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
test("gemeinsame Zoomstufen, eindeutige Migration und Szenenzeiten", () => {
  expect(zoomValues).toEqual([50, 75, 100, 125, 150, 200]);
  for (const [old, mapped] of [
    [110, 100],
    [137, 125],
    [175, 200],
    [300, 200],
    [0, 150],
    [125, 125],
    [150, 150],
  ])
    expect(nearestZoom(old)).toBe(mapped);
  for (const prefix of [
    "EXT. STRASSE MELBOURNE-",
    "EXT. STRASSE MELBOURNE - ",
    "EXT. STRASSE MELBOURNE  –  ",
    "EXT. STRASSE MELBOURNE - - ",
  ]) {
    expect(sceneSuggestions(prefix, [])).toEqual(
      studio.sceneTimes.map((t) => "EXT. STRASSE MELBOURNE - " + t),
    );
  }
  expect(sceneSuggestions("EXT. STRASSE MELBOURNE- N", [])).toEqual([
    "EXT. STRASSE MELBOURNE - NACHT",
    "EXT. STRASSE MELBOURNE - NACHMITTAG",
  ]);
  expect(
    sceneSuggestions("EXT. STRASSE MELBOURNE - NÄ", [
      "INT. STUDIO - NÄCHSTER MORGEN",
    ]),
  ).toEqual(["EXT. STRASSE MELBOURNE - NÄCHSTER MORGEN"]);
});
test("ein Zoom-Dropdown: alle Stufen, Gerätespeicherung, unabhängige Oberfläche und unveränderte Daten/PDF", async ({
  page,
}) => {
  await ready(page);
  await load(page);
  await expect(page.locator("#zoom")).toHaveValue("150");
  await expect(page.locator("#zoom")).toHaveJSProperty("tagName", "SELECT");
  await expect(page.locator("#zoom option")).toHaveText(
    zoomValues.map((n) => `${n} %`),
  );
  await expect(
    page.locator("#zoom-in,#zoom-out,#zoom-presets,input#zoom"),
  ).toHaveCount(0);
  const snapshot = () =>
    page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const { fromEditor } = await import(
        "/Stromscript/src/model.ts" as string
      );
      const { output } = await import("/Stromscript/src/output.ts" as string);
      const d = fromEditor(editor.getJSON()),
        pdf = await output(d, "classic");
      return {
        blocks: d.blocks,
        documentId: d.documentId,
        sourceImport: d.sourceImport,
        pages: pdf.pageCount,
        placements: pdf.placements,
      };
    });
  const before = await snapshot();
  for (const zoom of zoomValues) {
    await page.selectOption("#zoom", String(zoom));
    await expect(page.locator("#zoom")).toHaveValue(String(zoom));
    await expect
      .poll(() => page.locator(".page-surface").count())
      .toBeGreaterThan(0);
    const width = await page
      .locator(".page-surface")
      .first()
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeCloseTo((((210 * 96) / 25.4) * zoom) / 100, 0);
    expect(await snapshot()).toEqual(before);
  }
  await page.selectOption("#zoom", "125");
  await page.locator("#quick-new").click();
  await expect(page.locator("#zoom")).toHaveValue("125");
  await page.reload();
  await expect(page.locator("#zoom")).toHaveValue("125");
  await expect(page.locator("html")).toHaveAttribute("data-ui-scale", "100");
});
test("ältere Ansichtspräferenz wird einmalig auf nächste Stufe abgebildet", async ({
  page,
}) => {
  await ready(page);
  await load(page);
  await page.evaluate(async () => {
    const { activeEntry, saveView, persistWorkspace } = await import(
      "/Stromscript/src/workspace.ts" as string
    );
    saveView({ ...activeEntry().view, zoom: 137 });
    // persist the historic view, then emulate a first start with the new version.
    await persistWorkspace(false);
    localStorage.removeItem("strom-script-zoom");
  });
  await page.reload();
  await expect(page.locator("#zoom")).toHaveValue("125");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("strom-script-zoom")))
    .toBe("125");
});
test("Menüpfad folgt Maus und Tastatur; Escape, Außenklick, Befehl und abgebrochene Dateiauswahl schließen", async ({
  page,
}) => {
  await ready(page);
  const file = page.locator("nav > details").first();
  const menu = file.locator(":scope > .menu-items");
  const imports = file
    .locator("details.submenu")
    .filter({ has: page.locator("summary", { hasText: "Importieren" }) });
  const summary = imports.locator("summary");
  const panel = imports.locator(".submenu-items");
  await file.locator(":scope > summary").click();
  await summary.hover();
  await expect(panel).toBeVisible();
  await panel.getByRole("button").first().hover();
  await expect(panel).toBeVisible();
  await menu.locator("#file-drive-menu > summary").hover();
  await expect(panel).not.toBeVisible();
  await summary.focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel.getByRole("button").first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(panel.getByRole("button").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(file).toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(file).not.toHaveAttribute("open", "");
  // Every nested menu path must close when a different top-level path is entered.
  for (const [label, topIndex, next] of [["Importieren", 0, "Ansicht"], ["Exportieren", 0, "Ansicht"], ["Projekt", 0, "Ansicht"], ["Layoutprofil", 2, "Datei"]] as const) {
    const top = page.locator("header nav > details").nth(topIndex);
    await top.locator(":scope > summary").click();
    const sub = top
      .locator("details.submenu")
      .filter({ has: page.locator("summary", { hasText: new RegExp(`^${label}$`) }) });
    await sub.locator("summary").hover();
    await expect(sub.locator(".submenu-items")).toBeVisible();
    await page.getByText(next, { exact: true }).hover();
    await expect(sub.locator(".submenu-items")).not.toBeVisible();
    await page.mouse.click(1590, 990);
    await expect(page.locator("nav details[open]")).toHaveCount(0);
  }
  // Fountain retains its real context path after removal from Bearbeiten.
  await page.locator(".tiptap").click({ button: "right" });
  const fountain = page.locator(".context-menu details.submenu").filter({ has: page.locator("summary", { hasText: "Fountain" }) });
  await fountain.locator("summary").hover();
  await expect(fountain.locator(".submenu-items")).toBeVisible();
  await page.mouse.click(1590, 990);
  await expect(page.locator(".context-menu")).toHaveCount(0);
  await file.locator(":scope > summary").click();
  await summary.hover();
  const chooser = page.waitForEvent("filechooser");
  await panel.getByRole("button", { name: /Klartext/ }).click();
  await (await chooser).setFiles([]);
  await expect(page.locator("nav details[open]")).toHaveCount(0);
  await expect(page.locator("nav .floating-menu:popover-open")).toHaveCount(0);
});
test("vollständige Szenenvorschläge passen ohne Umbruch und werden am Rand verschoben; Originaltitel bleibt bis Übernahme", async ({
  page,
}) => {
  await ready(page);
  const e = page.locator(".tiptap");
  await e.click();
  await e.pressSequentially("EXT. STRASSE MELBOURNE-");
  const popup = page.locator("#suggestions");
  await expect(popup).toBeVisible();
  const longest = popup.getByRole("option", {
    name: "EXT. STRASSE MELBOURNE - KONTINUIERLICH",
    exact: true,
  });
  await expect(longest).toHaveCount(1);
  expect(
    await longest.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  expect(await longest.evaluate((el) => getComputedStyle(el).whiteSpace)).toBe(
    "nowrap",
  );
  await expect(e.locator("p").first()).toHaveText("EXT. STRASSE MELBOURNE-");
  await page.setViewportSize({ width: 900, height: 700 });
  await e.press("Control+Space");
  const box = await popup.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(7);
  expect(box!.x + box!.width).toBeLessThanOrEqual(893);
  await longest.click();
  await expect(e.locator("p").first()).toHaveText(
    "EXT. STRASSE MELBOURNE - KONTINUIERLICH",
  );
  await e.press("Control+z");
  await expect(e.locator("p").first()).toHaveText("EXT. STRASSE MELBOURNE-");
});
test("kompakte Kopfzeile bleibt bei UI 100/150/200 lesbar und ohne Branding-Überlappung", async ({
  page,
}, info) => {
  await ready(page);
  await load(page);
  const rows = [];
  for (const scale of [100, 150, 200]) {
    if (scale !== 100) {
      await page.getByText("Ansicht", { exact: true }).click();
      await page.locator("#ui-scale-settings").click();
      await page.locator("#ui-scale").fill(String(scale));
      await page.locator("#ui-scale").press("Tab");
      await page.locator("#ui-scale-close").click();
    }
    const geometry = await page.evaluate(() => {
      const selectors = [
        "header",
        ".refinement",
        "#document-tabs",
        "main",
        ".toolbar-commands",
        "#workshop-heading",
        "#workshop-brand strong",
        "#workshop",
      ];
      return {
        boxes: Object.fromEntries(
          selectors.map((s) => [
            s,
            document.querySelector(s)!.getBoundingClientRect().toJSON(),
          ]),
        ),
        font: getComputedStyle(document.querySelector("nav summary")!).fontSize,
      };
    });
    // 19.12.2026: text menu titles use a 14 px base (85 % of 16 px), still scaled.
    expect(geometry.font).toBe(`${(14 * scale) / 100}px`);
    expect(geometry.boxes[".toolbar-commands"].right).toBeLessThanOrEqual(geometry.boxes[".refinement"].right + 1);
    await expect(page.locator("#toolbar-more,.toolbar-overflow,.toolbar-brand")).toHaveCount(0);
    expect(geometry.boxes["#workshop-brand strong"].right).toBeLessThanOrEqual(geometry.boxes["#workshop"].right);
    rows.push({ scale, ...geometry });
    if (process.env.STROM_SHOTS && info.project.name === "chromium") {
      mkdirSync(process.env.STROM_SHOTS, { recursive: true });
      await page.screenshot({
        path: `${process.env.STROM_SHOTS}/Kopfzeile-UI${scale}-Web.png`,
      });
    }
  }
  if (process.env.STROM_SHOTS)
    writeFileSync(
      `${process.env.STROM_SHOTS}/Kopfzeile-Web.json`,
      JSON.stringify(rows, null, 2),
    );
});
