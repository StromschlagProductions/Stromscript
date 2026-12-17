// Synthetic pixels and native completion timing only; not a GDI/font qualification.
import{test,expect}from'@playwright/test';import{workshopFixture}from'./helpers/workshop-fixture';import{pacedKeys}from'./helpers/paced-keys';
test('current pixels do not starve behind delayed command responses during fixed-cadence deletion',async({page,browserName})=>{
 test.skip(browserName!=='chromium'||process.env.STROM_GDI_TRANSPORT_PROBE!=='1','Isolated synthetic transport timing probe; actual native qualification has its own test');await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const fixture=workshopFixture();fixture.blocks=[{id:'99000000-0000-4000-8000-000000000001',kind:1,runs:[['A synthetic paragraph '+('continued original imported text with enough length. '.repeat(8)),false,false]]}];
 await page.locator('#file').setInputFiles({name:'SYNTH-CACHE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.locator('#zoom').selectOption('150');
 await page.evaluate(async ()=>{
  const w=window as any;await document.fonts.ready;w.cacheRequests=[];const listeners=new Map<string,Set<any>>(),shared=new ArrayBuffer(33*1024*1024);let publication=0;
  Object.defineProperty(w.chrome??(w.chrome={}),'webview',{configurable:true,value:{addEventListener:(type:string,fn:any)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type)!.add(fn);},removeEventListener:(type:string,fn:any)=>listeners.get(type)?.delete(fn),releaseBuffer:()=>{}}});
  w.__TAURI__={core:{invoke:async(command:string,data:Uint8Array,options:any)=>{
   if(command==='native_gdi_shared_init'){for(const fn of listeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:1},getBuffer:()=>shared});return true;}
   const req=JSON.parse(new TextDecoder().decode(data));w.cacheRequests.push(req);await new Promise(r=>setTimeout(r,1));let bytes=0;
   const tiles=req.tiles.map((t:any)=>{const r={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=r.bytes;return r;});const head=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,paintMs:0,rasterMs:0,encodeMs:0,parseMs:0}));
   const result=new ArrayBuffer(4+head.length+bytes);new DataView(result).setUint32(0,head.length,true);new Uint8Array(result,4,head.length).set(head);const pixels=new Uint8Array(result,4+head.length);
   for(const t of tiles){const p=t.offset+(3*t.width+t.width-3)*4;pixels.set([23,53,89,255],p);}
   const words=new Uint32Array(shared,0,4);Atomics.store(words,0,++publication);Atomics.store(words,1,Number(options.headers['x-strom-gdi-id']));Atomics.store(words,2,result.byteLength);new Uint8Array(shared,16,result.byteLength).set(new Uint8Array(result));Atomics.store(words,0,++publication);
   for(const fn of listeners.get('message')??[])fn({data:{type:'strom-gdi-ready-v1',id:Number(options.headers['x-strom-gdi-id']),generation:1,failed:false}});
   await new Promise(r=>setTimeout(r,35));return new ArrayBuffer(0);
  }}};history.replaceState(null,'',location.pathname+'?b17gdi=1');const{editor}=await import('/Stromscript/src/main.ts' as string);
  w.delayEditor=editor;(await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 const settled=async()=>{await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);};await settled();
 await page.locator('.tiptap').press('Control+End');
 await expect.poll(()=>page.evaluate(()=>{const e=(window as any).delayEditor;return e.state.selection.from===e.state.doc.content.size-1;})).toBe(true);await settled();
 await page.evaluate(()=>{const w=window as any;let serial=0;const versions=new WeakMap();w.delayKeys=[];w.delayObserved=[];const e=w.delayEditor;w.delayExpected=e.state.tr.delete(e.state.selection.from-60,e.state.selection.from).doc;e.on('transaction',({transaction}:any)=>{if(transaction.docChanged){versions.set(e.state.doc,++serial);const k=w.delayKeys.at(-1);if(k)k.serial=serial;}});document.addEventListener('keydown',ev=>{if(ev.key==='Backspace')w.delayKeys.push({at:performance.now(),serial:0,paint:0});},true);window.addEventListener('strom-gdi-painted',(ev:any)=>{const s=versions.get(ev.detail.doc);w.delayObserved.push({at:performance.now(),serial:s});const ready=w.delayKeys.filter((k:any)=>k.serial&&k.serial<=s&&!k.paint&&!k.scheduled);for(const k of ready)k.scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const k of ready)k.paint=performance.now()-k.at;}));});});
 const cadence=await pacedKeys(page,'x'.repeat(60),20,true);await settled();await page.waitForFunction(()=>(window as any).delayKeys.every((k:any)=>k.paint>0));
 const result=await page.evaluate(()=>{const w=window as any;return{matches:w.delayEditor.state.doc.eq(w.delayExpected),keys:w.delayKeys,paintEvents:w.delayObserved,requests:w.__STROM_GDI.requests,stale:w.__STROM_GDI.stale,samples:w.__STROM_GDI.samples};});
 console.log('SHARED_DELAY_PROBE',JSON.stringify({cadence:cadence.maxDispatchJitterMs,max:Math.max(...result.keys.map((k:any)=>k.paint)),paintEvents:result.paintEvents,requests:result.requests,stale:result.stale,samples:result.samples}));
 expect(result.matches).toBe(true);expect(cadence.maxDispatchJitterMs,'Independent controller cadence').toBeLessThan(30);expect(result.keys.every((k:any)=>k.paint>0)).toBe(true);expect(Math.max(...result.keys.map((k:any)=>k.paint))).toBeLessThanOrEqual(300);
});
