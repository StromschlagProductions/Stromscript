import {test,expect,type Page} from '@playwright/test';
const id=(n:number)=>`03400000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:'Unverändert'},
 sourceImport:{format:'fdx',xml:'<SYNTHETISCHE-QUELLE>Groß und Gross bleiben getrennt.</SYNTHETISCHE-QUELLE>',stromscriptImportUppercase:{schema:'stromscript/import-uppercase',version:1,state:'complete',format:'fdx',basis:'legacy'}},
 blocks:[{id:id(1),kind:0,runs:[['Ext. Küstenstraße – Nacht',true,false]]},
 {id:id(2),kind:2,role:id(20),runs:[['Groß',false,true,true]]},
 {id:id(3),kind:3,runs:[['Mara wartet auf Schweigen.',false,false]]},
 {id:id(4),kind:2,role:id(21),runs:[['Gross',false,false]]},
 {id:id(5),kind:6,runs:[['Groß öffnet die Tür.',false,false]]}],
 speakers:{[id(20)]:'Synthetische Stimme A',[id(21)]:'Synthetische Stimme B'},
 project:{roles:{[id(20)]:{name:'Groß',futureRole:17},[id(21)]:{name:'Gross',futureRole:18}},
 people:{[id(30)]:{alias:'Synthetische Person'}},final:{[id(20)]:id(30)},coordination:{[id(20)]:{asked:true}},
 applications:[{id:id(31),role:id(20),person:id(30),note:'Gemischte private Notiz'}],ideas:[{id:id(40),text:'Mara Winter',futureIdea:19}],futureProject:'Nicht groß schreiben'}});
async function open(page:Page,data:any=fixture()){
 await page.addInitScript(()=>localStorage.setItem('stromscript-workshop-open','true'));
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-NAMEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
async function saved(page:Page){const wait=page.waitForEvent('download');await page.locator('#download-copy').evaluate((b:HTMLButtonElement)=>b.click());const file=await wait,parts:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)parts.push(chunk);return JSON.parse(Buffer.concat(parts).toString());}
const text=(b:any)=>b.runs.map((r:any)=>r[0]).join('');
const block=(page:Page,n:number)=>page.locator(`.tiptap>p[id="${id(n)}"]`);
async function caretEnd(page:Page,n:number){
 const expected=await page.locator('.tiptap').evaluate((el:any,id)=>{const e=el.editor;let at=0;e.state.doc.forEach((node:any,pos:number)=>{if(node.attrs.id===id)at=pos+node.nodeSize-1;});e.commands.setTextSelection(at);e.view.focus();return at;},id(n));
 await page.keyboard.press('Escape');
 const actual=await page.locator('.tiptap').evaluate((el:any)=>{const e=el.editor,s=getSelection();return {from:e.state.selection.from,to:e.state.selection.to,anchor:s?.anchorNode?e.view.posAtDOM(s.anchorNode,s.anchorOffset):null,head:s?.focusNode?e.view.posAtDOM(s.focusNode,s.focusOffset):null};});
 expect(actual).toEqual({from:expected,to:expected,anchor:expected,head:expected});
}

test('B33 fresh empty projects start clean with completion already installed and no migration Undo step',async({page})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#quick-new').click();await expect(page.getByRole('tab')).toHaveText('Unbenannt');
 const first=await saved(page);expect(first.stromscriptNameCase).toEqual({schema:'stromscript/name-case',version:1,state:'complete'});expect(first.blocks.map(text)).toEqual(['']);
 await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');expect(await saved(page)).toEqual(first);await expect(page.getByRole('tab')).toHaveText('Unbenannt');
 await page.locator('.tiptap').pressSequentially('Ext. Straße – Nacht');await expect(page.locator('.tiptap>p')).toHaveText('EXT. STRASSE – NACHT');
 await page.locator('#quick-new').click();await expect(page.getByRole('tab').nth(1)).toHaveText('Unbenannt');
 await page.getByRole('tab').first().click();await expect(page.locator('.tiptap>p')).toHaveText('EXT. STRASSE – NACHT');
 await page.getByRole('tab').nth(1).click();await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.getByRole('tab').nth(1)).toHaveText('Unbenannt');
 expect((await saved(page)).blocks.map(text)).toEqual(['']);
});

test('B33 stored native correction preserves distinct Unicode-colliding identities and original evidence; Undo is never remigrated',async({page})=>{
 const original:any=fixture();original.stromscriptNameCase={producer:'FOREIGN',keep:'Mixed'};original['stromscriptNameCase$1']={keep:23};await open(page,original);const after=await saved(page);
 expect(after.stromscriptNameCase).toEqual(original.stromscriptNameCase);expect(after['stromscriptNameCase$1']).toEqual(original['stromscriptNameCase$1']);expect(after['stromscriptNameCase$2']).toMatchObject({schema:'stromscript/name-case',version:1,state:'complete'});
 expect(after.blocks.map(text)).toEqual(['EXT. KÜSTENSTRASSE – NACHT','GROSS','Mara wartet auf Schweigen.','GROSS','Groß öffnet die Tür.']);
 expect(after.blocks.map((b:any)=>b.id)).toEqual(original.blocks.map(b=>b.id));expect(after.blocks[1].role).toBe(id(20));expect(after.blocks[3].role).toBe(id(21));
 expect(after.blocks[1].runs).toEqual([['GROSS',false,true,true]]);expect(after.sourceImport).toEqual(original.sourceImport);
 expect(after.speakers).toEqual(original.speakers);for(const field of ['people','final','coordination','applications','ideas','futureProject'])expect(after.project[field]).toEqual((original.project as any)[field]);
 expect(after.project.roles).toEqual({[id(20)]:{name:'GROSS',futureRole:17},[id(21)]:{name:'GROSS',futureRole:18}});
 expect(after.futureRoot).toEqual(original.futureRoot);
 await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');const undone=await saved(page);expect(undone.blocks).toEqual(original.blocks);expect(undone.project.roles).toEqual(original.project.roles);
 await page.keyboard.press('Control+y');expect((await saved(page)).blocks).toEqual(after.blocks);
 await page.keyboard.press('Control+z');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');expect((await saved(page)).blocks).toEqual(original.blocks);
});

test('B33 ordinary name and complete heading edits save uppercase with exact caret, marks and ordinary Undo; other prose stays authored',async({page})=>{
 await open(page);await caretEnd(page,1);await page.keyboard.type(' am Fluß');
 expect(text((await saved(page)).blocks[0])).toBe('EXT. KÜSTENSTRASSE – NACHT AM FLUSS');
 await page.keyboard.type('!');expect(text((await saved(page)).blocks[0])).toBe('EXT. KÜSTENSTRASSE – NACHT AM FLUSS!');
 await caretEnd(page,2);await page.keyboard.type(' (Telefon)');const after=await saved(page);expect(text(after.blocks[1])).toBe('GROSS (TELEFON)');expect(after.blocks[1].role).toBe(id(20));
 await caretEnd(page,3);await page.keyboard.type(' Leise.');expect(text((await saved(page)).blocks[2])).toBe('Mara wartet auf Schweigen. Leise.');
 await page.keyboard.press('Control+z');expect(text((await saved(page)).blocks[2])).toBe('Mara wartet auf Schweigen.');
 await page.keyboard.press('Control+y');expect(text((await saved(page)).blocks[2])).toBe('Mara wartet auf Schweigen. Leise.');
});

test('B33 manual creation, rename and role-list adoption store full uppercase names and preserve existing role relationships',async({page})=>{
 await open(page);await page.locator('#workshop-section-1').click();
 await page.getByLabel('Neue Rolle',{exact:true}).fill('Mara Winter');await page.getByRole('button',{name:'Rolle hinzufügen',exact:true}).click();
 const first=await saved(page),entry=Object.entries(first.project.roles).find(([,r]:any)=>r.name==='MARA WINTER');expect(entry).toBeTruthy();
 await page.getByRole('button',{name:'Umbenennen: MARA WINTER',exact:true}).click();await page.getByLabel('Neuer Rollenname',{exact:true}).fill('Mara Straße');await page.getByRole('button',{name:'Übernehmen',exact:true}).click();
 expect((await saved(page)).project.roles[entry![0]].name).toBe('MARA STRASSE');
 await page.getByRole('button',{name:'Rollenliste einfügen …',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Rollenliste einfügen …',exact:true});await dialog.getByLabel('Rollenliste',{exact:true}).fill('Clem Carrow\nNora\nMara Straße\nGroß');
 await expect(dialog.getByRole('status')).toContainText('2 neu');await dialog.getByRole('button',{name:'2 Rollen übernehmen',exact:true}).click();
 const result=await saved(page);expect(Object.values(result.project.roles).map((r:any)=>r.name)).toEqual(expect.arrayContaining(['CLEM CARROW','NORA','MARA STRASSE','GROSS']));
 expect(result.speakers).toEqual(first.speakers);expect(result.project.applications).toEqual(first.project.applications);expect(Object.keys(result.project.roles).filter(k=>[id(20),id(21)].includes(k))).toHaveLength(2);
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');expect((await saved(page)).project.roles).toEqual(result.project.roles);
});

test('B33 idea adoption stores the selected full uppercase role without changing the source idea',async({page})=>{
 await open(page);await page.locator('#side-tab-plan').click();const field=page.locator(`.idea[data-idea-id="${id(40)}"] .idea-text`);await field.click();
 await field.evaluate(el=>{const range=document.createRange();range.selectNodeContents(el);getSelection()!.removeAllRanges();getSelection()!.addRange(range);});
 expect(await page.evaluate(()=>getSelection()?.toString())).toBe('Mara Winter');await field.click({button:'right'});await page.getByRole('menuitem',{name:'Als Rolle übernehmen',exact:true}).click();
 const result=await saved(page);expect(Object.values(result.project.roles).map((r:any)=>r.name)).toContain('MARA WINTER');expect(result.project.ideas).toEqual(fixture().project.ideas);expect(result.speakers).toEqual(fixture().speakers);
 const adopted=Object.entries(result.project.roles).find(([,r]:any)=>r.name==='MARA WINTER')!;await page.locator('#quick-undo').click();expect((await saved(page)).project.roles[adopted[0]]).toBeUndefined();expect((await saved(page)).project.ideas).toEqual(fixture().project.ideas);await page.locator('#quick-redo').click();expect((await saved(page)).project.roles[adopted[0]]).toEqual(adopted[1]);
});

test('B33 foreign import keeps original source evidence and stores full Unicode role and scene text uppercase',async({page})=>{
 await open(page);const source='.Ext. Küstenstraße – Nacht\n\n@Mara Winter\nLeise spricht sie.\n';
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-NAMEN.fountain',mimeType:'text/plain',buffer:Buffer.from(source)});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const result=await saved(page);expect(result.blocks.filter((b:any)=>b.kind===0).map(text)).toContain('EXT. KÜSTENSTRASSE – NACHT');expect(result.blocks.filter((b:any)=>b.kind===2).map(text)).toContain('MARA WINTER');expect(result.blocks.filter((b:any)=>b.kind===3).map(text)).toContain('Leise spricht sie.');expect(result.sourceImport.text).toBe(source);
 await page.locator('#file').setInputFiles({name:'WIEDER-SYNTHETISCH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(result))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');expect((await saved(page)).blocks).toEqual(result.blocks);
});

test('B33 composition commits uppercase after IME finishes, preserves UTF16 caret and undoes as one author edit',async({page})=>{
 await open(page);await caretEnd(page,1);const before=(await saved(page)).blocks;
 const during=await page.locator('.tiptap').evaluate((el:any)=>{const e=el.editor;e.view.dom.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));const composing=e.view.composing;e.view.dispatch(e.state.tr.insertText(' über Straße'));return {composing,text:e.state.doc.firstChild.textContent};});
 expect(during.composing).toBe(true);expect(during.text).toBe('EXT. KÜSTENSTRASSE – NACHT über Straße');
 await page.locator('.tiptap').evaluate((el:any)=>el.editor.view.dom.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:' über Straße'})));
 await expect.poll(()=>block(page,1).textContent()).toBe('EXT. KÜSTENSTRASSE – NACHT ÜBER STRASSE');
 const caret=await page.locator('.tiptap').evaluate((el:any)=>{const e=el.editor;return {from:e.state.selection.from,end:e.state.doc.firstChild.nodeSize-1};});expect(caret.from).toBe(caret.end);
 await page.keyboard.press('Control+z');expect((await saved(page)).blocks).toEqual(before);await page.keyboard.press('Control+y');expect(text((await saved(page)).blocks[0])).toBe('EXT. KÜSTENSTRASSE – NACHT ÜBER STRASSE');
});
