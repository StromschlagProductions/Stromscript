import {test,expect,type Page} from '@playwright/test';
const id=(n:number)=>`13403600-0000-4000-8000-${String(n).padStart(12,'0')}`;
const data=(texts:string[])=>({format:'stromscript',version:2,documentId:id(100),blocks:texts.map((text,i)=>({id:id(i+1),kind:i===0?0:3,runs:text?[[text,false,false]]:[]}))});
const dialog=(p:Page)=>p.getByRole('dialog',{name:'Fehler finden',exact:true});
async function open(page:Page,texts=['SZENE','Vorher  Fehler','Mitte','','Weiter  Fehler','Danach']){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-VIER-VERBESSERUNGEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data(texts)))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.waitForFunction(()=>document.querySelector('#paper')?.getAttribute('data-pagination')==='ready');
}
async function at(page:Page,n:number,offset=0){await page.locator('.tiptap').evaluate((e:any,p)=>{e.editor.state.doc.forEach((node:any,pos:number)=>{if(node.attrs.id===p.id)e.editor.commands.setTextSelection(pos+1+p.offset);});e.editor.view.focus();},{id:id(n),offset});}
async function checker(page:Page){await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#find-errors').click();await expect(dialog(page).locator('.tool-status')).not.toContainText('aktualisiert');}
async function caret(page:Page,n:number){await expect.poll(()=>page.locator('.tiptap').evaluate((e:any)=>({id:e.editor.state.selection.$from.parent.attrs.id,empty:e.editor.state.selection.empty,native:window.getSelection()?.isCollapsed}))).toEqual({id:id(n),empty:true,native:true});}
async function plainMarkers(page:Page,color:string){const markers=page.locator('.script-check-hit,.script-check-empty');expect(await markers.count()).toBeGreaterThan(0);for(const marker of await markers.all()){await expect(marker).toHaveCSS('background-color',color);await expect(marker).toHaveCSS('outline-style','none');await expect(marker).toHaveCSS('box-shadow','none');await expect(marker).toHaveCSS('border-left-width','0px');}}

test('error navigation begins at the author cursor, wraps both ways and keeps a caret with one consistent chosen fill',async({page},info)=>{
 await open(page);await at(page,3);await checker(page);const d=dialog(page);
 await expect(d.locator('.tool-status')).toContainText('Hinweis 2 von 3');await caret(page,4);
 await expect(d.locator('.window-close')).toBeVisible();await expect(d.locator('.window-footer').getByRole('button',{name:'Schließen',exact:true})).toBeVisible();
 await expect(d.locator('details')).toHaveCount(0);await expect(d.getByRole('button',{name:'Nächste',exact:true})).toBeInViewport();await plainMarkers(page,'rgb(185, 221, 255)');
 for(const color of ['orange','blue','orange']){await d.getByLabel('Markierungsfarbe',{exact:true}).selectOption(color);await plainMarkers(page,color==='blue'?'rgb(185, 221, 255)':'rgb(255, 166, 77)');}
 await d.getByRole('button',{name:'Nächste',exact:true}).click();await caret(page,5);
 await d.getByRole('button',{name:'Nächste',exact:true}).click();await caret(page,2);
 await d.getByRole('button',{name:'Vorherige',exact:true}).click();await caret(page,5);
 await d.getByRole('button',{name:'Nächste',exact:true}).click();await caret(page,2);
 // A deliberate manual selection still works and remains owned by the author.
 await expect(page.locator('.tiptap')).toBeFocused();await page.keyboard.press('Shift+ArrowLeft');await expect.poll(()=>page.locator('.tiptap').evaluate((e:any)=>({empty:e.editor.state.selection.empty,native:window.getSelection()?.isCollapsed}))).toEqual({empty:false,native:false});
 await d.getByRole('button',{name:'Schließen',exact:true}).click();await at(page,6,6);await checker(page);await caret(page,2);
 await d.getByLabel('Markierungsfarbe').selectOption('orange');await d.locator('.window-head').focus();await page.screenshot({path:info.outputPath('error-marker-only.png')});
 const before=await page.locator('.tiptap').evaluate((e:any)=>e.editor.getJSON());
 await page.emulateMedia({media:'print'});for(const marker of await page.locator('.script-check-hit,.script-check-empty').all())await expect(marker).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await page.emulateMedia({media:'screen'});
 expect(await page.locator('.tiptap').evaluate((e:any)=>e.editor.getJSON())).toEqual(before);
 await d.locator('.window-close').click();await page.reload();await checker(page);await expect(d.getByLabel('Markierungsfarbe')).toHaveValue('orange');
});

test('corrected findings, Undo, zero and single finding keep live navigation without stealing typing focus',async({page})=>{
 await open(page,['SZENE','Nur  Fehler','Ende']);await at(page,3);await checker(page);const d=dialog(page);await caret(page,2);
 for(const direction of ['Nächste','Vorherige','Nächste']){await d.getByRole('button',{name:direction,exact:true}).click();await caret(page,2);}
 await page.keyboard.press('Delete');await expect(d.locator('.tool-status')).toHaveText('Keine weiteren Auffälligkeiten');await expect(d.getByRole('button',{name:'Nächste',exact:true})).toBeDisabled();await expect(d.getByRole('button',{name:'Vorherige',exact:true})).toBeDisabled();await expect(page.locator('.tiptap')).toBeFocused();
 await page.keyboard.press('Control+z');await expect(d.locator('.tool-status')).toContainText('von 1');await expect(page.locator('.tiptap')).toBeFocused();await d.getByRole('button',{name:'Vorherige',exact:true}).click();await caret(page,2);
 await page.locator('#quick-new').evaluate((e:HTMLButtonElement)=>e.click());await expect(d).toHaveCount(0);await expect(page.locator('.script-check-hit,.script-check-empty')).toHaveCount(0);
});

test('changing the marker during a pending rescan after deleting findings never uses stale positions',async({page})=>{
 const failures:string[]=[];page.on('pageerror',error=>failures.push(error.message));await open(page);await checker(page);const d=dialog(page);await page.locator('.tiptap').focus();await page.keyboard.press('Control+a');await page.keyboard.press('Backspace');await d.getByLabel('Markierungsfarbe',{exact:true}).selectOption('orange');await expect(d.locator('.tool-status')).toHaveText('Keine weiteren Auffälligkeiten');expect(failures).toEqual([]);await expect(page.locator('.script-check-hit,.script-check-empty')).toHaveCount(0);
});
