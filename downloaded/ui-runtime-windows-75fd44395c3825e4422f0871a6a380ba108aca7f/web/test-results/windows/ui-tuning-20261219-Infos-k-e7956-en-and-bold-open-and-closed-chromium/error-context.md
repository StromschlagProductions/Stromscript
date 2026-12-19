# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui-tuning-20261219.spec.ts >> Infos keeps the stored choices; both arrows stay green and bold, open and closed
- Location: tests\ui-tuning-20261219.spec.ts:84:1

# Error details

```
Error: Traceback (most recent call last):
  File "D:\a\Stromscript\Stromscript\web\tests\helpers\navigation-window.py", line 4, in <module>
    import win32api, win32con, win32gui, win32process
ModuleNotFoundError: No module named 'win32api'


expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1
```

# Test source

```ts
  1   | import { test, expect, nativeHostFor } from "./helpers/platform-test";
  2   | import type { Page } from "@playwright/test";
  3   | import { readFileSync, mkdirSync } from "node:fs";
  4   | import { join } from "node:path";
  5   | import { spawnSync } from "node:child_process";
  6   | 
  7   | /* Oberflächenabstimmung 19.12.2026. Synthetic data only. Base sizes at 100 %
  8   |    UI scale; every size keeps following the shared --ui-scale. */
  9   | const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  10  | studio.project = { ...studio.project, ideas: [
  11  |   { id: "00000000-0000-4000-8000-000000000101", text: "Leuchtturm seit Jahren unbemannt, nachts kommt Funk." },
  12  |   { id: "00000000-0000-4000-8000-000000000102", text: "Die Hafenmeisterin hört die Stimme ihres Bruders. Der Funkspruch wiederholt immer denselben Satz mit einem Versprecher, der nur ihr auffällt.\nVielleicht ist es eine alte Aufnahme." },
  13  |   { id: "00000000-0000-4000-8000-000000000103", text: "offen: Warum geht sie allein hinauf?" } ] };
  14  | 
  15  | async function size(page: Page, width: number, height = 1000) {
  16  |   const native = nativeHostFor(page);
  17  |   if (!native) { await page.setViewportSize({ width, height }); return; }
  18  |   width = Math.max(width, 900);
  19  |   const r = spawnSync("python", ["tests/helpers/navigation-window.py", String(native.pid), "resize", String(width), String(height)], { encoding: "utf8" });
> 20  |   expect(r.status, r.stdout + r.stderr).toBe(0);
      |                                         ^ Error: Traceback (most recent call last):
  21  |   await expect.poll(() => page.evaluate(() => innerWidth)).toBe(width);
  22  | }
  23  | async function start(page: Page, scale = 100, width = 1600) {
  24  |   await page.addInitScript(value => {
  25  |     localStorage.setItem("stromscript-workshop-open", "true");
  26  |     localStorage.setItem("stromscript-ui-scale", String(value));
  27  |     localStorage.setItem("stromscript-status-display", JSON.stringify(["page", "words", "runtimeTotal"]));
  28  |   }, scale);
  29  |   await size(page, width);
  30  |   await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  31  |   await page.locator("#file").setInputFiles({ name: "OBERFLAECHE.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(studio)) });
  32  |   await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈", { timeout: 30000 });
  33  | }
  34  | const px = (page: Page, selector: string) => page.locator(selector).first().evaluate(e => parseFloat(getComputedStyle(e).fontSize));
  35  | async function shot(page: Page, name: string) {
  36  |   const dir = process.env.STROM_UI_SHOTS;
  37  |   if (!dir) return;
  38  |   mkdirSync(dir, { recursive: true });
  39  |   await page.waitForTimeout(500);
  40  |   await page.screenshot({ path: join(dir, `${name}-${nativeHostFor(page) ? "windows" : test.info().project.name}.png`) });
  41  | }
  42  | async function ideasBeside(page: Page) {
  43  |   await page.locator("#side-tab-plan").click();
  44  |   await expect(page.locator("#plan-panel .ideas")).toBeVisible();
  45  | }
  46  | 
  47  | for (const scale of [90, 100, 125]) test(`base sizes follow the shared UI scale ${scale} %`, async ({ page }) => {
  48  |   const f = scale / 100;
  49  |   await start(page, scale);
  50  |   await ideasBeside(page);
  51  |   expect(await px(page, "header nav > details > summary")).toBeCloseTo(14 * f, 1);
  52  |   expect(await px(page, "#navigator-status #status")).toBeCloseTo(13 * f, 1);
  53  |   expect(await px(page, ".status-display summary")).toBeCloseTo(13 * f, 1);
  54  |   expect(await px(page, "#workshop-section-0")).toBeCloseTo(16 * f, 1);
  55  |   expect(await px(page, "#plan-panel .ideas .idea-text")).toBeCloseTo(15 * f, 1);
  56  |   // Opened text menus keep their former entry size.
  57  |   await page.getByText("Datei", { exact: true }).click();
  58  |   expect(await px(page, "header nav .menu-items button")).toBeCloseTo(16 * f, 1);
  59  |   await shot(page, `menue-${scale}`);
  60  |   await page.keyboard.press("Escape");
  61  |   await page.locator(".status-display summary").click();
  62  |   expect(await px(page, ".status-options label")).toBeCloseTo(14 * f, 1);
  63  |   await shot(page, `infos-${scale}`);
  64  |   await page.locator(".status-display summary").click();
  65  |   // Edit a longer thought beside the script.
  66  |   await page.locator("#plan-panel .ideas .idea").nth(1).locator(".idea-text").click();
  67  |   await page.keyboard.press("End"); await page.keyboard.type(" Ergänzt.");
  68  |   await expect(page.locator("#plan-panel .ideas .idea").nth(1)).toHaveClass(/current/);
  69  |   await shot(page, `ideenpool-${scale}`);
  70  |   await page.locator("#workshop-section-6").click();
  71  |   await page.locator("#forge-view-timeline").click();
  72  |   await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
  73  |   expect(await px(page, ".timeline-bar")).toBe(13);
  74  |   expect(await px(page, ".timeline-table")).toBe(14);
  75  |   await shot(page, `zeitleiste-${scale}`);
  76  |   await page.locator(".timeline-help-toggle").click();
  77  |   expect(await px(page, ".timeline-help")).toBeCloseTo(17 * f, 1);
  78  |   expect(await px(page, ".timeline-help h2")).toBeCloseTo(19 * f, 1);
  79  |   const clipped = await page.locator(".timeline-help p").evaluateAll(ps => ps.filter(p => p.scrollWidth > p.clientWidth + 1).length);
  80  |   expect(clipped).toBe(0);
  81  |   await shot(page, `hilfe-${scale}`);
  82  | });
  83  | 
  84  | test("Infos keeps the stored choices; both arrows stay green and bold, open and closed", async ({ page }) => {
  85  |   await start(page, 100);
  86  |   const summary = page.locator(".status-display summary");
  87  |   await expect(summary).toHaveText("Infos");
  88  |   await expect(page.locator("#navigator-status")).toHaveAttribute("aria-label", "Speicherstatus und Infos");
  89  |   await summary.click();
  90  |   await expect(page.locator(".status-options input:checked")).toHaveCount(3);
  91  |   await summary.click();
  92  |   const arrow = (id: string) => page.locator(id).evaluate(e => { const c = getComputedStyle(e); return { color: c.color, weight: c.fontWeight }; });
  93  |   for (const id of ["#workshop-toggle", "#navigator-toggle"]) expect(await arrow(id)).toEqual({ color: "rgb(119, 196, 162)", weight: "700" });
  94  |   await page.locator("#workshop-toggle").click();
  95  |   await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "false");
  96  |   await page.locator("#navigator-toggle").click();
  97  |   await expect.poll(() => page.locator("aside").evaluate(e => e.getBoundingClientRect().width)).toBeLessThan(1);
  98  |   for (const id of ["#workshop-toggle", "#navigator-toggle"]) expect(await arrow(id)).toEqual({ color: "rgb(119, 196, 162)", weight: "700" });
  99  |   await shot(page, "beide-leisten-zu");
  100 |   await page.locator("#workshop-toggle").focus(); await page.keyboard.press("Enter");
  101 |   await expect(page.locator("#workshop-toggle")).toHaveAttribute("aria-expanded", "true");
  102 |   await page.locator("#navigator-toggle").focus(); await page.keyboard.press("Enter");
  103 |   await expect.poll(() => page.locator("aside").evaluate(e => e.getBoundingClientRect().width)).toBeGreaterThan(100);
  104 |   await expect(page.locator("#side-tab-scenes")).toBeVisible();
  105 | });
  106 | 
  107 | test("narrow supported window keeps menus, Infos and the Ideenpool readable", async ({ page }) => {
  108 |   await start(page, 100, 1100);
  109 |   await ideasBeside(page);
  110 |   for (const selector of ["header nav > details > summary", ".status-display summary"]) {
  111 |     const overflow = await page.locator(selector).first().evaluate(e => e.scrollWidth > e.clientWidth + 1);
  112 |     expect(overflow, selector).toBe(false);
  113 |   }
  114 |   await page.locator("#plan-panel .ideas .idea").nth(1).locator(".idea-text").click();
  115 |   await shot(page, "schmal-ideenpool");
  116 | });
  117 | 
```