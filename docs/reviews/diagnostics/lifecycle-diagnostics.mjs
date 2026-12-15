import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const mainRepo=resolve(process.env.REVIEW_MAIN_REPO??process.cwd());
const require=createRequire(resolve(mainRepo,'web/package.json'));
const {chromium}=require('playwright-core');
import {writeFileSync,mkdirSync} from 'node:fs';
const output=resolve(process.env.REVIEW_OUTPUT??'work/architecture-review-diagnostics');
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true});
const context=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await context.newPage();page.on('dialog',d=>d.dismiss());
await page.goto((process.env.REVIEW_MAIN_ORIGIN??'http://127.0.0.1:5174')+'/Stromscript/');
await page.waitForFunction(()=>!document.querySelector('#app')?.inert);
const cdp=await context.newCDPSession(page);
const results={source:'7b19dde017611ea112d7663866030a3b0877382f',browser:browser.version(),snapshots:[]};
async function snapshot(label){await cdp.send('HeapProfiler.collectGarbage');results.snapshots.push({label,heap:await cdp.send('Runtime.getHeapUsage'),dom:await cdp.send('Memory.getDOMCounters'),workspace:await page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts');return {documents:Object.keys(w.workspace.documents).length,open:w.workspace.order.length,payloadCharacters:Object.values(w.workspace.documents).reduce((n,e)=>n+(e.document.sourceImport?.xml.length??0),0),dialogs:document.querySelectorAll('dialog').length,listeners:window.lifecycleListeners};})});}
await page.evaluate(()=>{window.lifecycleListeners={added:0,removed:0};for(const [method,key]of [['addEventListener','added'],['removeEventListener','removed']]){const original=EventTarget.prototype[method];EventTarget.prototype[method]=function(...args){if(this===window||this===document)window.lifecycleListeners[key]++;return original.apply(this,args);};}});
await snapshot('baseline');
for(let i=1;i<=20;i++){
 await page.evaluate(async(index)=>{const w=await import('/Stromscript/src/workspace.ts');const doc={format:'stromscript',version:2,sourceImport:{xml:`SYNTHETISCH ${index}:`+'x'.repeat(512*1024)},blocks:[{id:crypto.randomUUID(),kind:3,runs:[['SYNTHETISCH '+index,false,false]]}]};w.addDocument(doc,'SYNTHETISCH '+index);const entry=w.activeEntry();entry.target='local';await w.persistWorkspace(false);await w.closeDocument(entry.id);},i);
 if([5,20].includes(i))await snapshot(`after-${i}-new-open-close-cycles`);
}
await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts');const {casting}=await import('/Stromscript/src/management.ts');const {persistWorkspace}=await import('/Stromscript/src/workspace.ts');for(let i=0;i<20;i++){casting(editor,()=>persistWorkspace());const dialog=[...document.querySelectorAll('.management-dialog')].at(-1);dialog.close();await new Promise(r=>setTimeout(r,0));}});
await page.waitForFunction(()=>document.querySelectorAll('dialog').length===0);await snapshot('after-20-management-open-close-cycles');
// Controlled clipboard delay: no OS clipboard access and no private text.
await page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts');w.addDocument({format:'stromscript',version:1,blocks:[{id:crypto.randomUUID(),kind:3,runs:[['DOKUMENT A',false,false]]}]},'SYNTHETISCH A');window.clipboardStart=w.activeEntry().id;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:()=>new Promise(resolve=>{window.clipboardHeld=true;window.releaseClipboard=()=>resolve('SYNTHETISCHER CLIPBOARDTEXT');})}});});
await page.keyboard.press('Control+Alt+v');await page.waitForFunction(()=>window.clipboardHeld);
results.clipboard=await page.evaluate(async()=>{const w=await import('/Stromscript/src/workspace.ts');const {editor}=await import('/Stromscript/src/main.ts');w.addDocument({format:'stromscript',version:1,blocks:[{id:crypto.randomUUID(),kind:3,runs:[['DOKUMENT B',false,false]]}]},'SYNTHETISCH B');window.releaseClipboard();await new Promise(r=>setTimeout(r,200));w.capture();return {startedIn:w.workspace.documents[window.clipboardStart].name,completedIn:w.activeEntry().name,currentText:editor.state.doc.textContent,sourceText:w.workspace.documents[window.clipboardStart].document.blocks[0].runs[0][0]};});
writeFileSync(resolve(output,'lifecycle-results.json'),JSON.stringify(results,null,2));
await browser.close();
