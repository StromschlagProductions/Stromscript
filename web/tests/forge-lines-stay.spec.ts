import {test,expect,type Page} from '@playwright/test';
import {ensureDocument} from './helpers/document';

/** Reported 25.12.2026 (B48): while clicking through the stations of a model
 * the line for the idea vanished. Synthetic text only. */
async function forge(page:Page){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await ensureDocument(page);
 if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();
 await page.locator('#workshop-section-6').click();const toggle=page.getByRole('button',{name:'Modellzuordnung'});if(await toggle.getAttribute('aria-pressed')==='false')await toggle.click();
}
const lines=(page:Page)=>page.locator('.forge .idea');
test('the idea line stays while stations and models are clicked through',async({page})=>{
 await page.setViewportSize({width:1500,height:1000});await forge(page);
 const model=page.getByLabel('Erzählmodell',{exact:true});await expect(lines(page)).toHaveCount(1);
 // The empty line says what it is for; the hint was never painted before.
 expect(await lines(page).locator('.idea-text').evaluate(el=>getComputedStyle(el,'::before').content)).toContain('Ersten Gedanken schreiben');
 for(const id of ['save-cat','hero']){
  const value=await model.locator('option').evaluateAll((all,id)=>(all as HTMLOptionElement[]).find(o=>o.value.startsWith(id))?.value,id);if(!value)continue;await model.selectOption(value);
  const stations=page.locator('.forge-station');await expect.poll(()=>stations.count()).toBeGreaterThan(4);
  for(let i=0;i<await stations.count();i++){await stations.nth(i).click();await expect(stations.nth(i)).toHaveAttribute('aria-pressed','true');await expect(lines(page).first()).toBeVisible();await expect(lines(page).first()).toHaveCSS('opacity','1');}
 }
 // Writing works while a station is chosen, line after line.
 await model.selectOption('save-cat');await page.locator('[data-station="opening"]').click();await lines(page).first().locator('.idea-text').click();
 await page.keyboard.type('Ein Signal ohne Absender.');await page.keyboard.press('Enter');await page.keyboard.type('Der Turm antwortet.');await page.keyboard.press('Enter');await page.keyboard.type('Niemand schläft.');
 await expect(lines(page)).toHaveCount(3);for(let i=0;i<3;i++)await expect(lines(page).nth(i)).toBeVisible();
 await lines(page).nth(0).locator('.idea-text').click();await page.getByRole('button',{name:'Modellstation zuordnen …'}).click();await page.getByLabel('Modellstation',{exact:true}).selectOption({label:'Opening Image'});await page.getByRole('button',{name:'Übernehmen'}).or(page.getByRole('button',{name:'Zuordnen',exact:true})).first().click();
 await lines(page).nth(2).locator('.idea-text').click();await page.locator('[data-station="catalyst"]').click();await page.locator('[data-station="opening"]').click();await page.locator('.forge h1').first().hover();
 // The station's thought is bright, another one steps back, all three stay.
 await expect(lines(page).nth(0)).toHaveCSS('opacity','1');await expect(lines(page).nth(1)).toHaveCSS('opacity','0.42');for(let i=0;i<3;i++)await expect(lines(page).nth(i)).toBeVisible();
 await lines(page).nth(1).locator('.idea-text').click();await expect(lines(page).nth(1)).toHaveCSS('opacity','1');await page.keyboard.press('End');await page.keyboard.type(' Endlich.');await expect(lines(page).nth(1)).toContainText('Endlich.');
 await page.locator('[data-station="all"]').click();for(let i=0;i<3;i++)await expect(lines(page).nth(i)).toHaveCSS('opacity','1');
});
test('station names and explanations use 16 pixels and nothing is cut off',async({page})=>{
 await page.setViewportSize({width:1500,height:1000});await forge(page);await page.getByLabel('Erzählmodell',{exact:true}).selectOption('save-cat');
 for(const selector of ['.forge-station > span:first-child','.forge-station-count','.forge-station-explanation strong','.forge-station-explanation p'])await expect(page.locator(selector).first()).toHaveCSS('font-size','16px');
 const stations=page.locator('.forge-station'),box=page.locator('.forge-station-explanation');
 for(let i=0;i<await stations.count();i++){await stations.nth(i).hover();expect(await box.evaluate(el=>el.scrollHeight-el.clientHeight),await stations.nth(i).textContent()??'').toBeLessThanOrEqual(1);}
 const dir=process.env.STROM_DOCTOR_SHOTS;if(dir)await page.screenshot({path:dir+'/forge-16.png'});
});
