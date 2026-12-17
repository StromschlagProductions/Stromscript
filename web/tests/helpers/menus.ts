import { expect, type Page } from "@playwright/test";

/** Follow the visible menu path, also on the packaged Windows page. */
export async function openFileSubmenu(page: Page, title: "Google Drive" | "Exportieren") {
  const file = page.locator("nav > details").first();
  if (!(await file.evaluate(el => (el as HTMLDetailsElement).open)))
    await file.locator(":scope > summary").click();
  const owner = file.locator(title === "Google Drive" ? "#file-drive-menu" : "#file-export-menu");
  await owner.locator(":scope > summary").focus();
  await page.keyboard.press("ArrowRight");
  await expect(owner.locator(":scope > .submenu-items")).toBeVisible();
}
