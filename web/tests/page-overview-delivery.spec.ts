import { openProductionSection } from "./helpers/menus";
import { openRoleTab } from "./helpers/menus";
import { chooseOverviewSize } from "./helpers/overview-controls";
import { test, expect } from "@playwright/test";
import { fixture } from "./helpers/overview-fixture";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

test("delivered overview cold-starts offline, reopens and shares the public management paths", async ({ page, context }, info) => {
  test.skip(!process.env.STROM_OVERVIEW_BUILT && !process.env.STROM_OVERVIEW_PUBLIC, "Built/public delivery check");
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const build = await (await page.request.get("./build-info.json", { headers: { "Cache-Control": "no-cache" } })).json();
  if (process.env.STROM_EXPECTED_COMMIT) expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
  await page.locator("#file").setInputFiles({ name: "SYNTHETISCHE-LIEFERPROBE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture(6))) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  // Neither PDF.js nor the output worker has been warmed online.
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect(page.locator("#workshop nav button")).toHaveText(["Idea Lab", "Skript", "Story Forge", "Rollen & Besetzung", "Castingtexte", "Unterlagen & Berichte"]);
    await openRoleTab(page); await page.locator("#page-overview-toggle").click();
    await expect(page.locator("#page-overview")).toHaveAttribute("data-ready", "true", { timeout: 60000 });
    await expect(page.locator('.overview-sheet[data-rendered="true"]').first()).toBeVisible();
    await page.getByRole("checkbox", { name: "Hervorheben MARA", exact: true }).check();
    await page.getByRole("checkbox", { name: "Hervorheben JONAS", exact: true }).check();
    await page.getByRole("checkbox", { name: "Hervorheben SFX", exact: true }).check();
    await expect(page.locator(".overview-sheet svg rect").first()).toBeVisible();
    for (const size of ["Klein", "Groß"]) {
      await chooseOverviewSize(page, size);
      await expect(page.locator(".overview-sheet").first()).toBeInViewport();
      await page.screenshot({ path: info.outputPath(`gelieferte-seiten-${size}.png`) });
      if (process.env.STROM_OVERVIEW_SHOTS) { mkdirSync(process.env.STROM_OVERVIEW_SHOTS, { recursive: true }); await page.screenshot({ path: join(process.env.STROM_OVERVIEW_SHOTS, `${info.project.name}-geliefert-${size}.png`) }); }
    }
    await page.getByRole("button", { name: "Seite 2 im Skript öffnen", exact: true }).click();
    await expect(page.locator(".tiptap")).toBeFocused();
    await page.locator("#solo-open-casting").click();
    await expect(page.locator("#workshop-content .management-dialog")).toBeVisible(); await expect(page.locator("dialog:modal")).toHaveCount(0);
    await page.getByRole("tab", { name: "Casting & Besetzung", exact: true }).click();
    await page.screenshot({ path: info.outputPath("gelieferte-verwaltung.png") });
    await page.locator("#workshop-section-5").click(); await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Szenen");
    await page.getByLabel("Bericht", { exact: true }).selectOption("Rollen"); await page.locator("#workshop-section-0").click();
    await openProductionSection(page,5);await expect(page.locator("#menu-reports")).toHaveCount(0);
    await expect(page.getByLabel("Bericht", { exact: true })).toHaveValue("Rollen");
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect(page.locator("#document-tabs")).toContainText("SYNTHETISCHE-LIEFERPROBE");
    await page.locator("#page-overview-toggle").click();
    await expect(page.locator("#page-overview")).toHaveAttribute("data-size", "large");
    await expect(page.locator(".refinement #overview-sizes")).toHaveCount(0);
    await info.attach("actual-delivered-build", { body: JSON.stringify({ ...build, offlineOverview: true, source: process.env.STROM_OVERVIEW_PUBLIC ? "public HTTPS" : "built package" }), contentType: "application/json" });
  } finally { await context.setOffline(false); }
});
