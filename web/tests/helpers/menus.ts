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

/** I29: profile choice has one visible owner under Ansicht → Layoutprofil. */
export async function selectLayoutProfile(page: Page, value: Parameters<import('@playwright/test').Locator['selectOption']>[0]) {
  const view=page.locator('header nav > details').filter({has:page.locator('summary').filter({hasText:/^Ansicht$/})});
  if(!await view.evaluate(el=>(el as HTMLDetailsElement).open))await view.locator(':scope > summary').click();
  const profile=page.locator('#layout-profile-menu');
  if(!await profile.evaluate(el=>(el as HTMLDetailsElement).open)){await profile.locator(':scope > summary').focus();await page.keyboard.press('ArrowRight');}
  const result=await page.locator('#profile').selectOption(value);
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');return result;
}
export async function openRoleTab(page: Page) {
  if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')!=='true')await page.locator('#navigator-toggle').click();
  await page.locator('#side-tab-roles').click();
}
export async function openProductionSection(page: Page, section: number) {
  if(!await page.locator('body').evaluate(node=>node.classList.contains('workshop-open')))await page.locator('#workshop-toggle').click();
  await page.locator(`#workshop-section-${section}`).click();
}
