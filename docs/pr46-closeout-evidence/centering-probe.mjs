import {chromium} from '../../web/node_modules/@playwright/test/index.mjs';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const base=resolve(import.meta.dirname,'../..'),out=process.env.STROM_CENTERING_OUT||resolve(base,'work/pr46-centering');
assert.equal(execFileSync('git',['diff','--name-only','7af744ffa6c6e71c1293b42eb61a71a686d8c1f5','--','web/src','shared','web/public','fonts','desktop-tauri'],{cwd:base,encoding:'utf8'}).trim(),'','Read-only probe requires the unchanged PR46 product');
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
await page.addInitScript(()=>{
 const Native=ResizeObserver; const events=[];window.__pr46Resize=events;
 window.ResizeObserver=class extends Native {constructor(callback){super((entries,observer)=>{
  const relevant=entries.some(e=>['script-frame'].includes(e.target.id)||e.target.tagName==='MAIN');
  const sample=()=>{const m=document.querySelector('main'),f=document.querySelector('#script-frame');return{at:performance.now(),scrollLeft:m?.scrollLeft,clientWidth:m?.clientWidth,scrollWidth:m?.scrollWidth,x:f?.getBoundingClientRect().x,width:f?.getBoundingClientRect().width,pagination:document.querySelector('#paper')?.getAttribute('data-pagination')};};
  const before=relevant?sample():null;callback(entries,observer);if(relevant)events.push({targets:entries.map(e=>e.target.id||e.target.tagName),before,after:sample()});
 });}};
});
await page.goto(process.env.STROM_CENTERING_URL||'http://127.0.0.1:5194/Stromscript/');await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Lokal bereit');
const studio=JSON.parse(readFileSync(base+'/shared/fixtures/studio-v1.json','utf8'));
const blocks=[...studio.blocks,...[1,8,9,10].map((kind,i)=>({id:`81000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,kind,runs:[['SYNTHETISCHER ALTBESTAND',false,false]]}))];
await page.locator('#file').setInputFiles({name:'Synthetischer Vergleich.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...studio,blocks}))});
await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Lokal gespeichert'&&document.querySelector('#paper')?.getAttribute('data-pagination')==='ready');
await page.locator('#zoom').selectOption('125');await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
const sequence=await page.evaluate(async()=>{
 const read=()=>{const m=document.querySelector('main'),f=document.querySelector('#script-frame'),p=document.querySelector('#paper');return{scrollLeft:m.scrollLeft,clientWidth:m.clientWidth,scrollWidth:m.scrollWidth,x:f.getBoundingClientRect().x,width:f.getBoundingClientRect().width,pagination:p.dataset.pagination,sheetDisabled:[...document.querySelectorAll('style[data-vite-dev-id]')].find(s=>s.dataset.viteDevId.endsWith('/shell-theme.css')).sheet.disabled};};
 const before125=read();window.__pr46Resize.length=0;const zoom=document.querySelector('#zoom');zoom.value='150';zoom.dispatchEvent(new Event('change',{bubbles:true}));const immediate150=read();
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const painted150=read();return{before125,immediate150,painted150,resize:window.__pr46Resize};
});
writeFileSync(out+'/centering.json',JSON.stringify({sourceCommit:'7af744ffa6c6e71c1293b42eb61a71a686d8c1f5',instrument:'read-only ResizeObserver callback wrapper, real zoom change, shell sheet never disabled',...sequence},null,2));
await page.screenshot({path:out+'/centered-150.png'});console.log(JSON.stringify(sequence));await browser.close();
