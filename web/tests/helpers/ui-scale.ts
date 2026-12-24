import { expect, type Page } from '@playwright/test';
export const offeredScales = [85, 90, 95, 100, 105, 110, 115, 120, 125];
/** Offered values use the real menu selector. Larger values can only come from
 * an earlier version on the device; its layouts stay covered with that state. */
export async function chooseUiScale(page: Page, value: number | string) {
  const n = Number(value);
  const owner = page.locator('header nav > details').filter({ has: page.locator(':scope > summary').filter({ hasText: /^Ansicht$/ }) });
  if (offeredScales.includes(n)) {
    if (!await owner.evaluate(el => (el as HTMLDetailsElement).open)) await owner.locator(':scope > summary').click();
    await page.locator('#ui-scale-select').selectOption(String(n));
    await expect(page.locator('#ui-scale-select')).toHaveValue(String(n));
  } else await page.evaluate(value => {
    localStorage.setItem('stromscript-ui-scale', String(value));
    document.documentElement.style.setProperty('--ui-scale', String(value / 100));
    document.documentElement.dataset.uiScale = String(value);
    window.dispatchEvent(new Event('strom-layout'));
  }, n);
  if (await owner.evaluate(el => (el as HTMLDetailsElement).open)) await owner.locator(':scope > summary').click();
  await expect(page.locator('html')).toHaveAttribute('data-ui-scale', String(n));
}
