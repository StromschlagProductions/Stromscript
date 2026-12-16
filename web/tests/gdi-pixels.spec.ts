import {test,expect} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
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
  history.replaceState(null,'',location.pathname+'?b17gdi=1');const {editor}=await import('/Stromscript/src/main.ts' as string);(await import('/Stromscript/src/gdi-surface.ts' as string)).initializeGdiSurface(editor);
 });
 await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
 const c=page.locator('#b17-gdi-surface canvas[data-gdi-kind="3"]').first();
 const native=await c.evaluate((c:HTMLCanvasElement)=>{const r=c.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,png:c.toDataURL().split(',')[1],style:c.style.cssText};});
 writeFileSync(info.outputPath('native.png'),Buffer.from(native.png,'base64'));
 await page.evaluate(()=>{const first=document.querySelector('#b17-gdi-surface canvas[data-gdi-kind="3"]');document.querySelectorAll<HTMLElement>('#b17-gdi-surface canvas').forEach(c=>{if(c!==first)c.style.visibility='hidden';});});
 for(const mode of ['multiply','normal']){
  await page.locator('#b17-gdi-surface').evaluate((el:HTMLElement,mode)=>el.style.mixBlendMode=mode,mode);
  await page.screenshot({path:info.outputPath(mode+'.png'),clip:{x:native.x,y:native.y,width:native.width,height:native.height}});
  const result=spawnSync('python',['-c',`from PIL import Image,ImageChops;import sys,json;a=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB');d=ImageChops.difference(a,b);print(json.dumps({'bounds':d.getbbox(),'sizeA':a.size,'sizeB':b.size,'max':max(max(x) for x in d.getdata())}));sys.exit(1 if d.getbbox() else 0)`,info.outputPath('native.png'),info.outputPath(mode+'.png')],{encoding:'utf8'});
  console.log('PROTOCOL_COMPOSITOR',JSON.stringify({mode,native:{...native,png:undefined},result:result.stdout,error:result.stderr}));expect.soft(result.status).toBe(0);
 }
});
