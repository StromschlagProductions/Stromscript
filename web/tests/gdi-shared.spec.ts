import {test,expect} from '@playwright/test';
test.beforeEach(async({page,browserName})=>{
 test.skip(browserName!=='chromium','The WebView2 platform transport is Windows/Chromium only');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.evaluate(()=>{
  const w=window as any,listeners=new Map<string,Set<(event:any)=>void>>();
  w.sharedNotify=(event:any)=>{for(const fn of listeners.get('message')??[])fn({data:event});};
  w.sharedListeners=listeners;
  w.sharedProbe={buffer:new ArrayBuffer(33*1024*1024),released:0,pending:[],reject:false};
  Object.defineProperty(w.chrome??(w.chrome={}),'webview',{configurable:true,value:{
   addEventListener:(type:string,fn:any)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type)!.add(fn);},removeEventListener:(type:string,fn:any)=>listeners.get(type)?.delete(fn),
   releaseBuffer:()=>w.sharedProbe.released++,
  }});
  w.sharedInvoke=async(command:string,body:any,options:any)=>{
   const p=w.sharedProbe;
   if(command==='native_gdi_shared_init'){for(const fn of listeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:1},getBuffer:()=>p.buffer});return true;}
   if(p.reject)throw Error('SYNTHETIC NATIVE FAILURE');
   p.pending.push({id:Number(options.headers['x-strom-gdi-id']),generation:Number(options.headers['x-strom-gdi-generation']),body:[...body]});
   return new Promise((resolve,reject)=>{p.slowResolve=resolve;p.slowReject=reject;p.pending.at(-1).ack=resolve;});
  };
  w.publishShared=(id:number,sequence:number,bytes:number[])=>{const p=w.sharedProbe,words=new Uint32Array(p.buffer,0,4);Atomics.store(words,0,sequence|1);Atomics.store(words,1,id);Atomics.store(words,2,bytes.length);new Uint8Array(p.buffer,16,bytes.length).set(bytes);if(!(sequence&1))Atomics.store(words,0,sequence);};
 });
});
test('read-only shared pixels arrive before the command response; stale and incomplete publications never resolve',async({page})=>{
 await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([9,8,7])).then(b=>{w.sharedDone=true;return [...new Uint8Array(b)];});});
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 const id=await page.evaluate(()=>(window as any).sharedProbe.pending[0].id);
 expect(await page.evaluate(()=>(window as any).sharedProbe.pending[0].body)).toEqual([9,8,7]);
 await page.evaluate(id=>{const w=window as any;w.publishShared(id+1,2,[1,2,3,4]);},id);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 expect(await page.evaluate(()=>(window as any).sharedDone)).toBeUndefined();
 await page.evaluate(id=>(window as any).publishShared(id,3,[5,6,7,8]),id);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 expect(await page.evaluate(()=>(window as any).sharedDone)).toBeUndefined();
 await page.evaluate(id=>(window as any).publishShared(id,4,[13,23,37,47,59]),id);
 expect(await page.evaluate(()=>(window as any).sharedResult)).toEqual([13,23,37,47,59]);
 // A late failed fetch is observed but cannot revoke already received ink.
 await page.evaluate(()=>(window as any).sharedProbe.slowReject(Error('LATE SYNTHETIC FAILURE')));
 expect(await page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT.replies)).toBe(1);
});
test('native failures reject the active operation and page lifetime releases the mapping once',async({page})=>{
 const error=await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedProbe.reject=true;try{await nativeCall(w.sharedInvoke,new Uint8Array([0]));return null;}catch(e){return String(e);}});
 expect(error).toContain('SYNTHETIC NATIVE FAILURE');
 await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedProbe.reject=false;w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([1])).then(()=>null,e=>String(e));});
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
 expect(await page.evaluate(()=>(window as any).sharedResult)).toContain('Zeichenkanal geschlossen');
 expect(await page.evaluate(()=>(window as any).sharedProbe.released)).toBe(1);
 const stopped=await page.evaluate(async()=>{const {nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);try{await nativeCall((window as any).sharedInvoke,new Uint8Array([1]));return null;}catch(e){return String(e);}});
 expect(stopped).toContain('Zeichenkanal geschlossen');
});
test('lost command acknowledgements stay bounded and later acknowledgement restores capacity',async({page})=>{
 const result=await page.evaluate(async()=>{
  const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  for(let i=0;i<64;i++){
   const pending=nativeCall(w.sharedInvoke,new Uint8Array([i]));
   while(w.sharedProbe.pending.length<=i)await new Promise(r=>setTimeout(r,1));
   w.publishShared(w.sharedProbe.pending[i].id,(i+1)*2,[1,2,3,4]);await pending;
  }
  let blocked='';try{await nativeCall(w.sharedInvoke,new Uint8Array([65]));}catch(e){blocked=String(e);}
  const peak={...w.__STROM_GDI_TRANSPORT},calls=w.sharedProbe.pending.length;
  for(const item of w.sharedProbe.pending)item.ack(new ArrayBuffer(0));
  await new Promise(r=>setTimeout(r,0));
  const recovered=nativeCall(w.sharedInvoke,new Uint8Array([66]));
  while(w.sharedProbe.pending.length===calls)await new Promise(r=>setTimeout(r,1));
  w.publishShared(w.sharedProbe.pending.at(-1).id,132,[7,11,13,17]);
  return{blocked,peak,calls,pixels:[...new Uint8Array(await recovered)],after:{...w.__STROM_GDI_TRANSPORT}};
 });
 expect(result.blocked).toMatch(/quittungen bleiben aus/i);expect(result.calls).toBe(64);
 expect(result.peak.pendingAcks).toBe(64);expect(result.peak.maxPendingAcks).toBe(64);
 expect(result.pixels).toEqual([7,11,13,17]);expect(result.after.pendingAcks).toBe(1);
});
test('corrupt shared length is rejected before allocating or decoding a frame',async({page})=>{
 await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([0])).then(()=>null,e=>String(e));});
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>{const w=window as any,words=new Uint32Array(w.sharedProbe.buffer,0,4);Atomics.store(words,1,w.sharedProbe.pending[0].id);Atomics.store(words,2,0xffffffff);Atomics.store(words,0,2);});
 expect(await page.evaluate(()=>(window as any).sharedResult)).toContain('Pixelumfang');
 expect(await page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT.replies)).toBe(0);
});
test('native publications remain readable when ordinary polling timers are delayed',async({page})=>{
 await page.evaluate(async()=>{
  const w=window as any,original=window.setTimeout.bind(window);
  w.restorePollTimers=()=>window.setTimeout=original;
  window.setTimeout=((fn:TimerHandler,ms?:number,...args:any[])=>original(fn,ms===4?2000:ms,...args)) as typeof setTimeout;
  const {nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([0]));
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const elapsed=await page.evaluate(async()=>{const w=window as any,start=performance.now();w.publishShared(w.sharedProbe.pending[0].id,2,[2,3,5,7]);await w.sharedResult;w.restorePollTimers();return performance.now()-start;});
 expect(elapsed,'A delayed low-priority timer must not withhold already published pixels').toBeLessThan(300);
});

test('host completion consumes ready pixels without a timer or frame; foreign lifetimes and requests cannot complete it',async({page})=>{
 await page.evaluate(async()=>{
  const w=window as any,timeout=window.setTimeout.bind(window),raf=window.requestAnimationFrame.bind(window);
  w.restoreReceipt=()=>{window.setTimeout=timeout;window.requestAnimationFrame=raf;};
  window.setTimeout=((fn:TimerHandler,ms?:number,...args:any[])=>timeout(fn,ms===4?2000:ms,...args)) as typeof setTimeout;
  window.requestAnimationFrame=(()=>0) as typeof requestAnimationFrame;
  const {nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([19])).then(b=>{w.sharedDone=true;return [...new Uint8Array(b)];});
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 expect(await page.evaluate(()=>(window as any).sharedProbe.pending[0].generation)).toBe(1);
 const result=await page.evaluate(async()=>{
  const w=window as any,id=w.sharedProbe.pending[0].id;
  w.publishShared(id,2,[17,19,23,29]);
  w.sharedNotify({type:'strom-gdi-ready-v1',generation:2,id,failed:true});
  w.sharedNotify({type:'strom-gdi-ready-v1',generation:1,id:id+1,failed:false});
  await Promise.resolve();const foreignCompleted=!!w.sharedDone;
  const start=performance.now();w.sharedNotify({type:'strom-gdi-ready-v1',generation:1,id,failed:false});
  const pixels=await w.sharedResult,elapsed=performance.now()-start;w.restoreReceipt();
  return{foreignCompleted,pixels,elapsed,notifications:w.__STROM_GDI_TRANSPORT.notifications};
 });
 expect(result.foreignCompleted).toBe(false);expect(result.pixels).toEqual([17,19,23,29]);
 expect(result.notifications).toBe(1);expect(result.elapsed).toBeLessThan(300);
});
test('host failure after an empty acceptance rejects the operation and removes the listener on page exit',async({page})=>{
 await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([0])).then(()=>null,e=>String(e));});
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>{const w=window as any;w.sharedProbe.pending[0].ack(new ArrayBuffer(0));w.sharedNotify({type:'strom-gdi-ready-v1',generation:1,id:w.sharedProbe.pending[0].id,failed:true});});
 expect(await page.evaluate(()=>(window as any).sharedResult)).toContain('nicht abgeschlossen');
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
 expect(await page.evaluate(()=>(window as any).sharedListeners.get('message').size)).toBe(0);
 expect(await page.evaluate(()=>(window as any).sharedProbe.released)).toBe(1);
});

test('matching host failure retains the actual bounded Windows service error',async({page})=>{
 await page.evaluate(async()=>{const w=window as any,{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);w.sharedResult=nativeCall(w.sharedInvoke,new Uint8Array([0])).then(()=>null,e=>String(e));});
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>{const w=window as any;w.sharedNotify({type:'strom-gdi-ready-v1',generation:1,id:w.sharedProbe.pending[0].id,failed:true,error:'GDI-Antwort fehlt. Zeichendienst beendet (Windows-Code 0xC0000135).'});});
 expect(await page.evaluate(()=>(window as any).sharedResult)).toContain('Windows-Code 0xC0000135');
});

test('first paint waits for BOTH the buffer event and completed native mapping registration',async({page})=>{
 await page.evaluate(async()=>{
  const w=window as any,original=w.sharedInvoke;
  w.orderedInvoke=(command:string,body:any,options:any)=>{
   if(command!=='native_gdi_shared_init')return original(command,body,options);
   for(const fn of w.sharedListeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:1},getBuffer:()=>w.sharedProbe.buffer});
   w.bufferDelivered=true;
   return new Promise(resolve=>w.confirmNativeMapping=()=>resolve(true));
  };
  const{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  w.orderedResult=nativeCall(w.orderedInvoke,new Uint8Array([0]));
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).bufferDelivered)).toBe(true);
 expect(await page.evaluate(()=>(window as any).sharedProbe.pending.length),'Receiving the buffer is not confirmation that the native mapping is registered').toBe(0);
 await page.evaluate(()=>(window as any).confirmNativeMapping());
 await expect.poll(()=>page.evaluate(()=>(window as any).sharedProbe.pending.length)).toBe(1);
 await page.evaluate(()=>{const w=window as any;w.publishShared(w.sharedProbe.pending[0].id,2,[2,3,5,7]);w.sharedProbe.pending[0].ack(new ArrayBuffer(0));});
 expect(await page.evaluate(async()=>[...new Uint8Array(await (window as any).orderedResult)])).toEqual([2,3,5,7]);
});

test('a delivered buffer with failed native registration uses the ordinary paint response',async({page})=>{
 const result=await page.evaluate(async()=>{
  const w=window as any;
  const invoke=async(command:string,_body:any,options:any)=>{
   if(command==='native_gdi_shared_init'){
    for(const fn of w.sharedListeners.get('sharedbufferreceived')??[])fn({additionalData:{type:'strom-gdi-reply-v1',generation:1},getBuffer:()=>w.sharedProbe.buffer});
    return false;
   }
   if(options?.headers)throw Error('GDI-Puffer gehört nicht zur aktuellen Ansicht.');
   return new Uint8Array([2,3,5,7]).buffer;
  };
  const{nativeCall}=await import('/Stromscript/src/gdi-shared.ts' as string);
  return [...new Uint8Array(await nativeCall(invoke,new Uint8Array([0])))];
 });
 expect(result).toEqual([2,3,5,7]);
});
