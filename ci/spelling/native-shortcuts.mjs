import { dismissStartup } from '../dismiss-startup.mjs';
// Actual headed Google Chrome and installed PWA, native X11 key events.
// Every browser profile, script and learned word is isolated synthetic data.
import {chromium} from '../../web/node_modules/playwright/index.mjs';
import {expect} from '../../web/node_modules/@playwright/test/index.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
const root=resolve(import.meta.dirname,'../..');
const url=process.env.STROM_PUBLIC_URL??'http://127.0.0.1:4196/Stromscript/';
const output=resolve(process.env.STROM_NATIVE_OUTPUT??resolve(root,'web/test-results/spelling-native'));
await mkdir(output,{recursive:true});await mkdir(resolve(root,'.cache'),{recursive:true});
const profile=await mkdtemp(resolve(root,'.cache/spelling-native-'));
const xdo=(...args)=>execFileSync('xdotool',args,{encoding:'utf8',timeout:10000}).trim();
const windows=()=>xdo('search','--onlyvisible','--maxdepth','1','--name','STROMSCRIPT').split(/\s+/).filter(Boolean);
const hold=async(modifier,key)=>{xdo('keydown',modifier,'keydown',key);await new Promise(r=>setTimeout(r,650));xdo('keyup',key,'keyup',modifier);};
let server,context,cdp,installed=false;
try{
 if(['localhost','127.0.0.1'].includes(new URL(url).hostname)){
  server=spawn(process.execPath,[resolve(root,'dist/STROMSCRIPT-Web-Testversion/serve.mjs')],{env:{...process.env,PORT:new URL(url).port},stdio:['ignore','pipe','inherit']});
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no);server.once('exit',()=>no(Error('Built server exited')));});
 }
 const chromeVersion=execFileSync('google-chrome',['--version'],{encoding:'utf8'}).trim();assert.match(chromeVersion,/Google Chrome/);
 execFileSync('xset',['r','on']);execFileSync('xset',['r','rate','250','20']);
 context=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:false,viewport:null,args:['--window-size=1600,1000']});
 await context.addInitScript(()=>{
  window.nativeSpellingKeys=[];window.learnNoticeCount=0;
  window.addEventListener('keydown',e=>{if(['KeyL','KeyM'].includes(e.code))window.nativeSpellingKeys.push({code:e.code,alt:e.altKey,ctrl:e.ctrlKey,shift:e.shiftKey,meta:e.metaKey,repeat:e.repeat});},true);
  new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n instanceof Element&&n.id==='spelling-notice')window.learnNoticeCount++;}).observe(document,{subtree:true,childList:true});
 });
 const page=context.pages()[0]??await context.newPage();await page.goto(url);await expect(page.locator('#status')).toHaveText('Lokal bereit');await dismissStartup(page);
 const response=await context.request.get(new URL('build-info.json',url).href,{headers:{'Cache-Control':'no-cache'}});assert(response.ok());const source=await response.json();
 assert.equal(source.sourceCommit,process.env.STROM_EXPECTED_COMMIT);assert.equal(source.mode,'production');
 // Installation requires the app page as its DevTools owner, not the
 // browser-global target (which has no associated web page).
 cdp=await context.newCDPSession(page);
 async function check(target,word,windowId,mode){
  await target.waitForLoadState('domcontentloaded');await expect(target.locator('#status')).toHaveText('Lokal bereit');
  xdo('windowfocus','--sync',windowId);
  const text=`Das ist ein ${word}. ${word} bleibt hier.`;
  const fixture={format:'stromscript',version:2,blocks:[{id:'02000000-0000-4000-8000-000000000001',kind:3,runs:[[text,true,true,true]]}]};
  await target.locator('#file').setInputFiles({name:`SYNTHETISCH-${mode}.stromscript`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  const errors=target.locator(`.spelling-error[data-spelling-word="${word}"]`);await expect(errors).toHaveCount(2);
  await errors.first().click({button:'right'});
  const menu=target.locator('.context-menu');await expect(menu.locator('.spelling-suggestions button').first()).toBeVisible();
  assert.equal(await menu.getByRole('separator').count(),2);
  await target.screenshot({path:resolve(output,`${mode}-proposals.png`)});
  const menuPixels=await menu.screenshot({path:resolve(output,`${mode}-proposals-menu.png`)});
  // Synthetic, cropped UI only: this lets reviewers inspect the actual public
  // rendering from job logs even when artifact ZIP redirects are unavailable.
  console.log(`SPELLING_NATIVE_MENU ${mode} ${menuPixels.toString('base64')}`);
  await target.keyboard.press('Escape');
  const before=await target.locator('.tiptap').evaluate(el=>el.editor.getJSON());
  // The actual browser's unbound editable path must leave Ctrl+M free; the
  // app shortcut deliberately does not own this separate focused input.
  const probeBefore=await target.evaluate(()=>{const probe=document.createElement('div');probe.id='native-shortcut-probe';probe.contentEditable='true';probe.textContent='SYNTHETISCHER KÜRZELVERGLEICH';document.body.append(probe);probe.focus();return probe.innerHTML;});
  xdo('key','--clearmodifiers','ctrl+m');await target.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await target.locator('#native-shortcut-probe').innerHTML(),probeBefore,'Ctrl+M has an existing native writing action');
  assert.equal(await target.evaluate(()=>document.activeElement?.id),'native-shortcut-probe','Ctrl+M took browser focus');
  await target.locator('#native-shortcut-probe').evaluate(el=>el.remove());
  await target.locator('.tiptap').evaluate(el=>{el.editor.commands.focus('start');});
  await expect.poll(()=>target.evaluate(()=>document.querySelector('.tiptap').editor.view.hasFocus())).toBe(true);
  await hold('Control_L','m');
  await expect.poll(()=>target.evaluate(()=>getSelection()?.toString())).toBe(word);
  assert.equal(await target.locator('.tiptap').evaluate(el=>el.editor.state.selection.from),1+text.indexOf(word),'Held next shortcut advanced more than once');
  assert.equal(await target.evaluate(()=>document.querySelector('.tiptap').editor.view.hasFocus()),true);
  assert.deepEqual(await target.locator('.tiptap').evaluate(el=>el.editor.getJSON()),before,'Next issue altered the script');
  xdo('key','--clearmodifiers','ctrl+alt+l');await expect(target.locator('#spelling-notice')).toHaveCount(0);
  // Restore a precise current selection before learning, including layouts
  // that legitimately insert a character for Ctrl+Alt (AltGr).
  await target.locator('.tiptap').evaluate((el,word)=>{
   const editor=el.editor;let at;editor.state.doc.forEach((node,pos)=>{if(at===undefined&&node.textContent.includes(word))at=pos+1+node.textContent.indexOf(word);});editor.commands.focus();editor.commands.setTextSelection(at+1);
  },word);
  await expect(target.locator('#spelling-status')).toContainText('Fundstelle');
  const beforeLearning=await target.locator('.tiptap').evaluate(el=>el.editor.getJSON());
  await hold('Alt_L','l');
  await expect(target.locator('#spelling-notice')).toContainText('gespeichert');await expect(errors).toHaveCount(0);
  assert.equal(await target.evaluate(()=>window.learnNoticeCount),1,'A held key learned more than once');
  assert.deepEqual(await target.locator('.tiptap').evaluate(el=>el.editor.getJSON()),beforeLearning,'Word shortcut altered script text, UUID or formatting');
  const standalone=await target.evaluate(()=>matchMedia('(display-mode: standalone)').matches);assert.equal(standalone,mode==='pwa');
  const nativeKeys=await target.evaluate(()=>window.nativeSpellingKeys);assert(nativeKeys.some(e=>e.code==='KeyL'&&e.alt&&!e.ctrl&&!e.shift&&!e.meta));assert(nativeKeys.some(e=>e.code==='KeyM'&&e.ctrl&&!e.alt&&!e.shift&&!e.meta));
  assert(nativeKeys.some(e=>e.code==='KeyL'&&e.alt&&!e.ctrl&&e.repeat),'Native Alt+L auto-repeat was not exercised');
  assert(nativeKeys.some(e=>e.code==='KeyM'&&e.ctrl&&!e.alt&&e.repeat),'Native Ctrl+M auto-repeat was not exercised');
  // Render the actual menu in the native window as a reviewable image.
  await target.locator('#file').setInputFiles({name:`SYNTHETISCH-MENUE-${mode}.stromscript`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...fixture,blocks:[{...fixture.blocks[0],runs:[['Ein Xqzwvtrpbnmlkjhgfdsa.',false,false]]}]}))});
  const unknown=target.locator('.spelling-error');await expect(unknown).toHaveCount(1);await unknown.click({button:'right'});await expect(target.locator('.context-menu .spelling-actions')).not.toHaveAttribute('aria-busy','true');
  await target.screenshot({path:resolve(output,`${mode}-context-menu.png`)});
  return{mode,standalone,nativeKeys,learnedOnce:true,nextIssueSelected:true,scriptUnchanged:true,unboundCtrlMComparison:true,nativeAutoRepeat:true,windowId};
 }
 const browserProof=await check(page,'Feler',windows()[0],'browser');
 await cdp.send('PWA.install',{manifestId:url});installed=true;
 await cdp.send('PWA.changeAppUserSettings',{manifestId:url,displayMode:'standalone'});
 const previous=windows();const {targetId}=await cdp.send('PWA.launch',{manifestId:url});
 console.log(JSON.stringify({pwaLaunch:targetId,targets:(await cdp.send('Target.getTargets')).targetInfos.filter(t=>t.url.startsWith(new URL(url).origin)).map(t=>({id:t.targetId,type:t.type,url:t.url,attached:t.attached}))}));
 let app;const deadline=Date.now()+15000;
 while(!app&&Date.now()<deadline){
  for(const candidate of context.pages()){
   const session=await context.newCDPSession(candidate);const info=await session.send('Target.getTargetInfo');await session.detach();
   const standalone=await candidate.evaluate(origin=>location.origin===origin&&matchMedia('(display-mode: standalone)').matches,new URL(url).origin).catch(()=>false);
   if(info.targetInfo.targetId===targetId||standalone){app=candidate;break;}
  }
  if(!app)await new Promise(r=>setTimeout(r,100));
 }
 if(!app)console.log(JSON.stringify({playwrightPages:await Promise.all(context.pages().map(async page=>({url:page.url(),standalone:await page.evaluate(()=>matchMedia('(display-mode: standalone)').matches).catch(()=>false)})))}));
 assert(app,'Installed PWA target did not appear');await expect(app.locator('#status')).toHaveText('Lokal bereit');
 const appWindows=windows();const appWindow=appWindows.find(id=>!previous.includes(id))??appWindows.at(-1);
 // B42: the tab still writes a script. The installed app says so, keeps Neu and
 // Öffnen locked and takes the script over, exactly as an author would do it.
 const start=app.locator('#workspace-start');await expect(start).toContainText('schon in einem anderen Fenster');await expect(app.locator('#quick-open')).toBeDisabled();
 await start.getByRole('button',{name:'Hier weiterarbeiten',exact:true}).click();await expect(app.locator('.tiptap')).toContainText('Xqzwvtrpbnmlkjhgfdsa');await expect(app.locator('#quick-open')).toBeEnabled();
 await expect(page.locator('#workspace-start')).toContainText('schon in einem anderen Fenster');
 const pwaProof=await check(app,'Strasse',appWindow,'pwa');
 const proof={synthetic:true,url,source,chromeVersion,installedVia:'Chrome PWA.install; PWA.launch',keyboardInput:'native X11 XTest through xdotool',browser:browserProof,pwa:pwaProof};
 await writeFile(resolve(output,'proof.json'),JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify(proof));
}finally{
 if(installed&&cdp)await cdp.send('PWA.uninstall',{manifestId:url}).catch(()=>{});
 await context?.close();server?.kill();await rm(profile,{recursive:true,force:true});
}
