import{test,expect}from'@playwright/test';import{workshopFixture}from'./helpers/workshop-fixture';
test('a new visible paragraph must not be acknowledged before its native visibility is known',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native raster protocol');await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const fixture=workshopFixture();fixture.blocks=[{id:'99000000-0000-4000-8000-000000000001',kind:1,runs:[['Start',false,false]]}];
 await page.locator('#file').setInputFiles({name:'SYNTH-CACHE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.locator('#zoom').selectOption('150');
 await page.evaluate(async ()=>{
  const w=window as any;await document.fonts.ready;w.cacheRequests=[];w.heldIntersections=[];const OriginalObserver=window.IntersectionObserver;
  window.IntersectionObserver=class extends OriginalObserver{constructor(callback:IntersectionObserverCallback,options?:IntersectionObserverInit){super((entries,observer)=>{if(w.holdIntersection)w.heldIntersections.push(()=>callback(entries,observer));else callback(entries,observer);},options);}};
  w.__TAURI__={core:{invoke:async(_:string,data:Uint8Array)=>{const req=JSON.parse(new TextDecoder().decode(data));w.cacheRequests.push(req);let bytes=0;
   const tiles=req.tiles.map((t:any)=>{const r={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=r.bytes;return r;});const head=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,paintMs:0,rasterMs:0,encodeMs:0,parseMs:0}));
   const result=new ArrayBuffer(4+head.length+bytes);new DataView(result).setUint32(0,head.length,true);new Uint8Array(result,4,head.length).set(head);const pixels=new Uint8Array(result,4+head.length);
   for(const t of tiles){const p=t.offset+(3*t.width+t.width-3)*4;pixels.set([23,53,89,255],p);}return result;
  }}};history.replaceState(null,'',location.pathname+'?b17gdi=1');const{editor}=await import('/Stromscript/src/main.ts' as string);
  w.visibilityEditor=editor;window.addEventListener('strom-gdi-painted',(event:any)=>w.visibilityPublished=event.detail.doc);(await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 const settled=async()=>{await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);};await settled();
 await page.evaluate(()=>{const w=window as any,e=w.visibilityEditor;w.holdIntersection=true;e.view.dispatch(e.state.tr.insert(e.state.doc.content.size,e.schema.nodes.paragraph.create({kind:1,id:'99000000-0000-4000-8000-000000000002'},e.schema.text('NEUER SICHTBARER ABSATZ'))));});
 await expect(page.locator('.tiptap>p')).toHaveCount(2);
 await expect.poll(()=>page.evaluate(()=>(window as any).heldIntersections.length)).toBeGreaterThan(0);
 await page.waitForTimeout(100);
 expect(await page.evaluate(()=>(window as any).__STROM_GDI.status)).not.toBe('ready');
 expect(await page.evaluate(()=>{const w=window as any;return w.visibilityPublished===w.visibilityEditor.state.doc;}),'Unobserved native ink may not acknowledge a newer document').toBe(false);
 await page.evaluate(()=>{const w=window as any;w.holdIntersection=false;for(const release of w.heldIntersections.splice(0))release();});
 await settled();
 expect(await page.evaluate(()=>{const w=window as any;return w.visibilityPublished===w.visibilityEditor.state.doc;})).toBe(true);
 expect(await page.evaluate(()=>(window as any).__STROM_GDI.proofTiles().filter((t:any)=>t.kind==='1').length)).toBe(2);
 // A removed target need not receive an IntersectionObserver callback. Its
 // pending visibility must nevertheless be released (Enter/undo or fast paste).
 await page.evaluate(()=>{const w=window as any,e=w.visibilityEditor;w.holdIntersection=true;e.view.dispatch(e.state.tr.insert(e.state.doc.content.size,e.schema.nodes.paragraph.create({kind:1,id:'99000000-0000-4000-8000-000000000003'},e.schema.text('NUR VORUEBERGEHEND'))));});
 await expect.poll(()=>page.evaluate(()=>(window as any).heldIntersections.length)).toBeGreaterThan(0);
 await page.evaluate(()=>{const w=window as any,e=w.visibilityEditor;e.view.dispatch(e.state.tr.delete(e.state.doc.content.size-e.state.doc.lastChild.nodeSize,e.state.doc.content.size));w.holdIntersection=false;w.heldIntersections=[];});
 await expect(page.locator('.tiptap>p')).toHaveCount(2);await settled();
 expect(await page.evaluate(()=>{const w=window as any;return w.visibilityPublished===w.visibilityEditor.state.doc;})).toBe(true);
});
