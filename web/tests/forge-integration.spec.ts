import {showForge} from './helpers/forge-ui';
import {test, expect, nativeHostFor} from './helpers/platform-test';
import type {Page} from '@playwright/test';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const origin = () => ({sourceCommit:process.env.STROM_FORGE_SOURCE,executableSHA256:process.env.STROM_TAURI_EXE?createHash('sha256').update(readFileSync(process.env.STROM_TAURI_EXE)).digest('hex'):undefined});
const source = JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));
const id=(n:number)=>'44000000-0000-4000-8000-'+String(n).padStart(12,'0');
const texts=(page:Page)=>page.locator('.ideas .idea-text').allTextContents();
const ids=(page:Page)=>page.locator('.ideas .idea').evaluateAll(els=>els.map(e=>e.getAttribute('data-idea-id')));
async function windowSize(page:Page,width=1600,height=1000) {
 const native=nativeHostFor(page);
 if(!native){await page.setViewportSize({width,height});return;}
 width=Math.max(900,width);
 const r=spawnSync('python',['tests/helpers/navigation-window.py',String(native.pid),'resize',String(width),String(height)],{encoding:'utf8',timeout:15000});
 expect(r.status,r.stdout+r.stderr).toBe(0);await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(width);
}
async function load(page:Page) {
 await page.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-status-display','[]');});
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await windowSize(page);
 if(process.env.STROM_FORGE_BUILT){
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));});
  await page.context().setOffline(true);
 }
 const fixture=structuredClone(source);fixture.project={...fixture.project,ideas:['Alpha','Beta','Gamma','Delta'].map((text,i)=>({id:id(i+1),text,...(i===1?{future:{kept:true}}:{})}))};
 await page.locator('#file').setInputFiles({name:'ZWISCHENABLAGE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.locator('#side-tab-plan').click();
}
async function selectPair(page:Page,index:number) {
 await page.locator('.ideas .idea-text').nth(index).click();await page.keyboard.press('Home');
 await page.keyboard.press('Shift+ArrowDown');await page.keyboard.press('Shift+End');
 expect(await page.evaluate(()=>getSelection()?.toString())).toContain('Beta');
 expect(await page.evaluate(()=>getSelection()?.toString())).toContain('Gamma');
}
async function systemClipboard(page:Page,operation:'copy'|'cut'|'paste') {
 const native=nativeHostFor(page);
 if(native){
  const r=spawnSync('python',['tests/helpers/ideas-clipboard.py',String(native.pid),operation],{encoding:'utf8',timeout:15000});
  expect(r.status,r.stdout+r.stderr).toBe(0);return JSON.parse(r.stdout);
 }
 await page.keyboard.press('Control+'+({copy:'c',cut:'x',paste:'v'}[operation]));
 return page.evaluate(async()=>{
  const items=await navigator.clipboard.read();let text='',html='';
  for(const item of items){if(item.types.includes('text/plain'))text=await(await item.getType('text/plain')).text();if(item.types.includes('text/html'))html=await(await item.getType('text/html')).text();}
  return {text,html};
 });
}
async function shot(page:Page,name:string,nativeOverride?:{pid?:number}) {
 const dir=process.env.STROM_FORGE_SHOTS;if(!dir)return;mkdirSync(dir,{recursive:true});
 await page.screenshot({path:join(dir,name+'.png')});const native=nativeOverride??nativeHostFor(page);
 if(native){const r=spawnSync('python',['tests/helpers/navigation-window.py',String(native.pid),'shot',join(dir,name+'-OS.png')],{encoding:'utf8',timeout:15000});expect(r.status,r.stdout+r.stderr).toBe(0);writeFileSync(join(dir,name+'-window.json'),r.stdout);}
}
test('sidebar switch shares the document-tab row, follows width and collapse without changing writing state',async({page,nativeApp})=>{
 await load(page);
 await expect(page.locator('.side-tabs button')).toHaveText(['Szenen','Ideenpool','Rollen']);
 await expect(page.locator('#plan-panel')).toHaveAttribute('aria-label','Ideenpool');
 await expect(page.locator('.ideas-doc')).toHaveAttribute('aria-label','Ideenpool');
 const geometry=()=>page.evaluate(()=>{
  const box=(s:string)=>document.querySelector(s)!.getBoundingClientRect();
  const tabs=box('#document-tabs'),head=box('.side-tabs'),side=box('#scene-navigator'),content=box('#plan-panel'),main=box('main');
  return {top:Math.abs(head.top-tabs.top),height:Math.abs(head.height-tabs.height),left:Math.abs(head.left-side.left),width:Math.abs(head.width-side.width),overlap:tabs.right-side.left,contentTop:Math.abs(content.top-main.top)};
 });
 const aligned=async()=>{await expect.poll(async()=>{const g=await geometry();return Math.max(g.top,g.height,g.left,g.width,g.contentTop,g.overlap);}).toBeLessThanOrEqual(1);};
 await aligned();await expect(page.locator('#scene-navigator > h2')).toHaveCount(0);
 const before=await page.locator('.tiptap').evaluate(el=>{
  const e=(el as any).editor;(window as any).planPlacementDoc=e.state.doc;
  return {selection:e.state.selection.toJSON(),text:el.textContent,scroll:document.querySelector('main')!.scrollTop};
 });
 await page.locator('#workspace-separator').focus();
 for(let i=0;i<12;i++)await page.keyboard.press('ArrowLeft');
 await expect.poll(()=>page.locator('#scene-navigator').evaluate(el=>el.getBoundingClientRect().width)).toBe(380);
 await aligned();await shot(page,'Forge-Kopfbereich-Plan-'+(nativeApp?'Windows':'Chromium'));
 await page.locator('#side-tab-scenes').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#scenes')).toBeVisible();await expect(page.locator('#side-tab-scenes')).toHaveAttribute('aria-pressed','true');
 await page.keyboard.press('Tab');await expect(page.locator('#side-tab-plan')).toBeFocused();await page.keyboard.press('Enter');
 await expect(page.locator('#plan-panel')).toBeVisible();
 await page.locator('#navigator-toggle').click();
 const motion=await page.evaluate(()=>new Promise<number[]>(resolve=>{
  const overlaps:number[]=[],start=performance.now();
  const frame=()=>{overlaps.push(document.querySelector('#document-tabs')!.getBoundingClientRect().right-document.querySelector('#scene-navigator')!.getBoundingClientRect().left);
   if(document.body.classList.contains('navigator-moving')&&performance.now()-start<2000)requestAnimationFrame(frame);else resolve(overlaps);};requestAnimationFrame(frame);
 }));
 expect(Math.max(...motion)).toBeLessThanOrEqual(1);
 await expect(page.locator('#scene-navigator')).toHaveAttribute('aria-hidden','true');
 await expect(page.locator('.side-tabs')).not.toBeInViewport();
 await shot(page,'Forge-Kopfbereich-Geschlossen-'+(nativeApp?'Windows':'Chromium'));
 await page.locator('#navigator-toggle').click();await aligned();
 await expect(page.locator('#side-tab-plan')).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>page.locator('#scene-navigator').evaluate(el=>el.getBoundingClientRect().width)).toBe(380);
 expect(await page.locator('.tiptap').evaluate(el=>{
  const e=(el as any).editor;return {same:e.state.doc===(window as any).planPlacementDoc,selection:e.state.selection.toJSON(),text:el.textContent,scroll:document.querySelector('main')!.scrollTop};
 })).toEqual({same:true,...before});
 // I47: on a phone the script keeps the whole width; the list opens above it.
 await windowSize(page,420,800);await expect(page.locator('#scene-navigator')).toHaveAttribute('aria-hidden','true');
 await expect.poll(()=>page.locator('main').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(410);
 const narrow=await page.locator('#document-tabs').boundingBox();expect(narrow!.width).toBeGreaterThan(0);
 await windowSize(page);await aligned();
 await showForge(page,false);
 await shot(page,'Forge-Kopfbereich-Forge-'+(nativeApp?'Windows':'Chromium'));
 await expect(page.locator('.side-tabs')).not.toBeVisible();
 if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();
 await page.locator('#workshop-section-0').click();
 await expect(page.locator('#side-tab-plan')).toBeVisible();
 await expect(page.locator('#side-tab-plan')).toHaveAttribute('aria-pressed','true');await aligned();
});
test('real clipboard: multiple ideas copy with new IDs, cut moves IDs, cross-project copies stay copies',async({page,nativeApp},info)=>{
 test.skip(!nativeApp&&info.project.name!=='chromium','Actual system clipboard is qualified in Chromium and the Windows package');
 if(!nativeApp)await page.context().grantPermissions(['clipboard-read','clipboard-write']);
 await load(page);const initial=await ids(page);const script=await page.locator('.tiptap').innerText();
 await selectPair(page,1);const copied=await systemClipboard(page,'copy');
 expect(copied.text).toContain('Beta');expect(copied.text).toContain('Gamma');expect(copied.html).toContain('data-idea-id');
 await page.locator('.ideas .idea-text').nth(3).click();await page.keyboard.press('End');await systemClipboard(page,'paste');
 await expect.poll(()=>texts(page)).toEqual(['Alpha','Beta','Gamma','Delta','Beta','Gamma']);
 const afterCopy=await ids(page);expect(afterCopy.slice(0,4)).toEqual(initial);expect(new Set(afterCopy).size).toBe(6);
 // The real clipboard must also preserve forward-compatible entry fields.
 const copyPath=info.outputPath('clipboard-copy.stromscript');
 await page.getByText('Datei',{exact:true}).click();
 if(nativeApp){nativeApp.dialogs([copyPath]);await page.locator('#download-copy').click();await expect.poll(()=>existsSync(copyPath)).toBe(true);}
 else {const download=page.waitForEvent('download');await page.locator('#download-copy').click();await(await download).saveAs(copyPath);}
 expect(JSON.parse(readFileSync(copyPath,'utf8')).project.ideas[4].future).toEqual({kept:true});
 await selectPair(page,1);const cut=await systemClipboard(page,'cut');
 await expect.poll(()=>texts(page)).toEqual(['Alpha','Delta','Beta','Gamma']);
 await page.locator('.ideas .idea-text').last().click();await page.keyboard.press('End');await systemClipboard(page,'paste');
 await expect.poll(()=>texts(page)).toEqual(['Alpha','Delta','Beta','Gamma','Beta','Gamma']);
 expect((await ids(page)).slice(4)).toEqual(initial.slice(1,3));
 await shot(page,'Forge-Zwischenablage-Verschoben-'+(nativeApp?'Windows':'Chromium'));
 await selectPair(page,4);await systemClipboard(page,'copy');
 await page.locator('#quick-new').click();await expect(page.getByRole('tab')).toHaveCount(2);
 await expect.poll(()=>texts(page)).toEqual(['']);await page.locator('.ideas-doc').click();await systemClipboard(page,'paste');
 await expect.poll(()=>texts(page)).toEqual(['Beta','Gamma']);const crossCopy=await ids(page);
 for(const value of crossCopy)expect(initial).not.toContain(value);
 await page.getByRole('tab').first().click();expect(await page.locator('.tiptap').innerText()).toBe(script);
 expect(await ids(page)).toEqual([initial[0],initial[3],...afterCopy.slice(4),...initial.slice(1,3)]);
 writeFileSync(info.outputPath('real-clipboard.json'),JSON.stringify({...origin(),platform:nativeApp?'Windows OS clipboard':'Chromium system clipboard',initial,afterCopy,crossCopy,copySequence:copied.sequenceAfter,cutSequence:cut.sequenceAfter,originalScriptUnchanged:true},null,2));
});

test('Windows process restarts retain both project plans, file identity and independent script data',async({page,nativeApp},info)=>{
 test.skip(!nativeApp,'Actual Windows process restart; browser reload is covered separately');
 let app=nativeApp!;
 try {
  await load(page);const aIds=await ids(page);
  await page.locator('.ideas .idea-text').first().click();await page.keyboard.press('End');await page.keyboard.type(' BEARBEITET');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const target=info.outputPath('NEUSTART-A.stromscript');app.dialogs([target]);
  await page.getByText('Datei',{exact:true}).click();await page.locator('#download-copy').click();
  await expect.poll(()=>existsSync(target)).toBe(true);const file=readFileSync(target,'utf8');
  expect(JSON.parse(file).project.ideas[0]).toEqual({id:aIds[0],text:'Alpha BEARBEITET'});
  expect(JSON.parse(file).blocks).toEqual(source.blocks);
  await page.locator('#quick-new').click();await page.locator('.ideas-doc').click();await page.keyboard.type('B-GEDANKE');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const bIds=await ids(page);
  for(let n=0;n<2;n++) {
   // A regular restart uses the actual guarded window-close path. The shared
   // teardown helper deliberately force-kills owned trees and is not a quit UI.
   await app.closeWindow();
   await page.locator('[data-action="close-discard"]').click();
   expect(await app.exited()).toBe(true);
   app=await app.restart();page=app.page;await expect(page.locator('#status')).toHaveText(/Lokal/,{timeout:60000});
   const resized=spawnSync('python',['tests/helpers/navigation-window.py',String(app.pid),'resize','1600','1000'],{encoding:'utf8',timeout:15000});expect(resized.status,resized.stdout+resized.stderr).toBe(0);await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(1600);
   await expect(page.locator('#plan-panel')).toBeVisible();expect(await texts(page)).toEqual(['B-GEDANKE']);expect(await ids(page)).toEqual(bIds);
   await page.getByRole('tab').first().click();expect(await texts(page)).toEqual(['Alpha BEARBEITET','Beta','Gamma','Delta']);expect(await ids(page)).toEqual(aIds);
   expect(readFileSync(target,'utf8')).toBe(file);
   await page.getByRole('tab').nth(1).click();
  }
  await page.getByRole('tab').first().click();
  await shot(page,'Forge-Neustart-Plan-Windows',app);
  await showForge(page,false);await expect(page.locator('.forge-ideas')).toBeVisible();
  await shot(page,'Forge-Neustart-Ideen-Windows',app);
  await showForge(page,true);await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
  await shot(page,'Forge-Neustart-Zeitleiste-Windows',app);
  writeFileSync(info.outputPath('process-restart.json'),JSON.stringify({...origin(),processRestarts:2,shutdown:'actual guarded window close',projectA:aIds,projectB:bIds,originalScriptBlocksUnchanged:true,fileBytesUnchanged:true},null,2));
 }finally{await app.stop();}
});
