import {test,expect,type Page} from '@playwright/test';
const id=(n:number)=>`04500000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),future:{keep:true},blocks:[{id:id(1),kind:0,runs:[['INT. SYNTHETISCH – TAG',false,false]]},{id:id(2),kind:1,runs:[['Ein unveränderter Testabsatz.',false,false]]},{id:id(3),kind:2,runs:[]}],project:{roles:{[id(20)]:{name:'MARA WINTER'},[id(21)]:{name:'NORA'}},ideas:[{id:id(30),text:'Explosion\nZweite Zeile',plan:{at:.4},category:'klang',futureIdea:{keep:17}},{id:id(31),text:'Vor der Szene'},{id:id(32),text:'Umgesetzte Idee'},{id:id(33),text:'Unplatziert'}],scriptNotes:{format:'stromscript.script-notes',version:1,futureNotes:18,items:[{ideaId:id(30),position:24,futurePlacement:'bleibt'},{ideaId:id(31),position:0},{ideaId:id(32),position:53,done:true}]}}});
async function open(page:Page,data:any=fixture()){
 await page.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-zoom','100');});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-NOTIZEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');await expect(page.locator('.script-note')).toHaveCount(data.project.scriptNotes.view==='script'||data.project.scriptNotes.visible===false?0:3);
}
async function saved(page:Page){const wait=page.waitForEvent('download');await page.locator('#download-copy').evaluate((b:HTMLButtonElement)=>b.click());const file=await wait,parts:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)parts.push(chunk);return JSON.parse(Buffer.concat(parts).toString());}
const note=(page:Page,n=30)=>page.locator(`.script-note[data-idea-id="${id(n)}"]`);
async function views(page:Page,label:string){await page.locator('#script-notes-toggle').click();await page.getByRole('menuitemradio',{name:label,exact:true}).click();}
async function actions(page:Page,n=30){
 const trigger=note(page,n).getByRole('button',{name:'Skriptnotiz-Aktionen',exact:true}),menu=page.getByRole('menu',{name:'Skriptnotiz-Aktionen',exact:true}),notice=page.locator('#web-update-notice');
 await page.removeLocatorHandler(notice);
 await page.addLocatorHandler(notice,async()=>{const reopen=await menu.isVisible();await notice.getByRole('button',{name:'Später',exact:true}).click();if(reopen)await trigger.click();});
 await trigger.click();return menu;
}
async function shot(page:Page,path:string){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});await page.screenshot({path});}
const text=(b:any)=>b.runs.map((r:any)=>r[0]).join('');

test('I33 · check marks follow the script view and independent done filter',async({page},info)=>{
 await open(page);
 const toggle=page.locator('#script-notes-toggle');
 const menu=page.getByRole('menu',{name:'Notizansicht',exact:true});
 const filter=menu.getByRole('menuitemcheckbox',{name:'Erledigte ausblenden',exact:true});
 async function check(label:string,hideDone=false){
  await expect(toggle).toHaveAttribute('title','Aktive Ansicht: '+label);
  await toggle.click();
  const active=menu.getByRole('menuitemradio',{name:label,exact:true});
  await expect(active).toHaveAttribute('aria-checked','true');
  await expect(menu.getByRole('menuitemradio',{checked:true})).toHaveCount(1);
  await expect(active.locator('span')).toHaveText('✓');
  await expect(active.locator('span')).toBeVisible();
  await expect(menu.locator('[aria-checked="false"] span:visible')).toHaveCount(0);
  await expect(filter).toHaveAttribute('aria-checked',String(hideDone));
  await expect(filter.locator('span')).toBeVisible({visible:hideDone});
 }
 await check('Skript und Notizen');
 await menu.getByRole('menuitemradio',{name:'Nur Skript',exact:true}).click();
 await check('Nur Skript');
 await filter.click();
 await check('Nur Skript',true);
 await menu.getByRole('menuitemradio',{name:'Nur Notizen',exact:true}).click();
 await check('Nur Notizen',true);
 await shot(page,info.outputPath('notes-views.png'));
 await page.keyboard.press('Escape');
 await expect(toggle).toBeFocused();
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.reload();
 await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await check('Nur Notizen',true);
 await page.keyboard.press('Escape');
 await page.locator('#quick-new').click();
 await check('Skript und Notizen');
 await page.keyboard.press('Escape');
 await page.locator('#document-tabs').getByRole('tab',{name:/SYNTHETISCHE-NOTIZEN/}).click();
 await check('Nur Notizen',true);
});

test('quiet notes keep exact focus geometry; three persistent projections share edits, order, scenes and done filter',async({page},info)=>{
 await open(page);const before=await saved(page),box=note(page),field=box.locator('textarea'),height=(await box.boundingBox())!.height;
 await field.click();expect((await box.boundingBox())!.height).toBe(height);await expect(box.locator('.script-note-tools')).toHaveCount(0);expect(await field.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');
 const completed=note(page,32),doneHeight=(await completed.boundingBox())!.height;
 expect(await completed.evaluate(el=>({bar:getComputedStyle(el).borderLeftColor,background:getComputedStyle(el).backgroundColor}))).toEqual({bar:'rgb(33, 131, 79)',background:'rgb(228, 238, 231)'});
 await (await actions(page,32)).getByRole('menuitem',{name:'Als offen markieren',exact:true}).click();await expect(completed).not.toHaveClass(/is-done/);expect((await completed.boundingBox())!.height).toBe(doneHeight);
 await (await actions(page,32)).getByRole('menuitem',{name:'Erledigt',exact:true}).click();await expect(completed).toHaveClass(/is-done/);expect((await completed.boundingBox())!.height).toBe(doneHeight);await expect(completed).toHaveAttribute('aria-label','Skriptnotiz · Erledigt');await expect(completed.locator('.script-note-done')).toHaveCount(0);
 const restored=await saved(page);expect(restored.project.scriptNotes).toEqual(before.project.scriptNotes);expect(restored.project.ideas).toEqual(before.project.ideas);expect(restored.blocks).toEqual(before.blocks);
 const menu=await actions(page);for(const label of ['Erledigt','Umplatzieren','Entfernen','Erledigte ausblenden'])await expect(menu.getByRole('menuitem',{name:label,exact:true})).toBeVisible();await page.keyboard.press('Escape');expect((await box.boundingBox())!.height).toBe(height);
 await views(page,'Nur Skript');await expect(page.locator('.tiptap .script-note')).toHaveCount(0);await expect(page.locator('#paper')).toBeVisible();expect((await saved(page)).blocks).toEqual(before.blocks);
 await views(page,'Nur Notizen');await expect(page.locator('#paper')).toBeHidden();await expect(page.locator('.script-notes-only .script-note')).toHaveCount(3);await expect(page.locator('.script-notes-only h2').first()).toHaveText('Ohne zugehörige Szene');await expect(page.locator('.script-notes-only')).toContainText('INT. SYNTHETISCH – TAG');
 expect(await page.locator('.script-notes-only .script-note').evaluateAll(nodes=>nodes.map(n=>(n as HTMLElement).dataset.ideaId))).toEqual([id(31),id(30),id(32)]);
 await note(page).locator('textarea').fill('Gemeinsamer Text\nmit zweiter Zeile\nund dritter Zeile');await expect.poll(async()=> (await saved(page)).project.ideas.find((e:any)=>e.id===id(30)).text).toBe('Gemeinsamer Text\nmit zweiter Zeile\nund dritter Zeile');
 await (await actions(page,32)).getByRole('menuitem',{name:'Erledigte ausblenden',exact:true}).click();await expect(page.locator('.script-notes-only .script-note')).toHaveCount(2);await page.locator('#script-notes-toggle').click();await expect(page.getByRole('menuitemcheckbox',{name:'Erledigte ausblenden'})).toHaveAttribute('aria-checked','true');await page.getByRole('menuitemcheckbox',{name:'Erledigte ausblenden'}).click();await expect(page.locator('.script-notes-only .script-note')).toHaveCount(3);
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.locator('.script-notes-only')).toBeVisible();await expect(note(page).locator('textarea')).toHaveValue('Gemeinsamer Text\nmit zweiter Zeile\nund dritter Zeile');
 await expect(note(page).locator('.script-note-time')).toContainText('bei ca.');await shot(page,info.outputPath('notes-only.png'));
 await views(page,'Skript und Notizen');await expect(note(page).locator('textarea')).toHaveValue('Gemeinsamer Text\nmit zweiter Zeile\nund dritter Zeile');await shot(page,info.outputPath('notes-combined.png'));
 await (await actions(page)).getByRole('menuitem',{name:'Entfernen',exact:true}).click();await expect(note(page)).toHaveCount(0);const after=await saved(page);expect(after.project.ideas.find((e:any)=>e.id===id(30)).futureIdea).toEqual({keep:17});expect(after.project.scriptNotes.items.find((n:any)=>n.ideaId===id(30))).toMatchObject({position:null,futurePlacement:'bleibt'});expect(after.blocks).toEqual(before.blocks);
});

for(const [label,kind] of [['SFX',6],['Musik',7],['Atmo',5],['Dialog',3]] as const)test(`adopt full multiline ${label} as real script kind and done in one differential Undo, independent source edits`,async({page})=>{
 await open(page);const before=await saved(page);const menu=await actions(page);await menu.getByText('Übernehmen als',{exact:true}).click();await page.getByRole('menuitem',{name:label,exact:true}).click();
 if(kind===3){const d=page.getByRole('dialog',{name:'Dialog übernehmen'});await expect(d.getByRole('button',{name:'Als Dialog übernehmen'})).toBeDisabled();await d.getByRole('button',{name:'Abbrechen',exact:true}).click();expect((await saved(page)).blocks).toEqual(before.blocks);expect((await saved(page)).project.scriptNotes).toEqual(before.project.scriptNotes);await (await actions(page)).getByText('Übernehmen als',{exact:true}).click();await page.getByRole('menuitem',{name:'Dialog',exact:true}).click();await page.getByLabel('Sprechende Rolle',{exact:true}).selectOption(id(20));await page.getByRole('button',{name:'Als Dialog übernehmen',exact:true}).click();}
 const after=await saved(page),adopted=after.blocks.find((b:any)=>b.kind===kind&&text(b)==='Explosion\u2028Zweite Zeile');expect(adopted).toBeTruthy();expect(after.project.scriptNotes.items.find((n:any)=>n.ideaId===id(30))).toMatchObject({done:true,futurePlacement:'bleibt'});expect(after.project.ideas).toEqual(before.project.ideas);if(kind===3)expect(after.blocks.find((b:any)=>b.role===id(20))).toMatchObject({kind:2,runs:[['MARA WINTER',false,false]]});
 await page.locator('#quick-undo').click();const undone=await saved(page);expect(undone.blocks).toEqual(before.blocks);expect(undone.project.scriptNotes).toEqual(before.project.scriptNotes);expect(undone.project.ideas).toEqual(before.project.ideas);
 await page.locator('#quick-redo').click();expect((await saved(page)).blocks).toEqual(after.blocks);await note(page).locator('textarea').fill('Später geänderte Idee');expect((await saved(page)).blocks).toEqual(after.blocks);expect((await saved(page)).project.ideas.find((e:any)=>e.id===id(30)).text).toBe('Später geänderte Idee');
});

test('reproduced role popup stays closed while moving; Escape restores ordinary suggestions, Enter places independently',async({page},info)=>{
 await open(page);await page.locator('.tiptap').evaluate((el:any)=>{const e=el.editor;e.commands.setTextSelection(e.state.doc.content.size-1);e.view.focus();});await expect(page.locator('#suggestions')).toBeHidden();await page.keyboard.type('M');await expect(page.locator('#suggestions')).toBeVisible();await note(page).locator('textarea').click();await (await actions(page)).getByRole('menuitem',{name:'Umplatzieren',exact:true}).click();await expect(page.locator('#suggestions')).toBeHidden();await expect(page.locator('.script-note-message')).toContainText('Escape');await page.keyboard.press('Escape');await expect(page.locator('#suggestions')).toBeVisible();await page.keyboard.press('Backspace');await expect(page.locator('#suggestions')).toBeHidden();
 await (await actions(page)).getByRole('menuitem',{name:'Umplatzieren',exact:true}).click();await page.keyboard.press('Control+End');await page.keyboard.press('Enter');await expect(page.locator('.script-note-message')).toBeHidden();const result=await saved(page);expect(result.project.scriptNotes.items.find((n:any)=>n.ideaId===id(30)).position).toBeGreaterThan(24);expect(result.project.ideas).toEqual(fixture().project.ideas);await shot(page,info.outputPath('placement-after.png'));
});

test('one Forge retains selection, model, direct planning and consultation; side host contains only short view and ideas',async({page},info)=>{
 await open(page);await page.locator('#side-tab-plan').click();const panel=page.locator('#plan-panel');await expect(panel.getByRole('button',{name:'Kurzansicht',exact:true})).toBeVisible();for(const name of ['In Planung zeigen','In Story Forge öffnen','Ideenaktionen …','Auswählen','George & Steven fragen …'])await expect(panel.getByRole('button',{name,exact:true})).toHaveCount(0);await expect(panel.locator('.idea-choice')).toHaveCount(0);
 await panel.locator('.ideas').evaluate((el:any)=>el.projectionIdentity='one');await page.locator('#workshop-section-6').click();const forge=page.locator('.forge');await expect(forge.locator('.forge-views')).toHaveCount(0);expect(await forge.locator('.ideas').evaluate((el:any)=>el.projectionIdentity)).toBe('one');await expect(forge.getByRole('button',{name:'George & Steven fragen …',exact:true})).toBeVisible();for(const name of ['Ideen besprechen','Weiterdenken','Aufbau prüfen','Im Skript platzieren …','Ideenaktionen …','In Zeitleiste zeigen'])await expect(forge.getByRole('button',{name,exact:true})).toHaveCount(0);
 await forge.getByRole('button',{name:'Auswählen',exact:true}).click();await expect(forge.locator('.idea-choice input')).toHaveCount(4);await forge.locator('.idea-choice input').first().check();await forge.getByRole('button',{name:'Fertig',exact:true}).click();await forge.getByRole('button',{name:'Zeitleiste darunter',exact:true}).click();await expect(forge.locator('.timeline-plot')).toBeVisible();await expect(forge.locator('.timeline-total')).toContainText('Geschätzte Spielzeit');await expect(forge.getByText('Szenenzeiten',{exact:true})).toBeVisible();await expect(forge.getByText('Spielzeit aufschlüsseln',{exact:true})).toBeVisible();
 const idea=forge.locator(`.idea[data-idea-id="${id(33)}"]`);await idea.locator('.idea-text').click();await forge.getByRole('button',{name:'Auf Zeitleiste platzieren …',exact:true}).click();await forge.locator('.timeline-plot').press('ArrowRight');await forge.locator('.timeline-plot').press('Enter');await expect.poll(async()=> (await saved(page)).project.ideas.find((e:any)=>e.id===id(33)).plan.at).toBeGreaterThan(0);
 await forge.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();await expect(page.getByRole('dialog',{name:'George & Steven fragen'})).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'Schließen',exact:true}).click();await shot(page,info.outputPath('forge-common.png'));await page.locator('#workshop-section-0').click();await expect(panel.locator('.idea-choice')).toHaveCount(0);await expect(panel.getByRole('button',{name:'Auswählen',exact:true})).toBeHidden();
});

test('narrow touch has a fixed view menu and compact note context without changing focus height',async({browser,baseURL},info)=>{
 const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:420,height:800}});try{const page=await context.newPage();await open(page);if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='true')await page.locator('#workshop-toggle').tap();await views(page,'Nur Notizen');if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')==='true')await page.locator('#navigator-toggle').tap();await expect(page.locator('body')).not.toHaveClass(/navigator-moving|workshop-moving/);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const box=note(page),field=box.locator('textarea'),height=(await box.boundingBox())!.height;await field.tap();expect((await box.boundingBox())!.height).toBe(height);await box.locator('.script-note-menu').tap();await page.getByText('Übernehmen als',{exact:true}).tap();await page.getByRole('menuitem',{name:'Atmo',exact:true}).tap();const result=await saved(page);expect(result.blocks.some((b:any)=>b.kind===5&&text(b)==='Explosion\u2028Zweite Zeile')).toBe(true);await expect(box).toHaveClass(/is-done/);await page.locator('#script-notes-toggle').tap();await expect(page.getByRole('menuitemradio',{name:'Nur Notizen',exact:true})).toHaveAttribute('aria-checked','true');await page.keyboard.press('Escape');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await shot(page,info.outputPath('notes-touch.png'));}finally{await context.close();}
});

test('legacy hidden preference migrates sensibly and empty note projection contains no unplaced pool ideas or invented scene',async({page})=>{
 const data:any=fixture();data.project.scriptNotes.visible=false;await open(page,data);await page.locator('#script-notes-toggle').click();await expect(page.getByRole('menuitemradio',{name:'Nur Skript',exact:true})).toHaveAttribute('aria-checked','true');await page.keyboard.press('Escape');await views(page,'Nur Notizen');for(const n of [30,31,32])await (await actions(page,n)).getByRole('menuitem',{name:'Entfernen',exact:true}).click();await expect(page.locator('.script-notes-only .script-note')).toHaveCount(0);await expect(page.locator('.script-notes-only')).toHaveText('Keine platzierten Notizen in dieser Ansicht.');await expect(page.locator('.script-notes-only h2')).toHaveCount(0);const first=await saved(page);expect(first.blocks).toEqual(fixture().blocks);expect(first.project.ideas).toEqual(fixture().project.ideas);expect(first.project.scriptNotes.items.every((n:any)=>n.position===null)).toBe(true);
 const other:any=fixture();other.documentId=id(91);other.project.scriptNotes.view='script';await page.locator('#file').setInputFiles({name:'ANDERES-PROJEKT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('#paper')).toBeVisible();await page.getByRole('tab').first().click();await expect(page.locator('.script-notes-only')).toBeVisible();await expect(page.locator('.script-notes-only')).toHaveText('Keine platzierten Notizen in dieser Ansicht.');
});

test('a delayed global history frame never steals the next note keystroke back into the script',async({page})=>{
 await open(page);await page.locator('.tiptap').evaluate((el:any)=>{const e=el.editor;let at=1;e.state.doc.forEach((n:any,pos:number)=>{if(n.attrs.id==='04500000-0000-4000-8000-000000000002')at=pos+n.nodeSize-1;});e.commands.setTextSelection(at);e.view.focus();});await page.keyboard.type(' Vorher.');const changed=await saved(page);await page.locator('#quick-undo').click();
 await page.evaluate(()=>{const original=requestAnimationFrame,cancel=cancelAnimationFrame,held=new Map<number,FrameRequestCallback>();let id=0;window.requestAnimationFrame=callback=>{held.set(--id,callback);return id;};window.cancelAnimationFrame=key=>{if(key<0)held.delete(key);else cancel(key);};const redo=document.querySelector<HTMLButtonElement>('#quick-redo')!;redo.focus();redo.click();window.requestAnimationFrame=original;window.cancelAnimationFrame=cancel;(window as any).releaseHistoryFrame=()=>{for(const callback of held.values())callback(performance.now());held.clear();};});
 const field=note(page).locator('textarea');await field.focus();await field.evaluate((el:HTMLTextAreaElement)=>el.setSelectionRange(el.value.length,el.value.length));await page.evaluate(()=>(window as any).releaseHistoryFrame());await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await expect(field).toBeFocused();await page.keyboard.type(' Eigene Änderung.');const after=await saved(page);expect(after.blocks).toEqual(changed.blocks);expect(after.project.ideas.find((e:any)=>e.id===id(30)).text).toBe('Explosion\nZweite Zeile Eigene Änderung.');
});
