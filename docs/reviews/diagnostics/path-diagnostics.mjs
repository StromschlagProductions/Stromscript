import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const mainRepo=resolve(process.env.REVIEW_MAIN_REPO??process.cwd());
const require=createRequire(resolve(mainRepo,'web/package.json'));
const {chromium}=require('playwright-core');
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const output=resolve(process.env.REVIEW_OUTPUT??'work/architecture-review-diagnostics');
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true});
const context=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await context.newPage();
page.on('dialog',d=>d.dismiss());
await page.goto((process.env.REVIEW_MAIN_ORIGIN??'http://127.0.0.1:5174')+'/Stromscript/');
await page.waitForFunction(()=>!document.querySelector('#app')?.inert);
const base=JSON.parse(readFileSync(resolve(mainRepo,'shared/fixtures/pages-061.json')));
const results={source:'7b19dde017611ea112d7663866030a3b0877382f',browser:browser.version(),note:'Instrumented counts, not timings. Fonts settled, original code, main thread except Worker commit.',cases:[]};
await page.evaluate(async()=>{
 const {editor}=await import('/Stromscript/src/main.ts');
 window.pathCounts={};const count=(key,n=1)=>window.pathCounts[key]=(window.pathCounts[key]??0)+n;
 const stack=()=>new Error().stack;
 const p=Object.getPrototypeOf(editor.state.doc),each=p.forEach,desc=p.descendants;
 p.forEach=function(fn){if(this.type.name!=='doc')return each.call(this,fn);const s=stack(),key=s.includes('script-index.ts')?'index':s.includes('refinement.ts')?'derived':s.includes('model')?'model':'other';count('doc.forEach.'+key+'.calls');return each.call(this,(...a)=>{count('doc.forEach.'+key+'.blocks');return fn(...a);});};
 p.descendants=function(fn){if(this.type.name!=='doc')return desc.call(this,fn);count('doc.descendants.calls');return desc.call(this,(...a)=>{count('doc.descendants.nodes');return fn(...a);});};
 const getJSON=editor.getJSON.bind(editor);editor.getJSON=(...a)=>{const j=getJSON(...a);count('getJSON.calls');count('getJSON.blocks',j.content.length);return j;};
 const filter=Array.prototype.filter;Array.prototype.filter=function(fn,thisArg){const s=stack();if(!s.includes('/src/refinement.ts'))return filter.call(this,fn,thisArg);count('refinement.filter.calls');count('refinement.filter.items',this.length);return filter.call(this,fn,thisArg);};
 const clone=Element.prototype.cloneNode;Element.prototype.cloneNode=function(...a){if(this.tagName==='P'&&stack().includes('/src/pagination.ts'))count('pagination.measuredParagraphs');return clone.apply(this,a);};
 for(const name of ['setAttribute','removeAttribute']){const original=Element.prototype[name];Element.prototype[name]=function(...a){if(this.parentElement?.id==='scenes')count('scene.'+name);return original.apply(this,a);};}
 const parse=JSON.parse;JSON.parse=function(...a){const value=parse(...a);if(stack().includes('/src/refinement.ts')&&Array.isArray(value)){count('breaks.parse.calls');count('breaks.parse.items',value.length);}return value;};
 const post=Worker.prototype.postMessage;Worker.prototype.postMessage=function(payload,...a){if(payload.snapshot?.documents){count('worker.snapshot.calls');count('worker.snapshot.documents',Object.keys(payload.snapshot.documents).length);}return post.call(this,payload,...a);};
 for(const name of ['strom-layout','strom-statistics','strom-saved','strom-unsaved','strom-document-changed'])window.addEventListener(name,()=>count(name));
 document.querySelector('main').addEventListener('strom-pagination',()=>count('pagination.commit'));
 editor.on('transaction',()=>count('transaction'));editor.on('update',()=>count('update'));editor.on('selectionUpdate',()=>count('selectionUpdate'));
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(const copies of [0,7,12]){
 let id=0;const blocks=(copies===0?base.blocks.slice(0,5):Array.from({length:copies},()=>base.blocks).flat()).map(b=>({...structuredClone(b),id:`64000000-0000-4000-8000-${String(++id).padStart(12,'0')}`}));
 const fixture={...base,blocks,sourceImport:{xml:'x'.repeat(1024*1024)}};
 await page.locator('#file').setInputFiles({name:`SYNTHETISCH-PFAD-${copies}.stromscript`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await page.waitForFunction(count=>document.querySelectorAll('.tiptap p').length===count && document.querySelector('#paper')?.dataset.pagination==='ready',blocks.length,{timeout:120000});await sleep(700);
 await page.keyboard.press('Control+s');
 const dialog=page.getByRole('dialog',{name:'Speichern unter',exact:true});
 await dialog.getByLabel('Speicherziel').selectOption('local');await dialog.getByRole('button',{name:'Speichern',exact:true}).click();await sleep(700);
 await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts');const positions=[];editor.state.doc.forEach((n,p)=>{if(n.attrs.kind===3&&n.content.size>4)positions.push(p+4);});editor.chain().focus().setTextSelection(positions[Math.floor(positions.length/2)]).scrollIntoView().run();});await sleep(500);
 const size=await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts');return {blocks:editor.state.doc.childCount,scenes:document.querySelector('#scenes').children.length,pages:+document.querySelector('#paper').dataset.pages,breaks:JSON.parse(document.querySelector('#paper').dataset.breaks).length};});
 const actions={};
 for(const action of ['dialogue-key','cursor','clean-save','zoom']){
  await page.evaluate(()=>window.pathCounts={});
  if(action==='dialogue-key')await page.keyboard.type('x');
  if(action==='cursor')await page.keyboard.press('ArrowLeft');
  if(action==='clean-save')await page.keyboard.press('Control+s');
  if(action==='zoom')await page.locator('#zoom').selectOption('125');
  await sleep(action==='cursor'?250:850);await page.waitForFunction(()=>document.querySelector('#paper')?.dataset.pagination==='ready',undefined,{timeout:120000});await sleep(100);
  actions[action]=await page.evaluate(()=>window.pathCounts);
 }
 await page.locator('#zoom').selectOption('150');await sleep(500);
 results.cases.push({copies,size,actions});writeFileSync(resolve(output,'path-results.json'),JSON.stringify(results,null,2));
}
await browser.close();
