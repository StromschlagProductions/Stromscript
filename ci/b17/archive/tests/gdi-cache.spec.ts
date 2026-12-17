import{test,expect}from'@playwright/test';import{workshopFixture}from'./helpers/workshop-fixture';
test('returning to cached text reuses its raster across retained capacity and clears old ink',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native raster protocol');await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const fixture=workshopFixture();fixture.blocks=[{id:'99000000-0000-4000-8000-000000000001',kind:1,runs:[['Start',false,false]]}];
 await page.locator('#file').setInputFiles({name:'SYNTH-CACHE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.locator('#zoom').selectOption('150');
 await page.evaluate(async ()=>{
  const w=window as any;await document.fonts.ready;w.cacheRequests=[];
  w.__TAURI__={core:{invoke:async(_:string,data:Uint8Array)=>{const req=JSON.parse(new TextDecoder().decode(data));w.cacheRequests.push(req);let bytes=0;
   const tiles=req.tiles.map((t:any)=>{const r={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=r.bytes;return r;});const head=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,paintMs:0,rasterMs:0,encodeMs:0,parseMs:0}));
   const result=new ArrayBuffer(4+head.length+bytes);new DataView(result).setUint32(0,head.length,true);new Uint8Array(result,4,head.length).set(head);const pixels=new Uint8Array(result,4+head.length);
   for(const t of tiles){const p=t.offset+(3*t.width+t.width-3)*4;pixels.set([23,53,89,255],p);}return result;
  }}};history.replaceState(null,'',location.pathname+'?b17gdi=1');const{editor}=await import('/Stromscript/src/main.ts' as string);
  (await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 const settled=async()=>{await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);};await settled();
 const state=()=>page.evaluate(()=>{const w=window as any,e=w.__STROM_GDI.proofTiles().find((r:any)=>r.kind==='1'),c:HTMLCanvasElement=e.canvas;return{width:c.width,height:c.height,requests:w.cacheRequests.length,pixels:[...c.getContext('2d')!.getImageData(0,3,c.width,1).data]};});
 const original=await state();await page.locator('.tiptap').press('Control+End');await page.keyboard.insertText('ABCDEFGHIJKLMNOPQRST');await settled();const grown=await state();expect(grown.width).toBeGreaterThan(original.width);
 await page.keyboard.press('Control+z');await expect(page.locator('.tiptap')).toHaveText('Start');await settled();const restored=await state();
 expect(restored.width).toBe(grown.width);expect(restored.requests,'A previous raster must not miss only because its backing capacity grew').toBe(grown.requests);
 expect(restored.pixels.slice((original.width-3)*4,(original.width-2)*4)).toEqual([23,53,89,255]);
 expect(restored.pixels.slice((grown.width-3)*4,(grown.width-2)*4)).toEqual([0,0,0,0]);
});
