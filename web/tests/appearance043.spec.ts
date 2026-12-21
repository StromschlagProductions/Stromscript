import { openRoleTab } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
const big = JSON.parse(
  readFileSync("../shared/fixtures/studio-042.json", "utf8"),
);
async function ready(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetische-UI.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(big)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
async function scale(page: Page, n: number) {
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#ui-scale-settings").click();
  await page.locator("#ui-scale").fill(String(n));
  await page.locator("#ui-scale").press("Tab");
  await page.locator("#ui-scale-close").click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-ui-scale",
    String(n),
  );
}
const css = (page: Page, sel: string, property: string) =>
  page
    .locator(sel)
    .first()
    .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);
test("UI-Skalierung bleibt frei eingebbar; Skriptzoom-Dropdown bleibt unabhängig und nach Neustart erhalten", async ({
  page,
}) => {
  await ready(page);
  await page.selectOption("#zoom", "125");
  await expect(page.locator("#zoom")).toHaveValue("125");
  await expect(page.locator("#zoom-in,#zoom-out,#zoom-presets,input#zoom")).toHaveCount(0);
  const paper = await page.locator("#paper").evaluate((el) => ({
    width: getComputedStyle(el).width,
    padding: getComputedStyle(el).padding,
  }));
  const pdfBefore = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const p = await output(doc, "classic");
    return { pages: p.pageCount, placements: p.placements };
  }, big);
  await scale(page, 150);
  await expect(page.locator("#zoom")).toHaveValue("125");
  // 19.12.2026: text menu titles 14 px base (85 % of 16 px) at UI 150 %.
  expect(await css(page, "nav summary", "font-size")).toBe("21px");
  expect(
    await page.locator("#paper").evaluate((el) => ({
      width: getComputedStyle(el).width,
      padding: getComputedStyle(el).padding,
    })),
  ).toEqual(paper);
  const pdfAfter = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const p = await output(doc, "classic");
    return { pages: p.pageCount, placements: p.placements };
  }, big);
  expect(pdfAfter).toEqual(pdfBefore);
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#ui-scale-settings").click();
  await page.locator("#ui-scale-plus").click();
  await expect(page.locator("#ui-scale")).toHaveValue("155");
  await page.locator("#ui-scale-minus").click();
  await page.locator("#ui-scale").fill("133");
  await page.locator("#ui-scale").press("Tab");
  await page.locator("#ui-scale-close").click();
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await expect(page.locator("html")).toHaveAttribute("data-ui-scale", "133");
  await expect(page.locator("#zoom")).toHaveValue("125");
});
test("Lesbare Verwaltungsfenster bei 100/150/200 Prozent und dunkles Gehäuse mit weißem Papier unabhängig vom Browserdesign", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await ready(page);
  expect(await css(page, "html", "color-scheme")).toBe("dark");
  expect(await css(page, "#script-frame", "color-scheme")).toBe("light");
  await expect(page.locator(".page-surface").first()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await expect(page.locator("#role-table tbody tr")).toHaveCount(30);
  expect(await css(page, ".management-header h2", "font-size")).toBe("22px");
  expect(await css(page, "#role-table th", "font-size")).toBe("15px");
  expect(
    await css(
      page,
      "#role-table td:first-child>span:not(.drag-handle)",
      "font-size",
    ),
  ).toBe("17px");
  expect(
    await css(
      page,
      "#role-table td:first-child>span:not(.drag-handle)",
      "font-weight",
    ),
  ).toBe("700");
  expect(await css(page, ".row-action svg", "width")).toBe("20px");
  const shots = process.env.STROM_SHOTS;
  if (shots && info.project.name === "chromium") {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: shots + "/Rollen-UI100-Web.png" });
  }
  for (const name of ["Casting & Besetzung", "Aufnahmestand"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    if (shots && info.project.name === "chromium")
      await page.screenshot({ path: shots + `/${name}-UI100-Web.png` });
  }
  await page
    .locator(".management-dialog")
    .getByRole("button", { name: "Schließen", exact: true })
    .click();
  for (const n of [150, 200]) {
    await scale(page, n);
    await openRoleTab(page); await page.locator("#solo-open-casting").click();
    await expect(
      page.getByRole("tab", { name: "Rollen", exact: true }),
    ).toBeVisible();
    const table = page.locator("#role-table");
    await expect(table.locator("tbody tr").first()).toBeVisible();
    expect(
      await css(
        page,
        "#role-table td:first-child>span:not(.drag-handle)",
        "font-size",
      ),
    ).toBe(`${(17 * n) / 100}px`);
    if (shots && info.project.name === "chromium")
      await page.screenshot({ path: shots + `/Rollen-UI${n}-Web.png` });
    await page
      .locator(".management-dialog")
      .getByRole("button", { name: "Schließen", exact: true })
      .click();
  }
});
test("Fade-In trennt eindeutige Präfixe im mehrzeiligen Atmo-Absatz ohne Text- oder Auszeichnungsverlust", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const bytes = readFileSync("../shared/fixtures/import043/multiline.fadein");
  const result = await page.evaluate(
    async (data) => {
      const { importFile } = await import(
        "/Stromscript/src/import.ts" as string
      );
      return await importFile(
        new File([Uint8Array.from(data)], "multiline.fadein"),
      );
    },
    [...bytes],
  );
  expect(result.blocks.map((b: any) => b.kind)).toEqual([5, 6, 7, 10, 3]);
  const text = (b: any) => b.runs.map((r: any) => r[0]).join("");
  expect(result.blocks.slice(0, 4).map(text).join("\u2028")).toBe(
    "ATMO: Wind\u2028SFX: Klopfen an der Tür\u2028Leise, dann Stille.\u2028MUSIK: Schluss\u2028REGIE: Pause.",
  );
  expect(result.blocks[1].runs[0]).toEqual(["SF", true, false]);
  expect(result.blocks[1].runs[1][2]).toBe(true);
  expect(result.blocks[2].runs[0][3]).toBe(true);
  expect(text(result.blocks[4])).toBe("SFX: Das sage ich nur.");
});

test("Take-Nummer erscheint beim Rollennamen, leere Spielanweisung zeigt beide Klammern in einer Zeile", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const e = page.locator(".tiptap");
  await page.selectOption("#kind", "2");
  await e.click();
  await e.pressSequentially("LARS");
  await expect(e.locator('p[data-kind="2"]').first()).toHaveAttribute(
    "data-take",
    "1",
  );
  await e.press("Tab");
  const direction = e.locator('p[data-kind="4"]').first();
  await expect(direction).toHaveText("()");
  await expect(direction.locator(".direction-bracket")).toHaveCount(2);
  const brackets = await direction.evaluate((el) => ({
    before: getComputedStyle(el, "::before").content,
    after: getComputedStyle(el, "::after").content,
    height: el.getBoundingClientRect().height,
    br: el.querySelector("br")?.getBoundingClientRect().height,
  }));
  expect(brackets.before).toBe("none");
  expect(brackets.after).toBe("none");
  expect(brackets.br).toBe(0);
  expect(brackets.height).toBeLessThan(30);
  if (process.env.STROM_SHOTS && info.project.name === "chromium")
    await page.screenshot({
      path: process.env.STROM_SHOTS + "/Leerer-Take-Web.png",
    });
  await e.press("Enter");
  await expect(e.locator('p[data-kind="4"]')).toHaveCount(0);
  await expect(e.locator('p[data-kind="3"]').last()).toHaveText("");
  await page.selectOption("#kind", "4");
  await e.pressSequentially("(");
  expect(
    await direction.evaluate((el) => getComputedStyle(el, "::before").content),
  ).toBe("none");
  await e.pressSequentially("leise)");
  await expect(direction).toHaveText("(leise)");
  await e.press("Tab");
  await e.pressSequentially("Hallo.");
  await e.press("Enter");
  await e.pressSequentially("MARA");
  await expect(e.locator('p[data-kind="2"]').last()).toHaveAttribute(
    "data-take",
    "2",
  );
  await e.press("Home");
  await e.press("Shift+End");
  await e.press("Backspace");
  await expect(e.locator('p[data-kind="2"]').last()).not.toHaveAttribute(
    "data-take",
  );
});
