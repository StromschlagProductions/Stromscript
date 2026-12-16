import {test,expect} from './helpers/platform-test';
import {writingFixture} from './helpers/writing';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const budgets=JSON.parse(readFileSync('../ci/performance/budgets.json','utf8')).web;

test('sustained paced input and repeated delete qualify the current native paint, without per-key waits',async({page,nativeApp},info)=>{
 test.skip(!nativeApp,'Actual Windows GDI qualification');test.setTimeout(180000);
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTHETIC-LONG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
 const results:any[]=[];mkdirSync(info.outputDir,{recursive:true});
 for(const zoom of [125,150]){
  await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
  await page.evaluate(()=>{const e=(window as any).__strom.editor;let target=0,count=0;const blocks:any[]=[];e.state.doc.forEach((n:any,pos:number)=>{if(n.attrs.kind===3)blocks.push({n,pos});});const b=blocks[Math.floor(blocks.length/2)];e.commands.setTextSelection(b.pos+1+b.n.content.size);e.commands.focus();});
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
  await page.evaluate(()=>{
   const w=window as any,e=w.__strom.editor;w.paced={keys:[],long:[],phase:'type',before:e.state.doc,beforeSelection:e.state.selection.toJSON(),expected:e.state.tr.insertText(' A longer controlled writing sample checks current ink while keys keep arriving.').doc};
   w.pacedObserver?.disconnect();w.pacedObserver=new PerformanceObserver(list=>w.paced.long.push(...list.getEntries().map(x=>({at:x.startTime,duration:x.duration}))));w.pacedObserver.observe({type:'longtask'});
   if(!w.pacedInstalled){w.pacedInstalled=true;let serial=0;const versions=new WeakMap();
    e.on('transaction',({transaction}:any)=>{if(!transaction.docChanged)return;versions.set(e.state.doc,++serial);const pending=w.paced?.keys.at(-1);if(pending)pending.version=serial;});
    document.addEventListener('keydown',event=>{if(!w.paced||event.ctrlKey||event.metaKey||!['Backspace'].includes(event.key)&&event.key.length!==1)return;const at=performance.now();w.paced.keys.push({key:event.key,phase:w.paced.phase,repeat:event.repeat,at,delay:Math.max(0,at-event.timeStamp),paint:0,version:0,trusted:event.isTrusted});},true);
    window.addEventListener('strom-gdi-painted',(event:any)=>{const s=versions.get(event.detail.doc);if(!s)return;const ready=w.paced?.keys.filter((k:any)=>k.version&&k.version<=s&&!k.paint);if(ready?.length)requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const r of ready)r.paint=performance.now()-r.at;}));});
   }
  });
  const text=' A longer controlled writing sample checks current ink while keys keep arriving.';
  const start=Date.now();await page.keyboard.type(text,{delay:80});const typeMs=Date.now()-start;
  await page.waitForFunction(()=>{const k=(window as any).paced.keys;return k.length>0&&k.every((x:any)=>x.paint>0);},{},{timeout:10000});
  const typed=await page.evaluate(()=>{const w=window as any;return w.__strom.editor.state.doc.eq(w.paced.expected);});
  expect(typed).toBe(true);
  await page.evaluate(()=>{(window as any).paced.phase='repeat-delete';});
  const deleting=Date.now();for(let i=0;i<text.length;i++){await page.keyboard.down('Backspace');await page.waitForTimeout(20);}await page.keyboard.up('Backspace');const deleteMs=Date.now()-deleting;
  await page.waitForFunction(()=>(window as any).paced.keys.every((k:any)=>k.paint>0),{},{timeout:10000});
  const result=await page.evaluate(()=>{const w=window as any;w.pacedObserver.disconnect();return {keys:w.paced.keys,long:w.paced.long,restored:w.__strom.editor.state.doc.eq(w.paced.before),selection:JSON.stringify(w.__strom.editor.state.selection.toJSON())===JSON.stringify(w.paced.beforeSelection),native:{...w.__STROM_GDI,samples:w.__STROM_GDI.samples}};});
  results.push({zoom,pages:await page.locator('#paper').getAttribute('data-pages'),typeMs,deleteMs,textLength:text.length,...result});
  writeFileSync(info.outputPath('paced-input.json'),JSON.stringify(results,null,2));
  const paints=result.keys.filter((k:any)=>k.phase==='type').map((k:any)=>k.paint).sort((a:number,b:number)=>a-b),p95=paints[Math.ceil(.95*paints.length)-1];
  console.log('B17_PACED_INPUT',JSON.stringify({zoom,p95,max:Math.max(...paints),keys:result.keys.length,repeatKeys:result.keys.filter((k:any)=>k.repeat).length,typeMs,deleteMs,restored:result.restored,selection:result.selection}));
  expect(result.restored).toBe(true);expect(result.selection).toBe(true);expect(result.keys.every((k:any)=>k.trusted)).toBe(true);expect(result.keys.some((k:any)=>k.repeat)).toBe(true);
  expect.soft(p95).toBeLessThanOrEqual(budgets.typingP95Ms);expect.soft(Math.max(...paints)).toBeLessThanOrEqual(budgets.typingMaxMs);
  expect.soft(typeMs-text.length*80).toBeLessThanOrEqual(budgets.typingStallMs);expect.soft(Math.max(...result.keys.map((k:any)=>k.delay))).toBeLessThanOrEqual(budgets.inputDelayMaxMs);
 }
});
