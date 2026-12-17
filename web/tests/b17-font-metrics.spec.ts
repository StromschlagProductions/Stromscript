import {test,expect} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';
test('diagnostic original font bytes, loading state and actual browser advances',async({page,browserName})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH-FONT-METRICS.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const probe=()=>page.evaluate(()=>{const ctx=document.createElement('canvas').getContext('2d')!;const widths:any={};for(const style of ['normal','bold','italic','bold italic']){ctx.font=`${style} 16px "Courier Prime"`;widths[style]=ctx.measureText('MMMMMMMMMM').width;}return{status:document.fonts.status,widths,faces:[...document.fonts].filter(f=>f.family.includes('Courier')).map(f=>({family:f.family,weight:f.weight,style:f.style,status:f.status}))};});
 const before=await probe();await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const ready=await probe();
 const bytes=await page.evaluate(async()=>{const b=await(await fetch('/Stromscript/fonts/CourierPrime-Regular.ttf')).arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');const f=new FontFace('B17VerifiedOriginal',b);await f.load();document.fonts.add(f);const c=document.createElement('canvas').getContext('2d')!;c.font='16px "B17VerifiedOriginal"';const originalAdvance=c.measureText('MMMMMMMMMM').width,rendering=[];
  for(const textRendering of ['auto','optimizeLegibility','geometricPrecision']){
   c.textRendering=textRendering as CanvasTextRendering;const canvasAdvance=c.measureText('MMMMMMMMMM').width;
   for(const zoom of [1,1.25,1.5])for(const tracking of [false,true]){
    const span=document.createElement('span');span.textContent='MMMMMMMMMM';span.style.cssText=`position:fixed;left:0;top:0;font:16px B17VerifiedOriginal;white-space:pre;text-rendering:${textRendering};zoom:${zoom};letter-spacing:${tracking?(95.9375-originalAdvance)/10+'px':'normal'}`;
    document.body.append(span);rendering.push({textRendering,zoom,tracking,canvasAdvance,domAdvance:span.getBoundingClientRect().width/zoom,computedTracking:getComputedStyle(span).letterSpacing});span.remove();
   }
  }
  return{sha256:hash,bytes:b.byteLength,independentAliasAdvance:originalAdvance,rendering,userAgent:navigator.userAgent};});
 const actual=await page.evaluate(()=>{
  const paper=document.querySelector<HTMLElement>('#paper')!,scale=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a,styles=[];
  for(const style of ['normal','bold','italic','bold italic']){const span=document.createElement('span');span.style.cssText=`position:absolute;left:0;top:0;font:${style} 16px "Courier Prime";white-space:pre`;span.textContent='MMMMMMMMMM';paper.append(span);const css=getComputedStyle(span),ctx=document.createElement('canvas').getContext('2d')!;ctx.font=`${style} 16px "Courier Prime"`;ctx.textRendering=css.textRendering.toLowerCase()==='geometricprecision'?'geometricPrecision':'auto';styles.push({style,textRendering:css.textRendering,domAdvance:span.getBoundingClientRect().width/scale,canvasAdvance:ctx.measureText(span.textContent).width,ascent:ctx.measureText("Mg").fontBoundingBoxAscent,descent:ctx.measureText("Mg").fontBoundingBoxDescent});span.remove();}return styles;
 });
 console.log('B17_FONT_METRICS',JSON.stringify({browserName,before,ready,...bytes,actual}));
 for(const style of actual){expect(style.textRendering.toLowerCase()).toBe('geometricprecision');expect(style.domAdvance).toBeCloseTo(95.9375,3);expect(style.canvasAdvance).toBeCloseTo(95.9375,3);}
 expect(bytes.sha256).toBe('72f793376f8e2841656bf21d77a5de010f2929bd6956a22ee848ad0c7eb978af');
});
