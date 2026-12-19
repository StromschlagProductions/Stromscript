import {test,expect} from './helpers/platform-test';
import {workshopFixture} from './helpers/workshop-fixture';
import {existsSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

test('current native production: casting text, coordination, speaker CSV and real speaker PDF',async({page,nativeApp},info)=>{
 test.skip(!nativeApp,'Actual integrated Windows package');test.setTimeout(120000);
 await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.setViewportSize({width:1600,height:1000});
 await page.locator('#file').setInputFiles({name:'SYNTH-PRODUKTION.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const sizes=await page.locator('#scenes button').first().evaluate(el=>{
  const s=getComputedStyle(el),u=Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'));
  return{title:parseFloat(s.fontSize)/u,weight:s.fontWeight,number:parseFloat(getComputedStyle(el,'::before').fontSize)/u,pages:parseFloat(getComputedStyle(el,'::after').fontSize)/u};
 });
 expect(sizes).toEqual({title:14.4,weight:'650',number:14,pages:14});
 await page.locator('#workshop-section-1').click();await expect(page.locator('#role-table tbody tr')).toHaveCount(2);
 await page.locator('#workshop-section-2').click();await expect(page.locator('#workshop-content')).toContainText('Stimme Nord');
 await page.locator('#casting-overview tbody tr').filter({hasText:'JONAS'}).click();await expect(page.getByRole('region',{name:'Castingdetails',exact:true})).toContainText('Studio West');
 await page.locator('#workshop-section-3').click();await page.getByRole('checkbox',{name:'Takes eingereicht: MARA',exact:true}).check();
 await page.locator('#workshop-section-4').click();await page.getByRole('button',{name:'Castingtext erzeugen',exact:true}).click();
 const text=await page.getByLabel('Bearbeitbarer Castingtext',{exact:true}).inputValue();expect(text).toContain('JONAS');
 const casting=info.outputPath('Casting-BBCode.txt');nativeApp!.dialogs([casting]);await page.getByRole('button',{name:'Exportieren …',exact:true}).click();
 await expect.poll(()=>existsSync(casting)).toBe(true);expect(readFileSync(casting,'utf8')).toBe(text);
 await page.locator('#workshop-section-3').click();await expect(page.getByRole('checkbox',{name:'Takes eingereicht: MARA',exact:true})).toBeChecked();
 await page.locator('#workshop-section-5').click();await expect(page.getByLabel('Bericht',{exact:true})).toHaveValue('Sprecher');
 const csv=info.outputPath('Sprecher.csv');nativeApp!.dialogs([csv]);await page.getByRole('button',{name:'CSV ↓',exact:true}).click();
 await expect.poll(()=>existsSync(csv)).toBe(true);expect(readFileSync(csv,'utf8')).toContain('Stimme Nord');expect(readFileSync(csv,'utf8')).toContain('MARA');
 const pdf=info.outputPath('Sprecherskript.pdf');nativeApp!.dialogs([pdf]);await page.getByRole('button',{name:'Sprecherskript PDF',exact:true}).click();
 await expect.poll(()=>existsSync(pdf),{timeout:30000}).toBe(true);expect(readFileSync(pdf).subarray(0,5).toString()).toBe('%PDF-');
 const actual=spawnSync(process.env.PYTHON??'python',['-c','import fitz,sys; d=fitz.open(sys.argv[1]); print(len(d)); print("\\n".join(p.get_text() for p in d))',pdf],{encoding:'utf8'});
 expect(actual.status,actual.stderr).toBe(0);const pdfText=actual.stdout.replace(/\s+/g,' ');expect(pdfText).toContain('MARA');expect(pdfText).toContain('Klang von unten');
 await page.locator('#workshop-section-0').click();
 await expect(page.locator('.tiptap')).toBeVisible();
 expect(await page.evaluate(()=>!!(window as any).__STROM_GDI)).toBe(false);
 await expect(page.locator('.tiptap')).toBeFocused();
 console.log('INTEGRATED_PRODUCTION',JSON.stringify({sizes,castingBytes:readFileSync(casting).length,csvBytes:readFileSync(csv).length,pdfBytes:readFileSync(pdf).length,independentPdfText:true}));
});
