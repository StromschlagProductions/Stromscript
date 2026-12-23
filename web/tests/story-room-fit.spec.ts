import {showForge} from './helpers/forge-ui';
import {test,expect,nativeHostFor} from './helpers/platform-test';
import {timelineContext} from '../src/timeline/axis';
import {analyze} from '../../shared/runtime-analysis/index.js';
import {storyAnalysisFixture,storyId} from './helpers/story-room-fixture';
import {mkdirSync,writeFileSync} from 'node:fs';
import type {Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';

async function size(page:Page,width:number,height=1000){
 const native=nativeHostFor(page);if(!native){await page.setViewportSize({width,height});return;}
 width=Math.max(width,900);const r=spawnSync('python',['tests/helpers/navigation-window.py',String(native.pid),'resize',String(width),String(height)],{encoding:'utf8'});expect(r.status,r.stdout+r.stderr).toBe(0);await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(width);
}
async function start(page:Page){
 await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));await size(page,1600);await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_FIT_BUILT){await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});await page.context().setOffline(true);}
 const f=storyAnalysisFixture();f.blocks=[{id:storyId(501),kind:0,runs:[['INT. SYNTHETISCHE PROBE – TAG',false,false]]},{id:storyId(502),kind:7,runs:[['Musik [Dauer: 3600 s] [solo]',false,false]]},{id:storyId(503),kind:0,runs:[['EXT. SYNTHETISCHES FINALE – NACHT',false,false]]},{id:storyId(504),kind:7,runs:[['Musik [Dauer: 3684 s] [solo]',false,false]]}];
 await page.locator('#file').setInputFiles({name:'ZEITGRAFIK.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(f))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await showForge(page,true);await expect(page.locator('.timeline-total')).toHaveText('Geschätzte Spielzeit · 121 Min. 24 Sek.');await page.evaluate(()=>document.fonts.ready);
}
async function capture(page:Page,name:string,engine:string){
 if(!process.env.STROM_FIT_SHOTS)return;
 mkdirSync(process.env.STROM_FIT_SHOTS,{recursive:true});
 const path=`${process.env.STROM_FIT_SHOTS}/${name}-${engine}`;
 const native=nativeHostFor(page),viewport=page.viewportSize();
 if(!native&&viewport){const box=await page.locator('.scene-timeline').boundingBox();await page.setViewportSize({width:viewport.width,height:Math.max(viewport.height,Math.ceil(box!.height+220))});}
 await page.locator('#workshop-content').evaluate(el=>el.scrollTop=0);
 await page.locator('.scene-timeline').screenshot({path:path+'.png'});
 if(native){
   for(const edge of ['top','bottom']){
     await page.locator('#workshop-content').evaluate((el,edge)=>{el.scrollTop=edge==='top'?0:el.scrollHeight;},edge);
     const r=spawnSync('python',['tests/helpers/navigation-window.py',String(native.pid),'shot',path+`-${edge}-OS.png`],{encoding:'utf8',timeout:15000});expect(r.status,r.stdout+r.stderr).toBe(0);writeFileSync(path+`-${edge}-window.json`,r.stdout);
   }
 }
 if(!native&&viewport)await page.setViewportSize(viewport);
 await page.locator('#workshop-content').evaluate(el=>el.scrollTop=0);
}
async function fitted(page:Page){
 await expect.poll(()=>page.locator('.timeline-chart-scroll').evaluate(el=>Math.max(el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight))).toBeLessThanOrEqual(1);
 const data=await page.locator('.timeline-plot').evaluate(plot=>{
  const box=plot.getBoundingClientRect(),labels=[...plot.querySelectorAll<HTMLElement>('.narrative-phase')];
  return {aligned:['.narrative-phases','.timeline-axis','.timeline-bars'].every(s=>{const r=plot.querySelector(s)!.getBoundingClientRect();return Math.abs(r.left-box.left)<1&&Math.abs(r.width-box.width)<1;}),fonts:labels.map(el=>getComputedStyle(el).fontSize),heights:labels.map(el=>el.getBoundingClientRect().height),words:labels.flatMap(el=>{const b=el.getBoundingClientRect(),walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out:any[]=[];while(walk.nextNode())for(const w of walk.currentNode.textContent!.matchAll(/\S+/gu)){const r=document.createRange();r.setStart(walk.currentNode,w.index!);r.setEnd(walk.currentNode,w.index!+w[0].length);const c=r.getBoundingClientRect();out.push({text:w[0],parts:r.getClientRects().length,left:c.left-b.left,right:b.right-c.right,top:c.top-b.top,bottom:b.bottom-c.bottom});}return out;})};
 });expect(data.aligned).toBe(true);expect(new Set(data.fonts).size).toBe(1);expect(Math.min(...data.fonts.map(parseFloat))).toBeGreaterThanOrEqual(10);expect(Math.max(...data.heights)-Math.min(...data.heights)).toBeLessThan(1);
 for(const w of data.words){expect(w.parts,w.text).toBe(1);for(const n of [w.left,w.right,w.top,w.bottom])expect(n,w.text).toBeGreaterThanOrEqual(0);}
 return data;
}
test('exact domain, round intermediate ticks and unlimited material duration',()=>{
 const analysis=analyze(storyAnalysisFixture());for(const seconds of [7286,92*60,131*60,300*60]){const runtime={status:'ready',documentId:'synthetic',contentRevision:1,analysis:{...analysis,total:{...analysis.total,estimate:seconds}},sceneNames:{}} as const;const c=timelineContext(runtime,{kind:'estimate'});expect(c.axis.endSeconds).toBe(seconds);expect(c.axis.ticks.at(-1)?.percent).toBe(100);const goal=timelineContext(runtime,{kind:'target',seconds:600});expect(goal.axis.endSeconds).toBe(Math.max(seconds,600));expect(goal.timeBasis.seconds).toBe(600);}
});
test('all phases fit, exact final tick stays readable and portraits stay separate at 125/150',async({page},info)=>{
 await start(page);const before=await page.locator('.tiptap').evaluate(el=>(el as any).editor.getJSON());const records:any[]=[];
 for(const width of nativeHostFor(page)?[1600,900]:[1600,900,420])for(const zoom of [125,150]){
  await size(page,1600);await page.locator('#zoom').selectOption(String(zoom));await size(page,width);
  for(const model of ['hero','save-cat','three-act','circle','custom']){await page.getByLabel('Erzählmodell',{exact:true}).selectOption(model);if(model==='hero')await expect(page.locator('.narrative-phase')).toHaveCount(12);records.push({width,zoom,model,...await fitted(page)});if(model==='hero')await capture(page,`Heldenreise-${width}-z${zoom}`,info.project.name);}
  /* Hörspieltempo: explicit music durations 3600 s + 3684 s, no extra gaps. */await expect(page.locator('.timeline-plot')).toHaveAttribute('data-axis-end','7284');await expect(page.locator('.timeline-axis span').last()).toContainText('121:24');
  expect(await page.locator('.timeline-axis').evaluate(el=>{const ticks=[...el.querySelectorAll<HTMLElement>('span')].filter(e=>!e.hidden),boxes=ticks.map(e=>e.getBoundingClientRect());return boxes.every((b,i)=>i===0||b.left>=boxes[i-1].right+1);})).toBe(true);
  expect(await page.locator('.story-portraits').evaluate(el=>{const r=el.getBoundingClientRect(),plot=document.querySelector('.timeline-chart-scroll')!.getBoundingClientRect(),img=el.querySelector('img')!;return {above:r.bottom<=plot.top,imageOpacity:getComputedStyle(img).opacity,namesOpacity:getComputedStyle(el.querySelector('figcaption')!).opacity,masked:getComputedStyle(img).maskImage!=='none'};})).toEqual({above:true,imageOpacity:'0.5',namesOpacity:'1',masked:false});
 }
 await size(page,1600);await page.getByLabel('Erzählmodell',{exact:true}).selectOption('hero');await page.getByLabel('Modell-Zeitbasis',{exact:true}).selectOption('target');await page.getByLabel('Zielspielzeit in Minuten',{exact:true}).fill('60');await page.getByLabel('Zielspielzeit in Minuten',{exact:true}).press('Tab');await expect(page.locator('.timeline-ends')).toContainText('Zielzeit 60:00 · Geschätztes Szenenende 121:24');await fitted(page);await capture(page,'Zielzeit-ueberschritten',info.project.name);
 await page.getByLabel('Zielspielzeit in Minuten',{exact:true}).fill('180');await page.getByLabel('Zielspielzeit in Minuten',{exact:true}).press('Tab');await expect(page.locator('.timeline-plot')).toHaveAttribute('data-axis-end','10800');await fitted(page);await capture(page,'Zielzeit-180',info.project.name);
 const after=await page.locator('.tiptap').evaluate(el=>(el as any).editor.getJSON()),library=after.attrs.native.project.forgePlan.modelLibrary;expect(library).toMatchObject({format:'stromscript.narrative-library',version:1,preferences:{modelId:'hero',basis:{kind:'target',seconds:10800}}});expect(library.id).toMatch(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i);const expected=structuredClone(before);expected.attrs.native.project.forgePlan={...expected.attrs.native.project.forgePlan,modelLibrary:library};expect(after).toEqual(expected);writeFileSync(info.outputPath('fit-measurements.json'),JSON.stringify(records,null,2));
});
