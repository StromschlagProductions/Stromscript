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
  await expect(page).toHaveTitle(/0\.4\.2 DEV/);
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.locator("#kind option:not([disabled])")).toHaveCount(8);
  await expect(page.locator("#document-tabs")).toBeVisible();
  for (const id of ["casting", "cover", "reports"])
    await expect(page.locator("#" + id + " svg")).toBeVisible();
  const palette = await page
    .locator("main")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  if (palette !== "rgb(232, 234, 236)")
    throw Error(
      "Öffentliche Arbeitsfläche hat nicht die neutrale 0.4.2-Palette",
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
  await page.locator("#file").setInputFiles({
    name: "Öffentlicher-Test.stromscript",
    mimeType: "application/json",
    buffer: fixture,
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#scenes button")).toHaveCount(2);
  await expect(page.locator(".page-number")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".scene-cast")).toHaveCount(2);
  await expect(page.locator(".scene-cast").first()).toContainText("BESETZUNG");
  await expect(page.locator("#quick-underline")).toBeVisible();
  await page.getByText("Datei", { exact: true }).click();
  await page.getByText("Bearbeiten", { exact: true }).hover();
  await expect(page.locator("nav > details[open]")).toHaveCount(1);
  await expect(page.locator("nav > details[open] > summary")).toHaveText(
    "Bearbeiten",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("nav > details[open]")).toHaveCount(0);
  await page.locator(".tiptap p").first().click();
  await page.screenshot({ path: "public-check/Web-Live.png" });
  await expect(
    page.locator("#sidebar-tools,#sidebar-collapse,.sidebar-splitter"),
  ).toHaveCount(0);
  const castStyle = await page
    .locator(".scene-cast")
    .first()
    .evaluate((el) => ({
      border: getComputedStyle(el).borderTopStyle,
      background: getComputedStyle(el).backgroundColor,
      color: getComputedStyle(el).color,
      prefixWeight: getComputedStyle(el.querySelector("strong")).fontWeight,
    }));
  expect(castStyle).toEqual({
    border: "none",
    background: "rgba(0, 0, 0, 0)",
    color: "rgb(36, 75, 155)",
    prefixWeight: "700",
  });
  const roleStyle = await page
    .locator('.tiptap p[data-kind="2"]')
    .first()
    .evaluate((el) => ({
      weight: getComputedStyle(el).fontWeight,
      color: getComputedStyle(el).color,
    }));
  expect(roleStyle).toEqual({ weight: "700", color: "rgb(0, 0, 0)" });
  const sidebar = await page
    .locator("aside")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(sidebar).toBe("rgb(244, 245, 246)");
  const bigBuffer = await readFile("../shared/fixtures/studio-042.json");
  const big = JSON.parse(bigBuffer);
  await page.locator("#file").setInputFiles({
    name: "Synthetisches-Grossprojekt.stromscript",
    mimeType: "application/json",
    buffer: bigBuffer,
  });
  await expect(page.locator("#scenes button")).toHaveCount(25);
  await expect(page.locator("#timeline")).toContainText("800");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public-check/Editor-Grossprojekt-Web.png" });
  await page
    .locator("aside")
    .screenshot({ path: "public-check/Szenennavigator-Web.png" });
  await page
    .locator(".scene-cast")
    .first()
    .screenshot({ path: "public-check/Besetzung-Web.png" });
  await page.locator("#casting").click();
  await expect(
    page.getByRole("tab", { name: "Rollen", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#role-table tbody tr")).toHaveCount(30);
  await page.screenshot({ path: "public-check/Rollen-Web.png" });
  await page.getByRole("tab", { name: "Casting", exact: true }).click();
  await expect(page.locator("#casting-overview tbody tr")).toHaveCount(30);
  await page.screenshot({ path: "public-check/Casting-Uebersicht-Web.png" });
  await page
    .locator(
      `#casting-overview tr[data-role-id="${big.project.roleOrder[12]}"]`,
    )
    .click();
  await page
    .locator("#casting-table tbody tr")
    .first()
    .getByRole("button")
    .first()
    .click();
  await page.screenshot({ path: "public-check/Casting-Details-Web.png" });
  await page.getByRole("tab", { name: "Koordination", exact: true }).click();
  await page.screenshot({ path: "public-check/Koordination-Web.png" });
  const evidence = {
    castStyle,
    roleStyle,
    sidebar,
    fixture: { scenes: 25, roles: 30, takes: 800 },
    requestedURL: url,
    finalURL: page.url(),
    status: response.status(),
    title: await page.title(),
    palette,
    toolbarHeight,
    castLines: await page.locator(".scene-cast").count(),
    sidebar: await page
      .locator("aside")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    menusVerified: true,
    underlineAvailable: true,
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
