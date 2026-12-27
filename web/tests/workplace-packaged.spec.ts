import { writingDevice } from "../writing-device";
import { selectLayoutProfile } from "./helpers/menus";
import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {PDFDocument} from 'pdf-lib';
import {fakeGoogle,connect,ready,type Stored} from './helpers/drive';
const fixture=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));
// The immutable recovery reader predates the Story Forge rename. Assert its
// actual versioned label; current packages must still expose Story Forge.
const storyLabel=()=>JSON.parse(readFileSync(join(process.env.STROM_WEB_ROOT||'dist','build-info.json'),'utf8')).sourceCommit==='f5fcef7728d0ed0a8865e614e0cfd236de7f93f1'?'Story Room':'Story Forge';
// Only this byte-pinned recovery reader predates I29. Keep its actual visible
// toolbar control; every current package must use the checked menu helper.
async function selectPackagedProfile(page:Page,value:Parameters<typeof selectLayoutProfile>[1]){
  if(storyLabel()==='Story Room'){await expect(page.locator('#profile')).toBeVisible();return page.locator('#profile').selectOption(value);}
  return selectLayoutProfile(page,value);
}
async function loaded(page:Page){
  await expect(page.locator('#status')).toHaveText(/Lokal (bereit|gespeichert)/);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
}
async function load(page:Page,name='ARBEITSPLATZ'){
  await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
async function saveNew(page:Page,name:string){
  await page.locator('.tiptap').press('Control+s');const d=page.getByRole('dialog',{name:'Speichern unter',exact:true});
  await d.getByLabel('Projektname',{exact:true}).fill(name);await d.getByRole('button',{name:'Speichern',exact:true}).click();
}
async function bytes(page:Page,selector:string){
  const event=page.waitForEvent('download');await page.locator(selector).evaluate((b:HTMLButtonElement)=>b.click());
  const file=await event,stream=await file.createReadStream(),parts=[];for await(const p of stream!)parts.push(p);
  return {name:file.suggestedFilename(),data:Buffer.concat(parts)};
}
test.beforeEach(({},info)=>{test.skip(info.config.metadata?.workplacePackaged!==true,'Requires the built workplace package');});
test.beforeEach(async({request})=>{if(process.env.STROM_UPDATE_FROM)await request.post('/__test__/candidate');});

test('built package: direct start, profiles, native round trip, PDF and all five models offline',async({page,context,browser,baseURL},info)=>{
  await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
  const unexpected:string[]=[];page.on('request',r=>{
    const url=new URL(r.url());
    if (r.resourceType()==='image' && url.origin===new URL(baseURL!).origin &&
      /^\/Stromscript\/assets\/george-steven-transparent-[A-Za-z0-9_-]+\.png$/.test(url.pathname)) return;
    if(/11434|ollama|george|steven|tauri:\/|ipc:/.test(r.url()))unexpected.push(r.url());});
  await page.goto('./');await loaded(page);await load(page);
  const badge=page.locator('#workplace-preview-label');
  if(await badge.count()) {
    const label=await badge.boundingBox(),sync=await page.locator('#sync-status').boundingBox();
    expect(sync!.y+sync!.height).toBeLessThanOrEqual(label!.y);
    await expect(page.locator('#sync-status')).toBeInViewport();
  }
  const native=await bytes(page,'#download-copy'),document=JSON.parse(native.data.toString());
  expect(document.blocks).toEqual(fixture.blocks);expect(native.name).toBe('ARBEITSPLATZ.stromscript');
  for(const label of ['CALVARIA Classic','KADAITCHA Compact']){
    await selectPackagedProfile(page, {label});const pdf=await bytes(page,'#pdf');expect(pdf.name).toBe('ARBEITSPLATZ.pdf');
    const parsed=await PDFDocument.load(pdf.data);expect(parsed.getPageCount()).toBeGreaterThan(0);
    expect(parsed.context.enumerateIndirectObjects().some(([,o])=>String(o).includes('/FontFile2'))).toBe(true);
  }
  await selectPackagedProfile(page, {label:'CALVARIA Classic'});
  if(process.env.STROM_WORKPLACE_SHOTS){mkdirSync(process.env.STROM_WORKPLACE_SHOTS,{recursive:true});await page.screenshot({path:`${process.env.STROM_WORKPLACE_SHOTS}/Skript-${info.project.name}.png`});}
  await context.setOffline(true);
  try{
    await page.reload();await loaded(page);await page.getByRole('button',{name:storyLabel(),exact:true}).click();
    await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');const model=page.getByLabel('Erzählmodell',{exact:true});
    const timeline=page.locator('.forge-compact-toggle');
    if(await timeline.count() && await timeline.getAttribute('aria-pressed')==='false')await timeline.click();
    for(const id of ['save-cat','hero','three-act','circle','custom']){await model.selectOption(id);await expect(page.locator('.narrative-orientation')).toBeVisible();await expect(page.locator('.narrative-bands')).toBeVisible();}
    await model.selectOption('three-act');
    if(process.env.STROM_WORKPLACE_SHOTS)await page.screenshot({path:`${process.env.STROM_WORKPLACE_SHOTS}/Story-Room-${info.project.name}.png`});
    await page.getByRole('button',{name:'? Hilfe',exact:true}).click();await expect(page.locator('.timeline-help')).toContainText('Alle diese Werkzeuge funktionieren');
    await page.locator('#workshop-section-0').click();
  }finally{await context.setOffline(false);}
  const other=await browser.newContext({storageState:writingDevice,baseURL});
  try{const p=await other.newPage();await p.goto('./');await loaded(p);await p.locator('#file').setInputFiles({name:native.name,mimeType:'application/json',buffer:native.data});
    await expect(p.locator('#status')).toHaveText('Lokal gespeichert');const again=await bytes(p,'#download-copy');expect(JSON.parse(again.data.toString()).blocks).toEqual(document.blocks);
  }finally{await other.close();}expect(unexpected).toEqual([]);
});

test('two browser profiles, simulated Drive: shared save, offline queue, re-login, automatic return and conflict protection',async({page,browser,baseURL})=>{
  const files=new Map<string,Stored>();await fakeGoogle(page,files,{workerSafe:true});await ready(page);await loaded(page);await connect(page,{workerSafe:true});await load(page,'GEMEINSAMES PROJEKT');await saveNew(page,'GEMEINSAMES PROJEKT');
  await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert');const identity=[...files.values()].find(f=>f.meta.appProperties?.ssRole==='current')!.meta.appProperties.ssDocument;
  const second=await browser.newContext({storageState:writingDevice,baseURL});
  try{
    const p=await second.newPage();await fakeGoogle(p,files,{workerSafe:true});await ready(p);await loaded(p);await connect(p,{workerSafe:true});await p.locator('#open').evaluate((b:HTMLButtonElement)=>b.click());
    await p.getByRole('dialog',{name:'Öffnen',exact:true}).getByRole('button',{name:'GEMEINSAMES PROJEKT',exact:true}).click();
    await expect(p.locator('.tiptap')).toContainText(fixture.blocks.find((b:any)=>b.kind===3).runs[0][0]);
    await expect(p.locator('#sync-status')).toContainText('Auf Drive gespeichert');
    await second.setOffline(true);await p.locator('.tiptap').press('Control+End');await p.keyboard.type(' ZWEITES GERAET OFFLINE');
    await expect(p.locator('.tiptap')).toContainText('ZWEITES GERAET OFFLINE');await p.keyboard.press('Control+s');
    await expect(p.locator('#sync-status')).toContainText(/ausstehend|Offline – lokal gespeichert/);await expect(p.locator('#status')).toHaveText('Lokal gespeichert');await expect(p.locator('.tiptap')).toContainText('ZWEITES GERAET OFFLINE');
    await p.reload();await loaded(p);await expect(p.locator('.tiptap')).toContainText('ZWEITES GERAET OFFLINE');await second.setOffline(false);await connect(p,{workerSafe:true});
    await expect(p.locator('#sync-status')).toContainText('Auf Drive gespeichert',{timeout:20000});await page.bringToFront();await expect(page.locator('.tiptap')).toContainText('ZWEITES GERAET OFFLINE',{timeout:40000});
    const current=[...files.values()].filter(f=>f.meta.appProperties?.ssRole==='current');expect(current).toHaveLength(1);expect(current[0].meta.appProperties.ssDocument).toBe(identity);
    await page.context().setOffline(true);await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' ALPHA LOKAL');await page.keyboard.press('Control+s');await expect(page.locator('#sync-status')).toContainText(/ausstehend|Offline – lokal gespeichert/);
    await p.locator('.tiptap').press('Control+End');await p.keyboard.type(' BETA BESTAETIGT');await p.keyboard.press('Control+s');await expect(p.locator('#sync-status')).toContainText('Auf Drive gespeichert');
    await page.context().setOffline(false);await page.bringToFront();await expect(page.locator('#sync-status')).toContainText('Konflikt',{timeout:40000});
    await expect(page.locator('.tiptap')).toContainText('ALPHA LOKAL');await expect(p.locator('.tiptap')).toContainText('BETA BESTAETIGT');
  }finally{await second.close();}
});

test('public old program: waiting update preserves open text and queued upload across a real profile restart',async({browser,browserName,baseURL,request})=>{
  test.skip(!process.env.STROM_UPDATE_FROM,'Read-only public baseline required');
  await request.post('/__test__/previous');
  const folder=mkdtempSync(join(process.env.RUNNER_TEMP||tmpdir(),'stromscript-workplace-'));
  const options={baseURL,headless:true,...(browserName==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})};
  let profile=await browser.browserType().launchPersistentContext(folder,options);await profile.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
  try{
    const page=profile.pages()[0]||await profile.newPage();
    const google=await fakeGoogle(page,undefined,{workerSafe:true});await ready(page);await loaded(page);await load(page,'ALTBESTAND');await connect(page,{workerSafe:true});await page.locator('.tiptap').press('Control+s');
    const save=page.getByRole('dialog',{name:'Speichern unter',exact:true});if(await save.count()){
      if(await save.getByLabel('Speicherziel',{exact:true}).count())await save.getByLabel('Speicherziel',{exact:true}).selectOption('drive');
      await save.getByRole('button',{name:'Speichern',exact:true}).click();}
    await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert');
    const lifetime=await page.evaluate(()=>((window as any).__workplaceLifetime=crypto.randomUUID()));
    const oldEntry=await page.locator('script[type=module][src]').getAttribute('src');
    google.holdNextUpload();await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' WARTESCHLANGE ALT');await page.keyboard.press('Control+s');
    await expect.poll(()=>google.held).toBe(true);await page.keyboard.type(' UNGESICHERTE EINGABE');
    await request.post('/__test__/candidate');
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r!.update();});
    await expect.poll(()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);
    await expect(page.locator('.tiptap')).toContainText('UNGESICHERTE EINGABE');
    expect(await page.evaluate(()=>(window as any).__workplaceLifetime)).toBe(lifetime);
    await expect(page.locator('script[type=module][src]')).toHaveAttribute('src',oldEntry!);
    // Prove local durability independently from a possibly older visible receipt.
    await expect.poll(()=>page.evaluate(()=>new Promise<boolean>((resolve,reject)=>{
      const open=indexedDB.open('keyval-store');open.onerror=()=>reject(open.error);
      open.onsuccess=()=>{const db=open.result;
        if(!db.objectStoreNames.contains('keyval')){db.close();resolve(false);return;}
        const store=db.transaction('keyval').objectStore('keyval');
        const read=store.get('stromscript-workspace-04');
        const finish=(entry:any)=>{const found=(JSON.stringify(entry?.document)??'').includes('UNGESICHERTE EINGABE');db.close();resolve(found);};
        read.onsuccess=()=>{const workspace=read.result;
          if(workspace?.version!==5){finish(workspace?.documents?.[workspace.active]);return;}
          const entry=store.get('stromscript-workspace-04:entry:'+workspace.active);
          entry.onsuccess=()=>finish(entry.result);entry.onerror=()=>reject(entry.error);
        };read.onerror=()=>reject(read.error);
      };
    }))).toBe(true);
    // Close with the upload STILL in flight. Its server receipt may arrive
    // after the old page has gone; the next version must resume idempotently.
    page.on('dialog', dialog => dialog.accept());
    await page.close({runBeforeUnload:true});
    google.releaseUpload();
    // Let the browser finish the normal waiting-worker activation after the
    // last application tab closes, before shutting down the browser process.
    await new Promise(resolve=>setTimeout(resolve,500));await profile.close();
    profile=await browser.browserType().launchPersistentContext(folder,options);await profile.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
    const p=profile.pages()[0]||await profile.newPage();await fakeGoogle(p,google.files,{workerSafe:true});await p.goto('./');await loaded(p);
    await expect(p.getByRole('button',{name:storyLabel(),exact:true})).toHaveCount(1);
    const expectedBuild=JSON.parse(readFileSync(join(process.env.STROM_WEB_ROOT||'dist','build-info.json'),'utf8'));
    expect(await p.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(expectedBuild.sourceCommit);
    await expect(p.locator('.tiptap')).toContainText('WARTESCHLANGE ALT');await expect(p.locator('.tiptap')).toContainText('UNGESICHERTE EINGABE');
    await connect(p,{workerSafe:true});await expect(p.locator('#sync-status')).toContainText('Auf Drive gespeichert',{timeout:20000});
    expect([...google.files.values()].filter(f=>f.meta.appProperties?.ssRole==='current')).toHaveLength(1);
  }finally{await profile.close();rmSync(folder,{recursive:true,force:true});}
});

test('public old program: compatible rollback preserves distinct role UUIDs with identical uppercase labels',async({browser,browserName,baseURL,request})=>{
  test.skip(!process.env.STROM_UPDATE_FROM,'Requires the prepared current-to-recovery switch');
  const id=(n:number)=>`c2000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
  const document={format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:17},
    sourceImport:{format:'fadein',xml:'<document><future keep="true"/></document>'},
    project:{roles:{[id(20)]:{name:'GROSS',aliases:['Groß']},[id(21)]:{name:'GROSS',aliases:['Gross']}},
      people:{[id(30)]:{alias:'Synthetische Stimme'}},final:{[id(20)]:id(30)},ideas:[{id:id(40),text:'Planungsnotiz bleibt beim Rückweg erhalten.',future:{keep:true}}]},
    blocks:[{id:id(1),kind:0,runs:[['INT. IDENTITÄTSPROBE – NACHT',false,false]]},
      {id:id(2),kind:2,role:id(20),runs:[['GROSS',false,false]]},
      {id:id(3),kind:3,runs:[['Erste unveränderte Rollenidentität.',false,false]]},
      {id:id(4),kind:2,role:id(21),runs:[['GROSS',false,false]]},
      {id:id(5),kind:3,runs:[['Zweite unveränderte Rollenidentität.',false,false]]}]};
  await request.post('/__test__/previous');
  const folder=mkdtempSync(join(process.env.RUNNER_TEMP||tmpdir(),'strom-role-recovery-'));
  const options={baseURL,headless:true,...(browserName==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})};
  let profile=await browser.browserType().launchPersistentContext(folder,options);await profile.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
  try{
    const p=profile.pages()[0]||await profile.newPage();await p.goto('./');await loaded(p);
    await p.locator('#file').setInputFiles({name:'IDENTITAETEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document))});
    await expect(p.locator('#status')).toHaveText('Lokal gespeichert');await p.locator('.tiptap').press('Control+s');
    const save=p.getByRole('dialog',{name:'Speichern unter',exact:true});
    await save.getByLabel('Geräteabgleich',{exact:true}).uncheck();await save.getByRole('button',{name:'Speichern',exact:true}).click();
    await expect(p.locator('#status')).toHaveText('Lokal gespeichert');
    await request.post('/__test__/candidate');
    await p.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration())!.update();});
    await expect.poll(()=>p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);
    p.on('dialog',d=>d.accept());await p.close({runBeforeUnload:true});
    await new Promise(resolve=>setTimeout(resolve,500));await profile.close();
    profile=await browser.browserType().launchPersistentContext(folder,options);await profile.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
    const q=profile.pages()[0]||await profile.newPage();await q.goto('./');await loaded(q);
    const expected=JSON.parse(readFileSync(join(process.env.STROM_WEB_ROOT||'dist','build-info.json'),'utf8'));
    expect(await q.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(expected.sourceCommit);
    await expect(q.locator('.tiptap>p[data-kind="2"]')).toHaveCount(2);
    await q.locator('.tiptap').press('Control+End');await q.keyboard.type(' RUECKWEG');await q.keyboard.press('Control+s');
    await expect(q.locator('#status')).toHaveText('Lokal gespeichert');
    const copied=JSON.parse((await bytes(q,'#download-copy')).data.toString());
    expect(copied.blocks.map((b:any)=>[b.id,b.role])).toEqual(document.blocks.map(b=>[b.id,'role' in b?b.role:undefined]));
    expect(copied.project.roles).toEqual(document.project.roles);expect(copied.project.final).toEqual(document.project.final);
    expect(copied.project.ideas).toEqual(document.project.ideas);
    expect(copied.futureRoot).toEqual(document.futureRoot);
    // K3 adds exactly one versioned completion receipt on the new reader.
    // The fallback must preserve it alongside every original/unknown field;
    // requiring the pre-migration object would reject the intended repair.
    expect(copied.sourceImport).toEqual({...document.sourceImport,
      stromscriptImportUppercase:{schema:'stromscript/import-uppercase',version:1,state:'complete',format:'fadein',basis:'legacy'}});
    expect(JSON.stringify(copied)).toContain('RUECKWEG');
  }finally{await profile.close();rmSync(folder,{recursive:true,force:true});}
});
