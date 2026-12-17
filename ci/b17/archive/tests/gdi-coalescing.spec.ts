import{test,expect}from'@playwright/test';
import{workshopFixture}from'./helpers/workshop-fixture';

test('a completed native frame owns its frozen document and geometry while newer input is coalesced',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native projection protocol, not a GDI font qualification');
 await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const fixture=workshopFixture();fixture.blocks=[
  {id:'99000000-0000-4000-8000-000000000001',kind:1,runs:[['START',false,false]]},
  {id:'99000000-0000-4000-8000-000000000002',kind:1,runs:[['UNCHANGED',false,false]]},
 ];
 await page.locator('#file').setInputFiles({name:'SYNTH-FRAME.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.evaluate(async()=>{
  const w=window as any;await document.fonts.ready;w.frameJobs=[];w.frameSnapshots=[];
  w.__TAURI__={core:{invoke:async(_:string,data:Uint8Array)=>{
   const request=JSON.parse(new TextDecoder().decode(data));
   const render=()=>{let bytes=0;const tiles=request.tiles.map((t:any)=>{const tile={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=tile.bytes;return tile;});
    const head=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,paintMs:0,rasterMs:0,encodeMs:0,parseMs:0}));const packet=new ArrayBuffer(4+head.length+bytes);new DataView(packet).setUint32(0,head.length,true);new Uint8Array(packet,4,head.length).set(head);
    for(let i=0;i<tiles.length;i++){const t=tiles[i],text=request.tiles[i].runs.map((r:any)=>r.text).join(''),hash=[...text].reduce((n,c)=>n+c.charCodeAt(0),0)%251+1;new Uint8Array(packet,4+head.length+t.offset+(2*t.width+2)*4,4).set([hash,33,77,255]);}return packet;
   };
   if(w.holdFrame&&request.tiles.length)return new Promise(resolve=>w.frameJobs.push({request,release:()=>resolve(render())}));
   return render();
  }}};
  history.replaceState(null,'',location.pathname+'?b17gdi=1');const{editor}=await import('/Stromscript/src/main.ts' as string);w.frameEditor=editor;
  window.addEventListener('strom-gdi-painted',(event:any)=>{
   const surface=w.__STROM_GDI,display=document.querySelector<HTMLCanvasElement>('[data-gdi-plane=display]')!,box=display.getBoundingClientRect();
   const rows=surface.proofTiles().filter((t:any)=>t.kind==='1').sort((a:any,b:any)=>a.y-b.y).map((t:any)=>({x:t.x,y:t.y,dpr:t.dpr,row:[...t.canvas.getContext('2d').getImageData(2,2,1,1).data],display:[...display.getContext('2d')!.getImageData(Math.round((t.x-box.left)*t.dpr)+2,Math.round((t.y-box.top)*t.dpr)+2,1,1).data]}));
   w.frameSnapshots.push({doc:event.detail.doc,text:event.detail.doc.textContent,rows});
  });
  (await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 const settled=async()=>{try{await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);}catch(error){console.log('SYNTH_SCENE_FAILURE',await page.evaluate(()=>{const w=window as any;return{status:w.__STROM_GDI.status,scene:w.__STROM_GDI.scene,samples:w.__STROM_GDI.samples.slice(-3),body:document.body.className};}));throw error;}};await settled();
 await page.evaluate(()=>{const w=window as any;w.frameEditor.commands.setTextSelection(6);w.frameEditor.commands.focus();});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await settled();
 await page.evaluate(()=>{const w=window as any;w.holdFrame=true;w.frameBefore=w.frameSnapshots.at(-1);});
 await page.keyboard.type('X');
 await expect.poll(()=>page.evaluate(()=>(window as any).frameJobs.length)).toBe(1);
 await page.evaluate(()=>{const w=window as any;w.firstFrameDoc=w.frameEditor.state.doc;w.firstFrameReads=w.__STROM_GDI.counters.rangeReads;});
 // Enter moves the following paragraph. Its old pixels must keep their old
 // position in the completed older frame, instead of mixing latest geometry.
 await page.keyboard.press('Enter');await page.keyboard.type('YZ');
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const waiting=await page.evaluate(()=>{const w=window as any;return{jobs:w.frameJobs.length,reads:w.__STROM_GDI.counters.rangeReads,beforeReads:w.firstFrameReads,text:w.frameEditor.state.doc.textContent};});
 expect(waiting.jobs).toBe(1);expect(waiting.reads).toBe(waiting.beforeReads);expect(waiting.text).toBe('STARTXYZUNCHANGED');
 await page.evaluate(()=>{const w=window as any;w.latestFrameDoc=w.frameEditor.state.doc;w.frameJobs[0].release();});
 await expect.poll(()=>page.evaluate(()=>{const w=window as any;return w.frameSnapshots.some((s:any)=>s.doc===w.firstFrameDoc);})).toBe(true);
 const older=await page.evaluate(()=>{const w=window as any,s=w.frameSnapshots.find((s:any)=>s.doc===w.firstFrameDoc);return{text:s.text,rows:s.rows,before:w.frameBefore.rows,current:w.frameEditor.state.doc===w.latestFrameDoc,newAcknowledged:w.frameSnapshots.some((s:any)=>s.doc===w.latestFrameDoc)};});
 expect(older.text).toBe('STARTXUNCHANGED');expect(older.current).toBe(true);expect(older.newAcknowledged).toBe(false);
 const marker=[... 'STARTX'].reduce((n,c)=>n+c.charCodeAt(0),0)%251+1;
 expect(older.rows[0].row).toEqual([marker,33,77,255]);expect(older.rows[0].display).toEqual(older.rows[0].row);
 expect(older.rows[1]).toEqual(older.before[1]);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const visibleAfterFrames=await page.evaluate(row=>{const c=document.querySelector<HTMLCanvasElement>('[data-gdi-plane=display]')!,box=c.getBoundingClientRect();return [...c.getContext('2d')!.getImageData(Math.round((row.x-box.left)*row.dpr)+2,Math.round((row.y-box.top)*row.dpr)+2,1,1).data];},older.rows[1]);
 expect(visibleAfterFrames,'The acknowledged older frame must survive actual browser frames, with its own geometry until the next native frame is complete').toEqual(older.rows[1].display);
 // Release future work only now. The newer document must receive its own
 // acknowledgement, with no loss of text or selection while the first waited.
 await page.evaluate(()=>{const w=window as any;w.holdFrame=false;for(const job of w.frameJobs.slice(1))job.release();});await settled();
 expect(await page.evaluate(()=>{const w=window as any;return w.frameSnapshots.at(-1).doc===w.latestFrameDoc&&w.frameEditor.state.doc===w.latestFrameDoc;})).toBe(true);
 // Switching the real work area must hide native ink immediately even when
 // its renderer is busy; returning must preserve the actual writing state.
 await page.waitForTimeout(600); // Separate functional Undo group, outside paced measurement.
 const jobs=await page.evaluate(()=>{const w=window as any;w.holdFrame=true;return w.frameJobs.length;});
 await page.keyboard.type('Q');await expect.poll(()=>page.evaluate(()=>(window as any).frameJobs.length)).toBe(jobs+1);
 await page.evaluate(()=>{const w=window as any;w.routeState={doc:w.frameEditor.state.doc,selection:w.frameEditor.state.selection.toJSON(),scroll:document.querySelector('main')!.scrollTop};});
 await page.locator('#workshop-section-1').click();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 expect(await page.locator('#b17-gdi-surface').evaluate(el=>(el as HTMLElement).hidden),'Pending native ink must not cover roles and casting').toBe(true);
 await page.locator('#workshop-section-0').click();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 expect(await page.locator('#b17-gdi-surface').evaluate(el=>(el as HTMLElement).hidden)).toBe(false);
 expect(await page.evaluate(()=>{const w=window as any;return w.frameEditor.state.doc===w.routeState.doc&&JSON.stringify(w.frameEditor.state.selection.toJSON())===JSON.stringify(w.routeState.selection)&&document.querySelector('main')!.scrollTop===w.routeState.scroll;})).toBe(true);
 await page.evaluate(()=>{const w=window as any;w.holdFrame=false;for(const job of w.frameJobs)job.release();});await settled();
 await page.keyboard.press('Control+z');
 expect(await page.evaluate(()=>{const w=window as any;return w.frameEditor.state.doc.eq(w.latestFrameDoc);})).toBe(true);
});
