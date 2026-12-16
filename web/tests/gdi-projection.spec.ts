import { test, expect } from "@playwright/test";
import { workshopFixture } from "./helpers/workshop-fixture";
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
    w.nativePaintRequests = [];
    w.__TAURI__ = { core: { invoke: async (_: string, args: any) => {
      const request=JSON.parse(new TextDecoder().decode(args)); w.nativePaintRequests.push(request);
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
  await expect.poll(() => page.evaluate(() => (window as any).nativePaintRequests.flatMap((r:any)=>r.tiles.flatMap((t:any)=>t.runs)).map((r: any) => r.text).join(" "))).toContain("NATIVE-ADAPTER");
  await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("NATIVE-ADAPTER");
});
