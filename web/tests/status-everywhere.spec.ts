import {test,expect} from '@playwright/test';
import {fakeGoogle,ready,connect} from './helpers/drive';

/** Ordered 25.12.2026 (B49): wherever the author is, the Drive connection and
 * the storage state are visible; a connection is green. Synthetic account. */
const green='rgb(121, 213, 160)';
test('Drive connection and storage stay visible in every area, left or in the header',async({page})=>{
 await page.setViewportSize({width:1500,height:950});await fakeGoogle(page);await ready(page);
 const toggle=page.locator('#workshop-toggle'),left=page.locator('#project-status'),top=page.locator('#workspace-status'),account=page.locator('#drive-account-status');
 if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
 await expect(account).toBeVisible();await expect(account).toHaveText('○ Drive nicht verbunden');await expect(account).not.toHaveCSS('color',green);
 await connect(page);await expect(account).toHaveText('✓ Drive verbunden');
 // The right sidebar keeps the script's own numbers only.
 await expect(page.locator('#scene-navigator').getByText('Drive verbunden')).toHaveCount(0);await expect(page.locator('#navigator-status .status-display')).toBeVisible();
 for(const section of [0,7,6,1,4,5]){
  await page.locator('#workshop-section-'+section).click();
  await expect(left,'links in '+section).toBeVisible();await expect(account).toBeVisible();await expect(account).toHaveCSS('color',green);await expect(page.locator('#sync-status')).toBeVisible();await expect(page.locator('#project-location')).toBeVisible();await expect(top).toBeHidden();
  const box=(await left.boundingBox())!,panel=(await page.locator('#workshop').boundingBox())!;expect(box.y+box.height).toBeLessThanOrEqual(panel.y+panel.height+.5);expect(box.x+box.width).toBeLessThanOrEqual(panel.x+panel.width+.5);
  await toggle.click();await expect(top,'oben in '+section).toBeVisible();await expect(top).toContainText('✓ Drive verbunden');await expect(top.getByText('✓ Drive verbunden')).toHaveCSS('color',green);await expect(top).toContainText(await page.locator('#sync-status').textContent()??'?');
  await toggle.click();await expect(top).toBeHidden();
 }
 // The right sidebar has no influence any more.
 await page.locator('#workshop-section-0').click();await page.locator('#navigator-toggle').click();await expect(left).toBeVisible();await expect(top).toBeHidden();
 const dir=process.env.STROM_DOCTOR_SHOTS;if(dir){await page.locator('#navigator-toggle').click();await page.locator('#workshop-section-7').click();await page.waitForTimeout(700);await page.screenshot({path:dir+'/status-links.png'});await toggle.click();await page.waitForTimeout(700);await page.screenshot({path:dir+'/status-oben.png'});}
});
