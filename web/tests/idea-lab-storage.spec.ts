import {test,expect,type Page} from '@playwright/test';
const collection='41000000-0000-4000-8000-000000000010',note='41000000-0000-4000-8000-000000000020';
async function start(page:Page){
 await page.route('**/lab-store-harness',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html><body>Synthetic Idea Lab storage probe</body></html>'}));
 await page.goto('./lab-store-harness');
 await page.evaluate(async()=>{const w=window as any;w.labModel=await import(new URL('./src/idea-lab/model.ts',location.href).href);w.labModule=await import(new URL('./src/idea-lab/store.ts',location.href).href);w.labStore=new w.labModule.LabStore();w.labSnapshot=await w.labStore.initialize();});
}
async function seed(page:Page){await page.evaluate(async({collection,note})=>{const s=(window as any).labStore;await s.patch('local','collections',collection,{title:'Äußere Welt',order:1024},[]);await s.patch('local','notes',note,{title:'Frage',text:'Übermorgen.\n\nAbsatz zwei: äöü ß.',collectionId:collection,order:1024},[]);},{collection,note});}
async function snapshot(page:Page,scope?:string){return page.evaluate(async scope=>(window as any).labStore.snapshot(scope),scope);}
test('actual IndexedDB commits survive document reload with full paragraphs and pending status',async({page})=>{
 await start(page);await seed(page);const before=await snapshot(page);expect(before.space.pending).toBe(true);
 await start(page);const after=await snapshot(page);expect(after).toEqual(before);expect(after.data.notes[note].values[0].value.text).toBe('Übermorgen.\n\nAbsatz zwei: äöü ß.');
});
test('two tabs atomically allocate distinct dots and preserve a stale editor as a conflict',async({page,context})=>{
 await start(page);await seed(page);const second=await context.newPage();await start(second);
 const original=await snapshot(second);const bases=original.data.notes[note].values.map((v:any)=>`${v.dot.device}:${v.dot.counter}`);
 for(const [p,text]of [[page,'Fassung A'],[second,'Fassung B']] as const)await p.evaluate(async({note,bases,text})=>{const w=window as any,old=w.labModel.primary((await w.labStore.snapshot()).data.notes[note]).value;await w.labStore.patch('local','notes',note,{...old,text},bases);},{note,bases,text});
 const after=await snapshot(page);expect(after.data.notes[note].values.map((v:any)=>v.value.text).sort()).toEqual(['Fassung A','Fassung B']);expect(new Set(after.data.notes[note].values.map((v:any)=>v.dot.counter)).size).toBe(2);
 await start(second);expect((await snapshot(second)).data).toEqual(after.data);await second.close();
});
test('the first binding preserves queued scope identity and later accounts never inherit its texts',async({page})=>{
 await start(page);await seed(page);const initial=await snapshot(page);
 const a=await page.evaluate(()=>(window as any).labStore.connect({accountId:'account-a',root:'root-a'},'Konto A · Ablage A'));expect(a.space.id).toBe(initial.space.id);
 await page.evaluate(async note=>{const w=window as any,s=await w.labStore.snapshot();await w.labStore.patch(s.space.id,'notes',note,{...w.labModel.primary(s.data.notes[note]).value,text:'Noch während der Bindung geschrieben'},w.labModel.heads(s.data.notes[note]));},note);
 const b=await page.evaluate(()=>(window as any).labStore.connect({accountId:'account-b',root:'root-b'},'Konto B · Ablage B'));expect(b.data.notes).toEqual({});expect(b.space.id).not.toBe(a.space.id);
 expect((await snapshot(page,a.space.id)).data.notes[note].values[0].value.text).toBe('Noch während der Bindung geschrieben');
 const spaces=await page.evaluate(()=>(window as any).labStore.spaces());const backup=spaces.find((s:any)=>s.readOnly);expect(backup).toBeTruthy();expect((await snapshot(page,backup.id)).data).toEqual(initial.data);
 const back=await page.evaluate(()=>(window as any).labStore.connect({accountId:'account-a',root:'root-a'},'Konto A'));expect(back.space.id).toBe(a.space.id);expect(back.data.notes[note].values[0].value.text).toContain('während');
});
test('a real second-write failure aborts both entity and metadata without false durable success',async({page})=>{
 await start(page);await seed(page);const before=await snapshot(page);
 const error=await page.evaluate(async note=>{const w=window as any,s=await w.labStore.snapshot(),original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args:any[]){if(this.name==='spaces')throw new DOMException('Synthetic quota failure','QuotaExceededError');return original.apply(this,args as any);};try{await w.labStore.patch('local','notes',note,{...w.labModel.primary(s.data.notes[note]).value,text:'Muss sichtbar unbestätigt bleiben'},w.labModel.heads(s.data.notes[note]));return '';}catch(error){return String(error);}finally{IDBObjectStore.prototype.put=original;}},note);
 expect(error).toContain('Synthetic quota failure');expect(await snapshot(page)).toEqual(before);
});
test('durable upload plans restart and an old receipt cannot confirm newer edits',async({page})=>{
 await start(page);await seed(page);const before=await snapshot(page);
 await page.evaluate(()=>(window as any).labStore.plan('local',()=>({id:'journal-one',indexId:'reserved-index',textIds:['reserved-text']})));
 await start(page);expect(await page.evaluate(()=>(window as any).labStore.plan('local'))).toEqual({id:'journal-one',indexId:'reserved-index',textIds:['reserved-text']});
 await page.evaluate(async note=>{const w=window as any,s=await w.labStore.snapshot();await w.labStore.patch('local','notes',note,{...w.labModel.primary(s.data.notes[note]).value,text:'Neuere Eingabe'},w.labModel.heads(s.data.notes[note]));},note);
 expect(await page.evaluate(revision=>(window as any).labStore.confirm('local',revision,'old-receipt'),before.space.revision)).toBe(false);expect((await snapshot(page)).space.pending).toBe(true);
 const current=await snapshot(page);expect(await page.evaluate(revision=>(window as any).labStore.confirm('local',revision,'actual-receipt'),current.space.revision)).toBe(true);expect((await snapshot(page)).space.pending).toBe(false);
});
test('group trash and restore are durable atomic actions while unknown future config is preserved',async({page})=>{
 await start(page);await seed(page);
 await page.evaluate(async collection=>{const w=window as any;await w.labStore.mutate('local',(data:any,device:string)=>w.labModel.deleteCollection(data,collection,device));},collection);
 await start(page);let state=await snapshot(page);expect(await page.evaluate(note=>(window as any).labModel.noteDeleted((window as any).labSnapshot.data,note),note)).toBe(true);
 await page.evaluate(async collection=>{const w=window as any;await w.labStore.mutate('local',(data:any,device:string)=>w.labModel.restoreCollection(data,collection,device));},collection);
 await start(page);state=await snapshot(page);expect(state.data.notes[note].values[0].value.text).toContain('Absatz zwei');
 const future=await page.evaluate(async()=>{const w=window as any;await w.labStore.close();const db=await new Promise<IDBDatabase>((ok,no)=>{const q=indexedDB.open('stromscript-idea-lab-v1',1);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});const config=await new Promise<any>(ok=>{const q=db.transaction('config').objectStore('config').get('state');q.onsuccess=()=>ok(q.result);});await new Promise<void>((ok,no)=>{const tx=db.transaction('config','readwrite');tx.objectStore('config').put({...config,version:2,keepFuture:'preserve'},'state');tx.oncomplete=()=>ok();tx.onerror=()=>no(tx.error);});db.close();w.labStore=new w.labModule.LabStore();try{await w.labStore.initialize();return '';}catch(error){return String(error);}});
 expect(future).toContain('Unbekannte Idea-Lab-Geräteablage');
 const retained=await page.evaluate(()=>new Promise<any>((ok,no)=>{const q=indexedDB.open('stromscript-idea-lab-v1',1);q.onerror=()=>no(q.error);q.onsuccess=()=>{const db=q.result,r=db.transaction('config').objectStore('config').get('state');r.onsuccess=()=>{ok(r.result);db.close();};};}));
 expect(retained.version).toBe(2);expect(retained.keepFuture).toBe('preserve');
});
test('closing a view during its save does not report a committed transaction as failed',async({page})=>{
 await start(page);await seed(page);
 const result=await page.evaluate(async note=>{const w=window as any,s=await w.labStore.snapshot();const writing=w.labStore.patch('local','notes',note,{...w.labModel.primary(s.data.notes[note]).value,text:'Vor dem Schließen vollständig gesichert'},w.labModel.heads(s.data.notes[note]));const closing=w.labStore.close();await writing;await closing;w.labStore=new w.labModule.LabStore();return w.labStore.initialize();},note);
 expect(result.data.notes[note].values[0].value.text).toBe('Vor dem Schließen vollständig gesichert');expect(result.space.pending).toBe(true);
});
