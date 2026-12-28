import {test,expect} from '@playwright/test';
const catalogURL='https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/catalog.json';
test('public delivery reads the genuine first-party catalog without exposing internal test offers',async({page})=>{
 test.skip(!process.env.STROM_EXTENSIONS_PUBLIC,'Public infrastructure check; the built/offline journeys separately verify catalog outage and real package fixtures.');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const catalog=await page.evaluate(async url=>{const r=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error('Katalogstatus '+r.status);return r.json();},catalogURL);
 expect(catalog.format).toBe('stromscript.catalog');expect(catalog.version).toBe(1);expect(Array.isArray(catalog.plugins)).toBe(true);expect(catalog.plugins.some((p:any)=>/internal-proof|example/.test(p.manifest.id))).toBe(false);
 await page.locator('#extensions-open').evaluate((b:HTMLButtonElement)=>b.click());const d=page.getByRole('dialog',{name:'Erweiterungen',exact:true});
 if(!catalog.plugins.length){await expect(d.locator('.extensions-status')).toContainText('keine zusätzlichen Angebote');await expect(d.getByRole('heading',{name:'Weitere Plugins',exact:true})).toHaveCount(0);}else{for(const offer of catalog.plugins)await expect(d).toContainText(offer.manifest.name);}
 await d.getByRole('button',{name:'Schließen',exact:true}).click();
});
