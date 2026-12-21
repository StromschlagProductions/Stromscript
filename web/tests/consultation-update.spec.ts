import {test,expect} from '@playwright/test';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const id=(n:number)=>`03200000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const sample=JSON.parse(readFileSync('../shared/fixtures/feedback-v1.json','utf8'));
async function closeApplication(page:any){
 const closed=page.waitForEvent('close');let accepted:Promise<void>|undefined;
 page.once('dialog',(dialog:any)=>{accepted=dialog.accept();});
 await page.close({runBeforeUnload:true});await closed;await accepted;
}
test('consultation PWA update: old public projects survive waiting update; new notes and acceptance survive an offline process restart',async({browser,browserName,baseURL,request})=>{
 test.skip(!process.env.STROM_UPDATE_FROM,'Read-only previous public package required');
 await request.post('/__test__/previous');const folder=mkdtempSync(join(process.env.RUNNER_TEMP||tmpdir(),'strom-consultation-update-'));
 const options={baseURL,headless:true,...(browserName==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})};
 let context=await browser.browserType().launchPersistentContext(folder,options);await context.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
 const prepare=async()=>context.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-forge-view','ideas');Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}});});
 const ready=async(page:any)=>{await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});};
 const data={format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:3},blocks:[{id:id(70),kind:3,runs:[['ALTBESTAND MIT STABILEN KENNUNGEN.',false,false]]}],project:{futureProject:{keep:4},ideas:[{id:id(1),text:'Eine alte Signalidee.',futureIdea:{keep:5}},{id:id(2),text:'Klang: Eine erhaltene Aufnahme.'}],forgePlan:{targetSeconds:3600,futurePlan:6}}};
 try{
  await prepare();let page=context.pages()[0]||await context.newPage();await page.goto('./');await ready(page);
  const previous=await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit);
  await page.locator('#file').setInputFiles({name:'ALT-PROJEKT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const oldEntry=await page.locator('script[type=module][src]').getAttribute('src');
  await request.post('/__test__/candidate');await page.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration())!.update();});
  await expect.poll(()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);
  await expect(page.locator('script[type=module][src]')).toHaveAttribute('src',oldEntry!);await expect(page.locator('.tiptap')).toContainText(data.blocks[0].runs[0][0] as string);
  await closeApplication(page);await new Promise(r=>setTimeout(r,500));await context.close();
  context=await browser.browserType().launchPersistentContext(folder,options);await context.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));await prepare();page=context.pages()[0]||await context.newPage();await page.goto('./');await ready(page);
  const candidate=await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit);expect(candidate).toBe(JSON.parse(readFileSync('dist/build-info.json','utf8')).sourceCommit);expect(candidate).not.toBe(previous);
  const project=()=>page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project);
  expect((await project()).ideas).toEqual(data.project.ideas);expect((await project()).futureProject).toEqual(data.project.futureProject);
  await page.locator('#workshop-section-6').click();await page.locator('#forge-view-ideas').click();await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();let d=page.getByRole('dialog',{name:'George & Steven fragen',exact:true});await d.getByLabel('Idee 1 für Auftrag auswählen',{exact:true}).check();await d.getByLabel('Idee 2 für Auftrag auswählen',{exact:true}).check();await d.getByRole('button',{name:'Prompt kopieren',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText('lokal gespeichert');
  const requestId=(await project()).ideaConsultation.requests[0].id;await d.getByRole('button',{name:'Antwort zu diesem Auftrag mitbringen …',exact:true}).click();d=page.getByRole('dialog',{name:'Antwort mitbringen',exact:true});await d.getByLabel('Quelle (optional)',{exact:true}).fill('SYNTHETISCHER UPDATE-TEST');await d.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(JSON.stringify({...sample,request_id:requestId}));await d.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();d=page.getByRole('dialog',{name:'Notizen von George & Steven',exact:true});await d.getByLabel('SYNTHETISCHER UPDATE-TEST · S_add auswählen',{exact:true}).check();await d.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText('lokal gespeichert');
  await d.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#workshop-section-0').click();await page.locator('.tiptap>p').first().click({button:'right'});await page.getByRole('menuitem',{name:'Skriptnotiz hinzufügen …',exact:true}).click();await page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true}).fill('SKRIPTNOTIZ NACH ECHTEM PWA-UPDATE.');await page.keyboard.press('Tab');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const saved=await project();await closeApplication(page);await context.close();
  context=await browser.browserType().launchPersistentContext(folder,options);await context.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));await prepare();await context.setOffline(true);page=context.pages()[0]||await context.newPage();await page.goto('./');await ready(page);expect(await project()).toEqual(saved);expect(saved.ideas.slice(0,2)).toEqual(data.project.ideas);expect(saved.ideaConsultation.requests[0].replies[0].applied.S_add.ideaIds).toHaveLength(1);await expect(page.locator('.script-note-text')).toHaveValue('SKRIPTNOTIZ NACH ECHTEM PWA-UPDATE.');expect(saved.scriptNotes.items).toHaveLength(1);
  console.log('CONSULTATION_UPDATE',JSON.stringify({previous,candidate,waitingUpdateNoTakeover:true,existingIdeasAndUnknownFieldsPreserved:true,notesAndReceiptsPreserved:true,offlineProcessRestart:true,sharedScriptNoteAfterUpdate:true}));
 }finally{await context.close();rmSync(folder,{recursive:true,force:true});}
});
