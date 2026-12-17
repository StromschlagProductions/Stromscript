import{test,expect}from'@playwright/test';
import{workshopFixture}from'./helpers/workshop-fixture';
test('a renderer outage cannot override controller readonly intent or admit invisible input',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native renderer boundary');await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH-GUARD.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.evaluate(async()=>{
  const w=window as any;w.__TAURI__={core:{invoke:async(_:string,data:Uint8Array)=>{
   if(w.guardFault)throw Error('SYNTHETIC RENDER OUTAGE');const req=JSON.parse(new TextDecoder().decode(data));let bytes=0;
   const tiles=req.tiles.map((t:any)=>{const r={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=r.bytes;return r;});
   const meta=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,paintMs:0,rasterMs:0,encodeMs:0,parseMs:0}));
   const packet=new ArrayBuffer(4+meta.length+bytes);new DataView(packet).setUint32(0,meta.length,true);new Uint8Array(packet,4,meta.length).set(meta);return packet;
  }}};
  history.replaceState(null,'',location.pathname+'?b17gdi=1');const{editor}=await import('/Stromscript/src/main.ts' as string);w.guardEditor=editor;(await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
 await page.locator('.tiptap').press('Control+End');await page.evaluate(()=>(window as any).guardFault=true);await page.keyboard.type('Z');
 await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('failed');await page.waitForTimeout(650);
 await page.evaluate(()=>{const w=window as any;w.protectedGuardDoc=w.guardEditor.state.doc;w.guardEditor.setEditable(true,false);});
 expect.soft(await page.evaluate(()=>(window as any).guardEditor.isEditable),'A controller change must not bypass the renderer input guard').toBe(false);
 await page.keyboard.type('Q');expect.soft(await page.evaluate(()=>{const w=window as any;return w.guardEditor.state.doc===w.protectedGuardDoc;}),'No invisible author edit after controller reconfiguration').toBe(true);
 await page.evaluate(()=>{const w=window as any;w.guardEditor.setEditable(false,false);w.guardFault=false;});await page.getByRole('button',{name:'GDI erneut versuchen'}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
 expect(await page.evaluate(()=>(window as any).guardEditor.options.editable),'Recovery preserves the controller readonly intent').toBe(false);
 expect(await page.evaluate(()=>(window as any).guardEditor.isEditable)).toBe(false);
});

test('native startup blocks direct edits until an actual complete front; a stuck start is explicit',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native startup contract; simulated protocol, not a GDI raster proof');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH-START.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.evaluate(async()=>{
  const w=window as any;w.__TAURI__={core:{invoke:()=>new Promise(()=>{})}};
  history.replaceState(null,'',location.pathname+'?b17gdi=1');
  const{editor}=await import('/Stromscript/src/main.ts' as string);w.startEditor=editor;w.startDoc=editor.state.doc;
  (await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
  editor.commands.insertContent('THIS MUST NOT BECOME AN INVISIBLE EDIT');
 });
 await expect(page.locator('#gdi-unavailable')).toBeVisible();
 expect(await page.evaluate(()=>{const w=window as any;return w.startEditor.state.doc===w.startDoc&&!w.startEditor.isEditable;})).toBe(true);
 await expect(page.locator('#gdi-unavailable')).toHaveAttribute('role','alert',{timeout:12000});
 await expect(page.locator('#gdi-unavailable')).toContainText('Skriptschrift kann nicht angezeigt werden');
 await expect(page.locator('#gdi-unavailable')).toContainText('Schriftstart');
 await page.evaluate(()=>{const w=window as any;w.startEditor.commands.undo();w.startEditor.commands.insertContent('STILL INVISIBLE');});
 expect(await page.evaluate(()=>{const w=window as any;return w.startEditor.state.doc===w.startDoc&&!w.startEditor.isEditable;})).toBe(true);
});

test('native font protection stays in the script and preserves visible project-management edits',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native startup projection boundary');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH-OTHER-AREAS.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.evaluate(async()=>{
  const w=window as any;w.__TAURI__={core:{invoke:()=>new Promise(()=>{})}};
  history.replaceState(null,'',location.pathname+'?b17gdi=1');
  const{editor}=await import('/Stromscript/src/main.ts' as string);w.areaEditor=editor;w.areaContent=editor.state.doc.content;
  (await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 await expect(page.locator('#gdi-unavailable')).toBeVisible();
 await page.locator('#workshop-section-6').click();await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
 await expect(page.locator('#gdi-unavailable')).toBeHidden();
 const metadata=await page.evaluate(()=>{const w=window as any,e=w.areaEditor,native=structuredClone(e.state.doc.attrs.native??{});native.syntheticPortableProbe='visible-project-metadata';e.view.dispatch(e.state.tr.setDocAttribute('native',native));return{content:e.state.doc.content===w.areaContent,metadata:e.state.doc.attrs.native.syntheticPortableProbe};});
 expect(metadata).toEqual({content:true,metadata:'visible-project-metadata'});
 await page.locator('#workshop-section-0').click();await expect(page.locator('#gdi-unavailable')).toBeVisible();
});
