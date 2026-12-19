import {test,expect} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import ts from 'typescript';
import {fakeGoogle,ready,connect} from './helpers/drive';
import {writingFixture} from './helpers/writing';
import {ensureDocument} from './helpers/document';
test('controlled pending import keeps old ready paper; early Save is document-bound',async({page},info)=>{
 await page.addInitScript(()=>{
  const text=File.prototype.text;
  File.prototype.text=async function(){if(this.name==='SYNTHETIC-SAVE-RACE.stromscript'){
   (window as any).__importReadHeld=true;await new Promise<void>(r=>(window as any).__releaseImportRead=r);
  }return text.call(this);};
 });
 await fakeGoogle(page);await ready(page);await connect(page);
 const owner=await page.evaluate(async()=>{const {activeEntry}=await import('/Stromscript/src/workspace.ts' as string);return{id:activeEntry().id,name:activeEntry().name};});
 await page.locator('#file').setInputFiles({name:'SYNTHETIC-SAVE-RACE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});
 await page.waitForFunction(()=>(window as any).__importReadHeld);
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 const pending=await page.evaluate(async()=>{const {activeEntry}=await import('/Stromscript/src/workspace.ts' as string);return{owner:activeEntry().id,pagination:document.querySelector<HTMLElement>('#paper')!.dataset.pagination,saveDisabled:(document.querySelector('#save') as HTMLButtonElement).disabled,status:document.querySelector('#status')!.textContent};});
 expect(pending.owner).toBe(owner.id);
 await page.keyboard.press('Control+s');
 const d=page.getByRole('dialog',{name:'Speichern unter',exact:true});const earlyCount=await d.count();const earlyName=earlyCount?await d.getByLabel('Projektname',{exact:true}).inputValue():null;
 if(earlyCount)expect(earlyName).toBe(owner.name);
 await page.evaluate(()=>(window as any).__releaseImportRead());
 await expect(page.locator('#document-tabs [aria-selected=true]')).toContainText('SYNTHETIC-SAVE-RACE');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 await expect(d).toHaveCount(0);await expect(page.locator('#save')).toBeEnabled();await page.keyboard.press('Control+s');
 await expect(d).toBeVisible();await expect(d.getByLabel('Projektname',{exact:true})).toHaveValue('SYNTHETIC-SAVE-RACE');
 const result={owner,pending,earlyCount,earlyName,loadedName:await d.getByLabel('Projektname',{exact:true}).inputValue(),oldDialogSafelyClosed:true};
 console.log('PR46_IMPORT_READY_RACE',JSON.stringify(result));writeFileSync(info.outputPath('controlled-import.json'),JSON.stringify(result,null,2));await page.screenshot({path:info.outputPath('correct-import-save.png')});
});
test('read the actual original pagination geometry helper twice; quantify duplicate measurement',async({page},info)=>{
 test.setTimeout(90000); // Diagnostic sampling only, not the original 30000-ms qualification case.
 const original=readFileSync('tests/pagination05.spec.ts','utf8');const fn=original.slice(original.indexOf('async function takeGeometry('),original.indexOf('async function check('));
 const js=ts.transpileModule(fn,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;const geometry=new Function(js+';return takeGeometry;')();
 await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await ensureDocument(page);
 await page.locator('#file').setInputFiles({name:'Synthetische-Seiten.stromscript',mimeType:'application/json',buffer:readFileSync('../shared/fixtures/studio-042.json')});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.evaluate(()=>document.fonts.ready);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
 const t0=Date.now(),a=await geometry(page),t1=Date.now(),b=await geometry(page),t2=Date.now();expect(b).toEqual(a);expect(a).toHaveLength(800);
 const result={paragraphs:a.length,pageStarts:a.filter((r:any)=>r.pageBreak).length,firstReadMs:t1-t0,duplicateReadMs:t2-t1,duplicateOutputIdentical:true,originalPassReads:1600,cachedPassReads:800};console.log('PR46_DUPLICATE_GEOMETRY',JSON.stringify(result));writeFileSync(info.outputPath('geometry-duplicate.json'),JSON.stringify(result,null,2));
});
