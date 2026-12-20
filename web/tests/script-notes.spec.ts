import {test,expect,type Page} from '@playwright/test';
const id=(n:number)=>`03300000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:7},blocks:[
 {id:id(1),kind:0,runs:[['SYNTHETISCHES STUDIO',false,false]]},
 {id:id(2),kind:3,runs:[['DIALOG DAVOR BLEIBT REGULÄRER SKRIPTTEXT.',false,false]]},
 {id:id(3),kind:3,runs:[['DIALOG DANACH BLEIBT REGULÄRER SKRIPTTEXT.',false,false]]}],
 project:{ideas:[{id:id(10),text:'SYNTHETISCHE NOTIZ\nZweite Zeile.',futureIdea:{keep:17},plan:{at:.2}}],forgePlan:{targetSeconds:3600},futureProject:{keep:11}}});
async function project(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project);}
async function body(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().content);}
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
 const field=page.getByRole('textbox',{name:'Text der Skriptnotiz',exact:true});await expect(field).toBeFocused();return field;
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
 await start(page);const geometry=()=>page.locator('.tiptap>p').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));
 const before=await geometry(),field=await direct(page);await field.fill('SYNTHETISCHER HINWEIS');await field.press('Tab');const note=(await project(page)).scriptNotes.items[0];
 await page.getByRole('button',{name:'Skriptnotizen',exact:true}).click();await expect(page.locator('.script-note')).toHaveCount(0);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');expect(await geometry()).toEqual(before);
 await page.getByRole('button',{name:'Skriptnotizen',exact:true}).click();await expect(field).toHaveValue('SYNTHETISCHER HINWEIS');await field.focus();
 await page.getByRole('button',{name:'Aus Skript entfernen',exact:true}).click();await expect(page.locator('.script-note')).toHaveCount(0);expect((await project(page)).ideas.find((e:any)=>e.id===note.ideaId).text).toBe('SYNTHETISCHER HINWEIS');
 await page.locator('.tiptap>p').first().click();await page.keyboard.press('Control+z');await expect(field).toHaveValue('SYNTHETISCHER HINWEIS');
});
