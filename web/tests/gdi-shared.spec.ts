import {test,expect} from '@playwright/test';
test.beforeEach(async({page,browserName})=>{
 test.skip(browserName!=='chromium','The WebView2 platform transport is Windows/Chromium only');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.evaluate(()=>{
  const w=window as any,listeners=new Set<(event:any)=>void>();
  w.sharedProbe={buffer:new ArrayBuffer(33*1024*1024),released:0,pending:[],reject:false};
  Object.defineProperty(w.chrome,'webview',{configurable:true,value:{
   addEventListener:(_:string,fn:any)=>listeners.add(fn),removeEventListener:(_:string,fn:any)=>listeners.delete(fn),
   releaseBuffer:()=>w.sharedProbe.released++,
  }});
  w.sharedInvoke=async(command:string,body:any,options:any)=>{
   const p=w.sharedProbe;
   if(command==='native_gdi_shared_init'){for(const fn of listeners)fn({additionalData:{type:'strom-gdi-reply-v1'},getBuffer:()=>p.buffer});return true;}
   if(p.reject)throw Error('SYNTHETIC NATIVE FAILURE');
   p.pending.push({id:Number(options.headers['x-strom-gdi-id']),body:[...body]});
   return new Promise((resolve,reject)=>{p.slowResolve=resolve;p.slowReject=reject;});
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
