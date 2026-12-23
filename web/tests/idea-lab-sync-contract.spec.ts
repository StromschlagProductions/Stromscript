import {test,expect} from '@playwright/test';
import {DriveApi} from '../src/drive-client';
import {LabSync,type LabConnection,type LabUploadPlan} from '../src/idea-lab/sync';
import {emptyLab,writeCollection,writeNote,primary,heads,mergeLabs,canonical,deleteNote,noteDeleted,restoreNote,type LabData} from '../src/idea-lab/model';
import type {LabSnapshot} from '../src/idea-lab/store';
import {LabDriveServer} from './helpers/lab-drive-server';
const a='51000000-0000-4000-8000-000000000001',b='51000000-0000-4000-8000-000000000002',collection='51000000-0000-4000-8000-000000000010',note='51000000-0000-4000-8000-000000000020',binding={root:'root-a',accountId:'account-a'};
/** Fault-injectable transaction adapter; actual IndexedDB is covered separately. */
class MemoryStore {
 state:LabSnapshot;intent?:LabUploadPlan;receipts=0;failPlan=false;
 constructor(deviceId=a){this.state={deviceId,space:{id:'local',label:'Synthetisch',binding,clock:{},revision:0,pending:false},data:emptyLab()};}
 async snapshot(){return structuredClone(this.state);}
 change(data:LabData){if(canonical(data)!==canonical(this.state.data)){this.state={...this.state,data,space:{...this.state.space,clock:data.clock,revision:this.state.space.revision+1,pending:true}};}return this.snapshot();}
 async merge(_scope:string,data:LabData){return this.change(mergeLabs(this.state.data,data));}
 async plan<T>(_scope:string,update?:(p:T|undefined)=>T|undefined):Promise<T|undefined>{if(update){if(this.failPlan)throw Error('Synthetic local quota');this.intent=structuredClone(update(structuredClone(this.intent) as T|undefined)) as LabUploadPlan|undefined;}return structuredClone(this.intent) as T|undefined;}
 async confirm(_scope:string,revision:number,receipt:string){if(this.state.space.revision!==revision)return false;this.receipts++;this.state.space={...this.state.space,pending:false,receipt};return true;}
 async seed(){let data=writeCollection(emptyLab(),collection,{title:'Versuche',order:0},this.state.deviceId);data=writeNote(data,note,{title:'Anfang',text:'Erster Absatz\n\nZweiter Absatz äöü',collectionId:collection,order:0},this.state.deviceId);await this.change(data);}
 async edit(text:string){await this.change(writeNote(this.state.data,note,{...primary(this.state.data.notes[note]).value,text},this.state.deviceId,heads(this.state.data.notes[note])));}
}
function setup(server=new LabDriveServer(),store=new MemoryStore()){
 Object.defineProperty(navigator,'onLine',{value:true,configurable:true});
 let hook:((input:RequestInfo|URL,init:RequestInit)=>Promise<void>)|undefined,valid=true;
 const api=new DriveApi(()=>'synthetic-lab-token',async(input,init={})=>{await hook?.(input,init);return server.fetch(input,init);});
 const connection:LabConnection={...binding,key:'session-a',label:'Testkonto',drive:api.ideaLab(binding.root,binding.accountId),generateId:()=>api.generateId(),check:()=>{if(!valid)throw Error('Synthetic retired account generation');}};
 return {server,store,sync:new LabSync(store),connection,hook:(fn:typeof hook)=>{hook=fn;},retire:()=>{valid=false;},run(){return this.sync.run('local',connection);}};
}
test('one commit confirms exact full text; unchanged automatic polling does not write or reread Markdown',async()=>{
 const s=setup();await s.store.seed();expect((await s.run()).confirmed).toBe(true);expect(s.store.state.space.pending).toBe(false);expect(s.store.intent).toBeUndefined();
 const before=s.server.calls.length;await s.run();const subsequent=s.server.calls.slice(before);expect(subsequent.filter(c=>c.method!=='GET')).toHaveLength(0);expect(subsequent.filter(c=>s.server.files.get(new URL(c.url).pathname.split('/').at(-1))?.mimeType==='text/markdown')).toHaveLength(0);
 const other=setup(s.server,new MemoryStore(b));await other.run();expect(primary(other.store.state.data.notes[note]).value.text).toBe('Erster Absatz\n\nZweiter Absatz äöü');
});
test('two devices retain concurrent full texts and offline deletion cannot resurrect a note',async()=>{
 const left=setup();await left.store.seed();await left.run();const right=setup(left.server,new MemoryStore(b));await right.run();
 await left.store.edit('Links\n\nUnverändert');await right.store.edit('Rechts\n\nVollständig');await left.run();await right.run();await left.run();
 expect(left.store.state.data.notes[note].values.map(v=>v.value.text).sort()).toEqual(['Links\n\nUnverändert','Rechts\n\nVollständig']);
 await left.store.change(deleteNote(left.store.state.data,note,a));await right.store.edit('Offline nach Löschung');await left.run();await right.run();await left.run();expect(noteDeleted(left.store.state.data,note)).toBe(true);
 expect(left.store.state.data.notes[note].values.some(v=>v.value.text==='Offline nach Löschung')).toBe(true);
 await left.store.change(restoreNote(left.store.state.data,note,a));await left.run();await right.run();expect(noteDeleted(right.store.state.data,note)).toBe(false);
});
test('failed local journal creates no remote data, partial upload stays pending and restart reuses reserved IDs',async()=>{
 const s=setup();await s.store.seed();s.store.failPlan=true;await expect(s.run()).rejects.toThrow('quota');expect(s.server.files.size).toBe(1);s.store.failPlan=false;
 let interrupted=false;s.hook(async(input,init)=>{if(String(input).includes('/upload/')&&init.method==='POST'&&!interrupted){interrupted=true;throw Error('Synthetic offline before upload');}});
 await expect(s.run()).rejects.toThrow('momentan nicht erreichbar');const intent=structuredClone(s.store.intent)!;expect(intent).toBeTruthy();expect(s.store.state.space.pending).toBe(true);expect(s.store.receipts).toBe(0);
 s.hook(undefined);s.sync=new LabSync(s.store);await s.run();expect(s.store.state.space.pending).toBe(false);expect(s.server.files.has(intent.indexId)).toBe(true);expect([...s.server.files.values()].filter(f=>f.appProperties?.ssRole==='idea-lab-text')).toHaveLength(1);
});
test('input arriving during upload is not acknowledged by its older frozen plan',async()=>{
 const s=setup();await s.store.seed();let inserted=false,receiptsAtSecondUpload=-1;
 s.hook(async(input)=>{if(String(input).includes('/upload/')&&!inserted){inserted=true;await s.store.edit('Während Upload eingegeben');}else if(String(input).includes('/upload/')&&s.store.intent?.index.data.notes[note].values.some(v=>v.value.title==='Anfang')&&[...s.server.files.values()].some(f=>f.appProperties?.ssRole==='idea-lab-index'))receiptsAtSecondUpload=s.store.receipts;});
 await s.run();expect(receiptsAtSecondUpload).toBe(0);expect(s.store.receipts).toBe(1);expect(s.store.state.space.pending).toBe(false);
 const other=setup(s.server,new MemoryStore(b));await other.run();expect(primary(other.store.state.data.notes[note]).value.text).toBe('Während Upload eingegeben');
});
test('an If-Match race is merged then retried; corrupt Markdown prevents any success receipt',async()=>{
 const s=setup();await s.store.seed();await s.run();await s.store.edit('Änderung');s.server.raceNextPut=true;expect((await s.run()).confirmed).toBe(true);expect(s.server.calls.some(c=>c.method==='PUT'&&c.headers['if-match'])).toBe(true);
 const index=(await s.connection.drive.readIndexes()).indexes[0],ref=index.data.data.notes[note].values[0].value.text;s.server.bodies.get(ref.id)![0]^=1;await s.store.edit('Noch ausstehend');const receipts=s.store.receipts;await expect(s.run()).rejects.toThrow();expect(s.store.receipts).toBe(receipts);expect(s.store.state.space.pending).toBe(true);
});
test('late response after account generation change leaves local scope and receipts untouched',async()=>{
 const s=setup();await s.store.seed();s.hook(async(input)=>{if(String(input).includes('generateIds'))s.retire();});const before=await s.store.snapshot();await expect(s.run()).rejects.toThrow('retired');expect(s.store.state).toEqual(before);expect(s.store.receipts).toBe(0);expect(s.server.files.size).toBe(1);
});
