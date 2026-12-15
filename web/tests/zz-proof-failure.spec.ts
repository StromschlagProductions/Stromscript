import { test, expect } from "@playwright/test";
// NACHWEIS: absichtlich fehlschlagender Browsertest (nicht zusammenführen).
test("Nachweis: absichtlicher Browserfehler erscheint im Pull Request (zweiter Push)", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Diesen Status gibt es nicht", { timeout: 3000 });
});
