import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const mainRepo = resolve(process.env.REVIEW_MAIN_REPO ?? process.cwd());
const require = createRequire(resolve(mainRepo, 'web/package.json'));
const { chromium } = require('playwright-core');
import { writeFileSync, mkdirSync } from 'node:fs';
const output = resolve(process.env.REVIEW_OUTPUT ?? 'work/architecture-review-diagnostics');
mkdirSync(output, {recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',headless:true});
const results={source:{main:'7b19dde017611ea112d7663866030a3b0877382f',tauri:'48d058def084550a1fa3f30993747357c82cba72'},environment:{node:process.version,browser:browser.version(),platform:process.platform},cases:[]};
const roleId='11000000-0000-4000-8000-000000000001';
const personId='11000000-0000-4000-8000-000000000002';
const fixture={format:'stromscript',version:2,project:{roles:{[roleId]:{name:'ALPHA'}},people:{[personId]:{alias:'SYNTHETISCH'}},final:{[roleId]:personId}},blocks:[{id:'11000000-0000-4000-8000-000000000003',kind:0,runs:[['INT. SYNTHETISCH - TAG',false,false]]},{id:'11000000-0000-4000-8000-000000000004',kind:2,role:roleId,runs:[['ALPHA',false,false]]},{id:'11000000-0000-4000-8000-000000000005',kind:3,runs:[['Ausgangstext.',false,false]]}]};
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function open(port=5174, native=false){
 const context=await browser.newContext({viewport:{width:1600,height:1000}});
 const page=await context.newPage();
 page.on('dialog',d=>d.dismiss());
 if(native) await page.addInitScript(()=>{
  window.__TAURI__={core:{invoke:async(command,args)=>{
   if(command==='native_info')return {version:'SYNTHETIC',keepBackups:10};
   if(command==='native_choose_save')return 'C:\\SYNTHETISCH\\review.stromscript';
   if(command==='native_write'){
    window.writtenText=new TextDecoder().decode(args);window.writeHeld=true;
    return new Promise(resolve=>{window.releaseWrite=()=>resolve({path:'C:\\SYNTHETISCH\\review.stromscript',bytes:args.length,backup:null});});
   }
   throw Error('Unexpected synthetic command '+command);
  }},window:{getCurrentWindow:()=>({onCloseRequested:async()=>()=>{},destroy:async()=>{}})}};
 });
 await page.goto(`${port===5175 ? (process.env.REVIEW_TAURI_ORIGIN ?? 'http://127.0.0.1:5175') : (process.env.REVIEW_MAIN_ORIGIN ?? 'http://127.0.0.1:5174')}/Stromscript/`);
 await page.waitForFunction(()=>!document.querySelector('#app')?.inert && !!document.querySelector('#document-tabs'));
 await page.locator('#file').setInputFiles({name:'SYNTHETISCH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await page.waitForFunction(()=>document.querySelector('.tiptap')?.textContent.includes('Ausgangstext.'));
 await page.waitForFunction(()=>document.querySelector('#paper')?.dataset.pagination==='ready');
 await sleep(600);
 return {context,page};
}
async function run(name,fn){try{const value=await fn();results.cases.push({name,ok:true,...value});console.log(name,JSON.stringify(value));}catch(e){results.cases.push({name,ok:false,error:String(e)});console.error(name,e);}writeFileSync(resolve(output,'results.json'),JSON.stringify(results,null,2));}
await run('role-rename-undo-after-tab',async()=>{
 const {context,page}=await open();
 await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts');const m=await import('/Stromscript/src/management.ts');const w=await import('/Stromscript/src/workspace.ts');m.casting(editor,()=>w.persistWorkspace());});
 await page.getByRole('button',{name:'Umbenennen: ALPHA',exact:true}).click();
 await page.getByLabel('Neuer Rollenname').fill('BETA');
 await page.getByRole('button',{name:'Übernehmen',exact:true}).click();
 await page.locator('.management-dialog').getByRole('button',{name:'Schließen',exact:true}).click();
 const value=await page.evaluate(async()=>{
  const {editor}=await import('/Stromscript/src/main.ts');const w=await import('/Stromscript/src/workspace.ts');
  w.capture();const original=w.activeEntry().id;const renamed=structuredClone(w.activeEntry().document);
  w.addDocument();w.activate(original);editor.commands.undo();w.capture();
  const undone=structuredClone(w.activeEntry().document);editor.commands.redo();w.capture();
  return {renamed,undone,redone:structuredClone(w.activeEntry().document)};
 });
 await context.close();return value;
});
await run('native-save-confirmation-after-newer-capture',async()=>{
 const {context,page}=await open(5175,true);
 await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts');const {nativeSave}=await import('/Stromscript/src/native-files.ts');window.savePromise=nativeSave(editor);});
 await page.waitForFunction(()=>window.writeHeld);
 await page.locator('.tiptap p[data-kind="3"]').click();
 await page.keyboard.press('End');await page.keyboard.type(' NEUER TEXT');await sleep(700);
 const value=await page.evaluate(async()=>{
  const w=await import('/Stromscript/src/workspace.ts');const before=structuredClone(w.activeEntry().document);
  window.releaseWrite();const result=await window.savePromise;
  return {saveReturned:result,written:JSON.parse(window.writtenText),current:structuredClone(w.activeEntry().document),savedDocument:structuredClone(w.activeEntry().savedDocument),hasUnsaved:w.hasUnsaved(),before};
 });await context.close();return value;
});
await run('replace-entry-edit-during-backup',async()=>{
 const {context,page}=await open();
 await page.evaluate(async()=>{
  const w=await import('/Stromscript/src/workspace.ts');w.capture();
  const nativePut=IDBObjectStore.prototype.put;
  const complete=Object.getOwnPropertyDescriptor(IDBTransaction.prototype,'oncomplete');
  window.holdBackup=true;
  IDBObjectStore.prototype.put=function(value,key){
   const result=nativePut.call(this,value,key);
   if(key==='stromscript-backups-05'&&window.holdBackup){
    window.holdBackup=false;
    Object.defineProperty(this.transaction,'oncomplete',{configurable:true,set(fn){complete.set.call(this,function(event){window.backupHeld=true;window.releaseBackup=()=>fn.call(this,event);});}});
   }
   return result;
  };
  const document=structuredClone(w.activeEntry().document);document.blocks[2].runs=[['REMOTE SYNTHETISCH.',false,false]];
  window.replacementPromise=w.replaceEntryDocument(w.activeEntry(),{document,name:'SYNTHETISCH REMOTE'});
 });
 await page.waitForFunction(()=>window.backupHeld);
 await page.locator('.tiptap p[data-kind="3"]').click();await page.keyboard.press('End');await page.keyboard.type(' LOKALE EINGABE');
 const value=await page.evaluate(async()=>{
  const w=await import('/Stromscript/src/workspace.ts');w.capture();const before=structuredClone(w.activeEntry().document);
  window.releaseBackup();await window.replacementPromise;w.capture();
  const backups=await w.localBackups();
  return {before,after:structuredClone(w.activeEntry().document),backup:backups.at(-1),hasUnsaved:w.hasUnsaved()};
 });await context.close();return value;
});
await run('event-work-short-document',async()=>{
 const {context,page}=await open();
 await page.locator('.tiptap p[data-kind="3"]').click();await page.keyboard.press('End');await sleep(700);
 await page.evaluate(async()=>{
  const {editor}=await import('/Stromscript/src/main.ts');
  window.reviewCounts={};const count=k=>{window.reviewCounts[k]=(window.reviewCounts[k]||0)+1;};
  const original=editor.getJSON.bind(editor);editor.getJSON=(...args)=>{count('getJSON');return original(...args);};
  const proto=Object.getPrototypeOf(editor.state.doc);
  const each=proto.forEach;proto.forEach=function(fn){if(this.type.name==='doc'){const stack=new Error().stack.split('\n')[2]?.trim();count('doc.forEach '+stack);}return each.call(this,fn);};
  const descendants=proto.descendants;proto.descendants=function(...args){if(this.type.name==='doc')count('doc.descendants');return descendants.apply(this,args);};
  editor.on('transaction',()=>count('transaction'));editor.on('update',()=>count('update'));editor.on('selectionUpdate',()=>count('selectionUpdate'));
  document.querySelector('main').addEventListener('strom-pagination',()=>count('paginationCommit'));
  for(const name of ['strom-unsaved','strom-saved','strom-layout','strom-statistics'])window.addEventListener(name,()=>count(name));
 });
 await page.keyboard.type('x');await sleep(750);const typing=await page.evaluate(()=>window.reviewCounts);
 await page.evaluate(()=>window.reviewCounts={});await page.keyboard.press('ArrowLeft');await sleep(250);const cursor=await page.evaluate(()=>window.reviewCounts);
 await page.evaluate(()=>window.reviewCounts={});await sleep(1600);const idle=await page.evaluate(()=>window.reviewCounts);
 await context.close();return {typing,cursor,idle,windowMs:{typing:750,cursor:250,idle:1600}};
});
await run('keep-group-array-visits',async()=>{
 const {context,page}=await open();
 const values=await page.evaluate(async()=>{
  const {keepThrough}=await import('/Stromscript/src/pagination-rules.ts');
  return [256,512,1024,2048].map(lines=>{
   let reads=0;
   const rows=new Proxy(Array.from({length:lines},(_,i)=>({kind:3,first:i===0})),{get(target,key){if(typeof key==='string'&&/^\d+$/.test(key))reads++;return Reflect.get(target,key);}});
   for(let i=0;i<lines;i++)keepThrough(rows,i);
   return {lines,reads};
  });
 });await context.close();return {values,measurement:'array element reads; no wall-time claim'};
});
await run('workspace-snapshot-closed-documents',async()=>{
 const {context,page}=await open();
 const values=await page.evaluate(async()=>{
  const w=await import('/Stromscript/src/workspace.ts');await w.persistWorkspace(false);
  const base=structuredClone(w.activeEntry());
  const original=globalThis.structuredClone;
  const observations=[];
  globalThis.structuredClone=function(value,...args){if(value===w.workspace){const documents=Object.values(value.documents);observations.push({documents:documents.length,openTabs:value.order.length,syntheticPayloadCharacters:documents.reduce((n,e)=>n+(e.document.sourceImport?.xml.length??0),0)});}return original(value,...args);};
  for(const count of [1,8,24]){
   while(Object.keys(w.workspace.documents).length<count){
    const id=crypto.randomUUID();const entry=original(base);entry.id=id;entry.document.sourceImport={xml:'x'.repeat(1024*1024)};w.workspace.documents[id]=entry;
   }
   w.activeEntry().document.sourceImport={xml:'x'.repeat(1024*1024)};
   await w.persistWorkspace(false);
  }
  globalThis.structuredClone=original;
  return observations;
 });await context.close();return {values,measurement:'snapshot contents; no wall-time claim'};
});
await browser.close();

if(results.cases.some(c=>!c.ok)) process.exitCode=1;
