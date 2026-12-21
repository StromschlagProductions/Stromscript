import { selectLayoutProfile, openRoleTab } from "./menus";
import { expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));

// Both captures operate the identical application and synthetic project through its UI.
export async function captureComparison(page: Page, native?: { root: string; dialogs(paths: string[]): void }) {
  const folder = process.env.STROM_UI_SHOTS!;
  mkdirSync(folder, { recursive: true });
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (!native) await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  for (const name of ["Hafenprobe", "Ein langer synthetischer Projektname – Die Nacht hinter dem Leuchtturm", "Studio-Vergleich"]) {
    await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(studio)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  }
  {
    // Real local commit, not a fabricated green status or Google connection.
    await page.keyboard.press("Control+s");
    const save = page.getByRole("dialog", { name: "Speichern unter", exact: true });
    await save.getByLabel("Geräteabgleich", { exact: true }).uncheck();
    if (native) native.dialogs([join(native.root, "Studio-Vergleich.stromscript")]);
    await save.getByRole("button", { name: "Speichern", exact: true }).click();
    if (native) await expect(page.locator("#native-target")).toHaveAttribute("data-state", "saved");
    else {
      await expect(page.locator("#sync-status")).toContainText("✓ Lokal gesichert");
      await expect(page.locator("#sync-status")).toHaveClass(/confirmed/);
    }
  }
  await selectLayoutProfile(page,"classic");
  await page.locator("#zoom").selectOption("150");
  await page.evaluate(async () => { await document.fonts.ready; document.querySelector("main")!.scrollTop = 0; });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await page.locator("#document-tabs [aria-selected=true]").focus();
  await page.screenshot({ path: join(folder, "01-overview.png"), caret: "hide" });
  await page.getByText("Datei", { exact: true }).click();
  await page.locator("#recent-projects").click();
  await expect(page.locator(".recent-projects-list")).toBeVisible();
  await expect(page.locator(".recent-projects-list button")).toHaveCount(3);
  await page.screenshot({ path: join(folder, "02-recent-projects.png"), caret: "hide" });
  await page.locator(".recent-projects-list button").first().focus();
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await expect(page.locator(".management-dialog")).toBeVisible();
  await page.screenshot({ path: join(folder, "03-dialog.png"), caret: "hide" });
  writeFileSync(join(folder, "capture.json"), JSON.stringify({ source: process.env.STROM_UI_SOURCE ?? "working-tree-candidate", actualApplication: true, syntheticFixture: "shared/fixtures/studio-v1.json", viewport: { width: 1600, height: 1000 }, profile: "classic", scriptZoom: 150, platform: native ? "Windows WebView2" : page.context().browser()?.browserType().name() }, null, 2));
}
