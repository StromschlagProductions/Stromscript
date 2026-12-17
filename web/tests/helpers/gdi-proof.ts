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
 const tile=await page.locator(selector).nth(index).evaluate((c:HTMLCanvasElement)=>{
  const r=c.getBoundingClientRect(),ctx=c.getContext('2d')!,pixels=ctx.getImageData(0,0,c.width,c.height).data;
  let left=c.width,top=c.height,right=0,bottom=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(pixels[i+3]&&(pixels[i]<255||pixels[i+1]<255||pixels[i+2]<255)){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}}
  if(right<=left||bottom<=top)throw Error('Missing native ink in '+c.dataset.gdiKind);
  const crop=document.createElement('canvas');crop.width=right-left;crop.height=bottom-top;crop.getContext('2d')!.putImageData(ctx.getImageData(left,top,crop.width,crop.height),0,0);
  return {x:r.x+left/devicePixelRatio,y:r.y+top/devicePixelRatio,width:crop.width/devicePixelRatio,height:crop.height/devicePixelRatio,physicalWidth:crop.width,physicalHeight:crop.height,dpr:devicePixelRatio,png:crop.toDataURL('image/png').split(',')[1]};
 });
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
  for(const mode of ['spelling-style','spelling-disabled']){
   await page.evaluate(mode=>{const e=document.querySelector<HTMLElement>('.tiptap')!;if(mode==='spelling-disabled')e.spellcheck=false;else{const s=document.createElement('style');s.id='b17-spelling-diagnostic';s.textContent='.tiptap ::spelling-error,.tiptap::spelling-error { color:transparent; -webkit-text-fill-color:transparent; text-decoration-color:red; }';document.head.append(s);}},mode);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const d=await page.context().newCDPSession(page);const shot=await d.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});await d.detach();
   const b=Buffer.from(shot.data,'base64'),p=UPNG.decode(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),src=new Uint8Array(UPNG.toRGBA8(p)[0]),dst=new Uint8Array(tile.physicalWidth*tile.physicalHeight*4);
   const x=Math.round(tile.x*tile.dpr),y=Math.round(tile.y*tile.dpr);
   for(let row=0;row<tile.physicalHeight;row++)dst.set(src.subarray(((y+row)*p.width+x)*4,((y+row)*p.width+x+tile.physicalWidth)*4),row*tile.physicalWidth*4);
   const file=info.outputPath(`${mode}-${label}.png`);writeFileSync(file,Buffer.from(UPNG.encode([dst.buffer],tile.physicalWidth,tile.physicalHeight,0)));
   const c=spawnSync(join(dirname(process.env.STROM_TAURI_EXE!),'gdi','stromscript-gdi.exe'),['--compare-images',expected,file],{encoding:'utf8'});
   console.log('B17_SPELLING_DIAGNOSTIC',JSON.stringify({mode,label,exit:c.status,result:c.stdout}));console.log('B17_PIXEL_IMAGE '+mode+'-'+label+' '+readFileSync(file).toString('base64'));
  }
 }
 expect(comparison.status,`${label}: physical native ink must reach the actual screen unchanged`).toBe(0);
}
