import { chooseUiScale } from './helpers/ui-scale';
import { writingDevice } from "../writing-device";
import {notesView,noteAction,ideaContext} from './helpers/forge-ui';
import {test,expect,type Page,type Locator} from '@playwright/test';
const id=(n:number)=>`03300000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:7},blocks:[
 {id:id(1),kind:0,runs:[['SYNTHETISCHES STUDIO',false,false]]},
 {id:id(2),kind:3,runs:[['DIALOG DAVOR BLEIBT REGULÄRER SKRIPTTEXT.',false,false]]},
 {id:id(3),kind:3,runs:[['DIALOG DANACH BLEIBT REGULÄRER SKRIPTTEXT.',false,false]]}],
 project:{ideas:[{id:id(10),text:'SYNTHETISCHE NOTIZ\nZweite Zeile.',futureIdea:{keep:17},plan:{at:.2}}],forgePlan:{targetSeconds:3600},futureProject:{keep:11}}});
async function project(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project);}
async function body(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().content);}
// Inline spelling decorations and native selections may split a phrase across
// text nodes. Resolve the visible text instead of assuming one firstChild.
async function ideaTextRange(field:Locator,word:string,select=false){return field.evaluate((el,{word,select})=>{
 const start=el.textContent!.indexOf(word),end=start+word.length;
 if(start<0)throw Error(`Synthetic target missing: ${word}`);
 const range=document.createRange(),walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 let offset=0,begun=false;
 for(let node=walk.nextNode();node;node=walk.nextNode()){
  const next=offset+node.textContent!.length;
  if(!begun&&start>=offset&&start<next){range.setStart(node,start-offset);begun=true;}
  if(begun&&end<=next){
   range.setEnd(node,end-offset);if(range.toString()!==word)throw Error('Synthetic text range mismatch');
   if(select){getSelection()!.removeAllRanges();getSelection()!.addRange(range);}
   const r=range.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};
  }
  offset=next;
 }
 throw Error(`Synthetic target incomplete: ${word}`);
},{word,select});}
// The document geometry is measured from the paper origin. Focusing a field
// may legitimately pan a wide sheet horizontally in a small viewport; that
// translation must not masquerade as changed margins or line geometry.
async function geometry(page:Page){return page.locator('#paper').evaluate(root=>{const origin=root.getBoundingClientRect();return [...root.querySelectorAll('.tiptap>p')].map(el=>{const r=el.getBoundingClientRect();return{x:r.x-origin.x,y:r.y-origin.y,width:r.width,height:r.height};});});}
async function pagePlan(page:Page){return page.locator('#paper').evaluate((el:HTMLElement)=>({pages:el.dataset.pages,breaks:el.dataset.breaks}));}

async function start(page:Page,data:any=fixture()){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-SKRIPTNOTIZEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('.tiptap>p')).toHaveCount(data.blocks.length);
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
}
async function direct(page:Page){
 await page.locator('.tiptap>p').first().click();await page.keyboard.press('Home');
 const target=page.locator('.tiptap>p').nth(2),rect=await target.boundingBox();if(!rect)throw Error('Missing target');
 await page.mouse.click(rect.x+3,rect.y+Math.min(10,rect.height/2),{button:'right'});
 await page.getByRole('menuitem',{name:'Skriptnotiz hinzufügen …',exact:true}).click();
 const created=(await project(page)).scriptNotes.items.at(-1).ideaId;const field=page.locator(`.script-note[data-idea-id="${created}"] .script-note-text`);await expect(field).toBeFocused();return field;
}
test('script note is created at actual right-click location, stays one shared idea and never becomes script text',async({page},info)=>{
 await start(page);const before=await body(page),field=await direct(page);
 const data=await project(page),note=data.scriptNotes.items[0];expect(note.position).toBe(before[0].content[0].text.length+2+before[1].content[0].text.length+2);
 await field.fill('NEUE SYNTHETISCHE SKRIPTNOTIZ.\nVollständig bearbeitbar.');await field.press('Tab');
 await expect.poll(async()=>(await project(page)).ideas.find((e:any)=>e.id===note.ideaId)?.text).toBe('NEUE SYNTHETISCHE SKRIPTNOTIZ.\nVollständig bearbeitbar.');expect(await body(page)).toEqual(before);
 await page.locator('#side-tab-plan').click();const entry=page.locator(`.idea[data-idea-id="${note.ideaId}"] .idea-text`);await expect(entry).toContainText('NEUE SYNTHETISCHE SKRIPTNOTIZ.');
 await entry.click();await page.keyboard.press('End');await page.keyboard.type(' IM POOL ERGÄNZT');await expect(field).toHaveValue(/IM POOL ERGÄNZT/);
 await page.screenshot({path:info.outputPath('script-note-shared.png')});
});
test('normal Select All/Delete leaves note placement in otherwise empty script; Undo/Redo and reopening preserve it',async({page})=>{
 await start(page);const field=await direct(page);await field.fill('NOTIZ ÜBERLEBT ALLE SKRIPTABSÄTZE.');await field.press('Tab');
 const before=await body(page),placement=(await project(page)).scriptNotes.items[0];
 await page.locator('.tiptap>p').first().click();await page.keyboard.press('Control+Home');await page.keyboard.press('Control+a');await page.keyboard.press('Backspace');
 await expect(page.locator('.tiptap>p')).toHaveCount(1);await expect(field).toHaveValue('NOTIZ ÜBERLEBT ALLE SKRIPTABSÄTZE.');expect((await project(page)).scriptNotes.items[0].position).toBe(0);
 await page.keyboard.press('Control+z');await expect.poll(()=>body(page)).toEqual(before);expect((await project(page)).scriptNotes.items[0].position).toBe(placement.position);
 await page.keyboard.press('Control+y');await expect(page.locator('.tiptap>p')).toHaveCount(1);await expect(field).toHaveValue('NOTIZ ÜBERLEBT ALLE SKRIPTABSÄTZE.');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true})).toHaveValue('NOTIZ ÜBERLEBT ALLE SKRIPTABSÄTZE.');
});
test('global visibility restores pure script geometry; removing placement retains idea and Undo restores it',async({page})=>{
 for(const width of [1280,1600]){await page.setViewportSize({width,height:1000});await start(page);
 const before=await geometry(page),beforePlan=await pagePlan(page),field=await direct(page);await field.fill('SYNTHETISCHER HINWEIS');await field.press('Tab');const note=(await project(page)).scriptNotes.items[0];
 await notesView(page,'Nur Skript');await expect(page.locator('.script-note')).toHaveCount(0);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');expect(await geometry(page)).toEqual(before);expect(await pagePlan(page)).toEqual(beforePlan);
 await notesView(page,'Skript und Notizen');await expect(field).toHaveValue('SYNTHETISCHER HINWEIS');await field.focus();
 await noteAction(page,'Entfernen');await expect(page.locator('.script-note')).toHaveCount(0);expect((await project(page)).ideas.find((e:any)=>e.id===note.ideaId).text).toBe('SYNTHETISCHER HINWEIS');
 await page.locator('.tiptap>p').first().click();await page.keyboard.press('Control+z');await expect(field).toHaveValue('SYNTHETISCHER HINWEIS');
 }
});
test('direct creation in an empty idea pool immediately owns one empty shared note and supports typing',async({page})=>{
 const data=fixture();data.project.ideas=[];await start(page,data);const field=await direct(page);
 const first=await project(page);expect(first.ideas).toHaveLength(1);expect(first.ideas[0].id).toBe(first.scriptNotes.items[0].ideaId);expect(first.ideas[0].text).toBe('');
 await field.fill('ERSTE NOTIZ OHNE VORHERIGEN POOL.');await field.press('Tab');await expect.poll(async()=>(await project(page)).ideas[0].text).toBe('ERSTE NOTIZ OHNE VORHERIGEN POOL.');
});
async function openPool(page:Page,where:'side'|'forge'){
 if(where==='side'){if(await page.locator('#workshop-section-0').getAttribute('aria-current')!='true'){const opener=page.getByRole('button',{name:'Projektbereiche öffnen',exact:true});if(await opener.isVisible())await opener.click();await page.locator('#workshop-section-0').click();}const list=page.getByRole('button',{name:'Szenenleiste öffnen',exact:true});if(await list.isVisible())await list.click();await page.locator('#side-tab-plan').click();}
 else {await page.locator('#workshop-section-6').click();}
 await expect(page.locator('.ideas-doc')).toBeVisible();
}
test('idea context adopts selected multipart role in both hosts, reuses it and preserves all script and idea data',async({page})=>{
 const data=fixture();data.project.ideas[0].text='Mara Winter';await start(page,data);const before=await body(page),ideaBefore=(await project(page)).ideas;
 for(const where of ['side','forge'] as const){
  await openPool(page,where);const text=page.locator('.idea-text').first();await text.click();
  await text.evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);getSelection()!.removeAllRanges();getSelection()!.addRange(range);});
  await expect.poll(()=>page.evaluate(()=>getSelection()?.toString())).toBe('Mara Winter');
  await ideaContext(page);await expect(page.getByRole('menu',{name:'Ideenpool-Aktionen',exact:true})).not.toContainText('Skriptformat');
  await page.getByRole('menuitem',{name:'Als Rolle übernehmen',exact:true}).click();await expect(page.locator('.idea-context-status')).not.toContainText('angelegt');
  const projectData=await project(page);expect(Object.values(projectData.roles).map((r:any)=>r.name)).toEqual(['MARA WINTER']);expect(projectData.ideas).toEqual(ideaBefore);expect(await body(page)).toEqual(before);
 }
});
test('idea context rejects ambiguous old roles and targets word under actual right click rather than old selection',async({page})=>{
 const data:any=fixture();data.project.ideas[0].text='Mara Winter sieht Jonas.';data.project.roles={[id(70)]:{name:'Mara Winter',future:7},[id(71)]:{name:'MARA WINTER',future:8}};
 await start(page,data);await openPool(page,'side');const text=page.locator('.idea-text').first();await text.click();
 await ideaTextRange(text,'Mara Winter',true);expect(await page.evaluate(()=>getSelection()?.toString())).toBe('Mara Winter');
 await ideaContext(page);await page.getByRole('menuitem',{name:'Als Rolle übernehmen',exact:true}).click();await expect(page.locator('.idea-context-status')).toContainText('Mehrere getrennte Rollen');
 expect((await project(page)).roles).toEqual({...data.project.roles,[id(70)]:{...data.project.roles[id(70)],name:'MARA WINTER'}});
 await text.click();await ideaTextRange(text,'Mara Winter',true);expect(await page.evaluate(()=>getSelection()?.toString())).toBe('Mara Winter');
 const rect=await ideaTextRange(text,'Jonas');
 await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2,{button:'right'});await page.getByRole('menuitem',{name:'Als Rolle übernehmen',exact:true}).click();
 const roles=(await project(page)).roles;expect(Object.values(roles).map((r:any)=>r.name).sort()).toEqual(['JONAS','MARA WINTER','MARA WINTER'].sort());expect(roles[id(70)]).toEqual({...data.project.roles[id(70)],name:'MARA WINTER'});expect(roles[id(71)]).toEqual(data.project.roles[id(71)]);
});
test('keyboard alternative places and moves the same planned idea independently of time position',async({page})=>{
 await start(page);await openPool(page,'side');await page.locator('.idea-text').first().click();
 await ideaContext(page);await page.getByRole('menuitem',{name:'Im Skript platzieren …',exact:true}).click();
 await page.keyboard.press('Control+End');await page.keyboard.press('Enter');const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await expect(field).toHaveValue(fixture().project.ideas[0].text);
 const first=await project(page);expect(first.scriptNotes.items).toHaveLength(1);expect(first.scriptNotes.items[0].ideaId).toBe(id(10));expect(first.ideas[0]).toEqual(fixture().project.ideas[0]);
 await field.focus();await noteAction(page,'Umplatzieren');await page.keyboard.press('Control+Home');await page.keyboard.press('Enter');
 expect((await project(page)).scriptNotes.items).toHaveLength(1);expect((await project(page)).scriptNotes.items[0].position).toBe(0);expect((await project(page)).ideas[0].plan.at).toBe(.2);await expect(field).toBeFocused();await field.press('Control+z');await expect.poll(async()=>(await project(page)).scriptNotes.items[0].position).toBe(first.scriptNotes.items[0].position);await expect(field).toBeFocused();await page.keyboard.press('Control+y');await expect.poll(async()=>(await project(page)).scriptNotes.items[0].position).toBe(0);
});

function placed(long=false,profile='classic'){
 const data:any=fixture();data.project.layout={profile};data.project.scriptNotes={format:'stromscript.script-notes',version:1,futureNotes:19,items:[{ideaId:id(10),position:fixture().blocks[0].runs[0][0].length+2,futurePlacement:23}]};
 if(long)data.project.ideas[0].text=Array.from({length:140},(_,i)=>`SYNTHETISCHE NOTIZZEILE ${i+1}: Vollständiger Text bleibt lesbar.`).join('\n');return data;
}
test('long notes grow without clipping across pages, use full profile width and script zoom independent of UI scale',async({page},info)=>{
 for(const profile of ['classic','compact']){
  await start(page,placed(true,profile));await page.locator('#zoom').selectOption('100');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});
  await expect(field).toHaveValue(/NOTIZZEILE 140:/);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
  const metrics=()=>field.evaluate(el=>{const f=el as HTMLTextAreaElement,r=f.getBoundingClientRect(),box=f.closest('.script-note')!.getBoundingClientRect(),p=document.querySelector('.tiptap>p')!.getBoundingClientRect(),s=getComputedStyle(f);return {scroll:f.scrollHeight,height:f.clientHeight,overflow:s.overflowY,font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,width:box.width,scriptWidth:p.width,x:box.x,px:p.x,scaled:r.height};});
  const first=await metrics();expect(first.height).toBeGreaterThan(2500);expect(first.scroll).toBeLessThanOrEqual(first.height+1);expect(first.overflow).toBe('hidden');expect(first.font).toContain('system-ui');expect(first.size).toBe('16px');expect(first.weight).toBe('400');expect(first.width).toBeCloseTo(first.scriptWidth,1);expect(first.x).toBeCloseTo(first.px,1);
  await page.locator('#zoom').selectOption('150');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');expect((await metrics()).scaled/first.scaled).toBeCloseTo(1.5,1);
  await chooseUiScale(page, '140');expect((await metrics()).scaled/first.scaled).toBeCloseTo(1.5,1);
  await field.focus();await field.press('Control+End');await field.evaluate(el=>el.scrollIntoView({block:'end'}));await page.screenshot({path:info.outputPath(`long-note-${profile}-end.png`)});
  const last=await page.locator('.tiptap>p').last().boundingBox(),box=await page.locator('.script-note').boundingBox();expect(last!.y).toBeGreaterThanOrEqual(box!.y+box!.height);
  await page.locator('#zoom').selectOption('100');await notesView(page,'Nur Skript');await expect(page.locator('.script-note')).toHaveCount(0);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
  await page.locator('main').evaluate(el=>el.scrollTop=0);const hidden=await geometry(page),hiddenPlan=await pagePlan(page);
  const pure=placed(true,profile);delete pure.project.scriptNotes;await start(page,pure);expect(await geometry(page)).toEqual(hidden);expect(await pagePlan(page)).toEqual(hiddenPlan);
 }
});
test('done notes can be hidden and restored, global hidden state survives reopening and new placement forces visibility',async({page})=>{
 await start(page,placed());const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await field.focus();await noteAction(page,'Erledigt');await expect(page.locator('.script-note')).toHaveClass(/is-done/);
 await noteAction(page,'Erledigte ausblenden');await expect(page.locator('.script-note')).toHaveCount(0);expect((await project(page)).ideas[0].text).toBe(fixture().project.ideas[0].text);
 await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemcheckbox',{name:'Erledigte ausblenden',exact:true}).click();await expect(field).toBeVisible();await notesView(page,'Nur Skript');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.locator('.script-note')).toHaveCount(0);expect((await project(page)).scriptNotes.items[0].done).toBe(true);
 await direct(page);expect((await project(page)).scriptNotes.visible).toBe(true);await expect(page.locator('.script-note')).toHaveCount(2);
});
test('real pool grip drag places and moves one existing idea without changing planning or script',async({page})=>{
 await start(page);await openPool(page,'side');const before=await body(page),source=page.locator('.idea-handle').first();
 for(const ordinal of [2,0]){
  const grip=await source.boundingBox(),target=await page.locator('.tiptap>p').nth(ordinal).boundingBox();expect(grip).not.toBeNull();
  await page.mouse.move(grip!.x+grip!.width/2,grip!.y+grip!.height/2);await page.mouse.down();await page.mouse.move(grip!.x+grip!.width/2-8,grip!.y+grip!.height/2,{steps:2});await expect(page.locator('.sorting')).toHaveCount(1);await page.mouse.move(target!.x+30,target!.y+5,{steps:20});await page.mouse.up();
  await expect(page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true})).toHaveValue(fixture().project.ideas[0].text);expect((await project(page)).scriptNotes.items).toHaveLength(1);
 }
 expect((await project(page)).scriptNotes.items[0].position).toBe(0);expect((await project(page)).ideas[0]).toEqual(fixture().project.ideas[0]);expect(await body(page)).toEqual(before);
});
test('stale note controls and pending placement never edit another project sharing idea IDs',async({page})=>{
 await start(page,placed());const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await field.focus();await page.locator('.script-note-menu').click();const remove=await page.getByRole('menuitem',{name:'Entfernen',exact:true}).elementHandle(),oldField=await field.elementHandle();await page.keyboard.press('Escape');
 await noteAction(page,'Umplatzieren');const other=placed();other.documentId=id(91);other.project.ideas[0].text='ANDERES PROJEKT';await page.locator('#file').setInputFiles({name:'ANDERES-PROJEKT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await remove!.evaluate((b:HTMLButtonElement)=>b.click());await oldField!.evaluate((el:HTMLTextAreaElement)=>{el.value='VERALTETE AKTION';el.dispatchEvent(new Event('input',{bubbles:true}));});await expect(field).toHaveValue('ANDERES PROJEKT');expect((await project(page)).scriptNotes).toEqual(other.project.scriptNotes);expect((await project(page)).ideas).toEqual(other.project.ideas);
});
test('narrow touch alternative places shared note and keeps the global toggle reachable',async({browser,baseURL},info)=>{
 const context=await browser.newContext({storageState:writingDevice,baseURL,hasTouch:true,viewport:{width:420,height:800}});try{const page=await context.newPage();await start(page);await openPool(page,'side');await page.locator('.idea-text').first().tap();await page.locator('.idea-handle').first().tap();await page.getByRole('menuitem',{name:'Im Skript platzieren …',exact:true}).tap();await page.locator('.tiptap>p').nth(1).tap();const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await expect(field).toHaveValue(fixture().project.ideas[0].text);await field.fill('SYNTHETISCHE TOUCHNOTIZ\nZweite Zeile.');await field.press('Tab');if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')==='true')await page.locator('#navigator-toggle').tap();await expect(page.locator('body')).not.toHaveClass(/navigator-moving/);await page.locator('#zoom').selectOption('50');await field.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('script-note-touch.png')});await notesView(page,'Nur Skript');await expect(page.locator('.script-note')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}finally{await context.close();}
});

test('visible notes never leak into production PDF or Fountain and native copy preserves unknown fields',async({page},info)=>{
 const {writeFileSync}=await import('node:fs'),{execFileSync}=await import('node:child_process');
 const download=async(selector:string)=>{const wait=page.waitForEvent('download');await page.locator(selector).evaluate((b:HTMLButtonElement)=>b.click());const file=await wait,parts:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)parts.push(chunk);return Buffer.concat(parts);};
 const pure=fixture();await start(page,pure);const baseline=await download('#pdf');await start(page,placed(true));
 // Open notes are asked for; the unticked default is the unchanged script.
 const waitAfter=page.waitForEvent('download');await page.locator('#pdf').evaluate((b:HTMLButtonElement)=>b.click());const question=page.getByRole('dialog',{name:'PDF exportieren',exact:true});await expect(question.getByRole('checkbox')).not.toBeChecked();await question.getByRole('button',{name:'PDF erstellen',exact:true}).click();
 const parts:Buffer[]=[];for await(const chunk of(await(await waitAfter).createReadStream())!)parts.push(chunk as Buffer);const after=Buffer.concat(parts);
 const extract=(name:string,bytes:Buffer)=>{const path=info.outputPath(name+'.pdf');writeFileSync(path,bytes);return JSON.parse(execFileSync('python',['-c','import fitz,sys,json;d=fitz.open(sys.argv[1]);print(json.dumps([[list(p.rect),p.get_text("dict")] for p in d]))',path],{encoding:'utf8'}));};
 expect(extract('with-notes',after)).toEqual(extract('pure-script',baseline));
 const fountain=(await download('#fountain-export')).toString();expect(fountain).not.toContain('NOTIZZEILE');expect(fountain).toContain(pure.blocks[1].runs[0][0]);
 const native=JSON.parse((await download('#download-copy')).toString());expect(native.project.scriptNotes).toEqual(placed(true).project.scriptNotes);expect(native.project.ideas).toEqual(placed(true).project.ideas);expect(native.futureRoot).toEqual(pure.futureRoot);expect(native.project.futureProject).toEqual(pure.project.futureProject);expect(native.blocks).toEqual(pure.blocks);await page.emulateMedia({media:'print'});await expect(page.locator('.script-note')).not.toBeVisible();await page.emulateMedia({media:'screen'});await expect(page.locator('.script-note')).toBeVisible();
});
test('numerous notes retain stable DOM and editing a note never reanalyzes semantic script',async({page})=>{
 const data:any=placed();data.project.ideas=Array.from({length:100},(_,i)=>({id:id(100+i),text:'SYNTHETISCHE NOTIZ '+i+'\nMehrzeiliger Inhalt.'}));data.project.scriptNotes.items=data.project.ideas.map((e:any,i:number)=>({ideaId:e.id,position:i%2?0:data.blocks[0].runs[0][0].length+2}));
 await page.addInitScript(()=>{localStorage.setItem('stromscript-status-display',JSON.stringify(['runtimeTotal','runtimeScene','runtimeCursor']));const original=Worker.prototype.postMessage;Worker.prototype.postMessage=function(...args:any[]){if(args[0]?.type==='runtime/analyze')(window as any).noteAnalyzeCalls=((window as any).noteAnalyzeCalls||0)+1;return(original as any).apply(this,args);};});await start(page,data);await expect(page.locator('.script-note')).toHaveCount(100);await expect(page.locator('#navigator-statistics')).toContainText('Spielzeit ≈');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 const before=await page.evaluate(()=>{(window as any).noteDOM=[...document.querySelectorAll('.script-note')];return(window as any).noteAnalyzeCalls||0;}),field=page.locator('.script-note-text').first();expect(before).toBeGreaterThan(0);await field.fill('SCHREIBEN IN EINER VON HUNDERT NOTIZEN.');await field.press('Tab');expect(await page.evaluate(()=>(window as any).noteDOM.every((el:HTMLElement)=>el.isConnected&&document.querySelector(`.script-note[data-idea-id="${el.dataset.ideaId}"]`)===el))).toBe(true);expect(await page.evaluate(()=>(window as any).noteAnalyzeCalls||0)).toBe(before);
});

test('idea app clipboard preserves structured cut identity and unknown metadata; denied cut never loses text',async({page})=>{
 await page.addInitScript(()=>{let items:any[]=[];(window as any).denyIdeaCut=false;Object.defineProperty(navigator,'clipboard',{value:{write:async(value:any[])=>{if((window as any).denyIdeaCut)throw Error('SYNTHETISCH GESPERRT');items=value;},read:async()=>items,writeText:async()=>{throw Error('Structured clipboard required');}}});});
 await start(page);await openPool(page,'side');const select=async()=>{const text=page.locator('.idea-text').first();await text.click();await text.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);getSelection()!.removeAllRanges();getSelection()!.addRange(r);});await ideaContext(page);};
 const before=(await project(page)).ideas;await select();await page.getByRole('menuitem',{name:'Ausschneiden',exact:true}).click();await expect(page.locator('.idea-text')).toHaveText('');await ideaContext(page);await page.getByRole('menuitem',{name:'Einfügen',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas).toEqual(before);
 await page.evaluate(()=>(window as any).denyIdeaCut=true);await select();await page.getByRole('menuitem',{name:'Ausschneiden',exact:true}).click();await expect(page.locator('.clipboard-dialog')).toContainText('nichts ausgeschnitten');expect((await project(page)).ideas).toEqual(before);await page.locator('.clipboard-dialog').getByRole('button',{name:'Schließen',exact:true}).click();
});

test('built and public offline reopening preserves global hidden placement and shared editing',async({page,context})=>{
 test.skip(!process.env.STROM_NOTES_PUBLIC&&process.env.STROM_NOTES_BUILT!=='1','Production service worker only');await start(page,placed());await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});await notesView(page,'Nur Skript');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const saved=await project(page);await context.setOffline(true);try{await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');expect(await project(page)).toEqual(saved);await expect(page.locator('.script-note')).toHaveCount(0);await notesView(page,'Skript und Notizen');const field=page.locator('.script-note-text');await expect(field).toHaveValue(fixture().project.ideas[0].text);await field.fill('OFFLINE GETEILTE SKRIPTNOTIZ');await field.press('Tab');await expect.poll(async()=>(await project(page)).ideas[0].text).toBe('OFFLINE GETEILTE SKRIPTNOTIZ');expect((await project(page)).scriptNotes.items).toEqual(saved.scriptNotes.items);}finally{await context.setOffline(false);}
});
test('regular overview and speaker PDFs ignore visible script-note text and extra screen pages',async({page},info)=>{
 const {fixture:rich}=await import('./helpers/overview-fixture'),{unzipSync}=await import('fflate'),{writeFileSync}=await import('node:fs'),{execFileSync}=await import('node:child_process');const data:any=rich(1);data.project.ideas=placed(true).project.ideas;data.project.scriptNotes=placed(true).project.scriptNotes;data.project.cover.enabled=false;
 await start(page,data);await expect(page.locator('.script-note-text')).toHaveValue(/NOTIZZEILE 140:/);const screenPages=Number(await page.locator('#paper').getAttribute('data-pages'));await page.locator('#page-overview-toggle').click();await expect(page.locator('#page-overview')).toHaveAttribute('data-ready','true');expect(await page.locator('.overview-sheet').count()).toBeLessThan(screenPages);await expect(page.locator('#page-overview')).not.toContainText('NOTIZZEILE');await page.locator('#page-overview-toggle').click();
 await page.locator('#workshop-section-5').click();await page.getByLabel('Bericht',{exact:true}).selectOption('Sprecher');const panel=page.locator('.role-batch');await panel.getByRole('button',{name:'Alle',exact:true}).click();const wait=page.waitForEvent('download');await panel.locator('.role-batch-start').click();const file=await wait,parts:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)parts.push(chunk);
 const files=unzipSync(Buffer.concat(parts));expect(Object.keys(files)).toHaveLength(1);for(const[name,bytes]of Object.entries(files)){const path=info.outputPath(name);writeFileSync(path,bytes);const text=execFileSync('python',['-c','import fitz,sys;d=fitz.open(sys.argv[1]);print("".join(p.get_text() for p in d))',path],{encoding:'utf8'});expect(text).toContain('Fortsetzungsprobe');expect(text).not.toContain('NOTIZZEILE');}
});
