import { dismissStartup } from '../dismiss-startup.mjs';
// Actual built-app downloads, exclusively synthetic data. No production service.
import { chromium } from '../../web/node_modules/playwright/index.mjs';
import { spawn, execFileSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { strict as assert } from 'node:assert';
const root=resolve(import.meta.dirname,'../..'), output=resolve(root,'web/test-results/spelling-outputs');
await mkdir(output,{recursive:true});
const server=spawn(process.execPath,[resolve(root,'dist/STROMSCRIPT-Web-Testversion/serve.mjs')],{env:{...process.env,PORT:'4188'},stdio:['ignore','pipe','inherit']});
await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',()=>reject(Error('Preview server stopped')));});
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const page=await browser.newPage({viewport:{width:1600,height:1000}});
 await page.goto('http://127.0.0.1:4188/Stromscript/');
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Lokal bereit');await dismissStartup(page);
 const fixture={format:'stromscript',version:2,blocks:[{id:'00000000-0000-4000-8000-000000000001',kind:3,runs:[['Ein Feler bleibt.',false,false]]}]};
 await page.locator('#file').setInputFiles({name:'SYNTHETISCH-AUSGABE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await page.locator('.spelling-error[data-spelling-word="Feler"]').waitFor();
 await page.locator('nav > details').nth(1).locator('summary').first().click();await page.locator('#spelling-settings-open').click();
 await page.locator('#dictionary-import').setInputFiles({name:'SYNTHETISCHE-WOERTER.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'stromscript/personal-words',version:1,words:['Nebelquarzling']}))});
 await page.locator('#spelling-settings').getByRole('status').getByText('Wörterbuchimport dauerhaft zusammengeführt.',{exact:true}).waitFor();
 await page.locator('#spelling-settings').getByRole('button',{name:'Schließen',exact:true}).click();
 async function download(id,name) {
   const pending=page.waitForEvent('download');await page.locator(id).click();const d=await pending;await d.saveAs(resolve(output,name));return readFile(resolve(output,name));
 }
 await page.getByText('Datei',{exact:true}).click();
 const native=JSON.parse((await download('#download-copy','SYNTHETISCH.json')).toString());
 assert.equal(native.blocks[0].id,fixture.blocks[0].id);assert.deepEqual(native.blocks[0].runs,fixture.blocks[0].runs);
 assert(!JSON.stringify(native).includes('Nebelquarzling'));assert(!JSON.stringify(native).includes('spelling'));
 await page.getByText('Datei',{exact:true}).click();await page.locator('#file-export-menu > summary').click();
 const fountain=(await download('#fountain-export','SYNTHETISCH.fountain.txt')).toString();
 assert(fountain.includes('Ein Feler bleibt.'));assert(!fountain.includes('Nebelquarzling'));assert(!fountain.includes('spelling'));
 await download('#pdf','SYNTHETISCH.pdf');
 const pdf=JSON.parse(execFileSync(process.env.PYTHON??'python',['-c',`import fitz,json,sys
p=fitz.open(sys.argv[1]);text=''.join(page.get_text() for page in p);drawings=[d for page in p for d in page.get_drawings()];assert 'Ein Feler bleibt.' in text;assert 'Nebelquarzling' not in text;assert not any(d.get('color') and d['color'][0]>.5 and d['color'][1]<.5 and d['color'][2]<.5 for d in drawings);print(json.dumps({'pages':len(p),'redDrawings':0}))`,resolve(output,'SYNTHETISCH.pdf')],{encoding:'utf8'}));
 await page.screenshot({path:resolve(output,'markiert-ohne-ausgabeeinfluss.png')});
 const build=JSON.parse(await readFile(resolve(root,'web/dist/build-info.json'),'utf8'));
 const result={synthetic:true,sourceCommit:build.sourceCommit,nativeIdentityAndRuns:true,nativePersonalDictionaryAbsent:true,fountainPersonalDictionaryAbsent:true,pdf};
 if(process.env.STROM_SPELL_STRESS==='1') {
   const size=6000;
   const large={format:'stromscript',version:2,blocks:Array.from({length:size},(_,i)=>({id:`40000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,kind:3,runs:[['Ein Feler bleibt hier.',false,false]]}))};
   await page.locator('#file').setInputFiles({name:'SYNTHETISCH-VIELE-FUNDSTELLEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(large))});
   await page.waitForFunction(count=>document.querySelectorAll('.spelling-error').length===count,size,{timeout:60000});
   await page.locator('#paper .tiptap').evaluate(el=>{
     const e=el.editor;let at=1;e.state.doc.forEach((node,pos,index)=>{if(index===3000)at=pos+2;});e.commands.setTextSelection(at);e.view.focus();
   });
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await page.evaluate(()=>{
     window.spellingStress=[];document.querySelector('.tiptap').addEventListener('keydown',()=>{
       const start=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>window.spellingStress.push(performance.now()-start)));
     });
   });
   for(const letter of 'messbarx') {await page.keyboard.press(letter);await new Promise(r=>setTimeout(r,80));}
   await page.waitForFunction(()=>window.spellingStress.length===8);
   const samples=await page.evaluate(()=>window.spellingStress);
   const budget=JSON.parse(await readFile(resolve(root,'ci/performance/budgets.json'),'utf8')).web;
   assert(Math.max(...samples)<=budget.typingMaxMs,'Many-unknown typing exceeds existing per-character limit');
   assert((await page.locator('p[id="40000000-0000-4000-8000-000000003001"]').textContent()).includes('messbarx'),'Typed stress input was lost');
   result.manyUnknown={occurrences:size,inputPreserved:true,inputToTwoFramesMs:samples,maxLimitMs:budget.typingMaxMs};
 }
 await writeFile(resolve(output,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
} finally {await browser?.close();server.kill();}
