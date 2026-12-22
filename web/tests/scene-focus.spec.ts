import {test,expect,type Page,type TestInfo} from '@playwright/test';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {selectLayoutProfile,openRoleTab} from './helpers/menus';

test.use({viewport:{width:1600,height:1000}});
test.setTimeout(90000);
const id=(n:number)=>`04000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=():any=>JSON.parse(readFileSync(new URL('./fixtures/scene-focus.json',import.meta.url),'utf8'));
const toggle=(page:Page)=>page.getByRole('button',{name:'Szenenfokus',exact:true});
const paragraph=(page:Page,n:number)=>page.locator(`.tiptap p[id="${id(n)}"]`);
const visible=(page:Page)=>page.locator('.tiptap > p:visible');
const json=(page:Page)=>page.locator('.tiptap').evaluate((e:any)=>e.editor.getJSON());
const selection=(page:Page)=>page.locator('.tiptap').evaluate((e:any)=>({anchor:e.editor.state.selection.anchor,head:e.editor.state.selection.head}));
async function load(page:Page,data=fixture(),name='SYNTHETISCH_A'){
  await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await ready(page);
}
async function start(page:Page,data=fixture()){
  await page.addInitScript(()=>{localStorage.setItem('stromscript-show-intro','false');localStorage.setItem('stromscript-zoom','100');localStorage.setItem('stromscript-side-view','scenes');});
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  if(process.env.STROM_EXPECTED_COMMIT)expect((await(await page.request.get('./build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
  await load(page,data);
}
async function ready(page:Page){await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');}
async function settle(page:Page){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});}
async function choose(page:Page,n:number){await page.locator('#side-tab-scenes').click();await page.locator(`#scenes button[data-drag-id="${id(n)}"]`).click();await ready(page);}
async function cursor(page:Page,n:number,offset=0){await page.locator('.tiptap').evaluate((e:any,{id,offset})=>{let at:number|undefined;e.editor.state.doc.forEach((node:any,pos:number)=>{if(node.attrs.id===id)at=pos+1+Math.min(offset,node.content.size);});if(at===undefined)throw Error('Missing synthetic paragraph');e.editor.commands.setTextSelection(at);e.editor.view.focus();},{id:id(n),offset});}
async function focus(page:Page,scene=102,block=400,offset=0){await choose(page,scene);await cursor(page,block,offset);if(await toggle(page).getAttribute('aria-pressed')!=='true')await toggle(page).click();await ready(page);}
async function shot(page:Page,name:string,info:TestInfo){const root=process.env.STROM_SCENE_FOCUS_SHOTS;if(!root)return;mkdirSync(root,{recursive:true});await settle(page);await page.screenshot({path:`${root}/${info.project.name}-${name}.png`});}
function outside(doc:any,inside:number[]){const keys=new Set(inside.map(id));return doc.content.filter((n:any)=>!keys.has(n.attrs.id));}
function preserved(after:any,nodes:any[]){for(const node of nodes)expect(after.content.find((n:any)=>n.attrs.id===node.attrs.id),node.attrs.id).toEqual(node);}
const middle=[102,202,...Array.from({length:18},(_,i)=>400+i),500];
async function download(page:Page,command:string,choice?:'full'|'excerpt'){
  const pending=page.waitForEvent('download');await page.locator(command).evaluate((b:HTMLButtonElement)=>b.click());
  if(choice)await page.locator('#solo-pdf-dialog').getByRole('button',{name:choice==='full'?'Komplettes Skript':'Nur die gefilterte Ansicht',exact:true}).click();
  const parts:Buffer[]=[];for await(const chunk of(await(await pending).createReadStream())!)parts.push(chunk);return Buffer.concat(parts);
}
function pdfGeometry(info:TestInfo,name:string,bytes:Buffer){const path=info.outputPath(name+'.pdf');writeFileSync(path,bytes);return JSON.parse(execFileSync(process.env.PYTHON??'python',['-c','import fitz,sys,json;d=fitz.open(sys.argv[1]);print(json.dumps([[list(p.rect),p.get_text("dict")] for p in d]))',path],{encoding:'utf8'}));}

test('default, first/middle/last scenes, full scene list and exact cursor return preserve the complete script',async({page},info)=>{
  await start(page);await expect(toggle(page)).toBeDisabled();await expect(toggle(page)).toHaveAttribute('aria-pressed','false');
  const before=await json(page),fullPages=Number(await page.locator('#paper').getAttribute('data-pages'));
  for(const [scene,block,count]of [[101,301,3],[102,400,21],[103,303,3]]){
    await choose(page,scene);await cursor(page,block,5);const point=await selection(page);await toggle(page).click();await ready(page);
    await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await expect(visible(page)).toHaveCount(count);await expect(page.locator('.tiptap > p[data-kind="0"]:visible')).toHaveCount(1);await expect(page.locator('.tiptap > .scene-cast:visible')).toHaveCount(1);
    expect(await json(page)).toEqual(before);expect(await selection(page)).toEqual(point);await expect(page.locator('#scenes button')).toHaveCount(3);
    await expect(page.locator(`#scenes button[data-drag-id="${id(scene)}"]`)).toHaveAttribute('aria-current','true');
    for(const other of [101,102,103].filter(n=>n!==scene))await expect(paragraph(page,other)).toBeHidden();
    const firstTop=await visible(page).first().evaluate(e=>{const paper=document.querySelector('#paper')!,scale=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a;return(e.getBoundingClientRect().top-paper.getBoundingClientRect().top)/scale-parseFloat(getComputedStyle(paper).paddingTop);});expect(Math.abs(firstTop)).toBeLessThan(1);
    if(scene===103)expect(Number(await page.locator('#paper').getAttribute('data-pages'))).toBe(1);
    await shot(page,`scene-${scene}`,info);await toggle(page).click();await ready(page);await settle(page);
    await expect(visible(page)).toHaveCount(before.content.length);expect(await selection(page)).toEqual(point);expect(await json(page)).toEqual(before);
    const caret=await page.locator('.tiptap').evaluate((e:any)=>{const a=e.editor.view.coordsAtPos(e.editor.state.selection.head),b=document.querySelector('main')!.getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom;});expect(caret).toBe(true);
  }
  expect(Number(await page.locator('#paper').getAttribute('data-pages'))).toBe(fullPages);
});

test('boundary keys, native select-all, cut and replacement never consume neighbouring hidden scenes',async({page})=>{
  await start(page);await focus(page);const before=await json(page),hidden=outside(before,middle);
  await cursor(page,102);await page.keyboard.press('Backspace');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+Home');await page.keyboard.press('Backspace');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+End');await page.keyboard.press('Delete');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+a');const payload=await page.locator('.tiptap').evaluate(e=>{const data=new DataTransfer();e.dispatchEvent(new ClipboardEvent('cut',{bubbles:true,cancelable:true,clipboardData:data}));return {text:data.getData('text/plain'),native:data.getData('application/x-stromscript-v1')};});
  expect(payload.text).toContain('STUDIO ZWEI');expect(payload.text).not.toMatch(/STUDIO EINS|STUDIO DREI|Vorbemerkung/);expect(JSON.parse(payload.native).blocks.map((b:any)=>b.runs.map((r:any)=>r[0]).join('')).join(' ')).not.toMatch(/STUDIO EINS|STUDIO DREI|Vorbemerkung/);
  const cut=await json(page);expect(cut.content.length).toBeLessThan(before.content.length);expect(cut.content.some((n:any)=>n.attrs.id===id(400))).toBe(false);preserved(cut,hidden);await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+a');await page.keyboard.type('Sichtbarer Ersatz');const replaced=await json(page);expect(replaced.content.length).toBeLessThan(before.content.length);await expect(visible(page)).toHaveText(['SICHTBARER ERSATZ']);preserved(replaced,hidden);await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+a');await page.keyboard.press('Delete');const deleted=await json(page);expect(deleted.content.length).toBeLessThan(before.content.length);expect(deleted.content.some((n:any)=>n.attrs.id===id(400))).toBe(false);preserved(deleted,hidden);await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
});

test('ordinary writing, Enter/Tab, formatting and one shared Undo remain in the focused scene',async({page})=>{
  await start(page);await focus(page,102,400,9999);const before=await json(page),hidden=outside(before,middle);
  await page.keyboard.type(' SICHTBAR GESCHRIEBEN');await page.keyboard.press('Enter');await page.keyboard.type('Mara');await page.keyboard.press('Enter');await page.keyboard.type('Ein neuer Dialog.');
  await expect(visible(page).filter({hasText:'Ein neuer Dialog.'})).toBeVisible();await page.keyboard.press('Tab');expect((await json(page)).content.some((n:any)=>n.attrs.kind===6&&n.attrs.id!==id(500))).toBe(true);
  await page.keyboard.type('Ein leiser Ton.');await page.keyboard.press('Control+b');await page.keyboard.type('FETT');await page.keyboard.press('Control+b');
  preserved(await json(page),hidden);await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
  await expect(paragraph(page,103)).toBeHidden();expect((await json(page)).content.some((n:any)=>n.content?.some((t:any)=>t.text?.includes('FETT')&&t.marks?.some((m:any)=>m.type==='bold')))).toBe(true);
  await page.keyboard.press('Control+z');preserved(await json(page),hidden);
});

test('headings, rich paste and their Undo/Redo safely restore the complete view without losing hidden data',async({page})=>{
  await start(page);await focus(page,102,102);const before=await json(page),hidden=outside(before,middle);
  await page.locator('#kind').selectOption('3');await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(visible(page)).toHaveCount(before.content.length);preserved(await json(page),hidden);
  await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
  await focus(page,102,400,9999);await page.keyboard.press('Enter');await page.locator('#kind').selectOption('0');
  await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(page.locator('#scenes button')).toHaveCount(4);preserved(await json(page),hidden);
  const split=await json(page);await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
  await page.keyboard.press('Control+y');await page.keyboard.press('Control+y');expect(await json(page)).toEqual(split);
  await page.keyboard.press('Control+z');await page.keyboard.press('Control+z');await focus(page,102,400,9999);
  await page.locator('.tiptap').evaluate(e=>{const data=new DataTransfer();data.setData('text/plain','.INT. NEUE SYNTHETISCHE SZENE - TAG\n\n@MARA\n\nBewusst eingefügter Dialog.');e.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data}));});
  await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(page.locator('#scenes button')).toHaveCount(4);preserved(await json(page),hidden);await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
});

test('scene reordering keeps the chosen stable identity and exact full-document Undo',async({page})=>{
  await start(page);await focus(page,102,400,12);const before=await json(page);await settle(page);
  const source=(await page.locator(`#scenes button[data-drag-id="${id(102)}"]`).boundingBox())!,target=(await page.locator(`#scenes button[data-drag-id="${id(101)}"]`).boundingBox())!;
  await page.mouse.move(source.x+45,source.y+source.height/2);await page.mouse.down();await page.mouse.move(source.x+45,source.y+source.height/2+12,{steps:3});await expect(page.locator('.drop-line')).toBeVisible();await page.mouse.move(target.x+45,target.y+3,{steps:8});await page.mouse.up();
  await expect.poll(async()=> (await json(page)).content.filter((n:any)=>n.attrs.kind===0).map((n:any)=>n.attrs.id)).toEqual([id(102),id(101),id(103)]);
  await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await expect(paragraph(page,102)).toBeVisible();await expect(paragraph(page,101)).toBeHidden();await expect(paragraph(page,103)).toBeHidden();
  for(const n of before.content)expect((await json(page)).content.find((b:any)=>b.attrs.id===n.attrs.id)).toEqual(n);
  await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');expect(await json(page)).toEqual(before);
});

test('focus belongs to each open document, survives side tabs and is disabled in preamble and empty scripts',async({page})=>{
  await start(page);await focus(page);const a=await json(page),other=fixture();other.documentId=id(91);await load(page,other,'SYNTHETISCH_B');
  await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(toggle(page)).toBeDisabled();await focus(page,103,303,5);
  await page.locator('#document-tabs').getByRole('tab',{name:/SYNTHETISCH_A/}).click();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await expect(paragraph(page,102)).toBeVisible();await expect(paragraph(page,103)).toBeHidden();expect(await json(page)).toEqual(a);
  await page.locator('#side-tab-plan').click();await expect(toggle(page)).toBeHidden();await page.locator('#side-tab-roles').click();await page.locator('#side-tab-scenes').click();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
  await page.locator('#document-tabs').getByRole('tab',{name:/SYNTHETISCH_B/}).click();await expect(paragraph(page,103)).toBeVisible();await expect(paragraph(page,102)).toBeHidden();
  await load(page,{format:'stromscript',version:2,blocks:[{id:id(70),kind:0,runs:[]}]},'LEER');await expect(toggle(page)).toBeDisabled();await expect(toggle(page)).toHaveAttribute('aria-pressed','false');
  await load(page,{format:'stromscript',version:2,blocks:[{id:id(71),kind:3,runs:[['Text ohne Szene.',false,false]]}]},'OHNE_SZENE');await expect(toggle(page)).toBeDisabled();
});

test('normal native, Fountain and PDF output remain complete, including cover and exact PDF geometry',async({page,browser,baseURL},info)=>{
  const data=fixture();data.project.cover={enabled:true,items:[{id:id(950),type:'text',x:20,y:35,width:160,height:20,text:'SYNTHETISCHES TITELBLATT',size:18,font:'Courier Prime',futureCover:7}]};
  await start(page,data);const nativeBefore=JSON.parse((await download(page,'#download-copy')).toString()),pdfBefore=pdfGeometry(info,'full-before',await download(page,'#pdf')),fountain=await download(page,'#fountain-export');
  await expect(page.locator('#editor-cover-frame')).toBeVisible();await focus(page,103,303,5);await expect(page.locator('#editor-cover-frame')).toBeHidden();
  expect(JSON.parse((await download(page,'#download-copy')).toString())).toEqual(nativeBefore);expect(await download(page,'#fountain-export')).toEqual(fountain);expect(pdfGeometry(info,'full-focused',await download(page,'#pdf'))).toEqual(pdfBefore);
  await cursor(page,303,9999);await page.keyboard.type(' VOLLSTAENDIG GESPEICHERT');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const saved=await download(page,'#download-copy'),native=JSON.parse(saved.toString());
  expect(native.blocks).toHaveLength(data.blocks.length);expect(native.blocks[0]).toEqual(nativeBefore.blocks[0]);expect(native.blocks.find((b:any)=>b.id===id(301))).toEqual(nativeBefore.blocks.find((b:any)=>b.id===id(301)));expect(native.blocks.find((b:any)=>b.id===id(303)).runs.map((r:any)=>r[0]).join('')).toContain('VOLLSTAENDIG GESPEICHERT');expect(native.project.cover).toEqual(data.project.cover);expect(native.futureRoot).toEqual(data.futureRoot);
  const context=await browser.newContext({baseURL,viewport:{width:1600,height:1000}});try{const fresh=await context.newPage();await start(fresh,native);await expect(toggle(fresh)).toHaveAttribute('aria-pressed','false');await expect(visible(fresh)).toHaveCount(native.blocks.length);expect(JSON.parse((await download(fresh,'#download-copy')).toString()).blocks).toEqual(native.blocks);}finally{await context.close();}
});

function withNotes(){const data=fixture();let pos=0;const at=new Map<string,number>();for(const b of data.blocks){at.set(b.id,pos);pos+=2+b.runs.reduce((n:number,r:any)=>n+String(r[0]).length,0);}data.project.ideas.push({id:id(803),text:'Notiz genau vor Szene zwei gehört noch zu Szene eins.'});data.project.scriptNotes={format:'stromscript.script-notes',version:1,items:[{ideaId:id(801),position:at.get(id(400))},{ideaId:id(802),position:at.get(id(303))},{ideaId:id(803),position:at.get(id(102))}]};return data;}
test('script notes keep their original boundary ownership, editing, done state and notes-only projection',async({page},info)=>{
 await start(page,withNotes());await expect(page.locator('.script-note')).toHaveCount(3);await focus(page);
 const note=page.locator(`.script-note[data-idea-id="${id(801)}"]`);await expect(page.locator('.script-note')).toHaveCount(1);await expect(note).toBeVisible();
 await note.getByRole('textbox').fill('Eine sichtbare synthetische Notiz.');await note.getByRole('textbox').press('Tab');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await note.locator('.script-note-menu').click();await page.getByRole('menuitem',{name:'Erledigt',exact:true}).click();await expect(note).toHaveClass(/is-done/);await expect(note).not.toContainText('Umgesetzt');
 await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemradio',{name:'Nur Notizen',exact:true}).click();await expect(page.locator('.script-note')).toHaveCount(1);await expect(note).toBeVisible();await expect(page.locator('#paper')).toBeHidden();await shot(page,'focused-notes',info);
 await choose(page,103);await expect(page.locator('.script-note')).toHaveCount(1);await expect(page.locator(`.script-note[data-idea-id="${id(802)}"]`)).toBeVisible();
 await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemradio',{name:'Skript und Notizen',exact:true}).click();await toggle(page).click();await expect(page.locator('.script-note')).toHaveCount(3);
 const project=(await json(page)).attrs.native.project;expect(project.ideas.find((i:any)=>i.id===id(801)).text).toBe('Eine sichtbare synthetische Notiz.');expect(project.scriptNotes.items.find((i:any)=>i.ideaId===id(801)).done).toBe(true);
});

test('Solo/Mute intersects the focused scene without resetting filters or narrowing explicit PDF excerpts',async({page},info)=>{
 await start(page);await openRoleTab(page);await page.getByRole('button',{name:'Mute ATMO',exact:true}).click();await ready(page);
 const pdfBefore=pdfGeometry(info,'role-excerpt-before',await download(page,'#pdf','excerpt')),before=await json(page);await focus(page);
 await expect(paragraph(page,500)).toBeHidden();await expect(paragraph(page,101)).toBeHidden();await expect(paragraph(page,103)).toBeHidden();await expect(paragraph(page,400)).toBeVisible();await expect(page.locator('#solo-bar')).toContainText('ATMO');
 expect(pdfGeometry(info,'role-excerpt-focused',await download(page,'#pdf','excerpt'))).toEqual(pdfBefore);
 await openRoleTab(page);await expect(page.getByRole('button',{name:'Mute ATMO',exact:true})).toHaveAttribute('aria-pressed','true');await page.locator('#side-tab-scenes').click();await toggle(page).click();await ready(page);await expect(paragraph(page,500)).toBeHidden();await expect(paragraph(page,301)).toBeVisible();expect(await json(page)).toEqual(before);
 await focus(page);await page.locator('#solo-bar-show-all').click();await ready(page);await expect(paragraph(page,500)).toBeVisible();await expect(paragraph(page,101)).toBeHidden();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
});

test('global search, replacement, format hints and spelling reveal deliberate outside targets',async({page})=>{
 const data=fixture();data.blocks.find((b:any)=>b.id===id(303)).runs=[['Feler. Die  letzte synthetische Szene.',false,false]];await start(page,data);const before=await json(page);await focus(page);
 await page.keyboard.press('Control+f');let d=page.getByRole('dialog',{name:'Suchen und Ersetzen',exact:true});await d.getByLabel('Suchen nach',{exact:true}).fill('letzte');await expect(d.locator('.tool-status')).toContainText('von 1');await expect(d).toContainText('Szenenfokus begrenzt die Suche nicht');await d.getByRole('button',{name:'Nächste',exact:true}).click();await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(paragraph(page,303)).toBeVisible();expect(await page.locator('.tiptap').evaluate((e:any)=>e.editor.state.doc.textBetween(e.editor.state.selection.from,e.editor.state.selection.to))).toBe('letzte');await d.getByRole('button',{name:'Schließen',exact:true}).click();
 await focus(page);await page.keyboard.press('Control+h');d=page.getByRole('dialog',{name:'Suchen und Ersetzen',exact:true});await d.getByLabel('Suchen nach',{exact:true}).fill('synthetische');await d.getByLabel('Ersetzen durch',{exact:true}).fill('fiktive');await expect(d.getByRole('button',{name:'Alle ersetzen',exact:true})).toBeEnabled();await d.getByRole('button',{name:'Alle ersetzen',exact:true}).click();await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(paragraph(page,301)).toContainText('fiktive');await expect(paragraph(page,303)).toContainText('fiktive');await page.locator('#quick-undo').click();expect(await json(page)).toEqual(before);await d.getByRole('button',{name:'Schließen',exact:true}).click();
 await focus(page);await page.locator('#find-errors').evaluate((e:HTMLButtonElement)=>e.click());const errors=page.getByRole('dialog',{name:'Fehler finden',exact:true});await expect(errors.locator('.tool-status')).toContainText('von 1');await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(paragraph(page,303)).toBeVisible();await errors.getByRole('button',{name:'Schließen',exact:true}).click();
 await focus(page,103,103);await expect(page.locator('#spelling-status')).toContainText('Fundstelle');await page.keyboard.press('Control+m');await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await expect(page.locator('.tiptap')).toBeFocused();
 await focus(page,102,500,9999);await page.keyboard.press('Control+m');await expect(toggle(page)).toHaveAttribute('aria-pressed','false');expect(await page.locator('.tiptap').evaluate((e:any)=>e.editor.state.doc.textBetween(e.editor.state.selection.from,e.editor.state.selection.to))).toBe('Feler');await expect(paragraph(page,303)).toBeVisible();expect(await json(page)).toEqual(before);
});

test('both profiles, all zooms, continuous view, F11, collapsed sidebar and compact idea gap retain the same text',async({page},info)=>{
 await start(page);await focus(page);const rowHeight=await page.locator('#scene-focus-controls').evaluate(e=>e.getBoundingClientRect().height);expect(rowHeight).toBeGreaterThanOrEqual(26);expect(rowHeight).toBeLessThanOrEqual(30);const before=await json(page);for(const profile of ['classic','compact']){await selectLayoutProfile(page,profile);for(const zoom of ['50','75','100','125','150','200']){await page.locator('#zoom').selectOption(zoom);await ready(page);await expect(visible(page)).toHaveCount(21);await expect(paragraph(page,102)).toHaveAttribute('data-number','2');expect((await json(page)).content).toEqual(before.content);}}
 await page.locator('#view-mode').click();await expect(page.locator('body')).toHaveAttribute('data-view','continuous');await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await page.keyboard.press('F11');await expect(page.locator('body')).toHaveClass(/focus/);await expect(toggle(page)).toBeHidden();await expect(paragraph(page,101)).toBeHidden();await page.keyboard.press('F11');await page.keyboard.press('F6');await expect(toggle(page)).toBeHidden();await page.keyboard.press('F6');await expect(toggle(page)).toBeVisible();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
 await page.locator('#zoom').selectOption('100');await page.setViewportSize({width:1024,height:768});await shot(page,'narrow-focused',info);await page.locator('#side-tab-plan').click();await settle(page);const geometry=await page.locator('#plan-panel').evaluate(e=>{const t=e.querySelector('.ideas-short-toggle')!.getBoundingClientRect(),a=e.querySelector('.idea')!.getBoundingClientRect();return{height:t.height,gap:a.top-t.bottom};});expect(geometry.height).toBeGreaterThanOrEqual(26);expect(geometry.gap).toBeLessThanOrEqual(4);await shot(page,'compact-ideas',info);await page.locator('#side-tab-scenes').click();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
});

test('keyboard and touch activate the scene at the preserved writing caret',async({page,browser,baseURL},info)=>{
 await start(page);await choose(page,103);await cursor(page,303,7);const before=await selection(page);await toggle(page).focus();await page.keyboard.press('Space');await expect(toggle(page)).toHaveAttribute('aria-pressed','true');expect(await selection(page)).toEqual(before);await expect(paragraph(page,103)).toBeVisible();
 const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:1024,height:768}});try{const touch=await context.newPage();await start(touch);await choose(touch,101);await cursor(touch,301,7);const point=await selection(touch);await toggle(touch).tap();await expect(toggle(touch)).toHaveAttribute('aria-pressed','true');expect(await selection(touch)).toEqual(point);await touch.locator(`#scenes button[data-drag-id="${id(103)}"]`).tap();await expect(paragraph(touch,103)).toBeVisible();await expect(paragraph(touch,101)).toBeHidden();await shot(touch,'touch-focused',info);}finally{await context.close();}
});

test('built offline restart restores the full saved project, and focus editing works before any online tool use',async({page},info)=>{
 test.skip(info.config.metadata.sceneFocusBuilt!==true,'Requires real production service worker');await start(page);await focus(page);await cursor(page,400,9999);await page.keyboard.type(' OFFLINE ERHALTEN');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const saved=await json(page);await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');await page.context().setOffline(true);try{await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await ready(page);expect(await json(page)).toEqual(saved);await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await focus(page,103,303,9999);await page.keyboard.type(' OHNE NETZ');const after=await json(page);preserved(after,outside(saved,[103,203,303]));await page.keyboard.press('Control+z');expect(await json(page)).toEqual(saved);const full=JSON.parse((await download(page,'#download-copy')).toString());expect(full.blocks).toHaveLength(fixture().blocks.length);await page.locator('#program-help-open').evaluate((e:HTMLButtonElement)=>e.click());await expect(page.getByRole('dialog',{name:'STROMSCRIPT-Hilfe',exact:true})).toBeVisible();}finally{await page.context().setOffline(false);}
});

test('removing the active heading and deliberate full-overview navigation reveal the complete original script',async({page})=>{
 await start(page);await focus(page);const before=await json(page),hidden=outside(before,middle);
 await page.locator('.tiptap').evaluate((e:any,target)=>{e.editor.state.doc.forEach((n:any,pos:number)=>{if(n.attrs.id===target)e.editor.view.dispatch(e.editor.state.tr.delete(pos,pos+n.nodeSize));});},id(102));await expect(toggle(page)).toHaveAttribute('aria-pressed','false');preserved(await json(page),hidden);await page.locator('#quick-undo').click();expect(await json(page)).toEqual(before);
 await focus(page,103,303,7);await page.locator('#page-overview-toggle').click();await expect(page.locator('#page-overview')).toHaveAttribute('data-ready','true',{timeout:60000});expect(await page.locator('.overview-page').count()).toBeGreaterThan(1);await page.locator('.overview-page').first().click();await expect(page.locator('#page-overview')).toBeHidden();await expect(toggle(page)).toHaveAttribute('aria-pressed','false');await expect(visible(page)).toHaveCount(before.content.length);expect(await json(page)).toEqual(before);
 await focus(page);await openRoleTab(page);await page.getByRole('button',{name:'Solo MARA',exact:true}).click();await ready(page);await expect(paragraph(page,400)).toBeHidden();await page.locator('#side-tab-scenes').click();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');await choose(page,103);await expect(paragraph(page,303)).toBeVisible();await expect(paragraph(page,301)).toBeHidden();await openRoleTab(page);await expect(page.getByRole('button',{name:'Solo MARA',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('Drive save and role rename retain every hidden scene and shared Undo',async({page})=>{
 const {fakeGoogle,connect}=await import('./helpers/drive');const google=await fakeGoogle(page,undefined,{workerSafe:true});await start(page);await focus(page);const before=await json(page);await connect(page,{workerSafe:true});await page.locator('#save-as').evaluate((e:HTMLButtonElement)=>e.click());const d=page.getByRole('dialog',{name:'Speichern unter',exact:true});await d.getByLabel('Speicherziel',{exact:true}).selectOption('drive');await d.getByRole('button',{name:'Speichern',exact:true}).click();await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert',{timeout:30000});
 const native=JSON.parse((await download(page,'#download-copy')).toString()),revisions=[...google.files.values()].filter(f=>f.revision?.document?.blocks);expect(revisions.length).toBeGreaterThan(0);expect(revisions.at(-1)!.revision.document).toEqual(native);expect(native.blocks).toHaveLength(fixture().blocks.length);expect((await json(page)).content).toEqual(before.content);await expect(toggle(page)).toHaveAttribute('aria-pressed','true');
 await page.locator('#workshop-section-1').click();await page.getByRole('button',{name:'Umbenennen: MARA',exact:true}).click();await page.getByLabel('Neuer Rollenname',{exact:true}).fill('MARIANNE');await page.getByRole('button',{name:'Übernehmen',exact:true}).click();await page.locator('#workshop-section-0').click();await expect(toggle(page)).toHaveAttribute('aria-pressed','true');const renamed=await json(page);for(const n of [201,203])expect(renamed.content.find((b:any)=>b.attrs.id===id(n)).content[0].text).toBe('MARIANNE');expect(renamed.content.find((b:any)=>b.attrs.id===id(202))).toEqual(before.content.find((b:any)=>b.attrs.id===id(202)));await page.locator('#quick-undo').click();expect(await json(page)).toEqual(before);
});
