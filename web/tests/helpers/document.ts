import { expect, type Page } from "@playwright/test";

/** Existing writing scenarios explicitly request their blank fixture. This is
 * test setup, never product startup behavior. B10 and initial-activation tests
 * deliberately do not use it. */
export async function ensureDocument(page: Page) {
  if (!(await page.getByRole("tab").count())) {
    await page.locator("#quick-new").click();
    await expect(page.getByRole("tab")).toHaveCount(1);
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  }
}
