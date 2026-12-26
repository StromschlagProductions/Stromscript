import {test,expect,type Page} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';

/** Reported 25.12.2026: "ständig was neu aufgebaut". A control that is replaced
 * by an equal one while the pointer goes down loses the click. This audit opens
 * every area and window, lets saving, syncing, page and runtime work happen, and
 * names each control that was exchanged although nothing about it changed.
 * Synthetic data only. */
test.describe.configure({timeout:600_000});
const id=(n:number)=>`97000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({...workshopFixture(),project:{ideas:[
 {id:id(1),text:'Der Funk kennt ihren Namen.',category:'handlung',plan:{at:.4},modelRole:{model:'save-cat',landmark:'catalyst',name:'Catalyst'}},
 {id:id(2),text:'Das Nebelhorn setzt aus.',category:'klang',plan:{at:.41}},{id:id(3),text:'Wer hat die Tür geöffnet?'}],
 forgePlan:{targetSeconds:3600,modelLibrary:{format:'stromscript.narrative-library',version:1,id:id(90),preferences:{modelId:'save-cat',visible:true,basis:{kind:'target',seconds:3600}}}}}});
async function start(page:Page){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect((await(await page.request.get('build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
 if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();
 await page.locator('#file').setInputFiles({name:'SYNTHETISCH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
/** Records exchanged controls from now on. */
async function watch(page:Page){await page.evaluate(()=>{
 const w=window as any,controls='button,a[href],input,select,textarea,summary,[role=button],[role=option],[role=tab],[role=menuitem],[role=treeitem],[role=row],[role=listitem]';
 w.auditStop?.();
 const name=(el:Element)=>{const own=el.id?'#'+el.id:el.tagName.toLowerCase()+[...el.classList].map(c=>'.'+c).join('');let up=el.parentElement,where='';while(up&&!where){if(up.id)where='#'+up.id;else if(up.classList.length&&up!==document.body&&!where)where='.'+up.classList[0]+(up.closest('[id]')?' in #'+up.closest('[id]')!.id:'');up=up.parentElement;}return where+' > '+own;};
 const face=(el:Element)=>name(el)+'|'+(el.getAttribute('aria-label')??'')+'|'+(el.textContent??'').trim();
 const visible=(el:Element)=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0;};
 const before=new Map([...document.querySelectorAll(controls)].filter(visible).map(el=>[el,face(el)]));
 // WebKit also drops the click when only the pressed label is written again.
 const labels=new Map<string,number>();
 const observer=new MutationObserver(records=>{for(const r of records){const el=(r.target as Element).closest?.(controls);if(!el||!before.has(el)||!r.removedNodes.length)continue;const text=(nodes:NodeList)=>[...nodes].map(n=>n.textContent).join('');if(text(r.removedNodes)===text(r.addedNodes)&&text(r.addedNodes)){const n=name(el)+' [Beschriftung]';labels.set(n,(labels.get(n)??0)+1);}}});
 observer.observe(document.body,{childList:true,subtree:true});w.auditStop=()=>observer.disconnect();
 w.auditEnd=()=>{observer.disconnect();const now=new Map<string,Element[]>();for(const el of document.querySelectorAll(controls))if(!before.has(el)){const f=face(el);now.set(f,[...now.get(f)??[],el]);}
  const lost=new Map<string,number>();for(const [el,f]of before)if(!el.isConnected&&now.has(f)){const n=f.split('|')[0];lost.set(n,(lost.get(n)??0)+1);}
  return [...lost,...labels].map(([n,count])=>`${n} (${count})`);};
});}
const ended=(page:Page)=>page.evaluate(()=>(window as any).auditEnd() as string[]);
const stimuli:Record<string,(page:Page)=>Promise<unknown>>={
 Ruhe:page=>page.waitForTimeout(2300),
 Meldungen:page=>page.evaluate(()=>{for(const type of ['strom-drive-status','focus','online'])window.dispatchEvent(new Event(type));document.dispatchEvent(new Event('visibilitychange'));}).then(()=>page.waitForTimeout(900)),
 // The text typed a moment ago is saved, paginated, timed and counted.
 'Text gespeichert':page=>page.evaluate(()=>{const e=(document.querySelector('.tiptap') as any).editor;let at=0;e.state.doc.descendants((n:any,p:number)=>{if(n.isTextblock&&n.attrs.kind===3)at=p+1+n.content.size;});e.view.dispatch(e.state.tr.insertText(' ja',at));}).then(()=>page.waitForTimeout(2200)),
};
async function audit(page:Page,place:string,found:string[],only?:string[]){
 for(const [name,run]of Object.entries(stimuli)){if(only&&!only.includes(name))continue;await watch(page);await run(page);for(const item of await ended(page)){
  // New text moves the bars, so they are drawn anew; pointer-hold.ts lets a
  // press on one finish first, which the click test below proves.
  if(name==='Text gespeichert'&&/^\.timeline-(bars|table) /.test(item))continue;
  found.push(`${place} · ${name} · ${item}`);}}
}
const areas:[number,string][]=[[0,'Skript'],[6,'Story Forge'],[1,'Rollen & Besetzung'],[4,'Castingtexte'],[5,'Unterlagen & Berichte'],[7,'Idea Lab']];

test('no area exchanges its controls by itself',async({page})=>{
 test.skip(!!test.info().config.metadata.scriptToolsBuilt,'The complete audit runs on the source build in both engines.');
 await start(page);await page.setViewportSize({width:1600,height:1000});const found:string[]=[];
 for(const [section,title]of areas){
  await page.locator('#workshop-section-'+section).click();await page.waitForTimeout(1200);
  if(section===6){const toggle=page.getByRole('button',{name:'Modellzuordnung'});if(await toggle.getAttribute('aria-pressed')==='false')await toggle.click();const graphic=page.locator('.forge-compact-toggle');if(await graphic.getAttribute('aria-pressed')!=='true')await graphic.click();await page.locator('.forge .idea .idea-text').first().click();await page.waitForTimeout(500);}
  await audit(page,title,found);
  if(section===0){for(const tab of await page.locator('[id^=side-tab-]').all()){if(!await tab.isVisible())continue;await tab.click();await page.waitForTimeout(400);await audit(page,'Skript/'+await tab.textContent(),found);}}
  // Timeline with a selected scene, planning point and figures; the grouped pool.
  if(section===6){
   await page.locator('.timeline-bar').first().click();await page.locator('.plan-point').first().click();
   await page.evaluate(()=>document.querySelectorAll<HTMLDetailsElement>('.forge details').forEach(d=>{d.open=true;}));await page.waitForTimeout(500);await audit(page,title+' (geöffnet)',found,['Ruhe','Meldungen']);
  }
  if(section===0){
   for(const view of ['Skript und Notizen','Nur Notizen','Nur Skript']){await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemradio',{name:view,exact:true}).click();await page.waitForTimeout(400);await audit(page,'Skript/'+view,found);}
   await page.locator('#side-tab-plan').click();await page.getByRole('button',{name:'Nach Modellstationen',exact:true}).click();await page.waitForTimeout(400);await audit(page,'Skript/Ideenpool nach Stationen',found);await page.getByRole('button',{name:'Nach Modellstationen',exact:true}).click();
   await page.locator('#page-overview-toggle').click();await expect(page.locator('[data-ready=true]').first()).toBeVisible({timeout:60_000});await audit(page,'Seitenübersicht',found,['Ruhe','Meldungen']);await page.locator('#page-overview-toggle').click();
  }
  if(section===5||section===1){const tabs=page.locator('#workshop-content [role=tab]');for(let i=0;i<await tabs.count();i++){await tabs.nth(i).click();await page.waitForTimeout(500);await audit(page,title+'/'+await tabs.nth(i).textContent(),found);}}
 }
 expect(found).toEqual([]);
});

test('a click arrives although typed text is being saved, timed and counted meanwhile',async({page})=>{
 await start(page);await page.setViewportSize({width:1600,height:1000});
 const press=async(target:import('@playwright/test').Locator)=>{const box=(await target.boundingBox())!;await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await stimuli['Text gespeichert'](page);
  // Nothing may slide away from under the pressed pointer either.
  const now=await target.boundingBox();expect(now&&{x:Math.round(now.x),y:Math.round(now.y)}).toEqual({x:Math.round(box.x),y:Math.round(box.y)});await page.mouse.up();};
 await page.locator('#side-tab-roles').click();const solo=page.locator('.solo-s').first();await press(solo);await expect(solo).toHaveAttribute('aria-pressed','true');await solo.click();
 await page.evaluate(()=>(document.querySelector('.tiptap') as any).editor.commands.focus());
 await page.locator('#workshop-section-6').click();const graphic=page.locator('.forge-compact-toggle');if(await graphic.getAttribute('aria-pressed')!=='true')await graphic.click();
 const bar=page.locator('.timeline-bar').nth(1);await bar.scrollIntoViewIfNeeded();const scene=await bar.getAttribute('data-scene-id');await press(bar);await expect(page.locator('.scene-timeline')).toHaveAttribute('data-selected-scene',scene!);
 await page.locator('.forge .idea .idea-text').first().click();await press(page.locator('.idea-action-station'));await expect(page.getByLabel('Modellstation',{exact:true})).toBeVisible();await page.keyboard.press('Escape');
 await press(page.locator('#document-tabs button[aria-label$="schließen"]').first());await expect(page.locator('dialog[open]').or(page.locator('.workspace-start:visible')).first()).toBeVisible();
});

test('no window exchanges its controls by itself',async({page})=>{
 test.skip(!!test.info().config.metadata.scriptToolsBuilt,'The complete audit runs on the source build in both engines.');
 await start(page);await page.setViewportSize({width:1600,height:1000});const found:string[]=[];
 for(const id of ['find-replace','find-errors','dialog-doctor','spelling-settings-open','format-colors','page-settings','cover-editor-open','runtime-model-comparison','typewriter-settings-open','program-help-open','release-history-open','about-stromscript','offline-check','font-import','local-backups','drive-documents','menu-pdf','preview','print','save-as','open']){
  const opened=await page.evaluate(id=>{const b=document.getElementById(id) as HTMLButtonElement|null;if(!b||b.disabled)return false;b.click();return true;},id);if(!opened){found.push('nicht geöffnet: '+id);continue;}
  await page.waitForTimeout(1200);if(id==='find-replace')await page.getByLabel('Suchen nach',{exact:true}).fill('e');await page.waitForTimeout(400);await audit(page,'Fenster '+id,found);
  for(let i=0;i<3&&await page.locator('dialog[open]').count();i++){await page.keyboard.press('Escape');await page.waitForTimeout(150);}
  await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>(d as HTMLDialogElement).close()));
 }
 for(const menu of await page.locator('header nav > details > summary').all()){const name=await menu.textContent();await menu.click();await page.waitForTimeout(200);await audit(page,'Menü '+name,found);await page.keyboard.press('Escape');}
 expect(found).toEqual([]);
});
