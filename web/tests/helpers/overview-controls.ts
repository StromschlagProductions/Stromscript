import type { Page } from "@playwright/test";
export async function chooseOverviewSize(page: Page, size: string) {
  await page.locator("header nav > details > summary").filter({ hasText: /^Ansicht$/ }).click();
  await page.locator("#overview-size-menu > summary").click();
  await page.getByRole("menuitemradio", { name: size, exact: true }).click();
}
