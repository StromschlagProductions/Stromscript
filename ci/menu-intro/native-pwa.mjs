// Actual Chrome installation. Approved graphics and synthetic projects only.
import {chromium,expect} from '../../web/node_modules/@playwright/test/index.mjs';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {spawn,execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'../..'),url=process.env.STROM_INTRO_PUBLIC||'http://127.0.0.1:4196/Stromscript/';
const out=resolve(process.env.STROM_INTRO_NATIVE_OUTPUT||resolve(root,'web/test-results/menu-intro-native'));
await mkdir(out,{recursive:true});await mkdir(resolve(root,'.cache'),{recursive:true});const profile=await mkdtemp(resolve(root,'.cache/menu-intro-native-'));
let server,context,cdp,installed=false,stage='start';
const deadline=setTimeout(()=>{console.error('INTRO_NATIVE_TIMEOUT',stage);process.exit(2);},180000);deadline.unref();
const dialog=page=>page.getByRole('dialog',{name:'Über STROMSCRIPT',exact:true});
async function openAbout(page){await page.locator('header nav > details > summary').filter({hasText:/^Hilfe$/}).click();await page.locator('#about-stromscript').click();await expect(dialog(page)).toBeVisible();}
try{
 if(['localhost','127.0.0.1'].includes(new URL(url).hostname)){
  server=spawn(process.execPath,[resolve(root,'ci/workplace/serve.mjs')],{cwd:root,env:{...process.env,PORT:new URL(url).port,STROM_WEB_ROOT:resolve(root,'web/dist')},stdio:['ignore','pipe','inherit']});
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no);server.once('exit',()=>no(Error('Built server exited')));});
 }
 context=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:false,viewport:null,args:['--window-size=1280,1000']});context.setDefaultTimeout(20000);
 const page=context.pages()[0]||await context.newPage();await page.goto(url);await expect(dialog(page)).toBeVisible();await expect(dialog(page).getByLabel('Beim Start anzeigen')).toBeChecked();
 const source=await(await context.request.get(new URL('build-info.json',url).href)).json();assert.equal(source.sourceCommit,process.env.STROM_EXPECTED_COMMIT);assert.equal(source.mode,'production');
 await page.keyboard.press('Escape');await expect(dialog(page)).toHaveCount(0);await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000});
 cdp=await context.newCDPSession(page);stage='install';await cdp.send('PWA.install',{manifestId:url});installed=true;await cdp.send('PWA.changeAppUserSettings',{manifestId:url,displayMode:'standalone'});await cdp.send('PWA.launch',{manifestId:url});
 let app;for(let attempt=0;attempt<100&&!app;attempt++){for(const p of context.pages())if(await p.evaluate(origin=>location.origin===origin&&matchMedia('(display-mode: standalone)').matches,new URL(url).origin).catch(()=>false)){app=p;break;}if(!app)await new Promise(r=>setTimeout(r,100));}
 assert(app,'Installed PWA not observed');stage='installed-intro';await expect(dialog(app)).toBeVisible();await expect(dialog(app).locator('.intro-artwork')).toHaveJSProperty('naturalWidth',2048);await expect(dialog(app).locator('.intro-title')).toHaveCSS('opacity','1');
 const images=[];
 async function capture(name){const pixels=await app.screenshot({path:resolve(out,name+'.png')});const data=pixels.toString('base64'),chunks=Math.ceil(data.length/16000);for(let i=0;i<chunks;i++)console.log(`INTRO_IMAGE ${name} ${i+1}/${chunks} ${data.slice(i*16000,(i+1)*16000)}`);images.push({name,bytes:pixels.length,sha256:createHash('sha256').update(pixels).digest('hex')});}
 await capture('installed-pwa-title');await app.keyboard.press('Escape');await expect(dialog(app)).toHaveCount(0);await app.locator('#quick-new').click();await app.locator('#kind').selectOption('3');await app.locator('.tiptap').click();await app.keyboard.type('SYNTHETISCHES PWA-BESTANDSPROJEKT.');await expect(app.locator('#status')).toHaveText('Lokal gespeichert');
 const before=await app.locator('.tiptap').evaluate(el=>el.editor.getJSON());
 await openAbout(app);await dialog(app).getByLabel('Beim Start anzeigen').uncheck();await dialog(app).getByRole('button',{name:'Schließen',exact:true}).click();
 stage='offline';await context.setOffline(true);await app.reload();await expect(app.locator('#status')).toHaveText('Lokal bereit');await expect(dialog(app)).toHaveCount(0);assert.deepEqual(await app.locator('.tiptap').evaluate(el=>el.editor.getJSON()),before);assert.equal(await app.evaluate(()=>matchMedia('(display-mode: standalone)').matches),true);
 await openAbout(app);await app.emulateMedia({reducedMotion:'reduce'});await expect(dialog(app).locator('.intro-artwork')).toHaveJSProperty('naturalWidth',2048);await expect(dialog(app).locator('.intro-static-wordmark')).toBeVisible();assert.equal(await dialog(app).evaluate(el=>el.getAnimations({subtree:true}).length),0);await capture('installed-pwa-offline-static');await dialog(app).getByLabel('Über STROMSCRIPT schließen',{exact:true}).click();
 assert.deepEqual(await app.locator('.tiptap').evaluate(el=>el.editor.getJSON()),before);const proof={synthetic:true,url,source,chromeVersion:execFileSync('google-chrome',['--version'],{encoding:'utf8'}).trim(),installedVia:'Chrome PWA.install; PWA.launch',standalone:true,enabledStartup:true,immediateEscape:true,deviceChoicePreserved:true,fullOriginalImageOffline:true,reducedMotionStatic:true,projectUnchanged:true,images};await writeFile(resolve(out,'proof.json'),JSON.stringify(proof,null,2)+'\n');console.log('INTRO_PWA_PROOF',JSON.stringify(proof));
}finally{clearTimeout(deadline);if(installed&&cdp)await cdp.send('PWA.uninstall',{manifestId:url}).catch(()=>{});await context?.close();server?.kill();await rm(profile,{recursive:true,force:true});}
