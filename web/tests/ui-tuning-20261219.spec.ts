import {showForge} from './helpers/forge-ui';
import { test, expect, nativeHostFor } from "./helpers/platform-test";
import type { Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

/* Oberflächenabstimmung 19.12.2026. Synthetic data only. Base sizes at 100 %
   UI scale; every size keeps following the shared --ui-scale. */
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
studio.project = { ...studio.project, ideas: [
  { id: "00000000-0000-4000-8000-000000000101", text: "Leuchtturm seit Jahren unbemannt, nachts kommt Funk." },
  { id: "00000000-0000-4000-8000-000000000102", text: "Die Hafenmeisterin hört die Stimme ihres Bruders. Der Funkspruch wiederholt immer denselben Satz mit einem Versprecher, der nur ihr auffällt.\nVielleicht ist es eine alte Aufnahme." },
  { id: "00000000-0000-4000-8000-000000000103", text: "offen: Warum geht sie allein hinauf?" } ] };

async function size(page: Page, width: number, height = 1000) {
  const native = nativeHostFor(page);
  if (!native) { await page.setViewportSize({ width, height }); return; }
  width = Math.max(width, 900);
  const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "resize", String(width), String(height)], { encoding: "utf8" });
  expect(r.status, r.stdout + r.stderr).toBe(0);
  await expect.poll(() => page.evaluate(() => innerWidth)).toBe(width);
}
async function start(page: Page, scale = 100, width = 1600) {
  await page.addInitScript(value => {
    localStorage.setItem("stromscript-workshop-open", "true");
    localStorage.setItem("stromscript-ui-scale", String(value));
    localStorage.setItem("stromscript-status-display", JSON.stringify(["page", "words", "runtimeTotal"]));
  }, scale);
  await size(page, width);
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "OBERFLAECHE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(studio)) });
  await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈", { timeout: 30000 });
}
const px = (page: Page, selector: string) => page.locator(selector).first().evaluate(e => parseFloat(getComputedStyle(e).fontSize));
async function shot(page: Page, name: string) {
  const dir = process.env.STROM_UI_SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(dir, `${name}-${nativeHostFor(page) ? "windows" : test.info().project.name}.png`) });
}
async function ideasBeside(page: Page) {
  await page.locator("#side-tab-plan").click();
  await expect(page.locator("#plan-panel .ideas")).toBeVisible();
}

for (const scale of [90, 100, 125]) test(`base sizes follow the shared UI scale ${scale} %`, async ({ page }) => {
  const f = scale / 100;
  await start(page, scale);
  await ideasBeside(page);
  expect(await px(page, "header nav > details > summary")).toBeCloseTo(14 * f, 1);
  expect(await px(page, "#navigator-status #status")).toBeCloseTo(13 * f, 1);
  expect(await px(page, ".status-display summary")).toBeCloseTo(13 * f, 1);
  expect(await px(page, "#workshop-section-0")).toBeCloseTo(16 * f, 1);
  expect(await px(page, "#plan-panel .ideas .idea-text")).toBeCloseTo(16 * f, 1);
  // Opened text menus keep their former entry size.
  await page.getByText("Datei", { exact: true }).click();
  expect(await px(page, "header nav .menu-items button")).toBeCloseTo(16 * f, 1);
  await shot(page, `menue-${scale}`);
  await page.keyboard.press("Escape");
  await page.locator(".status-display summary").click();
  expect(await px(page, ".status-options label")).toBeCloseTo(14 * f, 1);
  await shot(page, `infos-${scale}`);
  await page.locator(".status-display summary").click();
  // Edit a longer thought beside the script.
  await page.locator("#plan-panel .ideas .idea").nth(1).locator(".idea-text").click();
  await page.keyboard.press("End"); await page.keyboard.type(" Ergänzt.");
  await expect(page.locator("#plan-panel .ideas .idea").nth(1)).toHaveClass(/current/);
  await shot(page, `ideenpool-${scale}`);
  await page.locator("#workshop-section-6").click();
  await showForge(page,true);
  await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  expect(await px(page, ".timeline-bar")).toBe(13);
  expect(await px(page, ".timeline-table")).toBe(14);
  await shot(page, `zeitleiste-${scale}`);
  await page.locator(".timeline-help-toggle").click();
  expect(await px(page, ".timeline-help")).toBeCloseTo(17 * f, 1);
  expect(await px(page, ".timeline-help h2")).toBeCloseTo(19 * f, 1);
  const clipped = await page.locator(".timeline-help p").evaluateAll(ps => ps.filter(p => p.scrollWidth > p.clientWidth + 1).length);
  expect(clipped).toBe(0);
  await shot(page, `hilfe-${scale}`);
});

test("Infos keeps the stored choices; both arrows stay green and bold, open and closed", async ({ page }) => {
  await start(page, 100);
  const summary = page.locator(".status-display summary");
  await expect(summary).toHaveText("Infos");
  await expect(page.locator("#navigator-status")).toHaveAttribute("aria-label", "Speicherstatus und Infos");
  await summary.click();
  await expect(page.locator(".status-options input:checked")).toHaveCount(3);
  await summary.click();
  const arrow = (id: string) => page.locator(id).evaluate(e => { const c = getComputedStyle(e); return { color: c.color, weight: c.fontWeight }; });
  for (const id of ["#workshop-toggle", "#navigator-toggle"]) expect(await arrow(id)).toEqual({ color: "rgb(119, 196, 162)", weight: "700" });
  await page.locator("#workshop-toggle").click();
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.locator("#navigator-toggle").click();
  await expect.poll(() => page.locator("aside").evaluate(e => e.getBoundingClientRect().width)).toBeLessThan(1);
  for (const id of ["#workshop-toggle", "#navigator-toggle"]) expect(await arrow(id)).toEqual({ color: "rgb(119, 196, 162)", weight: "700" });
  await shot(page, "beide-leisten-zu");
  await page.locator("#workshop-toggle").focus(); await page.keyboard.press("Enter");
  await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "true");
  await page.locator("#navigator-toggle").focus(); await page.keyboard.press("Enter");
  await expect.poll(() => page.locator("aside").evaluate(e => e.getBoundingClientRect().width)).toBeGreaterThan(100);
  await expect(page.locator("#side-tab-scenes")).toBeVisible();
});

test("narrow supported window keeps menus, Infos and the Ideenpool readable", async ({ page }) => {
  await start(page, 100, 1100);
  await ideasBeside(page);
  for (const selector of ["header nav > details > summary", ".status-display summary"]) {
    const overflow = await page.locator(selector).first().evaluate(e => e.scrollWidth > e.clientWidth + 1);
    expect(overflow, selector).toBe(false);
  }
  await page.locator("#plan-panel .ideas .idea").nth(1).locator(".idea-text").click();
  await shot(page, "schmal-ideenpool");
});
