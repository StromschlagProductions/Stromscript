import {test,expect} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';
import {writeFileSync,readFileSync} from 'node:fs';
import UPNGModule from '@pdf-lib/upng';
const UPNG=(UPNGModule as any).default??UPNGModule;
test.beforeEach(({browserName})=>test.skip(browserName!=='chromium','Windows pixel transport is Chromium/WebView2 only'));
// Synthetic RGBA, NOT a GDI/font qualification. Isolates CSS/compositor transport.
test('physical opaque protocol pixels survive the browser compositor',async({page},info)=>{
 await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.evaluate(async()=>{
  const w=window as any;w.__TAURI__={core:{invoke:async(_:string,data:Uint8Array)=>{
   const request=JSON.parse(new TextDecoder().decode(data));let bytes=0;
   const tiles=request.tiles.map((t:any)=>{const entry={id:t.id,key:t.key,width:t.width,height:t.height,offset:bytes,bytes:t.width*t.height*4};bytes+=entry.bytes;return entry;});
   const head=new TextEncoder().encode(JSON.stringify({engine:'QWindowsFontEngine',family:'Courier Prime',points:12,bytes,tiles,cacheHits:0,rasterMs:0,encodeMs:0,parseMs:0,paintMs:0}));
   const result=new ArrayBuffer(4+head.length+bytes);new DataView(result).setUint32(0,head.length,true);new Uint8Array(result,4,head.length).set(head);const rgba=new Uint8Array(result,4+head.length);rgba.fill(255);
   for(const tile of tiles)for(let y=5;y<tile.height-5;y++)for(let x=5;x<tile.width-5;x++){const p=tile.offset+(y*tile.width+x)*4;rgba[p]=x%3*70;rgba[p+1]=y%4*50;rgba[p+2]=99;}
   return result;
  }}};
  document.body.classList.add('native-shell');history.replaceState(null,'',location.pathname+'?b17gdi=1');const {editor}=await import('/Stromscript/src/main.ts' as string);(await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 expect(await page.locator('#paper').evaluate(el=>getComputedStyle(el).willChange)).toBe('transform');
 await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
 const cdp=await page.context().newCDPSession(page);
 for(const density of [1,1.25,1.5]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:Math.round(1600/density),height:Math.round(1000/density),deviceScaleFactor:density,mobile:false});
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.dpr)).toBe(density);
  await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
 const c=page.locator('#b17-gdi-surface canvas[data-gdi-kind="3"]').first();
 const native=await c.evaluate((c:HTMLCanvasElement)=>{const r=c.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,png:c.toDataURL().split(',')[1],style:c.style.cssText};});
 writeFileSync(info.outputPath(`native-${density}.png`),Buffer.from(native.png,'base64'));
 await page.evaluate(()=>{const first=document.querySelector('#b17-gdi-surface canvas[data-gdi-kind="3"]');document.querySelectorAll<HTMLElement>('#b17-gdi-surface canvas').forEach(c=>{if(c!==first)c.style.visibility='hidden';});});
 for(const mode of ['normal']){
  await page.locator('#b17-gdi-surface').evaluate((el:HTMLElement,mode)=>el.style.mixBlendMode=mode,mode);
  const capture=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});
  const decode=(bytes:Buffer)=>{const png=UPNG.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));return {width:png.width,height:png.height,rgba:new Uint8Array(UPNG.toRGBA8(png)[0])};};
  const expected=decode(readFileSync(info.outputPath(`native-${density}.png`))),whole=decode(Buffer.from(capture.data,'base64'));
  const rgba=new Uint8Array(expected.width*expected.height*4),x=Math.round(native.x*density),y=Math.round(native.y*density);
  for(let row=0;row<expected.height;row++)rgba.set(whole.rgba.subarray(((y+row)*whole.width+x)*4,((y+row)*whole.width+x+expected.width)*4),row*expected.width*4);
  const actual={width:expected.width,height:expected.height,rgba};writeFileSync(info.outputPath(`screen-${density}.png`),Buffer.from(UPNG.encode([rgba.buffer],actual.width,actual.height,0)));
  expect([actual.width,actual.height]).toEqual([expected.width,expected.height]);
  let different=0,maxDelta=0;for(let i=0;i<expected.rgba.length;i+=4){let delta=0;for(let channel=0;channel<3;channel++){const a=expected.rgba[i+3]/255,b=actual.rgba[i+3]/255;delta=Math.max(delta,Math.abs(Math.round(expected.rgba[i+channel]*a+255*(1-a))-Math.round(actual.rgba[i+channel]*b+255*(1-b))));}if(delta){different++;maxDelta=Math.max(maxDelta,delta);}}
  console.log('PROTOCOL_COMPOSITOR',JSON.stringify({density,mode,native:{...native,png:undefined},different,maxDelta}));expect(different).toBe(0);
 }
 }
 await cdp.detach();
});
