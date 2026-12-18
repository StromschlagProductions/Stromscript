import { test, expect, type Page } from '@playwright/test';
import { fakeGoogle, connect, manager, manualSync } from './helpers/drive';
import { spawnSync } from 'node:child_process';
const id=(n:number)=>`a3000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
function legacy(){return {format:'stromscript',version:2,documentId:id(80),
 sourceImport:{format:'fadein',xml:'<document/>',future:{keep:true}},speakers:{[id(20)]:'Stimme A',[id(21)]:'Stimme B'},
 project:{roles:{[id(20)]:{name:'Groß'},[id(21)]:{name:'Gross'}},future:{keep:true}},
 blocks:[{id:id(1),kind:0,runs:[['INT. Prüfraum – Tag',false,false]]},
 {id:id(2),kind:2,role:id(20),runs:[['Groß',false,false]]},{id:id(3),kind:3,runs:[['Erster Dialog.',false,false]]},
 {id:id(4),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]},{id:id(5),kind:3,runs:[['Zweiter Dialog.',false,false]]}]};}
async function ready(page:Page){page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');}
async function load(page:Page){await page.locator('#file').setInputFiles({name:'AUDIT33.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
async function author(page:Page){await page.locator('.tiptap>p').last().click();await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.press('Control+1');await page.keyboard.type('INT. Küche – Abend');await page.keyboard.press('Escape');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
async function snapshot(page:Page){return page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts' as string);const {fromEditor}=await import('/Stromscript/src/model.ts' as string);return fromEditor(editor.getJSON());});}
async function removeSuffix(page:Page){const p=page.locator('.tiptap>p[data-kind="2"]').nth(1);await p.click();await page.keyboard.press('End');for(let i=0;i<' (TELEFON)'.length;i++)await page.keyboard.press('Backspace');await page.keyboard.press('Escape');}

test('K2/K3: native file receipts acknowledge only explicit writes; two restarts keep author text, UUIDs and the receipt',async({page})=>{
 await page.addInitScript(({raw,grant})=>{
  const w=window as any;w.__TAURI__={core:{invoke:async(command:string,args:any,options:any)=>{
   if(command==='native_info')return{version:'SYNTHETIC',keepBackups:10};
   if(command==='native_open')return{path:'AUDIT33.stromscript',grant,version:'sha256:'+'a'.repeat(64),text:localStorage.getItem('audit33-written')??JSON.stringify(raw)};
   if(command==='native_write'){
    const text=new TextDecoder().decode(args);localStorage.setItem('audit33-written',text);localStorage.setItem('audit33-writes',String(Number(localStorage.getItem('audit33-writes')??0)+1));
    return{path:'AUDIT33.stromscript',bytes:args.length,backup:null,version:'sha256:'+'b'.repeat(64),commit:options.headers['x-commit']};
   }throw Error('Unexpected synthetic command '+command);
  }},window:{getCurrentWindow:()=>({onCloseRequested:async()=>()=>{},destroy:async()=>{}})}};
 },{raw:legacy(),grant:id(99)});
 await ready(page);await page.locator('#quick-open').click();await page.locator('[data-action=native-open]').click();
 await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const entry=()=>page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts' as string);return {changed:w.activeEntry().changed,hasUnsaved:w.hasUnsaved(w.activeEntry()),saved:w.activeEntry().savedDocument};});
 expect((await entry()).saved.blocks[1].runs[0][0]).toBe('Groß');
 expect(await page.evaluate(()=>localStorage.getItem('audit33-writes'))).toBeNull();
 await removeSuffix(page);await author(page);const authored=await snapshot(page);
 expect(authored.blocks[3].role).toBe(id(21));await page.keyboard.press('Control+s');
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('audit33-writes'))).toBe('1');
 await expect.poll(async()=>(await entry()).hasUnsaved).toBe(false);
 expect(JSON.parse((await page.evaluate(()=>localStorage.getItem('audit33-written')))!)).toEqual(authored);
 for(let i=0;i<2;i++){
  await page.reload();await expect(page.locator('#status')).toHaveText(/Lokal/);expect(await snapshot(page)).toEqual(authored);
  await expect.poll(async()=>(await entry()).hasUnsaved).toBe(false);expect((await entry()).changed).toBe(false);
  expect(await page.evaluate(()=>localStorage.getItem('audit33-writes'))).toBe('1');
 }
});
test('K2/K3: mocked Drive round-trip preserves authored text and has no recurring upload or pending revision',async({page})=>{
 const google=await fakeGoogle(page);await ready(page);await load(page);await removeSuffix(page);await author(page);
 const authored=await snapshot(page);await connect(page);const dialog=await manager(page);
 await dialog.getByRole('button',{name:'Aktuelles lokales Dokument nach Drive übernehmen',exact:true}).click();
 await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert');await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
 const writes=google.currentWrites,uploads=google.uploads;expect(uploads).toBe(1);
 for(let i=0;i<2;i++){
  await page.reload();await expect(page.locator('#status')).toHaveText(/Lokal/);expect(await snapshot(page)).toEqual(authored);
  await connect(page);await manualSync(page);await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert');
  expect(google.currentWrites).toBe(writes);expect(google.uploads).toBe(uploads);
  const pending=await page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts' as string);return {changed:w.activeEntry().changed,pending:!!w.activeEntry().drive?.pending};});
  expect(pending).toEqual({changed:false,pending:false});
 }
 const remote=[...google.files.values()].find(f=>f.meta.appProperties?.ssRole==='current')!.revision;
 expect(remote).toEqual(authored);
});
test('K2: real scene and speaker PDFs preserve separate same-label casts and emphasize only the assigned speaker',async({page},info)=>{
 await ready(page);await load(page);await removeSuffix(page);const before=await snapshot(page);
 await page.locator('#workshop-section-5').click();
 const report=page.getByLabel('Bericht',{exact:true});await report.selectOption('Sprecher');
 for(const speaker of ['A','B']){
  const row=page.locator('#workshop-content tr').filter({hasText:`Stimme ${speaker}`});
  const download=page.waitForEvent('download');await row.getByRole('button',{name:'Sprecherskript PDF',exact:true}).click();
  const path=info.outputPath(`speaker-${speaker}.pdf`);await(await download).saveAs(path);
  const result=spawnSync(process.env.PYTHON??'python',['../ci/audit33/check-pdf.py',path,speaker],{encoding:'utf8'});
  expect(result.status,result.stdout+result.stderr).toBe(0);console.log('AUDIT33_PDF',result.stdout.trim());
 }
 await report.selectOption('Szenen');const download=page.waitForEvent('download');await page.getByRole('button',{name:'PDF ↓',exact:true}).click();
 const path=info.outputPath('scenes.pdf');await(await download).saveAs(path);
 const result=spawnSync(process.env.PYTHON??'python',['../ci/audit33/check-pdf.py',path,'scenes'],{encoding:'utf8'});
 expect(result.status,result.stdout+result.stderr).toBe(0);
 await page.locator('#workshop-section-0').click();expect(await snapshot(page)).toEqual(before);
});
