import {pacedKeys} from "./helpers/paced-keys";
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
    document.addEventListener('keyup',event=>{const key=w.paced?.keys.findLast((k:any)=>k.key===event.key&&!k.upAt);if(key)key.upAt=performance.now();},true);
    window.addEventListener('strom-gdi-painted',(event:any)=>{const s=versions.get(event.detail.doc);if(!s)return;const ready=w.paced?.keys.filter((k:any)=>k.version&&k.version<=s&&!k.paint&&!k.scheduled);if(ready?.length){for(const r of ready)r.scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const r of ready)if(!r.paint)r.paint=performance.now()-r.at;}));}});
   }
  });
  const text=' A longer controlled writing sample checks current ink while keys keep arriving.';
  const start=Date.now();const cadence=await pacedKeys(page,text,80);const typeMs=Date.now()-start;
  await page.waitForFunction(()=>{const k=(window as any).paced.keys;return k.length>0&&k.every((x:any)=>x.paint>0);},{},{timeout:10000});
  const typed=await page.evaluate(()=>{const w=window as any;return w.__strom.editor.state.doc.eq(w.paced.expected);});
  expect(typed).toBe(true);
  await page.evaluate(()=>{const w=window as any;w.paced.phase='repeat-delete';w.paced.warmStart={cacheHits:w.__STROM_GDI.cacheHits,requests:w.__STROM_GDI.requests};});
  const deleting=Date.now();const repeated=await pacedKeys(page,text,20,true);const deleteMs=Date.now()-deleting;
  await page.waitForFunction(()=>(window as any).paced.keys.every((k:any)=>k.paint>0),{},{timeout:10000});
  const warm=await page.evaluate(()=>{const w=window as any;return{restored:w.__strom.editor.state.doc.eq(w.paced.before),selection:JSON.stringify(w.__strom.editor.state.selection.toJSON())===JSON.stringify(w.paced.beforeSelection),start:w.paced.warmStart,end:{cacheHits:w.__STROM_GDI.cacheHits,requests:w.__STROM_GDI.requests}};});
  expect(warm.restored).toBe(true);expect(warm.selection).toBe(true);
  // A natural separate history group for the independent imported-text case;
  // this pause is in the test, never an input debounce in the application.
  await page.waitForTimeout(600);
  const cold=await page.evaluate(()=>{const w=window as any,e=w.__strom.editor,from=e.state.selection.from,n=Math.min(80,e.state.selection.$from.parentOffset-1);if(n<20)throw Error('Imported paragraph is too short for an independent delete probe');w.paced.phase='cold-delete';w.paced.coldExpected=e.state.tr.delete(from-n,from).doc;return{n,start:{at:performance.now(),visible:document.visibilityState,focused:document.hasFocus(),cacheHits:w.__STROM_GDI.cacheHits,requests:w.__STROM_GDI.requests}};});
  const coldAt=Date.now(),coldCadence=await pacedKeys(page,'x'.repeat(cold.n),20,true),coldMs=Date.now()-coldAt;
  await page.waitForFunction(()=>(window as any).paced.keys.every((k:any)=>k.paint>0),{},{timeout:10000});
  expect(await page.evaluate(()=>{const w=window as any;return w.__strom.editor.state.doc.eq(w.paced.coldExpected);})).toBe(true);
  const result=await page.evaluate(()=>{const w=window as any;w.pacedObserver.disconnect();return{keys:w.paced.keys,long:w.paced.long,coldEnd:{cacheHits:w.__STROM_GDI.cacheHits,requests:w.__STROM_GDI.requests},native:{...w.__STROM_GDI,samples:w.__STROM_GDI.samples}};});
  await page.keyboard.press('Control+z');
  await expect.poll(()=>page.evaluate(()=>{const w=window as any;return w.__strom.editor.state.doc.eq(w.paced.before)&&JSON.stringify(w.__strom.editor.state.selection.toJSON())===JSON.stringify(w.paced.beforeSelection);}),'Undo must restore imported text and its original selection').toBe(true);
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
  results.push({zoom,pages:await page.locator('#paper').getAttribute('data-pages'),typeMs,deleteMs,coldMs,cadence,repeated,coldCadence,cold,warm,textLength:text.length,...result});
  writeFileSync(info.outputPath('paced-input.json'),JSON.stringify(results,null,2));
  const paints=result.keys.filter((k:any)=>k.phase==='type').map((k:any)=>k.paint).sort((a:number,b:number)=>a-b),p95=paints[Math.ceil(.95*paints.length)-1];
  const typedKeys=result.keys.filter((k:any)=>k.phase==='type');
  const eightKeyStalls=typedKeys.slice(0,-7).map((k:any,i:number)=>Math.max(0,typedKeys[i+7].upAt-k.at-(7*80+30)));
  results.at(-1).eightKeyStalls=eightKeyStalls;writeFileSync(info.outputPath('paced-input.json'),JSON.stringify(results,null,2));
  console.log('B17_COLD_NATIVE_PHASES',JSON.stringify({zoom,transport:result.native.transport,shared:(await page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT)),samples:result.native.samples.filter((s:any)=>s.at>=cold.start.at)}));
  console.log('B17_PACED_INPUT',JSON.stringify({zoom,deleteMax:Math.max(...result.keys.filter((k:any)=>k.phase==='repeat-delete').map((k:any)=>k.paint)),coldDeleteMax:Math.max(...result.keys.filter((k:any)=>k.phase==='cold-delete').map((k:any)=>k.paint)),warmReuse:warm,coldStart:cold.start,coldEnd:result.coldEnd,maxEightKeyStall:Math.max(...eightKeyStalls),p95,max:Math.max(...paints),keys:result.keys.length,repeatKeys:result.keys.filter((k:any)=>k.repeat).length,typeMs,deleteMs,restored:warm.restored,selection:warm.selection}));
  expect.soft(cadence.maxDispatchJitterMs,"Controller must actually issue the fixed cadence").toBeLessThan(30);
  expect.soft(coldCadence.maxDispatchJitterMs,'Cold delete cadence').toBeLessThan(30);expect.soft(repeated.maxDispatchJitterMs,'Warm delete cadence').toBeLessThan(30);expect(result.keys.every((k:any)=>k.trusted)).toBe(true);expect(result.keys.some((k:any)=>k.repeat)).toBe(true);
  for(const phase of ['repeat-delete','cold-delete'])expect.soft(Math.max(...result.keys.filter((k:any)=>k.phase===phase).map((k:any)=>k.paint)),phase).toBeLessThanOrEqual(budgets.commandMaxMs);
  expect.soft(p95).toBeLessThanOrEqual(budgets.typingP95Ms);expect.soft(Math.max(...paints)).toBeLessThanOrEqual(budgets.typingMaxMs);
  expect.soft(Math.max(...eightKeyStalls),"Unchanged stall limit for every eight-key window").toBeLessThanOrEqual(budgets.typingStallMs);expect.soft(Math.max(...result.keys.map((k:any)=>k.delay))).toBeLessThanOrEqual(budgets.inputDelayMaxMs);
 }
});
