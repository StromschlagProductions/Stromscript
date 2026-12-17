import UPNGModule from "@pdf-lib/upng";
const UPNG=(UPNGModule as any).default??UPNGModule;
import {expect,type Page,type TestInfo} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,dirname} from 'node:path';
/** Diagnostic PNG only. Compare every native ink pixel in its complete bounding
 * rectangle at physical scale. Padding may contain neighboring lines, so it is
 * not asserted to remain blank. No mask, threshold, resize or blur is applied. */
export async function assertNativePixels(page:Page,info:TestInfo,label:string,selector:string,index=0){
 await page.locator('#zoom').focus();
 // Zoom/profile events can publish their DOM value before the scheduled native
 // update has replaced its canvases. Check the actual current scale and pixels,
 // not merely a readiness value belonging to the previous scale.
 await expect.poll(()=>page.evaluate(()=>{const s=(window as any).__STROM_GDI,scale=new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#paper')!).transform).a*devicePixelRatio;return s.status==='ready'&&s.scale===scale&&s.pending===0;})).toBe(true);
 await expect.poll(()=>page.evaluate(({selector,index})=>{const tiles=(window as any).__STROM_GDI.proofTiles?.();const c=tiles?tiles.filter((t:any)=>t.canvas.matches(selector.replace(/^#b17-gdi-surface /,'')))[index]?.canvas:document.querySelectorAll<HTMLCanvasElement>(selector)[index];return !!c?.width&&!!c?.height;},{selector,index})).toBe(true);
 // Isolate font raster from the browser's red/green diagnostic squiggles.
 // Production keeps those marks. Do not hide, mask or recolor any glyph pixels.
 const markers=await page.addStyleTag({content:'.tiptap::spelling-error,.tiptap ::spelling-error,.tiptap::grammar-error,.tiptap ::grammar-error {text-decoration:none;}'});
 const tile=await page.evaluate(({selector,index})=>{
  const tiles=(window as any).__STROM_GDI.proofTiles?.(),entry=tiles?.filter((t:any)=>t.canvas.matches(selector.replace(/^#b17-gdi-surface /,'')))[index];
  const c:HTMLCanvasElement=entry?.canvas??document.querySelectorAll<HTMLCanvasElement>(selector)[index],r=entry??c.getBoundingClientRect(),ctx=c.getContext('2d')!,pixels=ctx.getImageData(0,0,c.width,c.height).data;
  let left=c.width,top=c.height,right=0,bottom=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(pixels[i+3]&&(pixels[i]<255||pixels[i+1]<255||pixels[i+2]<255)){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}}
  if(right<=left||bottom<=top)throw Error('Missing native ink in '+c.dataset.gdiKind);
  const crop=document.createElement('canvas');crop.width=right-left;crop.height=bottom-top;crop.getContext('2d')!.putImageData(ctx.getImageData(left,top,crop.width,crop.height),0,0);
  return {x:r.x+left/devicePixelRatio,y:r.y+top/devicePixelRatio,width:crop.width/devicePixelRatio,height:crop.height/devicePixelRatio,physicalWidth:crop.width,physicalHeight:crop.height,dpr:devicePixelRatio,png:crop.toDataURL('image/png').split(',')[1]};
 },{selector,index});
 const expected=info.outputPath(`native-${label}.png`),actual=info.outputPath(`screen-${label}.png`);writeFileSync(expected,Buffer.from(tile.png,'base64'));
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 // Fractional CSS screenshot clips can resample at noninteger DPR. Capture
 // the complete actual framebuffer and copy its integer physical pixels.
 const cdp=await page.context().newCDPSession(page);
 try{
  const capture=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});
  const full=Buffer.from(capture.data,'base64');writeFileSync(info.outputPath(`whole-${label}.png`),full);
  const png=UPNG.decode(full.buffer.slice(full.byteOffset,full.byteOffset+full.byteLength)),source=new Uint8Array(UPNG.toRGBA8(png)[0]);
  const x=Math.round(tile.x*tile.dpr),y=Math.round(tile.y*tile.dpr),rgba=new Uint8Array(tile.physicalWidth*tile.physicalHeight*4);
  if(x<0||y<0||x+tile.physicalWidth>png.width||y+tile.physicalHeight>png.height)throw Error('Native proof crop lies outside the actual viewport');
  for(let row=0;row<tile.physicalHeight;row++)rgba.set(source.subarray(((y+row)*png.width+x)*4,((y+row)*png.width+x+tile.physicalWidth)*4),row*tile.physicalWidth*4);
  writeFileSync(actual,Buffer.from(UPNG.encode([rgba.buffer],tile.physicalWidth,tile.physicalHeight,0)));
 }
 finally{await cdp.detach();}
 const comparison=spawnSync(join(dirname(process.env.STROM_TAURI_EXE!),'gdi','stromscript-gdi.exe'),['--compare-images',expected,actual],{encoding:'utf8'});
 console.log('B17_ACTUAL_COMPOSITOR',JSON.stringify({label,tile:{...tile,png:undefined},exit:comparison.status,result:comparison.stdout,error:comparison.stderr}));
 if(comparison.status!==0){
  console.log('B17_PIXEL_IMAGE native-'+label+' '+tile.png);
  console.log('B17_PIXEL_IMAGE actual-'+label+' '+readFileSync(actual).toString('base64'));

 }
 await markers.evaluate(e=>e.remove());
 expect(comparison.status,`${label}: physical native ink must reach the actual screen unchanged`).toBe(0);
}
