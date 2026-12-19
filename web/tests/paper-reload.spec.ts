import UPNGModule from "@pdf-lib/upng";
const UPNG=(UPNGModule as any).default??UPNGModule;
import {test,expect} from './helpers/platform-test';
import {writingFixture} from './helpers/writing';
import {mkdirSync,writeFileSync} from 'node:fs';

// Diagnostic harness only, never part of the application/product source.
// Original assertions and time limits below remain unchanged.
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  const w=window as any;w.paperSetupProbe={zoomChanges:[],states:[]};
  document.addEventListener('change',e=>{if((e.target as HTMLElement)?.id==='zoom')w.paperSetupProbe.zoomChanges.push({at:performance.now(),value:(e.target as HTMLSelectElement).value});},true);
  new MutationObserver(records=>{for(const r of records){const el=r.target as HTMLElement;if(el.id==='paper'&&r.attributeName==='data-pagination')w.paperSetupProbe.states.push({at:performance.now(),value:el.dataset.pagination});}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-pagination']});
 });
});
test.afterEach(async({page},info)=>{
 if(info.status===info.expectedStatus)return;
 const atFailure=await page.evaluate(()=>(window as any).paperSetupProbe);
 const start=Date.now();let eventuallyReady=false;
 try{await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});eventuallyReady=true;}catch{}
 const after=await page.evaluate(()=>(window as any).paperSetupProbe);
 writeFileSync(info.outputPath('setup-failure-observation.json'),JSON.stringify({source:process.env.STROM_PAPER_EXPECT_COMMIT,atFailure,eventuallyReady,observationAfterFailureMs:Date.now()-start,after},null,2));
 await page.screenshot({path:info.outputPath('setup-after-failure.png')});
});

for(const zoom of [125,150])test(`reload keeps visible restored script on opaque white paper before initial pagination at ${zoom} percent`,async({page,nativeApp},info)=>{
 test.setTimeout(120000);
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_PAPER_EXPECT_COMMIT){const identity=await page.evaluate(()=>fetch('build-info.json',{cache:'no-store'}).then(r=>r.json()));expect(identity.sourceCommit).toBe(process.env.STROM_PAPER_EXPECT_COMMIT);await expect(page.locator('script[type=module][src]')).toHaveAttribute('src',identity.entry);}
 await page.locator('#file').setInputFiles({name:'SYNTH-PAPIERSTART.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
 await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' STARTPROBE');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const before=await page.locator('.tiptap').innerText();
 await page.addInitScript(()=>{
  const w=window as any;w.paperReload={frames:[],complete:false};
  function frame(){
   const paper=document.querySelector<HTMLElement>('#paper'),main=document.querySelector<HTMLElement>('main'),text=document.querySelector<HTMLElement>('.tiptap');
   if(paper&&main&&text&&document.body.dataset.workspace!=='empty'&&(text.textContent?.length??0)>1000){
    const p=paper.getBoundingClientRect(),m=main.getBoundingClientRect(),x=Math.max(p.left,m.left)+8,y=Math.max(m.top,p.top)+Math.min(100,m.height/2);
    if(p.right>x&&p.bottom>y){
     const white=(e:Element)=>{const s=getComputedStyle(e);return s.backgroundColor==='rgb(255, 255, 255)'&&Number(s.opacity)===1;};
     const covered=white(paper)||[...paper.querySelectorAll('.page-surface')].some(s=>{const r=s.getBoundingClientRect();return r.left<=x&&r.right>x&&r.top<=y&&r.bottom>y&&white(s);});
     w.paperReload.frames.push({at:performance.now(),x,y,pending:paper.dataset.pagination,pages:Number(paper.dataset.pages??0),scroll:main.scrollTop,opaqueWhite:covered,paperHeight:p.height});
     if(paper.dataset.pagination==='ready'){w.paperReload.complete=true;return;}
    }
   }
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 });
 await page.reload();
 if(process.env.STROM_PAPER_SHOTS){
  await page.waitForFunction(()=>(window as any).paperReload?.frames.some((f:any)=>f.pending==='pending'));
  const phase=await page.evaluate(()=>({pending:document.querySelector<HTMLElement>('#paper')!.dataset.pagination,paperLeft:document.querySelector('#paper')!.getBoundingClientRect().left,mainLeft:document.querySelector('main')!.getBoundingClientRect().left,mainTop:document.querySelector('main')!.getBoundingClientRect().top,frame:(window as any).paperReload.frames.at(-1),dpr:devicePixelRatio}));
  mkdirSync(process.env.STROM_PAPER_SHOTS,{recursive:true});
  const bytes=await page.screenshot({path:process.env.STROM_PAPER_SHOTS+`/initial-${nativeApp?'Windows':info.project.name}-${zoom}.png`});
  const after=await page.evaluate(()=>({pending:document.querySelector<HTMLElement>('#paper')!.dataset.pagination,paperLeft:document.querySelector('#paper')!.getBoundingClientRect().left,mainLeft:document.querySelector('main')!.getBoundingClientRect().left,mainTop:document.querySelector('main')!.getBoundingClientRect().top}));
  // Initial centering may move the sheet between a RAF sample and capture.
  // Probe the real margin inside BOTH measured positions, not stale coordinates.
  const x=Math.max(phase.paperLeft,phase.mainLeft,after.paperLeft,after.mainLeft)+8,y=Math.max(phase.mainTop,after.mainTop)+100;
  const decoded=UPNG.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),rgba=new Uint8Array(UPNG.toRGBA8(decoded)[0]),at=(Math.floor(y*phase.dpr)*decoded.width+Math.floor(x*phase.dpr))*4;
  writeFileSync(info.outputPath('initial-capture.json'),JSON.stringify({before:phase,after,x,y,pixel:[...rgba.slice(at,at+3)]},null,2));
  console.log('PAPER_PIXEL_CAPTURE',JSON.stringify({zoom,before:phase,after,x,y,pixel:[...rgba.slice(at,at+3)]}));
  expect([...rgba.slice(at,at+3)],'Actual screenshot paper margin must be white').toEqual([255,255,255]);
 }
 await expect.poll(()=>page.evaluate(()=>(window as any).paperReload?.complete),{timeout:60000}).toBe(true);
 const capture=await page.evaluate(()=>(window as any).paperReload);mkdirSync(info.outputDir,{recursive:true});writeFileSync(info.outputPath('startup-frames.json'),JSON.stringify(capture,null,2));
 console.log('PAPER_RELOAD_FRAMES',JSON.stringify({platform:nativeApp?'Windows':info.project.name,zoom,frames:capture.frames.length,pending:capture.frames.filter((f:any)=>f.pending!=='ready').length,bad:capture.frames.filter((f:any)=>f.pending!=='ready'&&!f.opaqueWhite)}));
 expect(capture.frames.length).toBeGreaterThan(0);expect(capture.frames.filter((f:any)=>f.pending!=='ready').length,'Must inspect the initial incomplete layout, not only its final appearance').toBeGreaterThan(0);
 expect(capture.frames.filter((f:any)=>f.pending!=='ready'&&!f.opaqueWhite),'Every visible startup frame needs white paper, including restored positions below page one').toEqual([]);
 expect(await page.locator('.tiptap').innerText()).toBe(before);
 await expect(page.locator('#paper')).not.toHaveAttribute('data-paper','preparing');
 // The final actual gap must stay dark: the fallback must not fill real page gaps.
 const gap=await page.evaluate(()=>{const paper=document.querySelector<HTMLElement>('#paper')!,surfaces=paper.querySelectorAll<HTMLElement>('.page-surface');return{count:surfaces.length,background:getComputedStyle(paper).backgroundColor,gap:surfaces[1].offsetTop-surfaces[0].offsetTop-surfaces[0].offsetHeight};});
 expect(gap.count).toBeGreaterThan(200);expect(gap.background).toBe('rgba(0, 0, 0, 0)');expect(gap.gap).toBeGreaterThan(20);
 if(process.env.STROM_PAPER_SHOTS){mkdirSync(process.env.STROM_PAPER_SHOTS,{recursive:true});await page.screenshot({path:process.env.STROM_PAPER_SHOTS+`/reload-${nativeApp?'Windows':info.project.name}-${zoom}.png`});}
 await page.evaluate(()=>{const w=window as any;w.paperMarkerChanges=[];new MutationObserver(records=>w.paperMarkerChanges.push(...records.map(r=>r.attributeName))).observe(document.querySelector('#paper')!,{attributes:true,attributeFilter:['data-paper']});});
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' WEITER');await page.keyboard.press('Control+z');expect(await page.locator('.tiptap').innerText()).toBe(before);expect(await page.evaluate(()=>(window as any).paperMarkerChanges)).toEqual([]);
});
