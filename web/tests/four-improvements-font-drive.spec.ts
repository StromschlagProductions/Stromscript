import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {fontGoogle} from './helpers/font-drive';
import {connect,type Stored} from './helpers/drive';
import {selectLayoutProfile,openFileSubmenu} from './helpers/menus';
const dialog=(p:Page)=>p.getByRole('dialog',{name:'Bohemian Typewriter einrichten',exact:true});
async function open(page:Page){await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);await page.locator('#quick-new').click();await page.locator('.tiptap').click();await page.keyboard.type('SYNTHETISCHE FONT-RESSOURCE');await selectLayoutProfile(page,'compact');}
async function settings(page:Page){await page.getByText('Ansicht',{exact:true}).click();await page.locator('#font-import').click();await expect(dialog(page)).toBeVisible();}
async function choose(page:Page,variant='a'){await page.locator('#font-file').setInputFiles({name:'SYNTHETIC-'+variant+'.ttf',mimeType:'font/ttf',buffer:readFileSync('tests/fixtures/synthetic-bohemian-'+variant+'.ttf')});await expect(dialog(page).locator('[role=status]')).toContainText('lokal geprüft und gespeichert');}
async function upload(page:Page){await dialog(page).getByLabel('Schrift bewusst privat über dieses Drive-Konto bereitstellen').check();await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();await expect(dialog(page).locator('[role=status]')).toContainText('privat auf Drive bestätigt');}
const faces=(page:Page)=>page.evaluate(()=>[...document.fonts].filter(f=>f.family.replace(/["']/g,'')==='Bohemian Typewriter').map(f=>f.status));

test('explicit private upload creates/reuses app-owned Schriften; another authenticated device downloads and caches without file selection or upload',async({page,browser,baseURL},info)=>{
 const files=new Map<string,Stored>(),server=await fontGoogle(page,files);await open(page);await connect(page,{workerSafe:true});await settings(page);await choose(page);await upload(page);expect(server.fontWrites).toBe(1);const originalId=server.fontFiles()[0].meta.id;
 expect([...files.values()].filter(f=>f.meta.appProperties?.ssRole==='fonts')).toHaveLength(1);expect([...files.values()].find(f=>f.meta.appProperties?.ssRole==='fonts')?.meta.name).toBe('Schriften');
 await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();await expect(dialog(page).locator('[role=status]')).toContainText('privat auf Drive bestätigt');expect(server.fontWrites).toBe(1);expect(server.fontFiles()).toHaveLength(1);await page.screenshot({path:info.outputPath('private-font-setup-confirmed.png')});await dialog(page).locator('.window-close').click();
 const context=await browser.newContext({baseURL,storageState:{cookies:[],origins:[{origin:new URL(baseURL!).origin,localStorage:[{name:'stromscript-show-intro',value:'false'}]}]}});
 try{
  const second=await context.newPage(),remote=await fontGoogle(second,files);await open(second);await connect(second,{workerSafe:true});await expect.poll(()=>faces(second)).toEqual(['loaded']);expect(remote.fontWrites).toBe(0);expect(remote.fontReads).toBeGreaterThan(0);await settings(second);await expect(dialog(second).locator('[role=status]')).toContainText('Drive');await second.screenshot({path:info.outputPath('remote-font-local-cache.png')});await dialog(second).locator('.window-close').click();
  if(info.config.metadata.fourImprovementsBuilt){await second.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});await context.setOffline(true);}
  await second.reload();await expect(second.locator('#status')).toHaveText('Lokal bereit');await expect.poll(()=>faces(second)).toEqual(['loaded']);expect(remote.fontWrites).toBe(0);expect(server.fontFiles()[0].meta.id).toBe(originalId);
 }finally{await context.close();}
});

test('lost response resumes the reserved identity; replacement uses CAS and an invalid remote cannot destroy the valid local font',async({page})=>{
 const server=await fontGoogle(page);await open(page);await connect(page,{workerSafe:true});await settings(page);await choose(page);server.failNextFontResponse();await dialog(page).getByLabel('Schrift bewusst privat über dieses Drive-Konto bereitstellen').check();await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();await expect(dialog(page).locator('[role=status]')).toContainText('lokale Schrift bleibt erhalten');await expect.poll(()=>faces(page)).toEqual(['loaded']);expect(server.fontWrites).toBe(1);
 await upload(page);expect(server.fontWrites).toBe(1);const identity=server.fontFiles()[0].meta.id;
 await choose(page,'b');server.raceNextFont();await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();await expect(dialog(page).locator('[role=status]')).toContainText('Konflikt');expect(server.fontWrites).toBe(1);await expect.poll(()=>faces(page)).toEqual(['loaded']);await upload(page);expect(server.fontWrites).toBe(2);expect(server.fontFiles()).toHaveLength(1);expect(server.fontFiles()[0].meta.id).toBe(identity);
 server.fontFiles()[0].meta.appProperties.ssDigest='0'.repeat(64);await dialog(page).locator('.window-close').click();await settings(page);await expect(dialog(page).locator('[role=status]')).toContainText('lokale Schrift bleibt erhalten');await expect.poll(()=>faces(page)).toEqual(['loaded']);await upload(page);expect(server.fontWrites).toBe(3);expect(server.fontFiles()).toHaveLength(1);
});

test('private permissions, missing guards and account changes never silently upload or invalidate the local cache',async({page})=>{
 const server=await fontGoogle(page);await open(page);await connect(page,{workerSafe:true});await settings(page);await choose(page);await upload(page);const local=await faces(page),font=server.fontFiles()[0];
 font.meta.shared=true;await dialog(page).locator('.window-close').click();await settings(page);await expect(dialog(page).locator('[role=status]')).toContainText('privaten');await expect.poll(()=>faces(page)).toEqual(local);const writes=server.fontWrites;await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();expect(server.fontWrites).toBe(writes);font.meta.shared=false;
 server.omitFontEtag(true);await dialog(page).getByLabel('Schrift bewusst privat über dieses Drive-Konto bereitstellen').check();await dialog(page).getByRole('button',{name:'Einrichtung speichern',exact:true}).click();await expect(dialog(page).locator('[role=status]')).toContainText('sicheren Schriftstand');expect(server.fontWrites).toBe(writes);server.omitFontEtag(false);
 server.setAccount('synthetic-account-b');await dialog(page).getByRole('button',{name:'Bestehende Drive-Verbindung einrichten …',exact:true}).click();const connection=page.getByRole('dialog',{name:'Google Drive verbinden',exact:true});await connection.getByRole('button',{name:'Konto wechseln',exact:true}).click();await expect(connection).toHaveCount(0);await expect(dialog(page)).toBeVisible();await expect(dialog(page).getByLabel('Schrift bewusst privat über dieses Drive-Konto bereitstellen')).not.toBeChecked();expect(server.fontWrites).toBe(writes);await expect.poll(()=>faces(page)).toEqual(local);
});

test('a delayed old-device download cannot replace a newer deliberate local choice and a deleted resource can be explicitly recreated without active duplicates',async({page,browser,baseURL})=>{
 const files=new Map<string,Stored>(),server=await fontGoogle(page,files);await open(page);await connect(page,{workerSafe:true});await settings(page);await choose(page);await upload(page);await dialog(page).locator('.window-close').click();
 const context=await browser.newContext({baseURL,storageState:{cookies:[],origins:[{origin:new URL(baseURL!).origin,localStorage:[{name:'stromscript-show-intro',value:'false'}]}]}});
 try{
  const second=await context.newPage(),remote=await fontGoogle(second,files);remote.holdNextFontRead();await open(second);await connect(second,{workerSafe:true});await expect.poll(()=>remote.held).toBe(true);await settings(second);await choose(second,'b');remote.releaseFontRead();await expect.poll(()=>remote.held).toBe(false);await expect.poll(()=>faces(second)).toEqual(['loaded']);expect(remote.fontWrites).toBe(0);
  const digest=await second.evaluate(async()=>{const bytes=await new Promise<ArrayBuffer>((resolve,reject)=>{const request=indexedDB.open('keyval-store');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,read=db.transaction('keyval').objectStore('keyval').get('stromscript-bohemian-local');read.onsuccess=()=>{db.close();resolve(read.result);};read.onerror=()=>reject(read.error);};});return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');});
  const {createHash}=await import('node:crypto');expect(digest).toBe(createHash('sha256').update(readFileSync('tests/fixtures/synthetic-bohemian-b.ttf')).digest('hex'));
 }finally{await context.close();}
 server.fontFiles()[0].meta.trashed=true;await settings(page);await expect(dialog(page).locator('[role=status]')).toContainText('noch keine appverwaltete Schrift');await expect.poll(()=>faces(page)).toEqual(['loaded']);await upload(page);expect(server.fontFiles()).toHaveLength(1);expect([...files.values()].filter(f=>f.meta.appProperties?.ssRole==='fonts'&&!f.meta.trashed)).toHaveLength(1);
});
