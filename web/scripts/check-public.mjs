import { chromium, expect } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
const url = process.env.STROM_PUBLIC_URL;
if (!url) throw Error("STROM_PUBLIC_URL fehlt");
await mkdir("public-check", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
      viewport: { width: 1600, height: 1000 },
    }),
    errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto(url, {
    waitUntil: "networkidle",
    timeout: 45000,
  });
  if (!response?.ok())
    throw Error(`Öffentliche Seite lieferte HTTP ${response?.status()}`);
  await expect(page).toHaveTitle(/0\.4 DEV/);
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(8);
  await expect(page.locator("#document-tabs")).toBeVisible();
  for (const id of ["casting", "cover", "reports"])
    await expect(page.locator("#" + id + " svg")).toBeVisible();
  const palette = await page
    .locator("main")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  if (palette !== "rgb(231, 236, 235)")
    throw Error(
      "Öffentliche Arbeitsfläche hat nicht die vereinbarte 0.4-Palette",
    );
  const toolbarHeight = await page
    .locator(".refinement")
    .evaluate((el) => el.getBoundingClientRect().height);
  if (toolbarHeight > 48)
    throw Error("Öffentliche Symbolleiste ist nicht kompakt");
  const entries = await page
    .locator("script[src]")
    .evaluateAll((nodes) => nodes.map((el) => new URL(el.src).pathname));
  if (
    process.env.STROM_EXPECTED_ENTRY &&
    !entries.includes(process.env.STROM_EXPECTED_ENTRY)
  )
    throw Error(
      "Öffentliches JavaScript stimmt nicht mit dem gerade bereitgestellten Build überein",
    );
  const fixture = await readFile("../shared/fixtures/studio-v1.json");
  await page
    .locator("#file")
    .setInputFiles({
      name: "Öffentlicher-Test.stromscript",
      mimeType: "application/json",
      buffer: fixture,
    });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#scenes button")).toHaveCount(2);
  await expect(page.locator(".page-number")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public-check/Web-Live.png" });
  const evidence = {
    requestedURL: url,
    finalURL: page.url(),
    status: response.status(),
    title: await page.title(),
    palette,
    toolbarHeight,
    entries,
    kindLabels: await page
      .locator("#kind option:not([disabled])")
      .allTextContents(),
    verifiedAt: new Date().toISOString(),
    errors,
  };
  await writeFile(
    "public-check/evidence.json",
    JSON.stringify(evidence, null, 2),
  );
  if (errors.length)
    throw Error(
      "JavaScript-Fehler auf der öffentlichen Seite: " + errors.join("; "),
    );
  console.log(JSON.stringify(evidence));
} finally {
  await browser.close();
}
