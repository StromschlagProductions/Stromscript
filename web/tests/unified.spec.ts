import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { analyze } from "../src/production";
import {
  normalize,
  validate,
  toEditor,
  fromEditor,
  uiKinds,
  next,
  tabNext,
} from "../src/model";
const studio = JSON.parse(readFileSync("../shared/studio.json", "utf8"));
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
test("Gemeinsamer Vertrag und verlustfreier Formataustausch", () => {
  expect(uiKinds).toEqual([0, 5, 6, 7, 10, 2, 4, 3]);
  expect(next).toEqual(studio.enter);
  expect(tabNext).toEqual(studio.tab);
  const legacy = structuredClone(fixture);
  legacy.blocks.push({
    id: "90000000-0000-4000-8000-000000000001",
    kind: 1,
    runs: [["Alte Handlung", true, true]],
  });
  expect(fromEditor(toEditor(validate(legacy))).blocks).toEqual(legacy.blocks);
  expect(normalize(" Straße ")).toBe("straße");
  const compatibility = JSON.parse(
    readFileSync("../shared/fixtures/legacy-roles-v1.json", "utf8"),
  );
  expect(fromEditor(toEditor(validate(compatibility))).blocks).toEqual(
    compatibility.blocks,
  );
  const aliases = structuredClone(fixture);
  aliases.blocks[3].runs = [["Straße", false, false]];
  aliases.blocks[6].runs = [["STRASSE", false, false]];
  aliases.blocks[6].role = aliases.blocks[3].role;
  expect(() => validate(aliases)).not.toThrow();
  expect(fromEditor(toEditor(aliases)).blocks).toEqual(aliases.blocks);
  expect(analyze(fixture).takes).toHaveLength(5);
});
test("Studio Grey Vergleich und korrigierte Ausgabe", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  page.on("dialog", (d) => d.accept());
  await page.locator("#file").setInputFiles({
    name: "Studio.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(8);
  await page
    .locator(".tiptap p")
    .first()
    .click({ position: { x: 1, y: 5 } });
  await page.keyboard.press("Home");
  await expect(page.locator("#kind")).toHaveValue("0");
  await page.locator("main").evaluate((el) => {
    el.scrollTop = 0;
    el.scrollLeft = 0;
  });
  await expect(page.locator("#zoom")).toHaveValue("150");
  await expect(page.locator("aside")).toBeVisible();
  const color = await page
    .locator("main")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  // I22 changes only the surrounding shell; paper remains pure white.
  expect(color).toBe("rgb(21, 25, 30)");
  await expect(page.locator(".page-surface").first()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const folder =
    info.project.name === "chromium" ? process.env.STROM_SHOTS : undefined;
  const file = folder ? resolve(folder, "Web.png") : info.outputPath("Web.png");
  if (folder) mkdirSync(folder, { recursive: true });
  await page.screenshot({ path: file });
  if (folder) {
    const ready = page.waitForEvent("download");
    await page.locator("#pdf").click();
    await (await ready).saveAs(resolve(folder, "Web-Beispiel.pdf"));
  }

  const result = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const r = await output(doc, "classic");
    return r.placements;
  }, fixture);
  const take1 = result.filter((p: any) => p.text === "1" && p.y > 150);
  expect(take1).toHaveLength(2);
  expect(take1[0].y).toBe(take1[1].y);
  const classic = studio.profiles[0];
  expect(take1[0].x).toBeCloseTo((classic.left * 72) / 25.4, 4);
  expect(take1[1].x).toBeCloseTo(((210 - classic.right + 3) * 72) / 25.4, 4);
  const cast = result.filter(
    (p: any) => p.text === "MARA," || p.text === "MARA, JONAS",
  );
  expect(cast.length).toBeGreaterThan(0);
  expect(cast[0].size).toBe(12);
  const width = await page.locator("aside").evaluate((el) => el.clientWidth);
  await page
    .getByRole("separator", { name: "Breite des Szenennavigators" })
    .focus();
  await page.keyboard.press("ArrowLeft");
  expect(
    await page.locator("aside").evaluate((el) => el.clientWidth),
  ).toBeGreaterThan(width);
  const many = {
    format: "stromscript",
    version: 1,
    blocks: [
      {
        id: "80000000-0000-4000-8000-000000000001",
        kind: 0,
        runs: [["BESETZUNG", false, false]],
      },
    ] as any[],
  };
  const names = [
    "ALEXANDER",
    "BARBARA",
    "CAROLINE",
    "DANIEL",
    "ELISABETH",
    "FRIEDRICH",
    "GABRIELE",
    "HEINRICH",
    "ISABELLA",
    "JOHANNES",
  ];
  for (let i = 0; i < names.length; i++) {
    many.blocks.push({
      id: "80000000-0000-4000-8000-" + String(i * 2 + 2).padStart(12, "0"),
      kind: 2,
      role: "81000000-0000-4000-8000-" + String(i + 1).padStart(12, "0"),
      runs: [[names[i], false, false]],
    });
    many.blocks.push({
      id: "80000000-0000-4000-8000-" + String(i * 2 + 3).padStart(12, "0"),
      kind: 3,
      runs: [["Ja.", false, false]],
    });
  }
  await page.locator("#file").setInputFiles({
    name: "Besetzung.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(many)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect
    .poll(async () =>
      page
        .locator(".tiptap p")
        .first()
        .evaluate((el) => {
          if (!el.isConnected || !el.nextElementSibling?.matches(".scene-cast"))
            return false;
          const style = getComputedStyle(el),
            cast = getComputedStyle(el.nextElementSibling!);
          return (
            cast.borderTopStyle === "none" &&
            cast.fontSize === "16px" &&
            cast.textAlign === "left"
          );
        }),
    )
    .toBe(true);
  const castOutput = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    return (await output(doc as any, "classic")).placements.filter((p: any) =>
      /^[A-Z]+,$/.test(p.text),
    );
  }, many);
  expect(new Set(castOutput.map((p: any) => p.y)).size).toBeGreaterThan(1);
  expect(castOutput.every((p: any) => p.size === 12)).toBe(true);
});
