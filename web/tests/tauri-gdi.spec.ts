import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertNativePixels } from "./helpers/gdi-proof";
import { launchReal } from "./helpers/native-app";
import { workshopFixture } from "./helpers/workshop-fixture";

const proofZooms=(process.env.STROM_GDI_PROOF_ZOOMS??'125,150').split(',').map(Number);
if(!proofZooms.length||proofZooms.some(z=>![50,75,100,125,150,200].includes(z)))throw Error('Unsupported native proof zoom');
test("editable current application with confirmed Qt GDI paint", async ({}, info) => {
  test.skip(!process.env.STROM_TAURI_EXE, "Real Windows integration only");
  const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-gdi-"));
  const launched = Date.now(), app = await launchReal(root, 9355);
  const observations: any[] = [];
  try {
    const page = app.page;
    console.log('B17_NATIVE_ENVIRONMENT',JSON.stringify(await page.evaluate(()=>({userAgent:navigator.userAgent,dpr:devicePixelRatio,width:innerWidth,height:innerHeight,visibility:document.visibilityState,focused:document.hasFocus()}))));
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    const startupMs = Date.now() - launched;
    await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI?.status)).toBe("ready");
    const startupGdiReadyMs=Date.now()-launched;
    console.log("B17_STARTUP", JSON.stringify({startupUiMs:startupMs,startupGdiReadyMs,includesCdpConnection:true,freshProfile:true,diagnosticReload:process.env.STROM_GDI_DISPLAY_DIAGNOSTIC==='1'}));
    try {
      const cdp = await page.context().newCDPSession(page);
      const { windowId } = await cdp.send("Browser.getWindowForTarget");
      await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1640, height: 1060, windowState: "normal" } });
      await cdp.detach();
    } catch {}
    await page.setViewportSize({ width: 1600, height: 1000 });
    const fixture=workshopFixture();fixture.blocks.find((b:any)=>b.kind===3).runs.push([' ORIGINAL',true,true]);
    await page.locator("#file").setInputFiles({ name: "GDI-SYNTHETISCH.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
    console.log("B17_INITIAL_GDI_READY", JSON.stringify({ sinceProcessLaunchMs: Date.now() - launched }));
    for (const zoom of proofZooms) {
      await page.locator("#zoom").selectOption(String(zoom));
      await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
      await page.evaluate(() => (window as any).__strom.editor.commands.focus("end"));
      // Tiptap's focus command completes DOM focus on RAF. A ready raster is
      // not proof that this separate setup action has reached the DOM caret.
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await expect.poll(()=>page.evaluate(()=>{const e=(window as any).__strom.editor;return e.view.hasFocus()&&e.state.selection.empty&&e.state.selection.from===e.state.doc.content.size-1&&window.getSelection()?.isCollapsed;})).toBe(true);
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
      const text = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      const samples: number[] = [];let appended="";
      for (const character of " GDI Schreibprobe") {
        await page.evaluate(character=>{const w=window as any,e=w.__strom.editor,expected=e.state.tr.insertText(character).doc;
          w.expectedInk=new Promise<void>((resolve,reject)=>{const timeout=setTimeout(()=>{window.removeEventListener('strom-gdi-painted',done);reject(Error('Expected current document ink missing'));},3000);function done(event:any){if(event.detail.doc===e.state.doc&&event.detail.doc.eq(expected)){clearTimeout(timeout);window.removeEventListener('strom-gdi-painted',done);resolve();}}window.addEventListener('strom-gdi-painted',done);});},character);
        const begin = Date.now(); await page.keyboard.insertText(character);
        await page.evaluate(()=>(window as any).expectedInk);
        samples.push(Date.now() - begin);appended+=character;
        expect(await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent),'Typing must append the exact phrase at the established end caret').toBe(text+appended);
      }
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(text);
      await page.keyboard.press("Control+y");
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      const beforePaste = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      await page.keyboard.press("Control+Shift+ArrowLeft");
      await expect.poll(()=>page.evaluate(()=>{const e=(window as any).__strom.editor;return {dom:window.getSelection()?.toString(),model:e.state.doc.textBetween(e.state.selection.from,e.state.selection.to,'\n')};})).toEqual({dom:'Schreibprobe',model:'Schreibprobe'});
      await page.keyboard.press("Control+c");await page.keyboard.press("ArrowRight");
      await expect.poll(()=>page.evaluate(()=>{const e=(window as any).__strom.editor;return e.state.selection.empty&&e.state.selection.from===e.state.doc.content.size-1&&window.getSelection()?.isCollapsed;})).toBe(true);
      await page.keyboard.press("Control+v");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste + "Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste);
      const selection = await page.evaluate(() => { const e = (window as any).__strom.editor; e.commands.selectAll(); return e.state.selection.toJSON(); });
      expect(selection).toBeTruthy();
      await page.keyboard.press("ArrowRight");
      await page.evaluate(() => { const main = document.querySelector("main")!; main.scrollTop = 0; });
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
    if(process.env.STROM_GDI_EXPECT_TRANSPORT)await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT?.transport)).toBe(process.env.STROM_GDI_EXPECT_TRANSPORT);
    if(process.env.STROM_GDI_EXPECT_NOTIFICATIONS)await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT?.notifications??0)).toBeGreaterThan(0);
      await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
      expect(await page.locator('.tiptap').getAttribute('spellcheck')).toBe('true');
      expect(await page.locator('.tiptap').evaluate(e=>getComputedStyle(e,'::spelling-error').color)).toBe('rgba(0, 0, 0, 0)');
      for(const kind of ['0','2','3','4'])await assertNativePixels(page,info,`classic-${kind}-${zoom}`,`#b17-gdi-surface canvas[data-gdi-kind="${kind}"]`);
      await assertNativePixels(page,info,`cast-${zoom}`,'#b17-gdi-surface canvas[data-gdi-kind^="scene-cast"]');
      await assertNativePixels(page,info,`page-number-${zoom}`,'#b17-gdi-surface canvas[data-gdi-kind="page-number"]');
      const stats = await page.evaluate(() => ({ ...(window as any).__STROM_GDI }));
      if(process.env.STROM_GDI_DISPLAY_DIAGNOSTIC==='1'){
        const cpu=await page.locator('#b17-gdi-surface canvas[data-gdi-plane=display]').evaluate((c:HTMLCanvasElement)=>{const value=c.getContext('2d')!.getContextAttributes().willReadFrequently as unknown;return{raw:value,cpu:value===true||value==='true'};});
        expect(cpu.cpu).toBe(process.env.STROM_GDI_DISPLAY_CPU==='1');
        console.log('B17_DISPLAY_DIAGNOSTIC',JSON.stringify({zoom,cpu,diagnosticReload:true,program:process.env.STROM_PERF_SOURCE??'built-current'}));
      }
      expect(stats.engine).toContain("QWindowsFontEngine");
      expect(stats.runCount).toBeGreaterThan(0);
      expect(stats.edgeInkTiles,"Native line padding must not cut off glyphs/underlines").toBe(0);
      expect(stats.maxAdvanceOverflow).toBe(0);
      await page.screenshot({ path: info.outputPath(`gdi-${zoom}.png`) });
      const result = { zoom, startupMs, inputToNativeImageMs: samples, stats }; observations.push(result);
      console.log("B17_INTEGRATION", JSON.stringify({...result,stats:{...stats,samples:undefined}}));
    }
    await page.locator('#profile').selectOption('compact');
    for(const zoom of proofZooms){
      await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
      await page.evaluate(()=>document.querySelector('main')!.scrollTop=0);
      await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
      await assertNativePixels(page,info,`compact-scene-${zoom}`,'#b17-gdi-surface canvas[data-gdi-kind="0"]');
      await assertNativePixels(page,info,`compact-left-take-${zoom}`,'#b17-gdi-surface canvas[data-gdi-kind="2"]',1);
      await page.screenshot({path:info.outputPath(`compact-${zoom}.png`)});
    }
    const previous = await page.evaluate(() => (window as any).__STROM_GDI.renders);
    const other = workshopFixture(); other.title = "ZWEITES SYNTHETISCHES PROJEKT";
    await page.locator("#file").setInputFiles({ name: "GDI-PROJEKT-B.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(other)) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.renders)).toBeGreaterThan(previous);
    await expect(page.locator("#document-tabs [aria-selected=true]")).toContainText("GDI-PROJEKT-B");
  } finally {
    console.log("B17_LAST_STATE", JSON.stringify(await app.page.evaluate(() => ({...(window as any).__STROM_GDI,samples:undefined})).catch(() => null)));
    const shot = await app.page.screenshot({ path: info.outputPath("last-actual-app.png") }).catch(() => null);
    if (shot) console.log("B17_SYNTHETIC_SCREENSHOT_BASE64 " + shot.toString("base64"));
    mkdirSync(info.outputDir, { recursive: true }); writeFileSync(info.outputPath("integration.json"), JSON.stringify(observations, null, 2)); await app.stop(); }
});

test('native glyph pixels retain physical density at browser device scales 125 and 150 percent',async({},info)=>{
 test.skip(!process.env.STROM_TAURI_EXE,'Actual Windows compositor only');
 for(const density of [1.25,1.5]){
  const app=await launchReal(mkdtempSync(join(tmpdir(),'strom-gdi-density-')),9357,`--force-device-scale-factor=${density}`);
  try{
   const page=app.page;await expect(page.locator('#status')).toHaveText('Lokal bereit');
   const metrics=await page.context().newCDPSession(page);await metrics.send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:density,mobile:false});await metrics.detach();
   expect(await page.evaluate(()=>devicePixelRatio)).toBe(density);
   await page.locator('#file').setInputFiles({name:'SYNTH-DENSITY.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});
   await expect(page.getByRole('tab',{selected:true})).toContainText('SYNTH-DENSITY');
   for(const zoom of [125,150]){
    await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
    await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
    for(const kind of ['0','2','3','4'])await assertNativePixels(page,info,`density-${density}-zoom-${zoom}-kind-${kind}`,`#b17-gdi-surface canvas[data-gdi-kind="${kind}"]`);
   }
  }finally{await app.stop();}
 }
});

test('restart timing ends only with restored long document and valid editable native ink',async({},info)=>{
 test.skip(!process.env.STROM_TAURI_EXE,'Actual Windows process');
 const root=mkdtempSync(join(tmpdir(),'strom-gdi-startup-'));
 let app=await launchReal(root,9360);
 try{
  let page=app.page;await expect(page.locator('#status')).toHaveText('Lokal bereit');
  const {writingFixture}=await import('./helpers/writing');
  await page.locator('#file').setInputFiles({name:'SYNTHETIC-STARTUP.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});
  await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const original=await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent);
  // Close a real saved project. An unbound imported working copy correctly
  // asks for a close decision and is not a startup timing fixture.
  app.dialogs([join(root,'SYNTHETIC-STARTUP.stromscript')]);
  await page.locator('.tiptap').press('Control+s');
  const save=page.getByRole('dialog',{name:'Speichern unter',exact:true});
  await save.getByLabel('Geräteabgleich',{exact:true}).uncheck();
  await save.getByRole('button',{name:'Speichern',exact:true}).click();
  await expect(page.locator('#native-target')).toHaveAttribute('data-state','saved');
  await app.closeWindow();expect(await app.exited()).toBe(true);await app.stop();
  const start=Date.now();app=await launchReal(root,9361);page=app.page;
  await expect(page.getByRole('tab',{selected:true})).toContainText('SYNTHETIC-STARTUP');
  await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
  const usableMs=Date.now()-start;
  await page.evaluate(()=>(window as any).__strom.editor.commands.focus('end'));
  // Focus is scheduled on RAF by Tiptap. A native ready frame does not
  // acknowledge this separate setup action; type only into the real DOM caret.
  await expect.poll(()=>page.evaluate(()=>{const e=(window as any).__strom.editor;return e.view.hasFocus()&&document.activeElement===e.view.dom&&e.state.selection.head===e.state.doc.content.size-1;})).toBe(true);
  await page.evaluate(()=>{const w=window as any,e=w.__strom.editor,expected=e.state.tr.insertText(' STARTPROBE').doc;w.startProofPainted=false;function done(event:any){if(event.detail.doc.eq(expected)){window.removeEventListener('strom-gdi-painted',done);w.startProofPainted=true;}}window.addEventListener('strom-gdi-painted',done);});
  await page.keyboard.insertText(' STARTPROBE');await expect.poll(()=>page.evaluate(()=>(window as any).startProofPainted)).toBe(true);
  expect(await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent)).toBe(original+' STARTPROBE');
  await page.keyboard.press('Control+z');expect(await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent)).toBe(original);
  const result={usableMs,includesCdpConnection:true,restoredLongDocument:true,pages:await page.locator('#paper').getAttribute('data-pages'),functionalInputAndUndo:true,osFontCacheCold:false,diagnosticReload:process.env.STROM_GDI_DISPLAY_DIAGNOSTIC==='1'};
  writeFileSync(info.outputPath('restart-ready.json'),JSON.stringify(result,null,2));console.log('B17_RESTART_READY',JSON.stringify(result));
 }finally{await app.stop();}
});
