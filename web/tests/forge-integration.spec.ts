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
async function windowSize(page:Page) {
 const native=nativeHostFor(page);
 if(!native){await page.setViewportSize({width:1600,height:1000});return;}
 const r=spawnSync('python',['tests/helpers/navigation-window.py',String(native.pid),'resize','1600','1000'],{encoding:'utf8',timeout:15000});
 expect(r.status,r.stdout+r.stderr).toBe(0);await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(1600);
}
async function load(page:Page) {
 await page.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-status-display','[]');});
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await windowSize(page);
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
   app=await app.restart();page=app.page;await expect(page.locator('#status')).toHaveText(/Lokal/,{timeout:60000});
   const resized=spawnSync('python',['tests/helpers/navigation-window.py',String(app.pid),'resize','1600','1000'],{encoding:'utf8',timeout:15000});expect(resized.status,resized.stdout+resized.stderr).toBe(0);await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(1600);
   await expect(page.locator('#plan-panel')).toBeVisible();expect(await texts(page)).toEqual(['B-GEDANKE']);expect(await ids(page)).toEqual(bIds);
   await page.getByRole('tab').first().click();expect(await texts(page)).toEqual(['Alpha BEARBEITET','Beta','Gamma','Delta']);expect(await ids(page)).toEqual(aIds);
   expect(readFileSync(target,'utf8')).toBe(file);
   await page.getByRole('tab').nth(1).click();
  }
  await page.getByRole('tab').first().click();
  await shot(page,'Forge-Neustart-Plan-Windows',app);
  await page.locator('.plan-open-forge').click();await expect(page.locator('.forge-ideas')).toBeVisible();
  await shot(page,'Forge-Neustart-Ideen-Windows',app);
  await page.locator('#forge-view-timeline').click();await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
  await shot(page,'Forge-Neustart-Zeitleiste-Windows',app);
  writeFileSync(info.outputPath('process-restart.json'),JSON.stringify({...origin(),processRestarts:2,projectA:aIds,projectB:bIds,originalScriptBlocksUnchanged:true,fileBytesUnchanged:true},null,2));
 }finally{await app.stop();}
});
