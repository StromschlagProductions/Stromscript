import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { writingFixture } from "./helpers/writing";

// Referenz-PDF aus Chromium für den Vergleich mit der Ausgabe der Windows-Anwendung
// (WebView2). Dasselbe synthetische Dokument wie in tauri-files.spec.ts.
test("PDF-Referenz aus Chromium", async ({ page }) => {
  test.skip(!process.env.STROM_PDF_REF, "Nur für den PDF-Vergleich");
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Vergleich.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(writingFixture(1))),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 60000,
  });
  const download = page.waitForEvent("download");
  await page.locator("#pdf").click();
  await (await download).saveAs(process.env.STROM_PDF_REF!);
  expect(
    readFileSync(process.env.STROM_PDF_REF!).subarray(0, 5).toString(),
  ).toBe("%PDF-");
});
