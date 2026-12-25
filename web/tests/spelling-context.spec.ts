import {test,expect,type Page} from '@playwright/test';
const text='Das ist ein Feler. Feler und Tathse. Heute ist alles richtig.';
const fixture=(value=text)=>({format:'stromscript',version:2,blocks:[{id:'02000000-0000-4000-8000-000000000001',kind:3,runs:[[value,true,true,true]]}]});
async function start(page:Page,value=text){
 await page.setViewportSize({width:1600,height:1000});await page.goto('./');
 await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHES-KONTEXTMENUE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture(value)))});
 await expect(page.locator('#spelling-status')).toContainText('Fundstelle');
}
const errors=(page:Page,word='Feler')=>page.locator(`.spelling-error[data-spelling-word="${word}"]`);
async function cursor(page:Page,word:string,select=false){
 await page.evaluate(({word,select})=>{
  const root=document.querySelector<HTMLElement>('#paper .tiptap')!,walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;while(node=walk.nextNode())if(node.textContent?.includes(word)){
   const offset=node.textContent.indexOf(word),range=document.createRange();range.setStart(node,offset+(select?0:1));range.setEnd(node,offset+(select?word.length:1));
   root.focus();getSelection()!.removeAllRanges();getSelection()!.addRange(range);return;
  }throw Error('Synthetic test word not found');
 },{word,select});
}
async function menu(page:Page,word='Feler',nth=0){await errors(page,word).nth(nth).click({button:'right'});return page.locator('.context-menu');}
async function sequence(page:Page){return page.locator('.context-menu').evaluate(root=>[...root.querySelectorAll('button,summary,hr')].filter(el=>el.closest('.floating-menu')===root&&el.getClientRects().length).map(el=>el.tagName==='HR'?'—':el.textContent));}

test('spelling context: proposals first, exact order, real visible separators; correct word has the normal menu',async({page},info)=>{
 await start(page);const context=await menu(page);
 await expect(context.getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();
 const words=await context.locator('.spelling-suggestions button').allTextContents();expect(words.length).toBeGreaterThan(0);
 expect(await sequence(page)).toEqual([...words,'—','Wort lernen · Alt+L','Einmal ignorieren','—','Ausschneiden','Kopieren','Einfügen','Im aktuellen Format einfügen','Fountain','Skriptformat','Synonyme …','Skriptnotiz hinzufügen …']);
 await expect(context.getByText('Korrekturvorschläge',{exact:true})).toHaveCount(0);
 for(const hr of await context.getByRole('separator').all()){
  await expect(hr).toBeVisible();expect(await hr.evaluate(el=>({width:el.getBoundingClientRect().width,border:parseFloat(getComputedStyle(el).borderTopWidth),color:getComputedStyle(el).borderTopColor}))).toMatchObject({border:1,color:'rgb(146, 156, 165)'});
 }
 await page.screenshot({path:info.outputPath('sichtbares-rechtschreibmenue.png')});
 await page.keyboard.press('Escape');await cursor(page,'Heute');
 const position=await page.evaluate(()=>{const range=getSelection()!.getRangeAt(0).cloneRange();range.setEnd(range.endContainer,range.endOffset+1);const r=range.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
 await page.mouse.click(position.x,position.y,{button:'right'});
 await expect(page.locator('.context-menu .spelling-actions')).toHaveCount(0);
 await expect(page.locator('.context-menu hr')).toHaveCount(0);
 expect((await sequence(page)).slice(0,3)).toEqual(['Ausschneiden','Kopieren','Einfügen']);
});

test('spelling context: right-clicked word owns learn and ignore even with a different selected word',async({page})=>{
 await start(page);await cursor(page,'Feler',true);
 const context=await menu(page,'Tathse');await context.getByRole('menuitem',{name:'Wort lernen · Alt+L',exact:true}).click();
 await expect(page.locator('#spelling-notice')).toContainText('gespeichert');await expect(errors(page,'Tathse')).toHaveCount(0);await expect(errors(page)).toHaveCount(2);
 await cursor(page,'Heute',true);await menu(page,'Feler',1);
 await page.locator('.context-menu').getByRole('menuitem',{name:'Einmal ignorieren',exact:true}).click();
 await expect(errors(page)).toHaveCount(1);
 await expect(page.locator('#paper .tiptap')).toHaveText(text);
});

for(const mode of ['empty','failure'] as const)test(`spelling context: ${mode} suggestions create no empty group or leading separator`,async({page})=>{
 if(mode==='failure')await page.addInitScript(()=>{
  const Native=Worker;window.Worker=class extends Native{postMessage(message:any,options?:any){
   if(message?.op==='suggest')queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{id:message.id,ok:false}})));
   else super.postMessage(message,options);
  }};
 });
 const word=mode==='empty'?'Xqzwvtrpbnmlkjhgfdsa':'Feler';await start(page,word);const context=await menu(page,word);
 await expect(context.locator('.spelling-actions')).not.toHaveAttribute('aria-busy','true');
 await expect(context.locator('.spelling-suggestions')).toHaveCount(0);
 expect(await sequence(page)).toEqual(['Wort lernen · Alt+L','Einmal ignorieren','—','Ausschneiden','Kopieren','Einfügen','Im aktuellen Format einfügen','Fountain','Skriptformat','Synonyme …','Skriptnotiz hinzufügen …']);
 await context.getByRole('menuitem',{name:'Einmal ignorieren',exact:true}).click();await expect(errors(page,word)).toHaveCount(0);
});

test('spelling context: delayed real suggestions stay first; close, edit and document switch reject old actions',async({page})=>{
 await page.addInitScript(()=>{
  const Native=Worker;(window as any).suggestionsSeen=0;
  window.Worker=class extends Native{
   ids=new Set<number>();constructor(url:string|URL,options?:WorkerOptions){super(url,options);this.addEventListener('message',({data})=>{if(this.ids.delete(data.id))(window as any).suggestionsSeen++;});}
   postMessage(message:any,options?:any){if(message?.op==='suggest'){this.ids.add(message.id);setTimeout(()=>super.postMessage(message,options),300);}else super.postMessage(message,options);}
  };
 });
 await start(page);await menu(page);await expect(page.locator('.context-menu .spelling-suggestions')).toHaveCount(0);
 await expect(page.locator('.context-menu').getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();
 expect((await sequence(page))[0]).toBe('Fehler');await page.keyboard.press('Escape');
 await menu(page);await page.keyboard.press('Escape');await page.waitForFunction(()=>(window as any).suggestionsSeen>=2);await expect(page.locator('.context-menu')).toHaveCount(0);
 await menu(page);await page.evaluate(()=>{(document.querySelector('.tiptap') as any).editor.commands.insertContent('x');});
 await page.waitForFunction(()=>(window as any).suggestionsSeen>=3);await expect(page.locator('.context-menu')).toHaveCount(0);
 await expect(errors(page)).not.toHaveCount(0);await menu(page);
 await page.locator('#file').setInputFiles({name:'NEUES-DOKUMENT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture('Heute ist alles richtig.')))});
 await page.waitForFunction(()=>(window as any).suggestionsSeen>=4);await expect(page.locator('.context-menu')).toHaveCount(0);await expect(errors(page)).toHaveCount(0);
});

test('spelling context: arriving real suggestions cannot move learn between pointer press and release',async({page})=>{
 await page.addInitScript(()=>{
  const Native=Worker;(window as any).releaseRealSuggestion=undefined;
  window.Worker=class extends Native{
   ids=new Set<number>();constructor(url:string|URL,options?:WorkerOptions){super(url,options);this.addEventListener('message',event=>{
    if(this.ids.delete(event.data.id)){event.stopImmediatePropagation();const data=event.data;(window as any).heldRealSuggestions=data.result;(window as any).releaseRealSuggestion=()=>this.dispatchEvent(new MessageEvent('message',{data}));}
   });}
   postMessage(message:any,options?:any){if(message?.op==='suggest')this.ids.add(message.id);super.postMessage(message,options);}
  };
 });
 await start(page,'Feler Zythralax');const context=await menu(page,'Zythralax');
 await page.waitForFunction(()=>!!(window as any).releaseRealSuggestion);
 expect((await page.evaluate(()=>(window as any).heldRealSuggestions)).length).toBeGreaterThan(0);
 const learn=context.getByRole('menuitem',{name:'Wort lernen · Alt+L',exact:true});const before=(await learn.boundingBox())!;
 const original=await page.locator('#paper .tiptap').evaluate(el=>(el as any).editor.getJSON());
 await page.mouse.move(before.x+before.width/2,before.y+before.height/2);await page.mouse.down();
 await page.evaluate(async()=>{(window as any).releaseRealSuggestion();await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));});
 expect(await learn.boundingBox()).toEqual(before);
 await page.mouse.up();await expect(page.locator('#spelling-notice')).toContainText('gespeichert');
 await expect(errors(page,'Zythralax')).toHaveCount(0);await expect(errors(page)).toHaveCount(1);
 expect(await page.locator('#paper .tiptap').evaluate(el=>(el as any).editor.getJSON())).toEqual(original);
});

test('spelling context: bounded menu, keyboard traversal, nested commands and focus restoration',async({page},info)=>{
 await start(page);await page.setViewportSize({width:820,height:450});const context=await menu(page);
 await expect(context.getByRole('menuitem',{name:'Fehler',exact:true})).toBeVisible();
 const box=(await context.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(7);expect(box.y).toBeGreaterThanOrEqual(7);expect(box.x+box.width).toBeLessThanOrEqual(813);expect(box.y+box.height).toBeLessThanOrEqual(443);
 expect(await context.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 await page.keyboard.press('Home');await expect(context.getByRole('menuitem',{name:'Fehler',exact:true})).toBeFocused();
 await page.keyboard.press('End');await expect(context.getByRole('menuitem',{name:'Skriptnotiz hinzufügen …',exact:true})).toBeFocused();await page.keyboard.press('ArrowUp');await expect(context.getByRole('menuitem',{name:'Synonyme …',exact:true})).toBeFocused();await page.keyboard.press('ArrowUp');await expect(context.getByText('Skriptformat',{exact:true})).toBeFocused();await page.keyboard.press('ArrowRight');
 await expect(context.locator('details[open] .submenu-items')).toBeVisible();await page.keyboard.press('Escape');await page.keyboard.press('Escape');await expect(page.locator('.context-menu')).toHaveCount(0);
 await expect(page.locator('#paper .tiptap')).toBeFocused();await menu(page);await page.screenshot({path:info.outputPath('kontextmenue-kleines-fenster.png')});
  await page.setViewportSize({width:500,height:450});
  // A native-style dismissal or a repositioned menu is valid after resize;
  // retaining an off-screen popup is not.
  await expect.poll(async()=>{const r=await page.locator('.context-menu').boundingBox();return !r||(r.x>=0&&r.y>=0&&r.x+r.width<=500&&r.y+r.height<=450);}).toBe(true);
});

test('spelling shortcuts: Alt+L and Ctrl+M act once only in the editable script, not AltGr/modifiers/composition/old keys',async({page})=>{
 await start(page);await cursor(page,'Feler');
 for(const init of [
  {altKey:true,ctrlKey:true},{altKey:true,shiftKey:true},{altKey:true,metaKey:true},{altKey:true,modifierAltGraph:true},{altKey:true,repeat:true},{altKey:true,isComposing:true},{altKey:true,keyCode:229},
 ])await page.locator('.tiptap').dispatchEvent('keydown',{key:'l',code:'KeyL',bubbles:true,cancelable:true,...init});
 await page.keyboard.press('Control+Shift+F7');await page.keyboard.press('Control+Shift+F8');
 await expect(errors(page)).toHaveCount(2);await expect(page.locator('#spelling-notice')).toHaveCount(0);
 await page.evaluate(()=>{const input=document.createElement('input');input.id='synthetic-search';input.value='Feler';document.body.append(input);input.focus();});
 await page.keyboard.press('Alt+l');await expect(errors(page)).toHaveCount(2);
 await page.locator('nav>details').nth(1).locator('summary').first().click();await page.locator('#spelling-settings-open').click();await page.getByLabel('Gelernte Wörter suchen',{exact:true}).fill('Feler');await page.keyboard.press('Alt+l');
 await expect(page.locator('#spelling-settings .personal-words')).toContainText('0 gelernte Wörter');await page.getByRole('button',{name:'Schließen',exact:true}).click();
 await cursor(page,'Feler');await page.evaluate(()=>{(document.querySelector('.tiptap') as any).editor.setEditable(false);});await page.locator('.tiptap').dispatchEvent('keydown',{key:'l',code:'KeyL',altKey:true,bubbles:true,cancelable:true});
 await expect(errors(page)).toHaveCount(2);await page.evaluate(()=>{(document.querySelector('.tiptap') as any).editor.setEditable(true);});
 await cursor(page,'Heute');await page.keyboard.press('Alt+l');await expect(page.locator('#spelling-notice')).toHaveCount(0);
 await cursor(page,'Das');await page.keyboard.press('Control+m');await expect.poll(()=>page.evaluate(()=>getSelection()?.toString())).toBe('Feler');
 await page.evaluate(()=>{(window as any).learnNotices=0;new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n instanceof Element&&n.id==='spelling-notice')(window as any).learnNotices++;}).observe(document.body,{childList:true});});
 await page.keyboard.down('Alt');await page.keyboard.down('l');await page.keyboard.down('l');await page.keyboard.up('l');await page.keyboard.up('Alt');
 await expect(page.locator('#spelling-notice')).toContainText('gespeichert');await expect(errors(page)).toHaveCount(0);expect(await page.evaluate(()=>(window as any).learnNotices)).toBe(1);
});
