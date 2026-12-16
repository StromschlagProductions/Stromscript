import { test, expect } from "@playwright/test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { launchReal } from "./helpers/native-app";
import { workshopFixture } from "./helpers/workshop-fixture";

test("editable current application with confirmed Qt GDI paint", async ({}, info) => {
  test.skip(!process.env.STROM_TAURI_EXE, "Real Windows integration only");
  const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-gdi-"));
  const launched = Date.now(), app = await launchReal(root, 9355);
  const observations: any[] = [];
  try {
    const page = app.page;
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    const startupMs = Date.now() - launched;
    console.log("B17_STARTUP", JSON.stringify({ startupMs }));
    try {
      const cdp = await page.context().newCDPSession(page);
      const { windowId } = await cdp.send("Browser.getWindowForTarget");
      await cdp.send("Browser.setWindowBounds", { windowId, bounds: { width: 1640, height: 1060, windowState: "normal" } });
      await cdp.detach();
    } catch {}
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.locator("#file").setInputFiles({ name: "GDI-SYNTHETISCH.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshopFixture())) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
    console.log("B17_INITIAL_GDI_READY", JSON.stringify({ sinceProcessLaunchMs: Date.now() - launched }));
    for (const zoom of [125, 150]) {
      await page.locator("#zoom").selectOption(String(zoom));
      await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
      await page.evaluate(() => (window as any).__strom.editor.commands.focus("end"));
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI?.status)).toBe("ready");
      const text = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      const samples: number[] = [];
      for (const character of " GDI Schreibprobe") {
        const before = await page.evaluate(() => (window as any).__STROM_GDI.renders);
        const begin = Date.now(); await page.keyboard.insertText(character);
        await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.renders), { intervals: [1, 2, 5, 10] }).toBeGreaterThan(before);
        samples.push(Date.now() - begin);
      }
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(text);
      await page.keyboard.press("Control+y");
      await expect(page.locator(".tiptap")).toContainText("GDI Schreibprobe");
      const beforePaste = await page.evaluate(() => (window as any).__strom.editor.state.doc.textContent);
      await page.keyboard.press("Control+Shift+ArrowLeft"); await page.keyboard.press("Control+c");
      await page.keyboard.press("ArrowRight"); await page.keyboard.press("Control+v");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste + "Schreibprobe");
      await page.keyboard.press("Control+z");
      await expect.poll(() => page.evaluate(() => (window as any).__strom.editor.state.doc.textContent)).toBe(beforePaste);
      const selection = await page.evaluate(() => { const e = (window as any).__strom.editor; e.commands.selectAll(); return e.state.selection.toJSON(); });
      expect(selection).toBeTruthy();
      await page.keyboard.press("ArrowRight");
      await page.evaluate(() => { const main = document.querySelector("main")!; main.scrollTop = 0; });
      await expect.poll(() => page.evaluate(() => (window as any).__STROM_GDI.status)).toBe("ready");
      await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
      // Actual compositor capture vs native RGBA at identical physical pixels.
      // PNG is used only to retain diagnostic evidence, never for normal paint.
      await page.locator("#zoom").focus();
      const tile=await page.locator('#b17-gdi-surface canvas[data-gdi-kind="3"]').first().evaluate((c:HTMLCanvasElement)=>{
        const r=c.getBoundingClientRect(),ctx=c.getContext('2d')!,pixels=ctx.getImageData(0,0,c.width,c.height).data;
        let left=c.width,top=c.height,right=0,bottom=0;
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(pixels[i+3]&&(pixels[i]<255||pixels[i+1]<255||pixels[i+2]<255)){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}}
        const crop=document.createElement('canvas');crop.width=right-left;crop.height=bottom-top;crop.getContext('2d')!.putImageData(ctx.getImageData(left,top,crop.width,crop.height),0,0);
        return {x:r.x+left/devicePixelRatio,y:r.y+top/devicePixelRatio,width:crop.width/devicePixelRatio,height:crop.height/devicePixelRatio,physicalWidth:crop.width,physicalHeight:crop.height,dpr:devicePixelRatio,png:crop.toDataURL('image/png').split(',')[1]};
      });
      const expected=info.outputPath(`native-pixels-${zoom}.png`),actual=info.outputPath(`compositor-${zoom}.png`);
      writeFileSync(expected,Buffer.from(tile.png,"base64"));
      await page.screenshot({path:actual,clip:{x:tile.x,y:tile.y,width:tile.width,height:tile.height},animations:"disabled"});
      const comparison=spawnSync(join(dirname(process.env.STROM_TAURI_EXE!),"gdi","stromscript-gdi.exe"),["--compare-images",expected,actual],{encoding:"utf8"});
      console.log("B17_ACTUAL_COMPOSITOR",JSON.stringify({zoom,tile:{...tile,png:undefined},exit:comparison.status,result:comparison.stdout,error:comparison.stderr}));
      if(comparison.status!==0){
        console.log('B17_PIXEL_IMAGE native-'+zoom+' '+tile.png);
        for(const mode of ['unchanged','no-blend','per-tile-blend']){
          await page.evaluate(mode=>{const layer=document.querySelector<HTMLElement>('#b17-gdi-surface')!;layer.style.mixBlendMode=mode==='unchanged'?'multiply':'normal';layer.querySelectorAll<HTMLElement>('canvas').forEach(c=>c.style.mixBlendMode=mode==='per-tile-blend'?'multiply':'normal');},mode);
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          const captured=await page.screenshot({path:info.outputPath(`compositor-${zoom}-${mode}.png`),clip:{x:tile.x,y:tile.y,width:tile.width,height:tile.height}});
          const check=spawnSync(join(dirname(process.env.STROM_TAURI_EXE!),"gdi","stromscript-gdi.exe"),['--compare-images',expected,info.outputPath(`compositor-${zoom}-${mode}.png`)],{encoding:'utf8'});
          console.log('B17_PIXEL_VARIANT',JSON.stringify({zoom,mode,exit:check.status,result:check.stdout}));console.log('B17_PIXEL_IMAGE '+mode+'-'+zoom+' '+captured.toString('base64'));
        }
      }
      expect(comparison.status,"Physical native raster must reach actual screen unchanged").toBe(0);
      const stats = await page.evaluate(() => ({ ...(window as any).__STROM_GDI }));
      expect(stats.engine).toContain("QWindowsFontEngine");
      expect(stats.runCount).toBeGreaterThan(0);
      expect(stats.edgeInkTiles,"Native line padding must not cut off glyphs/underlines").toBe(0);
      expect(stats.maxAdvanceOverflow).toBe(0);
      await page.screenshot({ path: info.outputPath(`gdi-${zoom}.png`) });
      const result = { zoom, startupMs, inputToNativeImageMs: samples, stats }; observations.push(result);
      console.log("B17_INTEGRATION", JSON.stringify({...result,stats:{...stats,samples:undefined}}));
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
