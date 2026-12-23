import { dismissStartup } from '../../ci/dismiss-startup.mjs';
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
async function selectProfile(page,profile){
 const view=page.locator('header nav > details').filter({has:page.locator('summary').filter({hasText:/^Ansicht$/})});
 if(!await view.evaluate(el=>el.open))await view.locator(':scope > summary').click();
 await page.locator('#profile').focus();await page.locator('#profile').selectOption(profile);await page.keyboard.press('Escape');
}
try{
 const context=await browser.newContext({viewport:{width:1600,height:1000},baseURL:url});
 const page=await context.newPage(),errors=[],offlineDiagnostics=[],workerResponses=[],pendingWorkerResponses=[];page.on('pageerror',e=>errors.push(e.message));
 // Service-worker installation owns its network requests. Page-only listeners
 // miss a failed installation, so record the actual public worker traffic too.
 context.on('requestfailed',r=>{if(r.url().startsWith(url)&&r.serviceWorker())offlineDiagnostics.push({workerURL:r.url(),failure:r.failure()?.errorText});});
 context.on('console',m=>{if(m.type()==='error')offlineDiagnostics.push({contextConsole:m.text()});});
 context.on('serviceworker',w=>offlineDiagnostics.push({workerStarted:w.url()}));
 context.on('response',r=>{if(r.url().startsWith(url)&&r.request().serviceWorker())pendingWorkerResponses.push((async()=>{try{workerResponses.push({url:r.url(),status:r.status(),sha256:createHash('sha256').update(await r.body()).digest('hex')});}catch(e){workerResponses.push({url:r.url(),status:r.status(),bodyError:String(e)});}})());});
 page.on('console',m=>{if(m.type()==='error')offlineDiagnostics.push({console:m.text()});});
 page.on('requestfailed',r=>{if(r.url().startsWith(url))offlineDiagnostics.push({url:r.url(),failure:r.failure()?.errorText});});
 page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)offlineDiagnostics.push({url:r.url(),status:r.status()});});
 await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
 const response=await page.goto(url,{waitUntil:'networkidle',timeout:60000});expect(response.status()).toBe(200);
 await expect(page).toHaveTitle('STROMSCRIPT');await expect(page.locator('#status')).toHaveText('Lokal bereit');await dismissStartup(page);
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
  // A Promise is truthy to waitForFunction even when it resolves false.
  // Require real control synchronously, then inspect the active registration.
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000});
  expect(await page.evaluate(async()=>(await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated');
 }catch(cause){
  const readiness=await page.evaluate(async()=>({status:document.querySelector('#status')?.textContent,
   controller:navigator.serviceWorker.controller?.scriptURL,
   registrations:(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state}))}));
  await Promise.allSettled(pendingWorkerResponses);
  const expectedHashes=new Map(entries.map(([path,hash])=>[new URL(path,url).href,hash]));
  const workerTraffic=workerResponses.map(r=>({...r,expectedSha256:expectedHashes.get(r.url),matches:r.sha256===expectedHashes.get(r.url)}));
  const diagnostic={readiness,errors,offlineDiagnostics,workerTraffic};
  await writeFile(out+'/offline-install-diagnostic.json',JSON.stringify(diagnostic,null,2)+'\n');
  throw Error('Öffentliche Offline-Fassung nicht bereit: '+JSON.stringify(diagnostic),{cause});
 }
 const fixture=JSON.parse(await readFile('../shared/fixtures/studio-v1.json','utf8'));
 await page.locator('#file').setInputFiles({name:'OEFFENTLICHE PRUEFUNG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' OEFFENTLICH GESCHRIEBEN');await page.keyboard.press('Control+s');
 const dialog=page.getByRole('dialog',{name:'Speichern unter',exact:true});await dialog.getByLabel('Geräteabgleich',{exact:true}).uncheck();await dialog.getByRole('button',{name:'Speichern',exact:true}).click();
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('.tiptap')).toContainText('OEFFENTLICH GESCHRIEBEN');
 await selectProfile(page,'classic');await page.locator('#zoom').selectOption('150');await page.evaluate(()=>document.fonts.ready);
 const palette=await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor);expect(palette).toBe('rgb(21, 25, 30)');
 const wordmark=page.locator('#workshop-brand strong img');await expect(wordmark).toHaveAttribute('alt','STROMSCRIPT');await expect(wordmark).toHaveAttribute('src',/branding\/startscreen\/stromscript-wordmark-segoe-white\.png$/);await expect(wordmark).toBeVisible();
 await expect.poll(()=>wordmark.evaluate(img=>img.complete&&img.naturalWidth===1585&&img.naturalHeight===330)).toBe(true);await expect(page.locator('#workshop-brand > img')).toBeVisible();
 await page.screenshot({path:out+'/Skript-oeffentlich.png'});
 await expect(page.locator('#side-tab-plan')).toHaveText('Ideenpool');
 await page.locator('#side-tab-plan').click();await page.locator('.ideas-doc').click();await page.keyboard.type('OEFFENTLICHER PLANUNGSGEDANKE');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const ideaIds=await page.locator('.ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')));
 await context.setOffline(true);await page.reload();await expect(page.locator('.tiptap')).toContainText('OEFFENTLICH GESCHRIEBEN');
 await expect(page.locator('.ideas-doc')).toContainText('OEFFENTLICHER PLANUNGSGEDANKE');
 expect(await page.locator('.ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')))).toEqual(ideaIds);
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' OFFLINE ERHALTEN');await page.keyboard.press('Control+s');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.reload();await expect(page.locator('.tiptap')).toContainText('OFFLINE ERHALTEN');
 await page.locator('#workshop-section-6').click();await expect(page.locator('.forge-ideas .ideas-doc')).toContainText('OEFFENTLICHER PLANUNGSGEDANKE');
 await expect(page.locator('.forge-ideas')).toHaveAttribute('aria-label','Ideenpool');await expect(page.locator('.forge-head h1')).toHaveText('Story Forge');await expect(page.locator('.forge-views')).toHaveCount(0);
 expect(await page.locator('.forge-ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')))).toEqual(ideaIds);
 await page.screenshot({path:out+'/Story-Forge-Ideen-oeffentlich-offline.png'});
 const graphic=page.locator('.forge-compact-toggle');if(await graphic.getAttribute('aria-pressed')!=='true')await graphic.click();await expect(graphic).toHaveAttribute('aria-pressed','true');await expect(page.locator('.scene-timeline')).toBeVisible();await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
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
  await selectProfile(page,profile);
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
