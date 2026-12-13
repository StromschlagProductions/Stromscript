import { readFileSync } from "node:fs";
const fixtureData = JSON.parse(
  readFileSync(
    new URL("../../shared/fixtures/timeline-v1.json", import.meta.url),
    "utf8",
  ),
);
import { test, expect } from "@playwright/test";
import { analyze } from "../src/production";
import { validate, type Document } from "../src/model";
function fixture(): Document {
  return structuredClone(fixtureData) as Document;
}

test("Desktop Modellvertrag 1: exakter Referenzvektor und Cursor", () => {
  expect(() => validate({ ...fixture(), speakers: false })).toThrow();
  const d = fixture(),
    a = analyze(d);
  expect(a.takes).toHaveLength(3);
  expect(a.takes.reduce((v, t) => v + t.words, 0)).toBe(8);
  expect(a.speech).toBeCloseTo(4.25, 12);
  expect(a.total).toBeCloseTo(6.15, 12);
  expect(a.takeNumber[5]).toBe(0);
  expect(a.at(4, 4)).toBeCloseTo(0.4, 12);
  expect(a.scenes[1].duration).toBeCloseTo(2.25, 12);
  d.blocks.splice(5, 0, {
    id: "20000000-0000-4000-8000-000000000001",
    kind: 5,
    runs: [["Wind", false, false]],
  });
  expect(analyze(d).total).toBeCloseTo(6.15, 12);
});
async function open(page: any, d: Document) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  page.on("dialog", (v: any) => v.accept());
  await page.locator("#file").setInputFiles({
    name: "Synthetisch.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(d)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
}
test("Nummern, Mehrabsatz-Takes, Profile, Zoom und Bericht", async ({
  page,
}, info) => {
  await open(page, fixture());
  await expect(page.locator(".tiptap [data-number]")).toHaveCount(2);
  await expect(page.locator("[data-take]")).toHaveCount(3);
  await expect(page.locator("[data-cast]").first()).toHaveAttribute(
    "data-cast",
    "MARA, JONAS",
  );
  await expect(page.locator("#timeline")).toContainText("Skript ≈ 0:06");
  await expect(page.locator("#zoom")).toHaveValue("150");
  const before = await page.locator(".tiptap").textContent();
  await page.selectOption("#profile", "compact");
  await page.locator("#zoom").fill("100");
  await page.locator("#zoom").press("Tab");
  expect(await page.locator(".tiptap").textContent()).toBe(before);
  await page.locator("#zoom").fill("175");
  await page.locator("#zoom").press("Tab");
  await page.reload();
  await expect(page.locator("#zoom")).toHaveValue("175");
  await expect(page.locator("#profile")).toHaveValue("compact");
  await page.selectOption("#profile", "classic");
  await page.locator("#zoom").fill("100");
  await page.locator("#zoom").press("Tab");
  await page.locator("main").evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: info.outputPath("classic-02.png") });
  await page.getByText("Werkzeuge", { exact: true }).click();
  await page.locator("#reports").click();
  await expect(
    page.getByRole("cell", { name: "MARA", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Sprecher für MARA").fill("Teststimme");
  await page.getByLabel("Sprecher für MARA").press("Tab");
  await page.locator("#close-dialog").click();
  await page.reload();
  await page.getByText("Werkzeuge", { exact: true }).click();
  await page.locator("#reports").click();
  await expect(page.getByLabel("Sprecher für MARA")).toHaveValue("Teststimme");
});
test("A4-Vorschau, PDF und alte Typen bleiben lesbar", async ({ page }) => {
  const d = fixture();
  d.blocks.push({
    id: "30000000-0000-4000-8000-000000000001",
    kind: 9,
    runs: [["Alte Notiz", false, true]],
  });
  await open(page, d);
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(7);
  await page.getByText("Werkzeuge", { exact: true }).click();
  await page.locator("#preview").click();
  await expect(page.locator(".output-page")).toHaveCount(1);
  await expect(page.locator(".output-page")).toContainText("MARA, JONAS");
  await page.locator("#close-dialog").click();
  const ready = page.waitForEvent("download");
  await page.locator("#pdf").click();
  const download = await ready;
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");
  expect(bytes.length).toBeGreaterThan(10000);
  await page.getByText("Datei", { exact: true }).click();
  const filePromise = page.waitForEvent("download");
  await page.locator("#save").click();
  const file = await filePromise;
  const input = await file.createReadStream();
  const saved = [];
  for await (const c of input!) saved.push(c);
  expect(JSON.parse(Buffer.concat(saved).toString()).blocks.at(-1)).toEqual(
    d.blocks.at(-1),
  );
});
test("Mehrseitige Ausgabe bleibt bei Zoom identisch; lokale Schrift", async ({
  page,
}, info) => {
  const d = fixture();
  d.blocks.splice(
    5,
    0,
    ...Array.from({ length: 50 }, (_, i) => ({
      id: `40000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      kind: 3,
      runs: [
        [
          "Ein langer synthetischer Dialog mit Umlauten: Grüße, Öl, Straße. ".repeat(
            5,
          ),
          i % 2 === 0,
          false,
        ] as [string, boolean, boolean],
      ],
    })),
  );
  await open(page, d);
  const inspect = async () =>
    page.evaluate(async (doc) => {
      const { output } = await import("/Stromscript/src/output.ts" as string);
      const r = await output(doc, "classic");
      return { placements: r.placements, pages: r.pageCount };
    }, d);
  const first = await inspect();
  expect(first.pages).toBeGreaterThan(2);
  for (const p of first.placements) {
    expect(p.x).toBeGreaterThan(0);
    expect(p.y).toBeLessThan(780);
  }
  await page.locator("#zoom").fill("250");
  await page.locator("#zoom").press("Tab");
  expect(await inspect()).toEqual(first);
  await page
    .locator("#font-file")
    .setInputFiles("public/fonts/CourierPrime-Regular.ttf");
  await expect(page.locator("#heading-font")).toHaveValue("0");
  await page.selectOption("#profile", "hybrid");
  await page.reload();
  await expect(page.locator("#heading-font")).toHaveValue("0");
  const ready = page.waitForEvent("download");
  await page.locator("#pdf").click();
  const download = await ready;
  await download.saveAs(info.outputPath("Mehrseitig.pdf"));
  await page.locator("#zoom").fill("100");
  await page.locator("#zoom").press("Tab");
  await page.locator("main").evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: info.outputPath("hybrid-02.png") });
});
