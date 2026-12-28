import {productLabel} from '../src/product-label.mjs';
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
const version=productLabel(JSON.parse(readFileSync('package.json','utf8')));
test.use({storageState:{cookies:[],origins:[]}});
const screenshots=process.env.STROM_INTRO_SHOTS;
test.beforeEach(async({page})=>{page.on('pageerror',error=>console.log('INTRO_PAGE_ERROR',error.message,error.stack));});
const about=(page:Page)=>page.getByRole('dialog',{name:'Über STROMSCRIPT',exact:true});
async function start(page:Page){await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');if(process.env.STROM_EXPECTED_COMMIT){const build=await(await page.request.get('./build-info.json')).json();expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);await expect(page.locator('script[type="module"][src]')).toHaveAttribute('src',build.entry);}await expect(about(page)).toBeVisible();}
async function menu(page:Page,name:string){const owner=page.locator('header nav > details').filter({has:page.locator('summary').filter({hasText:new RegExp(`^${name}$`)})});if(!await owner.evaluate(el=>(el as HTMLDetailsElement).open))await owner.locator(':scope > summary').click();return owner;}
async function reopen(page:Page){await menu(page,'Hilfe');await page.locator('#about-stromscript').click();await expect(about(page)).toBeVisible();}
async function shot(page:Page,name:string){if(!screenshots)return;mkdirSync(screenshots,{recursive:true});const path=join(screenshots,`${test.info().project.name}-${name}.png`);await page.screenshot({path});if(process.env.STROM_INTRO_LOG_IMAGES==='1'&&['title-desktop','artwork-desktop','logo-overlay-desktop','edit-menu','ipad'].includes(name)){const data=readFileSync(path).toString('base64'),chunks=Math.ceil(data.length/16000);for(let i=0;i<chunks;i++)console.log(`INTRO_IMAGE ${test.info().project.name}-${name} ${i+1}/${chunks} ${data.slice(i*16000,(i+1)*16000)}`);}}
async function dismiss(page:Page){await about(page).getByLabel('Beim Start anzeigen').uncheck();await about(page).getByRole('button',{name:'Weiter',exact:true}).click();}

test('fresh device: title first, full original artwork, soft logo sequence, real version and immediate controls',async({page})=>{
 await start(page);const d=about(page);await expect(d.getByLabel('Beim Start anzeigen')).toBeChecked();await expect(page.getByRole('tab')).toHaveCount(0);
 await expect(d.locator('.intro-title')).toHaveCSS('opacity','1');await expect(d.locator('.intro-artwork')).toHaveCSS('opacity','0');await expect(d.locator('.intro-info')).toContainText(`${version} · © 2026 Stromschlag Productions`);await expect(d.locator('.intro-title img').first()).toHaveAttribute('src',/emblem-master-1254\.png$/);await expect(d).not.toContainText('Lars');await shot(page,'title-desktop');
 await expect(d.locator('.intro-artwork')).toHaveCSS('opacity','1',{timeout:8000});
 const image=await d.locator('.intro-artwork').evaluate((n:HTMLImageElement)=>({width:n.naturalWidth,height:n.naturalHeight,ratio:n.width/n.height,fit:getComputedStyle(n).objectFit}));expect([image.width,image.height]).toEqual([2048,1536]);expect(image.ratio).toBeCloseTo(4/3,2);expect(image.fit).toBe('contain');await shot(page,'artwork-desktop');
 await expect(d.locator('.intro-brand-overlay')).toHaveCSS('opacity','1',{timeout:8500});await shot(page,'logo-overlay-desktop');await expect(d.locator('.intro-brand-overlay')).toHaveCSS('opacity','0',{timeout:8500});
 await d.getByRole('button',{name:'Weiter',exact:true}).click();await expect(d).toHaveCount(0);expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect instanceof KeyframeEffect&&(a.effect.target as Element)?.closest('#stromscript-intro')).length)).toBe(0);
});
test('startup choice persists; Escape and cross close immediately, preserve recovery and restore focus',async({page})=>{
 await start(page);await dismiss(page);await page.locator('#quick-new').click();await page.locator('.tiptap').click();await page.keyboard.type('SYNTHETISCHES BESTANDSPROJEKT');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const before=await page.locator('.tiptap').innerText();
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(about(page)).toHaveCount(0);await expect(page.getByRole('tab')).toHaveCount(1);expect(await page.locator('.tiptap').innerText()).toBe(before);
 await reopen(page);await expect(about(page).getByRole('button',{name:'Schließen',exact:true})).toBeVisible();await page.keyboard.press('Escape');await expect(about(page)).toHaveCount(0);await expect(page.locator('header nav > details > summary').filter({hasText:/^Hilfe$/})).toBeFocused();
 await reopen(page);await about(page).getByLabel('Über STROMSCRIPT schließen',{exact:true}).click();await expect(about(page)).toHaveCount(0);expect(await page.locator('.tiptap').innerText()).toBe(before);
});
test('menus keep existing commands with compact standard editing, direct offline check and separated view groups',async({page})=>{
 await start(page);await dismiss(page);await page.locator('#quick-new').click();await expect(page.locator('.toolbar-commands #casting,.toolbar-commands #profile,.toolbar-commands #quick-align-default')).toHaveCount(0);
 for(const id of ['quick-new','quick-open','quick-save','quick-undo','quick-redo','quick-search','quick-bold','quick-italic','quick-underline','cover','view-mode','zoom','page-overview-toggle','quick-focus','quick-align-left','quick-align-center','quick-align-right','quick-align-justify'])await expect(page.locator('#'+id)).toBeVisible();
 const edit=await menu(page,'Bearbeiten');expect(await edit.locator('.menu-items > button').allTextContents()).toEqual(['Rückgängig','Wiederholen','Ausschneiden · Strg+X','Kopieren · Strg+C','Einfügen · Strg+V','Im aktuellen Format einfügen · Strg+Alt+V','Suchen und Ersetzen …','Zur letzten Schreibstelle · Alt+Z','Dual Dialog','Rechtschreibung und Wörterbuch …','Synonyme …']);await expect(page.locator('.toolbar-commands #insert-direction')).toHaveCount(0);await expect(edit.locator('#insert-direction')).toHaveCount(0);await shot(page,'edit-menu');
 const view=await menu(page,'Ansicht');await expect(view.locator('.menu-separator')).toHaveCount(1);await expect(page.locator('#nav')).toHaveText('Rechte Seitenleiste ein-/ausblenden · F6');await expect(page.locator('#cast-position')).toHaveValue('left');await expect(page.locator('#cast-position option')).toHaveText(['Links','Rechts','Ausgeblendet']);await page.locator('#cast-position').selectOption('hidden');await expect(page.locator('body')).toHaveAttribute('data-cast','hidden');
 await menu(page,'Ansicht');
 expect(await view.locator('.menu-items').evaluate(el=>[...el.children].map(n=>n.matches('label')?n.querySelector('select')?.id:n.id||n.tagName))).toEqual(['ui-scale-select','menu-zoom','focus','writing-center','writing-dim','nav','menu-left-sidebar','overview-size-menu','HR','profile','format-colors','take-position','cast-position','page-settings']);
 await expect(page.locator('#profile')).toBeVisible();await expect(page.locator('#profile').locator('..')).toHaveText('Layoutprofil CALVARIA ClassicKADAITCHA CompactCustom 1Custom 2Layout bearbeiten …');await expect(page.locator('#profile option')).toHaveText(['CALVARIA Classic','KADAITCHA Compact','Custom 1','Custom 2','Layout bearbeiten …']);await expect(view.locator('#layout-profile-menu')).toHaveCount(0);
 await view.locator(':scope > summary').focus();await page.keyboard.press('ArrowDown');await expect(page.locator('#ui-scale-select')).toBeFocused();await page.locator('#profile').focus();await page.keyboard.press('ArrowDown');await expect(page.locator('body')).toHaveAttribute('data-profile','compact');await expect(page.locator('#profile')).toBeFocused();await page.keyboard.press('ArrowUp');await expect(page.locator('body')).toHaveAttribute('data-profile','classic');await page.locator('#profile').selectOption('compact');await expect(page.locator('body')).toHaveAttribute('data-profile','compact');await shot(page,'view-menu');await page.keyboard.press('Escape');await expect(view.locator(':scope > summary')).toBeFocused();
 const tools=await menu(page,'Werkzeuge');expect(await tools.locator('button').allTextContents()).toEqual(['Fehler finden …','Dialogdoktor …','Diktieren … · Alt+M','Titelblatt-Editor …','Spielzeitmodelle vergleichen …','Schreibmaschinensound …','Erweiterungen …']);const file=await menu(page,'Datei');await expect(file).not.toContainText('Titelblatt-Editor');
 await expect(page.locator('#file-project-menu, #locations')).toHaveCount(0);
 await expect(file.locator('.menu-items > #local-backups + #offline-check + .menu-separator')).toHaveCount(1);
 await expect(file.locator('.menu-items > #file-drive-menu:last-child')).toHaveCount(1);
 await expect(file.locator('.menu-items > .menu-separator')).toHaveCount(4);
 await shot(page,'file-menu');
 await file.locator('#offline-check').click();
 await expect(page.getByRole('dialog',{name:'Offline-Bereitschaft',exact:true})).toBeVisible();
});
test('selected spelling word survives dictionary navigation; correction and keyboard Undo keep the script',async({page})=>{
 await start(page);await dismiss(page);await page.locator('#quick-new').click();await page.locator('#kind').selectOption('3');await page.locator('.tiptap').click();await page.keyboard.type('Das ist ein Feler.');const issue=page.locator('.spelling-error[data-spelling-word="Feler"]');await expect(issue).toBeVisible();await issue.click();
 await menu(page,'Bearbeiten');await page.locator('#spelling-settings-open').click();const settings=page.locator('#spelling-settings');await expect(settings).toContainText('Gewähltes Wort: Feler');await settings.getByRole('button',{name:'Aktuelles Wort prüfen …',exact:true}).click();const actions=page.getByRole('dialog',{name:'Wortaktionen',exact:true});await expect(actions).toContainText('Feler');await actions.getByRole('button',{name:'Fehler',exact:true}).click();await expect(actions).toHaveCount(0);await expect(settings).toHaveCount(0);await expect(page.locator('.tiptap')).toContainText('Das ist ein Fehler.');await page.locator('.tiptap').click();await page.keyboard.press('Control+z');await expect(page.locator('.tiptap')).toContainText('Das ist ein Feler.');
});
test('reduced motion is static with the full image and usable close controls',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await start(page);expect(await about(page).evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);await expect(about(page).locator('.intro-artwork')).toHaveCSS('opacity','1');await expect(about(page).locator('.intro-title')).toBeHidden();await shot(page,'reduced-motion');await page.keyboard.press('Escape');await expect(about(page)).toHaveCount(0);
});
test('iPad and narrow touch show the complete motif, usable menus and unchanged side tabs',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:820,height:1180}});const page=await context.newPage();try{await start(page);await page.emulateMedia({reducedMotion:'reduce'});
 // Media changes and image decoding can reach WebKit's compositor after layout.
 // Require the real static state and two painted frames before the evidence PNG.
 await expect(about(page).locator('.intro-artwork')).toHaveCSS('opacity','1');await expect(about(page).locator('.intro-title')).toBeHidden();await expect(about(page).locator('.intro-static-wordmark')).toBeVisible();
 await about(page).locator('.intro-artwork').evaluate((img:HTMLImageElement)=>img.decode());await about(page).locator('.intro-static-wordmark').evaluate((img:HTMLImageElement)=>img.decode());
 await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const bounds=await about(page).boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.y).toBeGreaterThanOrEqual(0);expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(1180);await expect(about(page).locator('.intro-artwork')).toHaveJSProperty('naturalWidth',2048);await shot(page,'ipad');await dismiss(page);await page.locator('#quick-new').tap();await page.setViewportSize({width:390,height:844});if(await page.locator('body').evaluate(n=>n.classList.contains('workshop-open')))await page.locator('#workshop-toggle').tap();await menu(page,'Ansicht');const panel=page.locator('header nav > details').nth(2).locator('.menu-items');const rect=await panel.boundingBox();expect(rect!.x).toBeGreaterThanOrEqual(0);expect(rect!.x+rect!.width).toBeLessThanOrEqual(390);await shot(page,'narrow-view-menu');await page.keyboard.press('Escape');await reopen(page);const narrow=await about(page).boundingBox();expect(narrow!.width).toBeLessThanOrEqual(390);expect(narrow!.height).toBeLessThan(844);await shot(page,'narrow-intro');await page.keyboard.press('Escape');await expect(page.locator('aside')).toContainText('Rollen');}finally{await context.close();}
});


test('actual offline restart retains the startup choice, original graphics, project UUIDs and existing data',async({page,context})=>{
 test.skip(!process.env.STROM_INTRO_BUILT&&!process.env.STROM_INTRO_PUBLIC,'Actual built/public service-worker acceptance');
 await start(page);
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000});
 expect(await page.evaluate(async()=>(await navigator.serviceWorker.getRegistration())?.active?.state)).toBe('activated');
 const assets=await page.evaluate(async()=>{
  const names=['george-steven-slogan-approved.webp','stromscript-wordmark-segoe-white.png','stromschlag-productions-wordmark-segoe-white.png','emblem-master-1254.png'];
  const result=[];for(const name of names){const response=await fetch('/Stromscript/branding/startscreen/'+name);const bytes=await response.arrayBuffer();const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');result.push({name,status:response.status,sha});}return result;
 });
 expect(assets.slice(0,3).map(a=>a.sha)).toEqual(['0972f51720ab81e0ee2290b4a6fbf98fe4c49bbd2941fd0f7b76e69e710d12c7','74b3f62c505bbd46f9550bd5fd662550bd1f0c5956f23f5fa8b256f5a266b7ce','d0e182434cb23fd7cb12b9565f98b57ff5dac8e7252caca350b7c4f09f69015f']);
 expect(assets.every(a=>a.status===200)).toBe(true);
 await about(page).getByRole('button',{name:'Weiter',exact:true}).click();
 const fixture={format:'stromscript',version:2,documentId:'03500000-0000-4000-8000-000000000090',futureRoot:{keep:3},blocks:[{id:'03500000-0000-4000-8000-000000000001',kind:3,runs:[['SYNTHETISCHES OFFLINEPROJEKT.',false,false]]}],project:{roles:{'03500000-0000-4000-8000-000000000002':{name:'MARA',description:'BEHALTEN'}},ideas:[{id:'03500000-0000-4000-8000-000000000003',text:'Eine bestehende Idee.',futureIdea:{keep:5}}],futureProject:{keep:4}}};
 await page.locator('#file').setInputFiles({name:'INTRO-OFFLINE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 async function native(){await menu(page,'Datei');const pending=page.waitForEvent('download');await page.locator('#download-copy').click();const chunks=[];for await(const chunk of(await(await pending).createReadStream())!)chunks.push(chunk);return JSON.parse(Buffer.concat(chunks).toString());}
 const before=await native();expect(before.project.roles).toEqual(fixture.project.roles);expect(before.project.ideas).toEqual(fixture.project.ideas);
 await context.setOffline(true);await page.reload();await expect(about(page)).toBeVisible();await page.emulateMedia({reducedMotion:'reduce'});await expect(about(page).getByLabel('Beim Start anzeigen')).toBeChecked();await expect(about(page).locator('.intro-artwork')).toHaveJSProperty('naturalWidth',2048);await shot(page,'actual-offline-intro');
 await about(page).getByRole('button',{name:'Weiter',exact:true}).click();await expect(page.locator('.tiptap')).toContainText('SYNTHETISCHES OFFLINEPROJEKT.');await reopen(page);await expect(about(page).locator('.intro-artwork')).toHaveJSProperty('naturalWidth',2048);await about(page).getByLabel('Beim Start anzeigen').uncheck();await about(page).getByRole('button',{name:'Schließen',exact:true}).click();
 expect(await native()).toEqual(before);expect(JSON.stringify(before)).not.toContain('stromscript-show-intro');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(about(page)).toHaveCount(0);expect(await native()).toEqual(before);
 console.log('INTRO_OFFLINE_DELIVERY',JSON.stringify({sourceCommit:process.env.STROM_EXPECTED_COMMIT,assets,originalProjectPreserved:true,deviceChoicePreserved:true}));
});
