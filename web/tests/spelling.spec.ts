import { test, expect, type Page } from '@playwright/test';
const uuid=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const fixture=(text='Das ist ein Feler. Feler bleibt hier.')=>({format:'stromscript',version:2,project:{roles:{[uuid(2)]:{name:'ZYTHRALA'}}},blocks:[
  {id:uuid(1),kind:0,runs:[['INT. RAUM - NACHT',false,false]]},
  {id:uuid(3),kind:2,role:uuid(2),runs:[['ZYTHRALA',false,false]]},
  {id:uuid(4),kind:3,runs:[[text,true,true,true]]}
]});
async function start(page:Page,text?:string) {
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await page.setViewportSize({width:1600,height:1000});
  await page.locator('#file').setInputFiles({name:'SYNTHETISCH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture(text)))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await expect(page.locator('#spelling-status')).toContainText('Fundstelle');
}
const errors=(page:Page)=>page.locator('.spelling-error[data-spelling-word="Feler"]');
async function actions(page:Page) {
  await page.locator('nav > details').nth(1).locator('summary').first().click();
  await page.locator('#spelling-settings-open').click();await page.locator('#spelling-actions').click();
  return page.getByRole('dialog',{name:'Wortaktionen',exact:true});
}
async function settings(page:Page) {
  await page.locator('nav > details').nth(1).locator('summary').first().click();
  await page.locator('#spelling-settings-open').click();return page.locator('#spelling-settings');
}
async function wordCursor(page:Page,word:string,offset=1) {
  const wanted=await page.evaluate(({word,offset})=>{
    const root=document.querySelector<HTMLElement>('#paper .tiptap')!;
    // Focus can restore the editor's old selection. Establish the native range
    // afterwards, then wait for the real selectionchange to reach ProseMirror.
    root.focus();
    const p=[...document.querySelectorAll('#paper .tiptap p')].find(p=>p.textContent?.includes(word))!;
    const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
    let n:Node|null;while(n=walker.nextNode()) if(n.textContent?.includes(word)) {
      const at=n.textContent.indexOf(word)+offset,editor=(root as any).editor;
      const s=getSelection()!,r=document.createRange();r.setStart(n,at);r.collapse(true);s.removeAllRanges();s.addRange(r);
      return {from:editor.view.posAtDOM(n,at),block:p.id};
    }
    throw Error(`Wort fehlt in der synthetischen Cursorprobe: ${word}`);
  },{word,offset});
  await expect.poll(()=>page.locator('#paper .tiptap').evaluate(root=>{
    const editor=(root as any).editor,selection=editor.state.selection;
    return {from:selection.from,to:selection.to,block:selection.$from.parent.attrs.id,focused:editor.view.hasFocus()};
  })).toEqual({from:wanted.from,to:wanted.from,block:wanted.block,focused:true});
}
test('Hunspell marks, corrections preserve UUID/styles and ordinary undo/redo; context keeps clipboard',async({page})=>{
  await start(page);await expect(errors(page)).toHaveCount(2);
  await expect(page.locator('#paper .tiptap')).toHaveAttribute('spellcheck','false');
  await errors(page).first().click({button:'right'});
  await expect(page.locator('.context-menu').getByRole('menuitem',{name:'Kopieren',exact:true})).toBeVisible();
  await page.locator('.context-menu').getByRole('menuitem',{name:'Fehler',exact:true}).click();
  await expect(page.locator('#paper .tiptap')).toContainText('Das ist ein Fehler. Feler bleibt hier.');
  await expect(page.locator('#paper .tiptap p').last()).toHaveAttribute('id',uuid(4));
  await expect(page.locator('#paper .tiptap p strong')).toContainText('Fehler');
  await expect(page.locator('#paper .tiptap em')).toContainText('Fehler');
  await expect(page.locator('#paper .tiptap u')).toContainText('Fehler');
  await page.keyboard.press('Control+z');await expect(errors(page)).toHaveCount(2);
  await page.keyboard.press('Control+Shift+z');await expect(errors(page)).toHaveCount(1);
  await page.screenshot({path:test.info().outputPath('rechtschreibung.png')});
});
test('ignore one occurrence only; paragraph edits invalidate it, next issue and touch actions',async({page})=>{
  await start(page);await expect(errors(page)).toHaveCount(2);
  await errors(page).first().click({button:'right'});
  await page.locator('.context-menu').getByRole('menuitem',{name:'Einmal ignorieren',exact:true}).click();
  await expect(errors(page)).toHaveCount(1);
  await wordCursor(page,'Das',0);
  await page.keyboard.press('Control+m');
  await expect.poll(()=>page.evaluate(()=>getSelection()?.toString())).toBe('Feler');
  const d=await actions(page);await expect(d.getByRole('button',{name:'Wort lernen · Alt+L',exact:true})).toBeVisible();await d.getByRole('button',{name:'Schließen',exact:true}).click();
  await wordCursor(page,'Feler');await page.keyboard.type('x');
  await expect(page.locator('.spelling-error[data-spelling-word="Feler"]')).toHaveCount(1);
  await page.keyboard.press('Control+z');await expect(errors(page)).toHaveCount(2);
});
test('learn shortcut persists across reload/projects; remove, import/export, invalid import and disable',async({page})=>{
  await start(page);await wordCursor(page,'Feler');await page.keyboard.press('Alt+l');
  await expect(page.locator('#spelling-notice')).toContainText('gespeichert');await expect(errors(page)).toHaveCount(0);
  await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(errors(page)).toHaveCount(0);
  await start(page);await expect(errors(page)).toHaveCount(0);
  const d=await settings(page);await expect(d.locator('.personal-words')).toContainText('Feler');
  const download=page.waitForEvent('download');await d.getByRole('button',{name:'Persönliches Wörterbuch exportieren',exact:true}).click();
  const chunks=[];for await(const chunk of (await (await download).createReadStream())!)chunks.push(chunk);
  const exported=Buffer.concat(chunks);expect(JSON.parse(exported.toString()).words).toContain('Feler');
  await d.getByRole('button',{name:'Feler entfernen',exact:true}).click();await expect(errors(page)).toHaveCount(2);
  await d.locator('#dictionary-import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{oops')});
  await expect(d.getByRole('alert')).toContainText('gültige JSON');
  await d.locator('#dictionary-import').setInputFiles({name:'words.json',mimeType:'application/json',buffer:exported});
  await expect(d.getByRole('status')).toContainText('dauerhaft zusammengeführt');await expect(errors(page)).toHaveCount(0);
  await d.getByRole('button',{name:'Feler entfernen',exact:true}).click();await expect(errors(page)).toHaveCount(2);
  await d.getByText('Deutsche Rechtschreibung aktiv',{exact:true}).click();await expect(page.locator('.spelling-error')).toHaveCount(0);
  await expect(page.locator('#paper .tiptap')).toHaveAttribute('spellcheck','true');
  await page.screenshot({path:test.info().outputPath('woerterbuch.png')});
});
test('German cases, role knowledge, stale answers and fast document changes',async({page})=>{
  await start(page,'Häuser Straßen Straße STRAẞE gegangen Schifffahrt Hörspielskript ZYTHRALA Strasse häuser Feler.');
  await expect(errors(page)).toHaveCount(1);
  for(const word of ['Häuser','Straßen','Straße','STRAẞE','gegangen','Schifffahrt','Hörspielskript','ZYTHRALA'])await expect(page.locator(`.spelling-error[data-spelling-word="${word}"]`)).toHaveCount(0);
  for(const word of ['Strasse','häuser'])await expect(page.locator(`.spelling-error[data-spelling-word="${word}"]`)).toHaveCount(1);
  await wordCursor(page,'Feler');await page.keyboard.type('rasch');
  await page.locator('#file').setInputFiles({name:'WECHSEL.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture('Heute ist alles richtig.')))});
  await expect(page.locator('#spelling-status')).toContainText('keine Fundstellen');await expect(errors(page)).toHaveCount(0);
});
test('two real tabs serialize dictionary additions and removal without overwriting',async({page,context})=>{
  await start(page);await expect(errors(page)).toHaveCount(2);
  // B42: only one window shows the script; both keep the one shared dictionary.
  const second=await context.newPage();await second.goto('./');await expect(second.locator('#status')).toHaveText('Lokal bereit');
  // Both windows save at the same moment through the visible import, so the case
  // also runs against the built and the publicly served program.
  const words=(word:string)=>({name:'WOERTER.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'stromscript/personal-words',version:1,locale:'de-DE',words:[word]}))});
  const [d,guest]=[await settings(page),await settings(second)];
  await Promise.all([d.locator('#dictionary-import').setInputFiles(words('Feler')),guest.locator('#dictionary-import').setInputFiles(words('Zythralax'))]);
  await Promise.all([d,guest].map(w=>expect(w).toContainText('dauerhaft zusammengeführt')));
  await expect(errors(page)).toHaveCount(0);
  for(const w of [d,guest]){await expect(w.locator('.personal-words')).toContainText('Zythralax');await expect(w.locator('.personal-words')).toContainText('Feler');}
  await guest.locator('.window-close').click();
  await d.locator('.window-close').click();
  await second.getByRole('button',{name:'Hier weiterarbeiten',exact:true}).click();await expect(second.locator('.tiptap')).toContainText('Feler bleibt hier.');await expect(errors(second)).toHaveCount(0);
  const other=await settings(second);await other.getByRole('button',{name:'Feler entfernen',exact:true}).click();await expect(errors(second)).toHaveCount(2);
  await expect(other.locator('.personal-words')).toContainText('Zythralax');
});
test.describe('touch access',()=>{
  test.use({hasTouch:true});
  test('tablet tap reaches suggestions without keyboard/contextmenu and preserves geometry',async({page})=>{
    await start(page,'Ein Feler.');await page.setViewportSize({width:820,height:1180});
    const before=await page.locator('#paper .tiptap').evaluate(el=>({doc:(el as any).editor.getJSON(),height:el.getBoundingClientRect().height}));
    await errors(page).tap();
    await page.locator('nav > details').nth(1).locator('summary').first().tap();
    await page.locator('#spelling-settings-open').tap();await page.locator('#spelling-actions').tap();
    const d=page.getByRole('dialog',{name:'Wortaktionen',exact:true});
    await d.getByRole('button',{name:'Fehler',exact:true}).tap();
    await expect(page.locator('#paper .tiptap')).toContainText('Ein Fehler.');
    expect(await page.locator('#paper .tiptap').evaluate(el=>el.getBoundingClientRect().height)).toBe(before.height);
    await page.locator('#quick-undo').tap();await expect(errors(page)).toHaveCount(1);
    await page.screenshot({path:test.info().outputPath('touch-wortaktionen.png')});
  });
});
test('deliberately delayed actual worker replies never decorate a newer document; rich pasted content remains author text',async({page})=>{
  await page.addInitScript(()=>{
    const Original=window.Worker;
    window.Worker=class extends Original {
      postMessage(message:any,options?:any) {
        if(message?.op==='check')setTimeout(()=>super.postMessage(message,options),300);
        else super.postMessage(message,options);
      }
    };
  });
  await start(page);await expect(errors(page)).toHaveCount(2);
  await wordCursor(page,'Feler');await page.keyboard.type('x');
  await page.locator('#file').setInputFiles({name:'NEUER-STAND.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture('Heute stehen Häuser an der Straße.')))});
  await expect(page.locator('#spelling-status')).toContainText('keine Fundstellen');
  await expect(page.locator('.spelling-error')).toHaveCount(0);
  await page.locator('#paper .tiptap').evaluate(el=>{
    const editor=(el as any).editor;
    editor.commands.setTextSelection(editor.state.doc.content.size-1);
    const event=new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:new DataTransfer()});
    event.clipboardData!.setData('text/plain',' Feler');event.clipboardData!.setData('text/html','<p><strong> Feler</strong></p>');el.dispatchEvent(event);
  });
  await expect(errors(page)).toHaveCount(1);
});
test('touch word actions never turn an explicit role into another role; spelling toggle changes no author content or geometry',async({page})=>{
  await start(page);await expect(errors(page)).toHaveCount(2);
  await wordCursor(page,'ZYTHRALA');
  const d=await actions(page);
  await expect(d).toContainText('Rollennamen über Rollen & Besetzung ändern');
  await expect(d.getByRole('button',{name:'Wort lernen · Alt+L',exact:true})).toBeVisible();
  await d.getByRole('button',{name:'Schließen',exact:true}).click();
  const snapshot=()=>page.locator('#paper .tiptap').evaluate(el=>({document:(el as any).editor.getJSON(),paragraphs:[...el.querySelectorAll('p')].map(p=>({id:p.id,width:p.offsetWidth,height:p.offsetHeight}))}));
  const before=await snapshot(), prefs=await settings(page);
  await prefs.getByText('Deutsche Rechtschreibung aktiv',{exact:true}).click();
  await expect(page.locator('.spelling-error')).toHaveCount(0);
  expect(await snapshot()).toEqual(before);
});
test('typing invalidates only the edited paragraph decorations while unchanged errors stay visible',async({page})=>{
  await start(page);await expect(errors(page)).toHaveCount(2);
  await page.locator('#file').setInputFiles({name:'ABSATZ-CACHE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'stromscript',version:2,blocks:[{id:uuid(20),kind:3,runs:[['Ein Feler hier.',false,false]]},{id:uuid(21),kind:3,runs:[['Noch ein Feler.',false,false]]}]}))});
  // The preceding document also has two errors. Wait for THIS document's
  // checked paragraphs, rather than accepting its predecessor's equal count.
  for(const block of [20,21])await expect(page.locator(`p[id="${uuid(block)}"] .spelling-error[data-spelling-word="Feler"]`)).toHaveCount(1);
  await wordCursor(page,'Ein');await page.keyboard.press('x');
  // Check before the 450-ms worker debounce, without changing its timer.
  expect(await page.locator(`p[id="${uuid(21)}"] .spelling-error`).count()).toBe(1);
  expect(await page.locator(`p[id="${uuid(20)}"] .spelling-error`).count()).toBe(0);
  await expect(page.locator(`p[id="${uuid(20)}"] .spelling-error[data-spelling-word="Feler"]`)).toHaveCount(1);
});
test('word shortcuts only operate in the focused script editor',async({page})=>{
  await start(page);await wordCursor(page,'Feler');
  await page.evaluate(()=>{const other=document.createElement('div');other.contentEditable='true';other.id='synthetic-other-editor';other.textContent='Anderswo';document.body.append(other);other.focus();});
  await page.keyboard.press('Alt+l');
  expect(await page.evaluate(async()=>(await import('/Stromscript/src/personal-dictionary.ts')).personalWords())).toEqual([]);
  await expect(page.locator('#spelling-notice')).toHaveCount(0);
});
