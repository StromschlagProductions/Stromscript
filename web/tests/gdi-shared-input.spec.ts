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

test('published native replies survive deferred timers, frames and notifications during input',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Windows uses the Chromium WebView2 transport');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.evaluate(async()=>{
  const w=window as any,listeners=new Map<string,Set<any>>(),shared=new ArrayBuffer(33*1024*1024);
  w.inputReplyProbe={polls:0,frames:0,released:0};const p=w.inputReplyProbe;
  const timeout=window.setTimeout.bind(window),raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
  window.setTimeout=((fn:any,ms?:number,...args:any[])=>{if(ms===4){p.polls++;return 2147483000;}return timeout(fn,ms,...args);}) as typeof setTimeout;
  window.requestAnimationFrame=()=>{p.frames++;return 2147483001;};window.cancelAnimationFrame=id=>{if(id!==2147483001)cancel(id);};
  p.restore=()=>{window.setTimeout=timeout;window.requestAnimationFrame=raf;window.cancelAnimationFrame=cancel;};
  Object.defineProperty(w.chrome??(w.chrome={}),'webview',{configurable:true,value:{addEventListener:(type:string,fn:any)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type)!.add(fn);},removeEventListener:(type:string,fn:any)=>listeners.get(type)?.delete(fn),releaseBuffer:()=>{p.released++;}}});
  const invoke=async(command:string,_body?:unknown,options?:any)=>{
   if(command==='native_gdi_shared_init'){for(const fn of listeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:41},getBuffer:()=>shared});return true;}
   const id=Number(options.headers['x-strom-gdi-id']),words=new Uint32Array(shared,0,4);let sequence=0;
   p.publish=(right:boolean)=>{Atomics.store(words,0,++sequence);Atomics.store(words,1,right?id:id+1);Atomics.store(words,2,4);Atomics.store(words,3,Date.now()>>>0);new Uint8Array(shared,16,4).set([10,20,30,40]);Atomics.store(words,0,++sequence);};
   p.publish(false);p.published=true;
   return new Promise<ArrayBuffer>(resolve=>{p.ack=()=>resolve(new ArrayBuffer(0));});
  };
  const {nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  void nativeCall(invoke,new Uint8Array([1])).then(bytes=>{p.reply=Array.from(new Uint8Array(bytes));},error=>{p.error=String(error);});
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).inputReplyProbe.published)).toBe(true);
 expect(await page.evaluate(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Shift',bubbles:true}));return (window as any).inputReplyProbe.reply;})).toBeUndefined();
 await page.evaluate(()=>{(window as any).inputReplyProbe.publish(true);document.dispatchEvent(new KeyboardEvent('keyup',{key:'Shift',bubbles:true}));});
 await expect.poll(()=>page.evaluate(()=>(window as any).inputReplyProbe.reply)).toEqual([10,20,30,40]);
 const result=await page.evaluate(()=>{const w=window as any,p=w.inputReplyProbe;return{polls:p.polls,frames:p.frames,error:p.error,replies:w.__STROM_GDI_TRANSPORT.replies,notifications:w.__STROM_GDI_TRANSPORT.notifications,pendingAcks:w.__STROM_GDI_TRANSPORT.pendingAcks,inputPolls:w.__STROM_GDI_TRANSPORT.inputPolls};});
 expect(result.polls).toBeGreaterThan(0);expect(result.frames).toBeGreaterThan(0);expect(result.error).toBeUndefined();expect(result).toMatchObject({replies:1,notifications:0,pendingAcks:1,inputPolls:2});
 await page.evaluate(()=>{const p=(window as any).inputReplyProbe;p.ack();p.restore();});
 await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT.pendingAcks)).toBe(0);
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
 expect(await page.evaluate(()=>(window as any).inputReplyProbe.released)).toBe(1);
});

test('native publication retires HTTP body reads and acknowledgements without replay or growing promises',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Windows IPC');await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const result=await page.evaluate(async()=>{
  const w=window as any,listeners=new Map<string,Set<any>>(),shared=new ArrayBuffer(33*1024*1024),p={active:0,peak:0,aborted:0,replays:0,passes:0,calls:0,bodyReads:0,publishReady:undefined as undefined|(()=>void),error:false};let sequence=0;
  Object.defineProperty(w.chrome??(w.chrome={}),'webview',{configurable:true,value:{addEventListener:(type:string,fn:any)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type)!.add(fn);},removeEventListener:(type:string,fn:any)=>listeners.get(type)?.delete(fn),releaseBuffer:()=>{}}});
  const timeout=window.setTimeout.bind(window),raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window),fetch=window.fetch;
  window.setTimeout=((fn:any,ms?:number,...args:any[])=>ms===4?2147483000:timeout(fn,ms,...args)) as typeof setTimeout;
  window.requestAnimationFrame=()=>2147483001;window.cancelAnimationFrame=id=>{if(id!==2147483001)cancel(id);};
  window.fetch=(async(input:any,init:any)=>{
   if(String(input)!=='http://ipc.localhost/native_gdi_render'){p.passes++;return new Response('PASSTHROUGH');}
   if(p.error)return new Response(JSON.stringify('SYNTHETIC NATIVE REJECTION'),{status:200,headers:{'Tauri-Response':'error','Content-Type':'application/json'}});
   p.active++;p.peak=Math.max(p.peak,p.active);const headers=new Headers(init.headers),id=Number(headers.get('x-strom-gdi-id')),words=new Uint32Array(shared,0,4);
   const publish=()=>{Atomics.store(words,0,++sequence);Atomics.store(words,1,id);Atomics.store(words,2,4);new Uint8Array(shared,16,4).set([10,20,30,40]);Atomics.store(words,0,++sequence);p.publishReady!();};
   // Model the real deferred HTTP/body acknowledgement. Aborting the now
   // completed native request must release it, not replay the native command.
   const waiting=new Promise<any>((_resolve,reject)=>init.signal?.addEventListener('abort',()=>{p.active--;p.aborted++;reject(new DOMException('Aborted','AbortError'));},{once:true}));
   if(++p.calls%2){publish();return waiting;}
   return{status:200,statusText:'OK',headers:new Headers({'Tauri-Response':'ok','Content-Type':'application/octet-stream'}),arrayBuffer(){p.bodyReads++;publish();return waiting;}} as Response;
  }) as typeof fetch;
  const invoke=async(command:string,body?:any,options?:any)=>{
   if(command==='native_gdi_shared_init'){for(const fn of listeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:42},getBuffer:()=>shared});return true;}
   const response=await window.fetch('http://ipc.localhost/native_gdi_render',{method:'POST',body,headers:options.headers}).catch(error=>{p.replays++;throw error;});
   if(response.headers.get('Tauri-Response')==='error')throw new Error(await response.json());
   return response.arrayBuffer();
  };
  try{
   const{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
   for(let i=0;i<100;i++){
    const published=new Promise<void>(resolve=>{p.publishReady=resolve;});const reply=nativeCall(invoke,new Uint8Array([i]));
    await Promise.race([published,reply]);document.dispatchEvent(new KeyboardEvent('keyup',{key:'Shift',bubbles:true}));
    const bytes=await reply;if(String(new Uint8Array(bytes))!=='10,20,30,40')throw Error('Incorrect native result');
   }
   for(let i=0;i<50&&w.__STROM_GDI_TRANSPORT.pendingAcks;i++)await Promise.resolve();
   const passthrough=await(await window.fetch('https://example.invalid/health')).text();
   p.error=true;const rejection=await nativeCall(invoke,new Uint8Array([1])).then(()=>'',error=>String(error));
   const result={active:p.active,peak:p.peak,aborted:p.aborted,replays:p.replays,passes:p.passes,bodyReads:p.bodyReads,passthrough,rejection,acks:{...w.__STROM_GDI_TRANSPORT},http:{...w.__STROM_GDI_ACK}};
   window.dispatchEvent(new PageTransitionEvent('pagehide'));return result;
  }finally{window.setTimeout=timeout;window.requestAnimationFrame=raf;window.cancelAnimationFrame=cancel;window.fetch=fetch;}
 });
 expect(result).toMatchObject({active:0,peak:1,aborted:100,replays:0,passes:1,bodyReads:50,passthrough:'PASSTHROUGH'});expect(result.rejection).toContain('SYNTHETIC NATIVE REJECTION');
 expect(result.acks.pendingAcks).toBe(0);expect(result.acks.maxPendingAcks).toBeLessThan(4);expect(result.http).toMatchObject({active:0,peak:1,publication:100});
});
