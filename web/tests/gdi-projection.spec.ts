import {pacedKeys} from "./helpers/paced-keys";
import { test, expect } from "@playwright/test";
import { workshopFixture } from "./helpers/workshop-fixture";
test.beforeEach(({browserName})=>test.skip(browserName!=="chromium","Native transport/controller targets Chromium/WebView2"));
// Protocol-only local checks. Mocked pixels are not evidence of GDI rendering.
test("native paint adapter collects current visible text without mutating editor state", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "SYNTHETIC.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(async () => {
    const w = window as any, { editor } = await import("/Stromscript/src/main.ts" as string);
    await document.fonts.ready;
    w.beforeNativeProjection = { doc: editor.state.doc, selection: editor.state.selection.toJSON() };
    w.nativePaintRequests = [];w.mockEditor=editor;window.addEventListener("strom-gdi-painted",(event:any)=>w.nativePublishedDoc=event.detail.doc);
    w.__TAURI__ = { core: { invoke: async (_: string, args: any) => {
      const request=JSON.parse(new TextDecoder().decode(args)); w.nativePaintRequests.push(request);
      if(w.paintFault)throw Error('SYNTHETIC PAINT FAILURE');
      if(w.holdPaint&&request.tiles.length){w.heldPaint=true;await new Promise(resolve=>w.releasePaint=resolve);}
      let offset=0;
      const tiles=request.tiles.map((tile:any)=>{const entry={id:tile.id,key:tile.key,width:tile.width,height:tile.height,offset,bytes:tile.width*tile.height*4};offset+=entry.bytes;return entry;});
      const meta=new TextEncoder().encode(JSON.stringify({engine:"QWindowsFontEngine",points:12,family:"Courier Prime",paintMs:0,rasterMs:0,encodeMs:0,parseMs:0,bytes:offset,tiles,cacheHits:0}));
      const packet=new ArrayBuffer(4+meta.length+offset);new DataView(packet).setUint32(0,meta.length,true);new Uint8Array(packet,4,meta.length).set(meta);new Uint8Array(packet,4+meta.length).fill(255);return packet;
    } } };
    history.replaceState(null, "", location.pathname + "?b17gdi=1");
    (await import("/Stromscript/src/gdi-surface.ts" as string)).initializeGdiSurface(editor);
  });
  await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.tiles)).toBeGreaterThan(0);
  const content = await page.evaluate(async () => {
    const w = window as any, { editor } = await import("/Stromscript/src/main.ts" as string), request = w.nativePaintRequests.at(-1);
    return { text: w.nativePaintRequests.flatMap((r:any)=>r.tiles.flatMap((t:any)=>t.runs)).map((r: any) => r.text).join(" "), points: [...new Set(w.nativePaintRequests.flatMap((r:any)=>r.tiles.flatMap((t:any)=>t.runs)).map((r: any) => r.points))], doc: editor.state.doc === w.beforeNativeProjection.doc, selection: JSON.stringify(editor.state.selection.toJSON()) === JSON.stringify(w.beforeNativeProjection.selection), runs: w.nativePaintRequests.flatMap((r:any)=>r.tiles.flatMap((t:any)=>t.runs)).length };
  });
  expect(content.text).toContain("LEUCHTTURM"); expect(content.text).toContain("Hörst du das?");
  expect(content.runs).toBeGreaterThan(0); expect(content.doc).toBe(true); expect(content.selection).toBe(true);
  await page.locator(".tiptap").click(); await page.keyboard.press("Control+End"); await page.keyboard.insertText(" NATIVE-ADAPTER");
  await expect(page.locator('.tiptap')).toContainText('NATIVE-ADAPTER');
  // Wire fragments may split at a soft wrap. Their diagnostic joining must
  // not invent a space that does not exist in the author document.
  await expect.poll(() => page.evaluate(() => (window as any).nativePaintRequests.flatMap((r:any)=>r.tiles.flatMap((t:any)=>t.runs)).map((r: any) => r.text).join(""))).toContain("NATIVE-ADAPTER");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("NATIVE-ADAPTER");
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
  const incremental=await page.evaluate(async()=>{
    const w=window as any;w.nativePaintRequests=[];w.beforePlane={...w.__STROM_GDI.display};const {editor}=await import('/Stromscript/src/main.ts' as string);editor.commands.focus('end');
  });
  await page.keyboard.type('x');
  await page.waitForFunction(()=>{const w=window as any;return w.nativePublishedDoc===w.mockEditor.state.doc;});
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
  const tiles=await page.evaluate(()=>(window as any).nativePaintRequests.flatMap((r:any)=>r.tiles).length);
  expect(tiles,'One character must not repaint the full viewport').toBeLessThan(6);
  const display=await page.evaluate(()=>{const w=window as any;return{before:w.beforePlane,after:{...w.__STROM_GDI.display},area:document.querySelector('main')!.clientWidth*document.querySelector('main')!.clientHeight*devicePixelRatio**2};});
  expect(display.after.partial).toBeGreaterThan(display.before.partial);expect(display.after.full).toBe(display.before.full);
  expect(display.after.lastPixels).toBeGreaterThan(0);expect(display.after.lastPixels).toBeLessThan(display.area/2);
  const beforeMovement=await page.evaluate(()=>(window as any).nativePaintRequests.length);
  await page.locator('#workshop-toggle').click();await page.waitForTimeout(600);
  expect(await page.evaluate(()=>(window as any).nativePaintRequests.length),'Moving navigation reuses line pixels').toBe(beforeMovement);
  await page.evaluate(async()=>(await import('/Stromscript/src/main.ts' as string)).editor.commands.focus());
  const before=await page.evaluate(()=>(window as any).nativePaintRequests.length);
  await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(100);
  expect(await page.evaluate(()=>(window as any).nativePaintRequests.length)).toBe(before);
  // Late output may not qualify another project, even when titles/contents
  // differ. The editor remains the source of truth and web ink stays hidden.
  await page.evaluate(()=>{(window as any).holdPaint=true;});await page.keyboard.type('y');
  await expect.poll(()=>page.evaluate(()=>(window as any).heldPaint)).toBe(true);
  const pendingScale=await page.locator('#b17-gdi-surface canvas').evaluateAll((canvases:HTMLCanvasElement[])=>canvases.filter(c=>c.width&&!c.hidden).map(c=>Math.max(Math.abs(c.getBoundingClientRect().width*devicePixelRatio-c.width),Math.abs(c.getBoundingClientRect().height*devicePixelRatio-c.height))));
  expect(pendingScale).toHaveLength(1);
  expect(Math.max(...pendingScale),'Pending native output must never stretch the previously painted glyph bitmap').toBeLessThan(.05);
  const next=workshopFixture();next.blocks[0].runs=[['NEUES SYNTHETISCHES PROJEKT',false,false]];
  await page.locator('#file').setInputFiles({name:'PROJECT-B.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(next))});
  await expect(page.locator('.tiptap')).toContainText('NEUES SYNTHETISCHES PROJEKT');
  await page.evaluate(()=>{const w=window as any;w.holdPaint=false;w.releasePaint();});
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
  expect(await page.evaluate(()=>document.body.classList.contains('b17-gdi-enabled'))).toBe(true);
  expect(await page.evaluate(()=>(window as any).__STROM_GDI.stale)).toBeGreaterThan(0);
  // A paint outage must protect typing instead of accepting invisible edits.
  await page.evaluate(async()=>{(window as any).paintFault=true;(await import('/Stromscript/src/main.ts' as string)).editor.commands.focus('end');});
  await expect.poll(()=>page.evaluate(()=>document.activeElement?.classList.contains('tiptap'))).toBe(true);
  await page.keyboard.type('Z');
  await expect(page.locator('.tiptap')).toContainText('Z');
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('failed');
  expect(await page.evaluate(async()=>(await import('/Stromscript/src/main.ts' as string)).editor.isEditable)).toBe(false);
  await page.waitForTimeout(600);
  const preserved=await page.locator('.tiptap').textContent();await page.keyboard.type('NO INVISIBLE EDIT');expect(await page.locator('.tiptap').textContent()).toBe(preserved);
  await page.evaluate(()=>{(window as any).paintFault=false;});await page.getByRole('button',{name:'GDI erneut versuchen'}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
  expect(await page.evaluate(async()=>(await import('/Stromscript/src/main.ts' as string)).editor.isEditable)).toBe(true);
  expect(await page.locator('.tiptap').textContent()).toBe(preserved);
});

test('fixed-deadline controller sends trusted text and repeated delete without waiting for paint',async({page})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.locator('.tiptap').press('Control+End');
 const before=await page.locator('.tiptap').textContent();
 await page.evaluate(()=>{(window as any).trustedKeys=[];document.addEventListener('keydown',e=>(window as any).trustedKeys.push({key:e.key,trusted:e.isTrusted,repeat:e.repeat,at:performance.now(),stamp:e.timeStamp}));});
 const text=' ABC abc.';await pacedKeys(page,text,80);await expect(page.locator('.tiptap')).toContainText('ABC abc.');await pacedKeys(page,text,20,true);
 expect(await page.locator('.tiptap').textContent()).toBe(before);
 const keys=await page.evaluate(()=>(window as any).trustedKeys);expect(keys).toHaveLength(text.length*2);expect(keys.every((k:any)=>k.trusted)).toBe(true);expect(keys.some((k:any)=>k.repeat)).toBe(true);
 expect(Math.max(...keys.map((k:any)=>k.at-k.stamp))).toBeLessThan(100);
});
