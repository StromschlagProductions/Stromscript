import {test,expect} from '@playwright/test';
import {fakeGoogle,ready,connect} from './helpers/drive';
import {writingFixture} from './helpers/writing';
test('continued input during a manual shared save stays exact while local acknowledgement is delayed',async({page})=>{
 test.setTimeout(120000);
 await page.addInitScript(()=>{
  const show=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.getAttribute('aria-label')==='Speichern nicht abgeschlossen')(window as any).saveProblemAtOpen=(window as any).saveProblemProbe?.();return show.call(this);};
  const Original=Worker;window.Worker=class extends Original{
   constructor(url:string|URL,options?:WorkerOptions){super(url,options);if(String(url).includes('workspace-store-worker'))this.addEventListener('message',event=>{
    const w=window as any;if(!w.slowSaveAck||!event.data.ok||(event as any).saveReplay)return;
    event.stopImmediatePropagation();const data=event.data;setTimeout(()=>{const replay=new MessageEvent('message',{data});Object.defineProperty(replay,'saveReplay',{value:true});this.dispatchEvent(replay);},100);
   },{capture:true});}
  };
 });
 const google=await fakeGoogle(page);await ready(page);await connect(page);
 await page.locator('#file').setInputFiles({name:'SYNTHETIC-SAVE-RACE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});
 // setInputFiles only dispatches the asynchronous import. The old paper
 // may still be ready; bind this save to the intended imported document.
 await expect(page.locator('#document-tabs [aria-selected=true]')).toContainText('SYNTHETIC-SAVE-RACE');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 await expect(page.locator('#save')).toBeEnabled();
 await page.keyboard.press('Control+s');const choice=page.getByRole('dialog',{name:'Speichern unter',exact:true});await choice.getByLabel('Geräteabgleich',{exact:true}).check();await choice.getByRole('button',{name:'Speichern',exact:true}).click();
 await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert');await expect(page.locator('#save')).toHaveAttribute('data-busy','false');
 await page.locator('.tiptap').click();await page.keyboard.press('Control+End');await page.keyboard.type(' VORHER');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 google.holdNextUpload();await page.keyboard.press('Control+s');await expect.poll(()=>google.held).toBe(true);await expect.soft(page.locator('#save-as')).toBeDisabled();
 const text=' laeuft weiter'.repeat(12);
 await page.evaluate(async(text)=>{const {editor}=await import('/Stromscript/src/main.ts' as string),ws=await import('/Stromscript/src/workspace.ts' as string),drive=await import('/Stromscript/src/drive-workspace.ts' as string);(window as any).saveProblemProbe=()=>{const entry=ws.activeEntry();return{localPending:entry.localPending,deferred:drive.sharedSaveDeferred(entry),deferredIgnoringLocalPending:drive.sharedSaveDeferred({...entry,localPending:false})};};(window as any).saveExpected=editor.state.tr.insertText(text).doc;(window as any).slowSaveAck=true;},text);
 const typing=page.keyboard.type(text,{delay:40});google.releaseUpload();await typing;
 const result=await page.evaluate(async()=>{const {editor}=await import('/Stromscript/src/main.ts' as string),ws=await import('/Stromscript/src/workspace.ts' as string),drive=await import('/Stromscript/src/drive-workspace.ts' as string),entry=ws.activeEntry();return{atOpen:(window as any).saveProblemAtOpen,exact:editor.state.doc.eq((window as any).saveExpected),focused:editor.isFocused,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.getAttribute('aria-label')),localPending:entry.localPending,deferred:drive.sharedSaveDeferred(entry),deferredIgnoringLocalPending:drive.sharedSaveDeferred({...entry,localPending:false})};});console.log('CONTINUED_SAVE_INPUT',JSON.stringify(result));
 expect(result.exact).toBe(true);expect(result.focused).toBe(true);expect(result.dialogs).toEqual([]);
 await page.evaluate(()=>(window as any).slowSaveAck=false);
 await expect(page.locator('#sync-status')).toContainText('Auf Drive gespeichert',{timeout:30000});
 const current=[...google.files.values()].find(f=>f.meta.appProperties?.ssRole==='current');expect(JSON.stringify(current?.revision)).toContain(text);
});

test('disconnecting an in-flight manual save does not open a stale save-error dialog above connection controls',async({page})=>{
 const {openFileSubmenu}=await import('./helpers/menus');
 const google=await fakeGoogle(page);await ready(page);await connect(page);
 await page.locator('.tiptap').click();await page.keyboard.type('SYNTHETISCH VORHER');await page.keyboard.press('Control+s');
 const save=page.getByRole('dialog',{name:'Speichern unter',exact:true});await save.getByLabel('Geräteabgleich',{exact:true}).check();await save.getByRole('button',{name:'Speichern',exact:true}).click();
 await expect(page.locator('#save')).toHaveAttribute('data-busy','false');
 google.holdNextUpload();await page.locator('.tiptap').click();await page.keyboard.press('Control+End');await page.keyboard.type(' BLEIBT LOKAL');await page.keyboard.press('Control+s');await expect.poll(()=>google.held).toBe(true);
 await page.getByText('Datei',{exact:true}).click();await openFileSubmenu(page,'Google Drive');await page.locator('#drive-connect').click();
 const connection=page.getByRole('dialog',{name:'Google Drive verbinden',exact:true});await connection.getByRole('button',{name:'Verbindung trennen',exact:true}).click();google.releaseUpload();
 await expect(page.locator('#save')).toHaveAttribute('data-busy','false');
 await expect(page.getByRole('dialog',{name:'Speichern fehlgeschlagen',exact:true})).toHaveCount(0);
 await connection.getByRole('button',{name:'Schließen',exact:true}).click();
 await expect(page.locator('.tiptap')).toContainText('SYNTHETISCH VORHER BLEIBT LOKAL');await expect(page.locator('#sync-status')).not.toHaveClass(/confirmed/);
});
