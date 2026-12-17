import { test, expect } from './helpers/platform-test';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const id=(n:number)=>`a2000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
for(const profile of ['classic','compact','hybrid'])test(`continued roles use original bold 12 pt with safe real screen/PDF space: ${profile}`,async({page,nativeApp},info)=>{
 test.setTimeout(240000);await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 page.on('dialog',d=>d.accept());
 for(const name of ['MIRA','RADIOSPRECHERIN AUS DEM NÖRDLICHEN STUDIO FÜR DIE VOLLSTÄNDIGEN MEHRZEILIGEN SONDERMELDUNGEN AM FRÜHEN MORGEN UND AM SPÄTEN ABEND']){
  const fixture={format:'stromscript',version:2,project:{layout:{profile}},blocks:[
   {id:id(1),kind:0,runs:[['INT. SYNTHETISCHES STUDIO – TAG',false,false]]},
   {id:id(2),kind:2,role:id(20),runs:[[name,false,false]]},
   {id:id(3),kind:4,runs:[['mit Nachdruck',false,false]]},
   {id:id(4),kind:3,runs:[['Weitere Nachrichten über die Ermittlungen. '.repeat(220),false,false]]},
   {id:id(5),kind:2,role:id(21),runs:[['ERZÄHLER',false,false]]},
   {id:id(6),kind:3,runs:[['Die Durchsage endet.',false,false]]}]};
  // Hybrid is legacy-only. Import a real native old-project profile, never
  // enable or select its disabled option through the normal product menu.
  await page.locator('#file').setInputFiles({name:'FORTSETZUNG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('#profile')).toHaveValue(profile);
  let originalGeometry:any;
  for(const zoom of [125,150]){
   await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
   await expect(page.locator('.page-continuation').first()).toBeAttached();await page.evaluate(()=>document.fonts.ready);
   const state=await page.evaluate(()=>{
    const paper=document.querySelector<HTMLElement>('#paper')!,base=paper.getBoundingClientRect();
    const scale=Number(getComputedStyle(document.documentElement).getPropertyValue('--view-zoom'))||1,step=297*96/25.4+22;
    const ordinary=document.querySelector<HTMLElement>('.tiptap p[data-kind="2"]')!,css=getComputedStyle(ordinary);
    const runs:any[]=[],headings:any[]=[];
    for(const label of document.querySelectorAll<HTMLElement>('.page-continuation')){
     const box=label.getBoundingClientRect(),style=getComputedStyle(label),page=Math.floor((box.top-base.top)/scale/step);
     headings.push({size:style.fontSize,weight:style.fontWeight,family:style.fontFamily.split(',')[0].trim(),color:style.color,
      deltaX:(box.left-ordinary.getBoundingClientRect().left)/scale,top:((box.top-base.top)/scale-page*step)*.75,height:box.height/scale*.75});
     for(const line of label.querySelectorAll<HTMLElement>('.continuation-role-line')){
      const marker=document.createElement('i');marker.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';line.append(marker);
      const point=marker.getBoundingClientRect();runs.push({text:line.textContent,x:(line.getBoundingClientRect().left-base.left)/scale*.75,y:((point.top-base.top)/scale-page*step)*.75,page});marker.remove();
     }
    }
    return {runs,pages:Number(paper.dataset.pages),headings,ordinary:{size:css.fontSize,weight:css.fontWeight,family:css.fontFamily.split(',')[0].trim(),color:css.color},
     takes:[...document.querySelectorAll('.tiptap p[data-kind="2"]')].map(el=>el.getAttribute('data-take')),
     authors:[...document.querySelectorAll('.tiptap>p')].map(el=>({id:el.getAttribute('id'),role:el.getAttribute('role'),kind:el.getAttribute('data-kind'),text:el.textContent}))};
   });
   expect(state.pages).toBeGreaterThan(2);expect(state.runs.length).toBeGreaterThan(0);expect(state.takes).toEqual(['1','2']);
   expect(state.authors.map(b=>b.text)).toEqual(fixture.blocks.map(b=>b.runs[0][0]));
   for(const heading of state.headings){expect(heading).toMatchObject(state.ordinary);expect(heading.size).toBe('16px');expect(heading.weight).toBe('700');expect(Math.abs(heading.deltaX)).toBeLessThan(.05);expect(heading.top).toBeGreaterThan(48);}
   if(name.length>40)expect(state.headings.some(h=>h.height>12)).toBe(true);
   const normalized={pages:state.pages,runs:state.runs.map(r=>({...r,x:Math.round(r.x*10)/10,y:Math.round(r.y*10)/10}))};
   if(originalGeometry)expect(normalized).toEqual(originalGeometry);else originalGeometry=normalized;
   const folder=info.outputPath(`${name.length}-${profile}-${zoom}`),metadata=folder+'.json',pdf=resolve(folder+'.pdf');writeFileSync(metadata,JSON.stringify(state));
   nativeApp?.dialogs([pdf]);const pending=nativeApp?undefined:page.waitForEvent('download');await page.locator('#pdf').click();
   if(nativeApp)await expect.poll(()=>existsSync(pdf)).toBe(true);else await(await pending!).saveAs(pdf);
   const checked=spawnSync(process.env.PYTHON??'python',['../ci/b17/continuation-pdf.py',metadata,pdf],{encoding:'utf8'});expect(checked.status,checked.stdout+checked.stderr).toBe(0);
   if(zoom===150){await page.locator('.page-continuation').first().scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath(`continued-${profile}-${name.length}.png`)});}
  }
  // Derived pagination and both exports must never add an Undo step. The
  // fresh native import has no author edit; Undo cannot remove/change its text.
  await page.locator('.tiptap').click();await page.keyboard.press('Control+z');
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText(name);
 }
});
