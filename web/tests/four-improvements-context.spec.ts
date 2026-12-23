import {test,expect,type Page,type Locator} from '@playwright/test';
const id=(n:number)=>`13403900-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),blocks:[{id:id(1),kind:0,runs:[['SYNTHETISCHE KONTEXTMENÜPROBE',false,false]]},{id:id(2),kind:3,runs:[['Feler und Feler. Tathse bleibt getrennt.',true,true,true]]},{id:id(3),kind:3,runs:[]}],project:{ideas:[{id:id(10),text:'Feler in der Idee.\nZweite Zeile.'},{id:id(11),text:'Tathse in anderer Idee.'}],scriptNotes:{format:'stromscript.script-notes',version:1,items:[{ideaId:id(10),position:0}]}}});
async function open(page:Page,data:any=fixture()){
 await page.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-ideas-short-side','false');const w=window as any;w.__contextEvents=[];window.addEventListener('contextmenu',event=>w.__contextEvents.push(event),true);});
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-KONTEXTMENÜ-EIGNERSCHAFT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
}
const script=(page:Page)=>page.locator('.tiptap').evaluate((e:any)=>e.editor.getJSON().content);
const selection=(page:Page)=>page.locator('.tiptap').evaluate((e:any)=>e.editor.state.selection.toJSON());
async function count(page:Page){return page.evaluate(()=>(window as any).__contextEvents.length);}
async function result(page:Page,before:number,owned=true){
 await expect.poll(()=>count(page)).toBe(before+1);
 const event=await page.evaluate(()=>{const e=(window as any).__contextEvents.at(-1),t=e.target as Element;return {trusted:e.isTrusted,cancelable:e.cancelable,prevented:e.defaultPrevented,target:t.tagName,targetId:t.id,targetClass:t.className,x:e.clientX,y:e.clientY,menu:!!t.closest('.context-menu')};});
 expect(event,JSON.stringify(event)).toMatchObject({trusted:true,cancelable:true,prevented:owned});return event;
}
async function right(page:Page,target:Locator,owned=true){const before=await count(page);await target.click({button:'right'});return result(page,before,owned);}
async function pointRight(page:Page,target:Locator,owned=true,padding=false){const r=(await target.boundingBox())!,before=await count(page);await page.mouse.click(r.x+(padding?3:r.width/2),r.y+(padding?3:r.height/2),{button:'right'});return result(page,before,owned);}
async function inside(page:Page,menu:Locator){
 await pointRight(page,menu,true,true);await expect(menu).toBeVisible();
 const proposal=menu.locator('.spelling-suggestions button').first();if(await proposal.count())await right(page,proposal);
 const separator=menu.locator('hr').first();if(await separator.count())expect((await pointRight(page,separator)).target).toBe('HR');
 await expect(menu).toBeVisible();await expect(page.locator('.context-menu')).toHaveCount(1);
}

test('script-owned menus cancel the original trusted right click on proposals, separators and both submenus without changing the selected clipboard target',async({page},info)=>{
 await page.addInitScript(()=>{const w=window as any;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async(items:any[])=>{w.__contextCopy=await(await items[0].getType('text/plain')).text();},writeText:async(text:string)=>{w.__contextCopy=text;}}});});
 await open(page);await expect(page.locator('.tiptap>p .spelling-error[data-spelling-word=Feler]')).toHaveCount(2);
 await page.locator('.tiptap').evaluate((e:any)=>{e.editor.state.doc.forEach((n:any,at:number)=>{if(n.attrs.kind===3&&n.textContent.startsWith('Feler'))e.editor.commands.setTextSelection({from:at+1,to:at+6});});});
 await right(page,page.locator('.tiptap>p .spelling-error[data-spelling-word=Feler]').first());const menu=page.locator('.context-menu');await expect(menu.getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();const before=await script(page),selected=await selection(page);
 await inside(page,menu);
 for(const name of ['Fountain','Skriptformat']){const summary=menu.locator('summary').filter({hasText:new RegExp('^'+name+'$')});await right(page,summary);await expect(menu.locator('details[open] .submenu-items')).toBeVisible();await right(page,menu.locator('details[open] .submenu-items button').first());await page.keyboard.press('Escape');}
 expect(await script(page)).toEqual(before);expect(await selection(page)).toEqual(selected);await menu.getByRole('menuitem',{name:'Kopieren',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__contextCopy)).toBe('Feler');expect(await script(page)).toEqual(before);
 await right(page,page.locator('.tiptap>p .spelling-error[data-spelling-word=Feler]').first());await right(page,page.getByRole('menuitem',{name:'Fehler',exact:true}));await page.getByRole('menuitem',{name:'Fehler',exact:true}).click();await expect(page.locator('.tiptap>p[data-kind="3"]').first()).toHaveText('Fehler und Feler. Tathse bleibt getrennt.');
 await page.locator('.tiptap').focus();await page.keyboard.press('Shift+F10');await expect(page.locator('.context-menu')).toBeVisible();await page.keyboard.press('Home');await expect(page.locator('.context-menu').getByRole('menuitem').first()).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('.tiptap')).toBeFocused();await page.screenshot({path:info.outputPath('scoped-context-script.png')});
});

test('rapid right clicks and rebuilt script documents keep one menu and free script space remains app-owned',async({page})=>{
 await open(page);const before=await script(page);
 for(let i=0;i<6;i++){await right(page,page.locator('.tiptap>p .spelling-error').nth(i%3));const menu=page.locator('.context-menu');await expect(menu.locator('.spelling-actions')).not.toHaveAttribute('aria-busy','true');await inside(page,menu);await page.keyboard.press('Escape');}
 await pointRight(page,page.locator('.tiptap>p').last());await expect(page.locator('.context-menu')).toBeVisible();await page.keyboard.press('Escape');expect(await script(page)).toEqual(before);
 const other=fixture();other.documentId=id(91);await page.locator('#file').setInputFiles({name:'SYNTHETISCHES-ZWEITES-DOKUMENT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await expect(page.locator('.context-menu')).toHaveCount(0);await right(page,page.locator('.tiptap>p .spelling-error').first());await inside(page,page.locator('.context-menu'));expect(await script(page)).toEqual(before);
});

test('idea-pool ownership follows both real editor hosts and fresh documents while spelling corrections retain their actual target',async({page})=>{
 await open(page);const before=await script(page);await page.locator('#side-tab-plan').click();
 for(const host of ['side','forge']){if(host==='forge')await page.locator('#workshop-section-6').click();const field=page.locator(`.idea[data-idea-id="${id(10)}"] .idea-text`);await expect(field.locator('.spelling-error')).toHaveText('Feler');await right(page,field.locator('.spelling-error'));const menu=page.getByRole('menu',{name:'Ideenpool-Aktionen',exact:true});await expect(menu.getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();await inside(page,menu);await menu.getByRole('menuitem',{name:'Fehler',exact:true}).click();await expect(field).toContainText('Fehler in der Idee.');await expect(page.locator('.ideas-doc')).toBeFocused();await page.keyboard.press('Control+z');await expect(field).toContainText('Feler in der Idee.');}
 expect(await script(page)).toEqual(before);await page.locator('#workshop-section-0').click();const other=fixture();other.documentId=id(92);await page.locator('#file').setInputFiles({name:'NEUE-SYNTHETISCHE-IDEEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(other))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.locator('#side-tab-plan').click();await right(page,page.locator('.ideas-doc .spelling-error[data-spelling-word=Feler]'));await inside(page,page.getByRole('menu',{name:'Ideenpool-Aktionen',exact:true}));
});

test('note text, selected text, free field area, rebuilt note-only widgets and view menus own their right clicks while ordinary fields retain native defaults',async({page})=>{
 await open(page);const before=await script(page);const field=page.locator(`.script-note[data-idea-id="${id(10)}"] textarea`);await field.focus();await field.evaluate((e:HTMLTextAreaElement)=>e.setSelectionRange(0,5));
 await pointRight(page,page.locator(`.script-note[data-idea-id="${id(10)}"] .spelling-error`));let menu=page.getByRole('menu',{name:'Skriptnotiz-Aktionen',exact:true});await expect(menu.getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();await inside(page,menu);await right(page,menu.getByText('Übernehmen als',{exact:true}));await right(page,menu.locator('details[open] button').first());await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 // The paper can extend under the sidebar in a narrow viewport. Let the
 // browser target the visible field rather than its clipped far-right edge.
 const free=await right(page,field);expect(free.target).toBe('TEXTAREA');
 expect(await field.evaluate((el,p)=>{const mirror=el.closest('.script-note')!.querySelector('.script-note-spelling')!,texts=document.createTreeWalker(mirror,NodeFilter.SHOW_TEXT);let node:Node|null;while(node=texts.nextNode()){const range=document.createRange();range.selectNodeContents(node);if([...range.getClientRects()].some(r=>p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom))return true;}return false;},free)).toBe(false);
 await expect(menu).toBeVisible();await page.keyboard.press('Escape');
 const old=await field.elementHandle();await page.locator('#script-notes-toggle').click();await pointRight(page,page.getByRole('menu',{name:'Notizansicht',exact:true}),true,true);await page.getByRole('menuitemradio',{name:'Nur Notizen',exact:true}).click();await expect.poll(()=>old!.evaluate(e=>e.isConnected)).toBe(false);await right(page,field);await inside(page,menu);await page.keyboard.press('Escape');expect(await script(page)).toEqual(before);
 await page.evaluate(()=>{for(const tag of ['input','textarea']){const el=document.createElement(tag);el.id='native-'+tag;el.style.cssText='position:fixed;left:20px;top:'+(tag==='input'?300:400)+'px;width:180px;height:40px;z-index:3000';el.value='Normales synthetisches Formular';document.body.append(el);}});
 await right(page,page.locator('#native-input'),false);await page.keyboard.press('Escape');await right(page,page.locator('#native-textarea'),false);await page.keyboard.press('Escape');await expect(page.locator('.context-menu')).toHaveCount(0);
});

test('a submenu click after keyboard close has one stable owner without depending on another hover or changing script data',async({page})=>{
 await open(page);const before=await script(page);
 for(const scale of ['125','150']){
  await page.getByText('Ansicht',{exact:true}).click();await page.locator('#ui-scale-settings').click();await page.locator('#ui-scale-presets').selectOption(scale);await page.locator('#ui-scale-close').click();
  await page.getByText('Ansicht',{exact:true}).click();const heading=page.locator('#overview-size-menu > summary');await heading.scrollIntoViewIfNeeded();const r=(await heading.boundingBox())!;await page.mouse.move(r.x+r.width/2,r.y+r.height/2);
  await expect(page.locator('#overview-size-menu')).toHaveAttribute('open','');await page.mouse.down();await page.mouse.up();await expect(page.getByRole('menuitemradio',{name:'Klein',exact:true})).toBeVisible();
  await heading.focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('menuitemradio',{name:'Klein',exact:true})).toBeFocused();await page.keyboard.press('ArrowLeft');await expect(heading).toBeFocused();await expect(page.locator('#overview-size-menu')).not.toHaveAttribute('open','');
  // The mouse has not moved: there is no second hover to open the submenu.
  await page.mouse.down();await page.mouse.up();await expect(page.getByRole('menuitemradio',{name:'Klein',exact:true})).toBeVisible();await page.getByRole('menuitemradio',{name:'Klein',exact:true}).click();await expect(page.locator('#page-overview')).toHaveAttribute('data-size','small');
 }
 expect(await script(page)).toEqual(before);
});

test('a stationary pointer re-hit-test preserves the pressed submenu until the author actually moves to another item',async({page})=>{
 await open(page);await page.setViewportSize({width:768,height:900});const before=await script(page);
 await page.getByText('Ansicht',{exact:true}).click();const heading=page.locator('#overview-size-menu > summary');await heading.click();const choice=page.getByRole('menuitemradio',{name:'Klein',exact:true});await expect(choice).toBeVisible();const r=(await heading.boundingBox())!,x=r.x+r.width/2,y=r.y+r.height/2;await page.mouse.move(x,y);await expect(choice).toBeVisible();
 // A layout-only hit target inside the same parent menu, under the unmoved
 // mouse, reproduces the browser's real hit-test change without fake clicks.
 await page.evaluate(({x,y})=>{const panel=document.querySelector('#overview-size-menu')!.parentElement!,cover=document.createElement('span');cover.id='stationary-menu-hit';cover.style.cssText=`position:fixed;left:${x-4}px;top:${y-4}px;width:8px;height:8px;z-index:10;`;cover.onpointerover=e=>{(window as any).stationaryMenuHit=e.isTrusted;};panel.append(cover);},{x,y});await page.mouse.move(x,y);await expect.poll(()=>page.evaluate(()=>(window as any).stationaryMenuHit)).toBe(true);await expect(choice).toBeVisible();
 await page.evaluate(()=>document.getElementById('stationary-menu-hit')!.remove());await page.locator('#menu-view-mode').hover();await expect(page.locator('#overview-size-menu')).not.toHaveAttribute('open','');await heading.click();await choice.click();await expect(page.locator('#page-overview')).toHaveAttribute('data-size','small');expect(await script(page)).toEqual(before);
});
