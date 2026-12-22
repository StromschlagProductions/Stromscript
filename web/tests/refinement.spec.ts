import { selectLayoutProfile, openProductionSection, openRoleTab } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { readFileSync } from "node:fs";
const fixtureData = JSON.parse(
  readFileSync(
    new URL("../../shared/fixtures/timeline-v1.json", import.meta.url),
    "utf8",
  ),
);
import { test, expect } from "@playwright/test";
import studio from "../../shared/studio.json" with {type:"json"};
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
  await ensureDocument(page);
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
  await expect(page.locator(".tiptap [data-cast]").first()).toHaveAttribute(
    "data-cast",
    "MARA, JONAS",
  );
  await page.locator(".status-display summary").click();
  await page.getByLabel("Take und Takezahl", { exact: true }).check();
  await page.locator(".status-display summary").click();
  await expect(page.locator("#navigator-statistics")).toContainText(
    "Take 0 / 3",
  );
  await expect(page.locator("#zoom")).toHaveValue("150");
  const before = await page.locator(".tiptap").textContent();
  await selectLayoutProfile(page, "compact");
  await page.locator("#zoom").selectOption("100");
  expect(await page.locator(".tiptap").textContent()).toBe(before);
  await page.locator("#zoom").selectOption("200");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator("#zoom")).toHaveValue("200");
  await expect(page.locator("#profile")).toHaveValue("compact");
  await selectLayoutProfile(page, "classic");
  await page.locator("#zoom").selectOption("100");
  await page.locator("main").evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: info.outputPath("classic-02.png") });
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await page.locator("#casting-overview tbody tr").first().click();
  await page
    .getByLabel("Zugewiesener Sprecher / Forum-Alias")
    .fill("Teststimme");
  await page
    .getByRole("button", { name: "Direkt zuweisen", exact: true })
    .click();
  await openProductionSection(page, 0);
  await expect(page.locator(".management-dialog")).toHaveCount(0);
  await page.reload();
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
  await page.locator("#casting-overview tbody tr").first().click();
  await expect(
    page.getByLabel("Zugewiesener Sprecher / Forum-Alias"),
  ).toHaveValue("Teststimme");
});
test("A4-Vorschau, PDF und alte Typen bleiben lesbar", async ({ page }) => {
  const d = fixture();
  d.blocks.push({
    id: "30000000-0000-4000-8000-000000000001",
    kind: 9,
    runs: [["Alte Notiz", false, true]],
  });
  await open(page, d);
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(8);
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#preview").click();
  await expect(page.locator("#report-dialog iframe")).toBeVisible();
  await page.getByRole("button", { name: "Schließen", exact: true }).click();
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
  await page.locator("#download-copy").click();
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
    if (p.text === "(MEHR)") {
      // The footer is below the body, matching the visible page continuation.
      expect(p.y).toBeCloseTo((297-studio.profiles[0].bottom)*72/25.4+9,0);
      expect(p.baseline!+p.size).toBeLessThan(297*72/25.4);
    } else expect(p.y).toBeLessThan(780);
  }
  await page.locator("#zoom").selectOption("200");
  expect(await inspect()).toEqual(first);
  await page
    .locator("#font-file")
    .setInputFiles("public/fonts/CourierPrime-Regular.ttf");
  await expect(page.locator("#profile")).toHaveValue("classic");
  await expect(page.locator('#profile option[value="hybrid"]')).toHaveCount(0);
  await page.reload();
  const ready = page.waitForEvent("download");
  await page.locator("#pdf").click();
  const download = await ready;
  await download.saveAs(info.outputPath("Mehrseitig.pdf"));
  await page.locator("#zoom").selectOption("100");
  await page.locator("main").evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: info.outputPath("hybrid-02.png") });
});
