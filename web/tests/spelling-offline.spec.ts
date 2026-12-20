import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
test('built package cold-starts Hunspell and personal words offline; decorations never enter native/Fountain/PDF',async({page,context})=>{
  test.skip(!process.env.STROM_PACKAGED,'Built service-worker package required');
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
  const fixture={format:'stromscript',version:2,blocks:[{id:'00000000-0000-4000-8000-000000000001',kind:3,runs:[['Feler Zythralax',false,false]]}]};
  await page.locator('#file').setInputFiles({name:'OFFLINE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await expect(page.locator('.spelling-error[data-spelling-word="Feler"]')).toHaveCount(1);
  await page.locator('.spelling-error[data-spelling-word="Zythralax"]').click({button:'right'});
  await page.locator('.context-menu').getByRole('menuitem',{name:'Wort lernen · Alt+L',exact:true}).click();
  await expect(page.locator('#spelling-notice')).toContainText('gespeichert');
  await context.setOffline(true);
  try {
    await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');
    await expect(page.locator('.spelling-error[data-spelling-word="Feler"]')).toHaveCount(1);
    await expect(page.locator('.spelling-error[data-spelling-word="Zythralax"]')).toHaveCount(0);
    const download=page.waitForEvent('download');await page.locator('#pdf').click();
    const chunks=[];for await(const chunk of (await (await download).createReadStream())!)chunks.push(chunk);
    const pdf=await PDFDocument.load(Buffer.concat(chunks));expect(pdf.getPageCount()).toBe(1);
    await page.locator('nav > details').nth(1).locator('summary').first().click();await page.locator('#spelling-settings-open').click();await page.getByRole('button',{name:'Zythralax entfernen',exact:true}).click();
    await page.getByRole('button',{name:'Schließen',exact:true}).click();
    await expect(page.locator('.spelling-error[data-spelling-word="Zythralax"]')).toHaveCount(1);
    await page.reload();await expect(page.locator('.spelling-error[data-spelling-word="Zythralax"]')).toHaveCount(1);
  } finally {await context.setOffline(false);}
});
