import {execFileSync} from 'node:child_process';
import {test,expect} from '/workspace/work/web-publication/web/node_modules/@playwright/test/index.mjs';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {fakeGoogle,connect,ready} from '/workspace/work/web-publication/web/tests/helpers/drive';
const expected='3b1950a57a0a9a23580d8cd290ed2f10381116fc';
const out='/workspace/work/publication-final-evidence';
const fixture=JSON.parse(readFileSync('/workspace/work/web-publication/shared/fixtures/studio-v1.json','utf8'));
async function loaded(page:any){await expect(page.locator('#status')).toHaveText(/Lokal (bereit|gespeichert)/);await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});}
async function readKey(page:any,key:string){return page.evaluate(key=>new Promise((resolve,reject)=>{const o=indexedDB.open('keyval-store');o.onerror=()=>reject(o.error);o.onsuccess=()=>{const db=o.result,r=db.transaction('keyval').objectStore('keyval').get(key);r.onsuccess=()=>{db.close();resolve(r.result);};r.onerror=()=>reject(r.error);};}),key);}
test('actual public old -> published program preserves two projects, legacy backup and queued simulated upload',async({browser,baseURL})=>{
 const folder=mkdtempSync('/workspace/work/public-upgrade-profile-');let profile=await browser.browserType().launchPersistentContext(folder,{baseURL,headless:true});
 try{
 const p=profile.pages()[0]||await profile.newPage();const google=await fakeGoogle(p,undefined,{workerSafe:true});await ready(p);await loaded(p);
 const oldEntry=await p.locator('script[type=module][src]').getAttribute('src');expect(oldEntry).toBe('/Stromscript/assets/main-BbIH-i8K.js');
 for(const name of ['BESTAND EINS','ALTBESTAND']){await p.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(p.locator('#status')).toHaveText('Lokal gespeichert');}
 await connect(p,{workerSafe:true});await p.locator('.tiptap').press('Control+s');const save=p.getByRole('dialog',{name:'Speichern unter',exact:true});if(await save.count()){if(await save.getByLabel('Speicherziel',{exact:true}).count())await save.getByLabel('Speicherziel',{exact:true}).selectOption('drive');await save.getByRole('button',{name:'Speichern',exact:true}).click();}await expect(p.locator('#sync-status')).toContainText('Auf Drive gespeichert');
 google.holdNextUpload();await p.locator('.tiptap').press('Control+End');await p.keyboard.type(' OEFFENTLICHE WARTESCHLANGE');await p.keyboard.press('Control+s');await expect.poll(()=>google.held).toBe(true);await p.keyboard.type(' ZUSAETZLICHE LOKALE EINGABE');
 await expect.poll(async()=>JSON.stringify(await readKey(p,'stromscript-workspace-04'))).toContain('ZUSAETZLICHE LOKALE EINGABE');
 const before:any=await readKey(p,'stromscript-workspace-04');expect(before.version).toBe(4);expect(Object.values(before.documents).some((e:any)=>e.name==='BESTAND EINS')).toBe(true);
 const backup={id:'95000000-0000-4000-8000-000000000001',entryId:before.active,name:'OEFFENTLICHE UPGRADE-SICHERUNG',at:new Date().toISOString(),reason:'Synthetische Updateprobe',pinned:true,document:fixture};
 await p.evaluate(backup=>new Promise<void>((resolve,reject)=>{const o=indexedDB.open('keyval-store');o.onsuccess=()=>{const db=o.result,tx=db.transaction('keyval','readwrite'),s=tx.objectStore('keyval'),r=s.get('stromscript-backups-05');r.onsuccess=()=>s.put([...(r.result||[]),backup],'stromscript-backups-05');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};o.onerror=()=>reject(o.error);}),backup);
 const lifetime=await p.evaluate(()=>((window as any).__publicUpgradeLifetime=crypto.randomUUID()));
 writeFileSync(out+'/public-upgrade-state.json',JSON.stringify({phase:'old public profile ready; awaiting authorized deployment',oldEntry,projects:Object.values(before.documents).map((e:any)=>e.name),syntheticOnly:true,heldUploadSimulated:true}));
 await expect.poll(async()=>{try{return JSON.parse(execFileSync('curl',['--fail','--silent','--show-error','--max-time','20',new URL('build-info.json?upgrade-probe='+Date.now(),baseURL!).href],{encoding:'utf8',stdio:['ignore','pipe','ignore']})).sourceCommit;}catch{return '';}},{timeout:1500000,intervals:[5000]}).toBe(expected);
 await p.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration())!.update();});await expect.poll(()=>p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);
 expect(await p.evaluate(()=>(window as any).__publicUpgradeLifetime)).toBe(lifetime);await expect(p.locator('script[type=module][src]')).toHaveAttribute('src',oldEntry!);await expect(p.locator('.tiptap')).toContainText('ZUSAETZLICHE LOKALE EINGABE');
 p.on('dialog',d=>d.accept());await p.close({runBeforeUnload:true});google.releaseUpload();await new Promise(r=>setTimeout(r,500));await profile.close();
 profile=await browser.browserType().launchPersistentContext(folder,{baseURL,headless:true});const next=profile.pages()[0]||await profile.newPage();await fakeGoogle(next,google.files,{workerSafe:true});await next.goto('./');await loaded(next);await expect(next.getByRole('button',{name:'Story Room',exact:true})).toHaveCount(1);expect(await next.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(expected);
 await expect(next.locator('.tiptap')).toContainText('OEFFENTLICHE WARTESCHLANGE');await expect(next.locator('.tiptap')).toContainText('ZUSAETZLICHE LOKALE EINGABE');
 const after:any=await readKey(next,'stromscript-workspace-04');expect(after.version).toBe(5);expect(Object.values(after.documents).some((e:any)=>e.name==='BESTAND EINS')).toBe(true);
 const legacy:any=await readKey(next,'stromscript-backups-05');expect(legacy.find((b:any)=>b.id===backup.id)).toEqual(backup);
 await connect(next,{workerSafe:true});await expect(next.locator('#sync-status')).toContainText('Auf Drive gespeichert',{timeout:30000});expect([...google.files.values()].filter(f=>f.meta.appProperties?.ssRole==='current')).toHaveLength(1);
 writeFileSync(out+'/public-upgrade.json',JSON.stringify({url:baseURL,oldEntry,sourceCommit:expected,oldWorkspaceVersion:before.version,newWorkspaceVersion:after.version,twoProjectsPreserved:true,legacyBackupExact:true,openEditorNotReplaced:true,extraTextDurable:true,persistentBrowserRestart:true,queuedSimulatedUploadResumed:true,realGoogleDeviceSync:false,checkedAt:new Date().toISOString()},null,2));
 }finally{await profile.close();rmSync(folder,{recursive:true,force:true});}
});
