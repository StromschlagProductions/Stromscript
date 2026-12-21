import { dismissStartup } from '../dismiss-startup.mjs';
// Real Chrome installation and actual clipboard. Isolated synthetic projects.
import {chromium,expect} from '../../web/node_modules/@playwright/test/index.mjs';
import {readFile,mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {spawn,execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'../..'),url=process.env.STROM_CONSULTATION_PUBLIC||'http://127.0.0.1:4195/Stromscript/';
const out=resolve(process.env.STROM_CONSULTATION_NATIVE_OUTPUT||resolve(root,'web/test-results/consultation-native'));
await mkdir(out,{recursive:true});await mkdir(resolve(root,'.cache'),{recursive:true});const profile=await mkdtemp(resolve(root,'.cache/consultation-native-'));
let server,context,cdp,installed=false,stage='start';
const deadline=setTimeout(()=>{console.error('CONSULTATION_NATIVE_TIMEOUT',stage);process.exit(2);},180000);deadline.unref();
try{
 if(['localhost','127.0.0.1'].includes(new URL(url).hostname)){
  server=spawn(process.execPath,[resolve(root,'ci/workplace/serve.mjs')],{cwd:root,env:{...process.env,PORT:new URL(url).port,STROM_WEB_ROOT:resolve(root,'web/dist')},stdio:['ignore','pipe','inherit']});
  await new Promise((ok,no)=>{server.stdout.once('data',ok);server.once('error',no);server.once('exit',()=>no(Error('Built server exited')));});
 }
 context=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:false,viewport:null,args:['--window-size=1280,900']});context.setDefaultTimeout(20000);
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(url).origin});
 const page=context.pages()[0]||await context.newPage();await page.goto(url);await expect(page.locator('#status')).toHaveText('Lokal bereit');await dismissStartup(page);
 const source=await(await context.request.get(new URL('build-info.json',url).href)).json();assert.equal(source.sourceCommit,process.env.STROM_EXPECTED_COMMIT);assert.equal(source.mode,'production');
 cdp=await context.newCDPSession(page);stage='install';await cdp.send('PWA.install',{manifestId:url});installed=true;await cdp.send('PWA.changeAppUserSettings',{manifestId:url,displayMode:'standalone'});await cdp.send('PWA.launch',{manifestId:url});
 let app;for(let attempt=0;attempt<100&&!app;attempt++){for(const p of context.pages())if(await p.evaluate(origin=>location.origin===origin&&matchMedia('(display-mode: standalone)').matches,new URL(url).origin).catch(()=>false)){app=p;break;}if(!app)await new Promise(r=>setTimeout(r,100));}
 assert(app,'Installed PWA not observed');await expect(app.locator('#status')).toHaveText('Lokal bereit');stage='request';
 const id=n=>`03300000-0000-4000-8000-${String(n).padStart(12,'0')}`;
 const fixture={format:'stromscript',version:2,documentId:id(90),blocks:[{id:id(70),kind:3,runs:[['SYNTHETISCHER ÖFFENTLICHER PWA-TEST.',false,false]]}],project:{futureProject:{keep:19},ideas:[{id:id(1),text:'Mara hört am Leuchtturm ein Signal.'},{id:id(2),text:'Klang: Eine alte Tonaufnahme.'}]}};
 await app.locator('#file').setInputFiles({name:'SYNTHETISCHE-PWA-BERATUNG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(app.locator('#status')).toHaveText('Lokal gespeichert');
 await app.locator('#workshop-section-6').click();await app.locator('#forge-view-ideas').click();await app.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();let d=app.getByRole('dialog',{name:'George & Steven fragen',exact:true});
 await d.getByLabel('Idee 1 für Auftrag auswählen',{exact:true}).check();await d.getByLabel('Idee 2 für Auftrag auswählen',{exact:true}).check();await d.getByRole('button',{name:'Prompt kopieren',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText('Prompt kopiert');
 const clipboard=await app.evaluate(()=>navigator.clipboard.readText());const project=()=>app.locator('.tiptap').evaluate(el=>el.editor.getJSON().attrs.native.project);
 const request=(await project()).ideaConsultation.requests[0];assert.equal(request.prompt,clipboard);assert(clipboard.includes(request.id));assert.equal(request.snapshot.length,2);
 stage='reply';await d.getByRole('button',{name:'Antwort zu diesem Auftrag mitbringen …',exact:true}).click();d=app.getByRole('dialog',{name:'Antwort mitbringen',exact:true});const answer=JSON.parse(await readFile(resolve(root,'shared/fixtures/feedback-v1.json'),'utf8'));answer.request_id=request.id;
 await d.getByLabel('Quelle (optional)',{exact:true}).fill('SYNTHETISCHER PWA-NACHWEIS');await d.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(JSON.stringify(answer));await d.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();
 d=app.getByRole('dialog',{name:'Notizen von George & Steven',exact:true});await d.getByLabel('SYNTHETISCHER PWA-NACHWEIS · S_add auswählen',{exact:true}).check();await d.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText('lokal gespeichert');
 let stored=await project();assert.equal(stored.ideas.length,3);assert.equal(stored.ideas[0].id,id(1));assert.equal(stored.ideas[1].id,id(2));assert.equal(stored.futureProject.keep,19);assert.equal(Object.keys(stored.ideaConsultation.requests[0].replies[0].applied).length,1);
 const images=[];
 async function capture(name,surface=d){const pixels=await surface.screenshot({path:resolve(out,name+'.png')});const data=pixels.toString('base64'),chunks=Math.ceil(data.length/16000);for(let i=0;i<chunks;i++)console.log(`CONSULTATION_IMAGE ${name} ${i+1}/${chunks} ${data.slice(i*16000,(i+1)*16000)}`);images.push({name,bytes:pixels.length,sha256:createHash('sha256').update(pixels).digest('hex')});}
 await d.evaluate(el=>el.scrollTop=0);await capture('notebook');await d.locator('.consultation-suggestion').first().scrollIntoViewIfNeeded();await capture('suggestions');
 stage='script-note';await d.getByRole('button',{name:'Schließen',exact:true}).click();await app.locator('#workshop-section-0').click();await app.locator('#side-tab-plan').click();
 const idea=app.locator('.idea-text').first();await idea.click();await idea.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);});await app.getByRole('button',{name:'Ideenaktionen …',exact:true}).click();await app.getByRole('menuitem',{name:'Kopieren',exact:true}).click();
 await expect.poll(()=>app.evaluate(()=>navigator.clipboard.readText())).toBe(fixture.project.ideas[0].text);assert(await app.evaluate(async()=>{for(const item of await navigator.clipboard.read())if(item.types.includes('text/html'))return(await(await item.getType('text/html')).text()).includes('data-idea');return false;}));
 await idea.click();await app.getByRole('button',{name:'Ideenaktionen …',exact:true}).click();await app.getByRole('menuitem',{name:'Im Skript platzieren …',exact:true}).click();await app.keyboard.press('Control+Home');await app.keyboard.press('Enter');const note=app.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await expect(note).toBeFocused();await note.fill('SYNTHETISCHE ÖFFENTLICHE PWA-SKRIPTNOTIZ.\nDirekt bearbeitet und im Pool erhalten.');await note.press('Tab');await expect(app.locator('#status')).toHaveText('Lokal gespeichert');stored=await project();assert.equal(stored.scriptNotes.items[0].ideaId,id(1));assert.equal(stored.ideas[0].text,await note.inputValue());await capture('script-note',app);
 await app.getByRole('button',{name:'Skriptnotizen',exact:true}).click();await expect(app.locator('.script-note')).toHaveCount(0);await app.getByRole('button',{name:'Skriptnotizen',exact:true}).click();stored=await project();stage='offline';await app.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});await context.setOffline(true);await app.reload();await expect(app.locator('#status')).toHaveText('Lokal bereit');assert.deepEqual(await project(),stored);assert.equal(await app.evaluate(()=>matchMedia('(display-mode: standalone)').matches),true);await context.setOffline(false);
 const proof={synthetic:true,url,source,chromeVersion:execFileSync('google-chrome',['--version'],{encoding:'utf8'}).trim(),installedVia:'Chrome PWA.install; PWA.launch',standalone:true,actualClipboardReadback:true,requestAndSnapshotSaved:true,fullResponseAndSourceSaved:true,reviewedAcceptance:true,existingIdeaIdsAndUnknownFieldsPreserved:true,offlineReloadPreserved:true,sharedScriptNoteAndStructuredPoolClipboard:true,images};await writeFile(resolve(out,'proof.json'),JSON.stringify(proof,null,2)+'\n');console.log('CONSULTATION_PWA_PROOF',JSON.stringify(proof));
}finally{clearTimeout(deadline);if(installed&&cdp)await cdp.send('PWA.uninstall',{manifestId:url}).catch(()=>{});await context?.close();server?.kill();await rm(profile,{recursive:true,force:true});}
