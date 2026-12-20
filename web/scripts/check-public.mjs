// Real HTTPS deployment acceptance. Isolated synthetic browser data only.
import {chromium,expect} from '@playwright/test';
import {PDFDocument} from 'pdf-lib';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const url=process.env.STROM_PUBLIC_URL;
if(!url)throw Error('STROM_PUBLIC_URL fehlt');
const out=process.env.STROM_PUBLIC_OUTPUT||'public-check';await mkdir(out,{recursive:true});
const localProbe=process.env.STROM_PUBLIC_LOCAL_PROBE==='1';
if(localProbe&&!['127.0.0.1','localhost'].includes(new URL(url).hostname))throw Error('Local probe flag is loopback-only');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const context=await browser.newContext({viewport:{width:1600,height:1000},baseURL:url});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const inspector=await context.newCDPSession(page);
 await inspector.send('ServiceWorker.enable');await inspector.send('Network.enable');
 inspector.on('ServiceWorker.workerVersionUpdated',({versions})=>console.log('PUBLIC_WORKER_STATE',JSON.stringify(versions.map(({versionId,status,runningStatus,scriptURL,controlledClients})=>({versionId,status,runningStatus,scriptURL,clients:controlledClients?.length})))));
 inspector.on('Network.loadingFailed',({type,errorText,canceled})=>{if(type==='Document')console.log('PUBLIC_NAVIGATION_FAILURE',JSON.stringify({errorText,canceled}));});
 async function offlineState(phase){
  try{return await page.evaluate(async phase=>{
   const registrations=(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state}));
   const cacheInfo=[];for(const key of await caches.keys()){
    const cache=await caches.open(key),keys=await cache.keys(),root=await cache.match('/Stromscript/'),index=await cache.match('/Stromscript/index.html'),info=await cache.match('/Stromscript/build-info.json');
    cacheInfo.push({key,count:keys.length,root:root?{status:root.status,url:root.url,type:root.type,redirected:root.redirected}:null,index:!!index,info:info?await info.json():null});
   }
   return {phase,url:location.href,controller:navigator.serviceWorker.controller?{url:navigator.serviceWorker.controller.scriptURL,state:navigator.serviceWorker.controller.state}:null,entry:document.querySelector('script[type=module][src]')?.getAttribute('src'),registrations,caches:cacheInfo};
  },phase);}catch(e){return {phase,url:page.url(),diagnosticError:String(e)};}
 }
 await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
 const response=await page.goto(url,{waitUntil:'networkidle',timeout:60000});expect(response.status()).toBe(200);
 await expect(page).toHaveTitle('STROMSCRIPT');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const info=await(await page.request.get(new URL('build-info.json',url).href)).json();
 expect(info.sourceCommit).toMatch(/^[a-f0-9]{40}$/);if(!localProbe){expect(info.mode).toBe('production');await expect(page.locator('#workplace-preview-label')).toHaveCount(0);}
 const expected=process.env.STROM_EXPECTED_COMMIT||process.env.GITHUB_SHA;
 if(expected)expect(info.sourceCommit).toBe(expected);
 if(process.env.STROM_EXPECTED_ENTRY)expect(info.entry).toBe(process.env.STROM_EXPECTED_ENTRY);
 await expect(page.locator('script[type=module][src]')).toHaveAttribute('src',info.entry);
 const sw=await(await page.request.get(new URL('sw.js',url).href)).text();
 expect(sw).not.toMatch(/self\.skipWaiting\(/);expect(sw).not.toMatch(/caches\.match\(/);
 const entries=JSON.parse(sw.match(/ENTRIES=(\[[\s\S]*?\]);/)[1]);
 for(const [path,hash]of entries){
  expect(path.startsWith('/Stromscript/')&&!path.includes('..')).toBe(true);
  const r=await page.request.get(new URL(path,url).href);expect(r.status(),path).toBe(200);
  expect(createHash('sha256').update(await r.body()).digest('hex'),path).toBe(hash);
 }
 const drive=JSON.parse(await readFile('../shared/drive-v1.json','utf8'));
 const scripts=[];for(const [path]of entries)if(path.endsWith('.js')&&!path.endsWith('/sw.js'))scripts.push(await(await page.request.get(new URL(path,url).href)).text());const main=scripts.join('\n');
 if(!localProbe){expect(main.includes(drive.webClientId),'Productive web OAuth client').toBe(true);expect(main.includes(drive.desktopClientId),'Productive desktop OAuth client').toBe(true);expect(main.includes('000000000000-workplace-qa')).toBe(false);expect(main.match(/AIza[A-Za-z0-9_-]{35}/)?.[0]).not.toBe('AIzaSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS');expect(/AIza[A-Za-z0-9_-]{35}/.test(main),'Productive Picker key packaged').toBe(true);}
 try {
  await page.waitForFunction(async()=>{
   const registration=await navigator.serviceWorker.getRegistration();
   return !!registration?.active&&!!navigator.serviceWorker.controller;
  },null,{timeout:60000});
 }catch(cause){
  const readiness=await page.evaluate(async()=>({status:document.querySelector('#status')?.textContent,
   controller:navigator.serviceWorker.controller?.scriptURL,
   registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state}))}));
  throw Error('Öffentliche Offline-Fassung nicht bereit: '+JSON.stringify({readiness,errors}),{cause});
 }
 const fixture=JSON.parse(await readFile('../shared/fixtures/studio-v1.json','utf8'));
 await page.locator('#file').setInputFiles({name:'OEFFENTLICHE PRUEFUNG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' OEFFENTLICH GESCHRIEBEN');await page.keyboard.press('Control+s');
 const dialog=page.getByRole('dialog',{name:'Speichern unter',exact:true});await dialog.getByLabel('Geräteabgleich',{exact:true}).uncheck();await dialog.getByRole('button',{name:'Speichern',exact:true}).click();
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');console.log('PUBLIC_OFFLINE_DIAG',JSON.stringify(await offlineState('before-online-reload')));await page.reload();await expect(page.locator('.tiptap')).toContainText('OEFFENTLICH GESCHRIEBEN');console.log('PUBLIC_OFFLINE_DIAG',JSON.stringify(await offlineState('after-online-reload')));
 await page.locator('#profile').selectOption('classic');await page.locator('#zoom').selectOption('150');await page.evaluate(()=>document.fonts.ready);
 const palette=await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor);expect(palette).toBe('rgb(21, 25, 30)');
 await expect(page.locator('#workshop-brand strong')).toHaveText('STROMSCRIPT');await expect(page.locator('#workshop-brand img')).toBeVisible();
 await page.screenshot({path:out+'/Skript-oeffentlich.png'});
 await expect(page.locator('#side-tab-plan')).toHaveText('Ideenpool');
 await page.locator('#side-tab-plan').click();await page.locator('.ideas-doc').click();await page.keyboard.type('OEFFENTLICHER PLANUNGSGEDANKE');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const ideaIds=await page.locator('.ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')));
 console.log('PUBLIC_OFFLINE_DIAG',JSON.stringify(await offlineState('before-offline')));await context.setOffline(true);try{await page.reload();}catch(e){console.log('PUBLIC_OFFLINE_DIAG',JSON.stringify(await offlineState('failed-offline')));throw e;}await expect(page.locator('.tiptap')).toContainText('OEFFENTLICH GESCHRIEBEN');console.log('PUBLIC_OFFLINE_DIAG',JSON.stringify(await offlineState('after-offline')));
 await expect(page.locator('.ideas-doc')).toContainText('OEFFENTLICHER PLANUNGSGEDANKE');
 expect(await page.locator('.ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')))).toEqual(ideaIds);
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' OFFLINE ERHALTEN');await page.keyboard.press('Control+s');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.reload();await expect(page.locator('.tiptap')).toContainText('OFFLINE ERHALTEN');
 await page.locator('.plan-open-forge').click();await expect(page.locator('.forge-ideas .ideas-doc')).toContainText('OEFFENTLICHER PLANUNGSGEDANKE');
 await expect(page.locator('#forge-view-ideas')).toHaveText('Ideenpool');await expect(page.locator('.forge-head h1')).toHaveText('Ideenpool');
 await page.screenshot({path:out+'/Story-Forge-Ideen-oeffentlich-offline.png'});
 await page.locator('#forge-view-timeline').click();await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
 if(process.env.STROM_EXPECT_PORTRAITS==='1'){
  const portraits=page.getByRole('figure',{name:'GEORGE und STEVEN'});
  await expect(portraits.locator('figcaption span')).toHaveText(['GEORGE','STEVEN']);
  await expect.poll(()=>portraits.locator('img').evaluate(img=>img.complete&&img.naturalWidth===1672&&img.naturalHeight===941)).toBe(true);
  const src=await portraits.locator('img').getAttribute('src');
  expect(createHash('sha256').update(await(await page.request.get(new URL(src,url).href)).body()).digest('hex')).toBe('786467d1f53683081756deadddaeb830c7a763a3f9247d647fba00aa5a082a55');
 }

 const model=page.getByLabel('Erzählmodell',{exact:true});for(const id of ['save-cat','hero','three-act','circle','custom']){await model.selectOption(id);await expect(page.locator('.narrative-bands')).toBeVisible();}
 await model.selectOption('three-act');await page.screenshot({path:out+'/Story-Room-oeffentlich-offline.png'});
 await page.getByRole('button',{name:'? Hilfe',exact:true}).click();await expect(page.locator('.timeline-help')).toContainText('Alle diese Werkzeuge funktionieren');
 await page.locator('#workshop-section-0').click();await expect(page.locator('.tiptap')).toContainText('OFFLINE ERHALTEN');
 const pdfs=[];
 for(const profile of ['classic','compact']){
  await page.locator('#profile').selectOption(profile);
  const event=page.waitForEvent('download');await page.locator('#pdf').evaluate(b=>b.click());const file=await event;
  expect(file.suggestedFilename()).toBe('OEFFENTLICHE PRUEFUNG.pdf');const stream=await file.createReadStream(),parts=[];for await(const p of stream)parts.push(p);const bytes=Buffer.concat(parts);
  await writeFile(out+'/'+profile+'-offline.pdf',bytes);const pdf=await PDFDocument.load(bytes);expect(pdf.getPageCount()).toBeGreaterThan(0);expect(pdf.context.enumerateIndirectObjects().some(([,o])=>String(o).includes('/FontFile2'))).toBe(true);pdfs.push({profile,pages:pdf.getPageCount(),embeddedFonts:true});
 }
 const native=page.waitForEvent('download');await page.locator('#download-copy').evaluate(b=>b.click());const copy=await native,stream=await copy.createReadStream(),parts=[];for await(const p of stream)parts.push(p);const saved=JSON.parse(Buffer.concat(parts));
 expect(saved.project.ideas.map(e=>e.id)).toEqual(ideaIds);expect(saved.project.ideas[0].text).toBe('OEFFENTLICHER PLANUNGSGEDANKE');expect(JSON.stringify(saved.blocks)).not.toContain('PLANUNGSGEDANKE');
 expect(saved.blocks.map(b=>b.id)).toEqual(fixture.blocks.map(b=>b.id));expect(JSON.stringify(saved)).toContain('OFFLINE ERHALTEN');
 await context.setOffline(false);expect(errors).toEqual([]);
 const evidence={requestedURL:url,finalURL:page.url(),status:response.status(),...info,verifiedFiles:entries.length,productionDriveConfiguration:!localProbe,localWriteSaveReload:true,offlineWriteSaveReload:true,ideasLocalOfflineSaveReload:true,storyRoomModels:5,offlineHelp:true,pdfs,stableBlockIdentities:true,palette,errors,realGoogleDeviceSync:'not demonstrated; no authorized real STROMSCRIPT test session',verifiedAt:new Date().toISOString()};
 await writeFile(out+'/evidence.json',JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify(evidence));
}finally{await browser.close();}
