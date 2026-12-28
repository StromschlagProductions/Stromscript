import {emptyLibrary,validateLibrary,canonical,mergeLibraries,writeFields,validOwner,uuid,mediaHashes,type LibraryData,type Fields,type Field,type RecordData,type History} from './model';
import {digest} from '../extensions/package';
export type Binding={accountId:string;root:string};
export type Space={key:string;owner:string;id:string;label:string;clock:LibraryData['clock'];revision:number;pending:boolean;dataLength?:number;binding?:Binding;readOnly?:boolean;receipt?:string};
export type Snapshot={space:Space;data:LibraryData;device:string};
type Config={version:1;device:string;scope:string;bound:boolean};
const request=<T>(q:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Archiv konnte nicht gelesen werden.'));});
async function transaction<T>(db:IDBDatabase,stores:string[],mode:IDBTransactionMode,run:(tx:IDBTransaction)=>Promise<T>){
 const tx=db.transaction(stores,mode),done=new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(tx.error??Error('Archiv konnte nicht dauerhaft gespeichert werden.'));});void done.catch(()=>{});
 try{const value=await run(tx);await done;return value;}catch(error){try{tx.abort();}catch{}await done.catch(()=>{});throw error;}
}
/** A separate database, raw Blob records and per-field writes. Uninstalling an
 * extension never opens or deletes this database. Keys include the module and
 * library identities; account/root scopes never implicitly copy one another. */
export class LibraryStore{
 private opening?:Promise<IDBDatabase>;private channel?:BroadcastChannel;readonly owner:string;
 constructor(readonly plugin:string,readonly library:string,private changed:(scope:string,external:boolean)=>void=()=>{}){
  if(!validOwner(plugin,library))throw Error('Ungültiger Bibliotheksbereich.');this.owner=plugin+':'+library;
  if(typeof BroadcastChannel!=='undefined'){this.channel=new BroadcastChannel('stromscript-plugin-libraries-v1');this.channel.onmessage=e=>{if(e.data?.owner===this.owner&&typeof e.data.scope==='string')this.changed(e.data.scope,true);};}
 }
 private database(){return this.opening??=new Promise<IDBDatabase>((resolve,reject)=>{let settled=false;const q=indexedDB.open('stromscript-plugin-libraries-v1',1);
  q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('config');d.createObjectStore('spaces',{keyPath:'key'}).createIndex('owner','owner');for(const name of ['records','history','blobs'])d.createObjectStore(name,{keyPath:['space','id']}).createIndex('space','space');d.createObjectStore('plans');};
  q.onsuccess=()=>{const d=q.result;if(settled){d.close();return;}settled=true;d.onversionchange=()=>{d.close();this.opening=undefined;};resolve(d);};
  q.onerror=q.onblocked=()=>{settled=true;this.opening=undefined;reject(q.error??Error('Die Archivablage wird von einer anderen Version verwendet.'));};
 });}
 private key(scope:string){return JSON.stringify([this.owner,scope]);}
 private announce(scope:string){try{this.channel?.postMessage({owner:this.owner,scope});}catch{}queueMicrotask(()=>this.changed(scope,false));}
 private async config(tx:IDBTransaction){const config=await request<Config|undefined>(tx.objectStore('config').get(this.owner));if(config&&(config.version!==1||typeof config.device!=='string'||typeof config.scope!=='string'||typeof config.bound!=='boolean'))throw Error('Unbekannte Archivablage. Vorhandene Daten bleiben erhalten.');return config;}
 private async metadata(tx:IDBTransaction,scope:string){const s=await request<Space|undefined>(tx.objectStore('spaces').get(this.key(scope)));if(!s||s.owner!==this.owner||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error('Der Archivbereich ist nicht verfügbar. Vorhandene Daten bleiben erhalten.');return s;}
 private makeSpace(id:string,label:string,binding?:Binding):Space{return {key:this.key(id),owner:this.owner,id,label,clock:{},revision:0,pending:false,dataLength:canonical(emptyLibrary(this.plugin,this.library)).length,...binding?{binding}:{}};}
 private async read(tx:IDBTransaction,scope:string):Promise<Snapshot>{
  const [config,space,rows,history]=await Promise.all([this.config(tx),this.metadata(tx,scope),request<{space:string;id:string;record:RecordData}[]>(tx.objectStore('records').index('space').getAll(this.key(scope))),request<{space:string;id:string;history:History}[]>(tx.objectStore('history').index('space').getAll(this.key(scope)))]);
  if(!config?.device)throw Error('Archiv wurde noch nicht geöffnet.');const data=emptyLibrary(this.plugin,this.library);data.clock=space.clock;
  for(const row of rows)data.records[row.id]=row.record;for(const row of history)data.history[row.id]=row.history;
  return {space,data:validateLibrary(data,this.plugin,this.library),device:config.device};
 }
 async initialize(){const db=await this.database(),scope=await transaction(db,['config','spaces'],'readwrite',async tx=>{let c=await this.config(tx);if(!c){c={version:1,device:uuid(),scope:'local',bound:false};tx.objectStore('config').put(c,this.owner);tx.objectStore('spaces').put(this.makeSpace('local','Nur auf diesem Gerät'));}return c.scope;});return this.snapshot(scope);}
 async snapshot(scope?:string){const db=await this.database();return transaction(db,['config','spaces','records','history'],'readonly',async tx=>{const selected=scope??(await this.config(tx))?.scope;if(!selected)throw Error('Archiv wurde noch nicht geöffnet.');return this.read(tx,selected);});}
 async spaces(){const db=await this.database();return transaction(db,['spaces'],'readonly',tx=>request<Space[]>(tx.objectStore('spaces').index('owner').getAll(this.owner)));}
 async select(scope:string){const db=await this.database();await transaction(db,['config','spaces'],'readwrite',async tx=>{await this.metadata(tx,scope);const c=await this.config(tx);if(!c)throw Error('Archiv wurde noch nicht geöffnet.');tx.objectStore('config').put({...c,scope},this.owner);});this.announce(scope);return this.snapshot(scope);}
 private save(tx:IDBTransaction,before:Snapshot,next:LibraryData):Snapshot{
  if(before.space.readOnly)throw Error('Diese lokale Ausgangskopie ist schreibgeschützt. Bitte eine Sicherung exportieren.');validateLibrary(next,this.plugin,this.library);
  for(const id of Object.keys(before.data.records))if(!next.records[id])throw Error('Archivdaten dürfen nicht unbemerkt entfernt werden.');
  for(const id of Object.keys(before.data.history))if(!next.history[id])throw Error('Archivfassungen dürfen nicht unbemerkt entfernt werden.');
  if(canonical(before.data)===canonical(next))return before;
  for(const [id,record]of Object.entries(next.records))if(canonical(before.data.records[id]??null)!==canonical(record))tx.objectStore('records').put({space:before.space.key,id,record});
  for(const [id,history]of Object.entries(next.history))if(!before.data.history[id])tx.objectStore('history').put({space:before.space.key,id,history});
  const space={...before.space,clock:next.clock,revision:before.space.revision+1,pending:true,dataLength:canonical(next).length};tx.objectStore('spaces').put(space);return {space,data:next,device:before.device};
 }
 async mutate(scope:string,action:(data:LibraryData,device:string)=>LibraryData){const db=await this.database(),result=await transaction(db,['config','spaces','records','history'],'readwrite',async tx=>{const before=await this.read(tx,scope);return this.save(tx,before,action(before.data,before.device));});this.announce(scope);return result;}
 async patch(scope:string,id:string,patch:Partial<Fields>,observed:Partial<Record<Field,string[]>>,retain=false){
  if(retain){const s=await this.mutate(scope,(data,device)=>writeFields(data,id,patch,device,observed,true));return {record:s.data.records[id],space:s.space};}
  const db=await this.database(),result=await transaction(db,['config','spaces','records','history'],'readwrite',async tx=>{
   const [c,space,row]=await Promise.all([this.config(tx),this.metadata(tx,scope),request<{record:RecordData}|undefined>(tx.objectStore('records').get([this.key(scope),id]))]);
   if(!c||space.readOnly||!row)throw Error('Dieser Archiveintrag kann nicht bearbeitet werden.');const mini=emptyLibrary(this.plugin,this.library);mini.clock=space.clock;mini.records[id]=row.record;
   const next=writeFields(mini,id,patch,c.device,observed);validateLibrary(next);const priorLength=space.dataLength??canonical((await this.read(tx,scope)).data).length,dataLength=priorLength+canonical(next.records[id]).length-canonical(row.record).length+canonical(next.clock).length-canonical(space.clock).length;if(dataLength>256*1024*1024)throw Error('Der Archivbestand erreicht die Speicherformatgrenze. Diese Änderung wurde nicht gespeichert; der bisherige Bestand bleibt lesbar.');const updated={...space,clock:next.clock,revision:space.revision+1,pending:true,dataLength};
   tx.objectStore('records').put({space:space.key,id,record:next.records[id]});tx.objectStore('spaces').put(updated);for(const [id,history]of Object.entries(next.history))tx.objectStore('history').put({space:space.key,id,history});
   return {record:next.records[id],space:updated};
  });this.announce(scope);return result;
 }
 async blob(scope:string,hash:string){const db=await this.database();return transaction(db,['blobs'],'readonly',async tx=>{const row=await request<{bytes?:ArrayBuffer;mime?:string;blob?:Blob}|undefined>(tx.objectStore('blobs').get([this.key(scope),hash]));return row?.bytes?new Blob([row.bytes],{type:row.mime}):row?.blob;});}
 async import(scope:string,data:LibraryData,blobs:Map<string,Blob>){
  validateLibrary(data,this.plugin,this.library);const binary=new Map<string,{bytes:ArrayBuffer;mime:string}>();for(const [hash,blob]of blobs){const bytes=await blob.arrayBuffer();if(await digest(new Uint8Array(bytes))!==hash)throw Error('Eine Archivdatei hat eine ungültige Prüfsumme.');binary.set(hash,{bytes,mime:blob.type});}
  const db=await this.database(),result=await transaction(db,['config','spaces','records','history','blobs'],'readwrite',async tx=>{const before=await this.read(tx,scope),next=mergeLibraries(before.data,data);
   for(const [hash,ref]of mediaHashes(next)){const blob=blobs.get(hash);if(blob&&blob.size!==ref.bytes)throw Error('Eine Archivdatei hat eine ungültige Länge.');}
   const result=this.save(tx,before,next);for(const [id,raw]of binary)tx.objectStore('blobs').put({space:before.space.key,id,...raw});return result;
  });this.announce(scope);return result;
 }
 async attach(scope:string,blob:Blob,action:(data:LibraryData,device:string,hash:string)=>LibraryData){const bytes=await blob.arrayBuffer(),hash=await digest(new Uint8Array(bytes)),db=await this.database();
  const result=await transaction(db,['config','spaces','records','history','blobs'],'readwrite',async tx=>{const before=await this.read(tx,scope),next=action(before.data,before.device,hash);const ref=mediaHashes(next).get(hash);if(!ref||ref.bytes!==blob.size)throw Error('Die Medienbeschreibung stimmt nicht mit der Originaldatei überein.');const result=this.save(tx,before,next);tx.objectStore('blobs').put({space:before.space.key,id:hash,bytes,mime:blob.type});return result;});this.announce(scope);return result;
 }
 /** First binding preserves the local ID for in-flight saves and creates an
  * independent, read-only snapshot including raw attachments atomically. */
 async connect(binding:Binding,label:string,check:()=>void){binding={accountId:binding.accountId,root:binding.root};const db=await this.database();
  const id=await transaction(db,['config','spaces','records','history','blobs'],'readwrite',async tx=>{const c=await this.config(tx);if(!c)throw Error('Archiv wurde noch nicht geöffnet.');const spaces=await request<Space[]>(tx.objectStore('spaces').index('owner').getAll(this.owner));check();let target=spaces.find(s=>!s.readOnly&&s.binding?.accountId===binding.accountId&&s.binding.root===binding.root);
   if(!target&&!c.bound){const local=await this.read(tx,'local');check();const backup={...this.makeSpace('local-backup:'+uuid(),'Lokale Ausgangskopie'),clock:local.data.clock,dataLength:canonical(local.data).length,readOnly:true};tx.objectStore('spaces').put(backup);
    for(const name of ['records','history','blobs'])for(const row of await request<any[]>(tx.objectStore(name).index('space').getAll(local.space.key)))tx.objectStore(name).put({...row,space:backup.key});
    target={...local.space,label,binding,pending:!!Object.keys(local.data.records).length};
   }target??=this.makeSpace('drive:'+JSON.stringify([binding.accountId,binding.root]),label,binding);check();tx.objectStore('spaces').put(target);tx.objectStore('config').put({...c,bound:true,scope:target.id},this.owner);return target.id;
  });this.announce(id);return this.snapshot(id);
 }
 async plan<T>(scope:string,update?:(value:T|undefined)=>T|undefined){const db=await this.database();return transaction(db,['spaces','plans'],update?'readwrite':'readonly',async tx=>{await this.metadata(tx,scope);const s=tx.objectStore('plans'),key=this.key(scope),value=await request<T|undefined>(s.get(key));if(!update)return value;const next=update(value);if(next===undefined)s.delete(key);else s.put(next,key);return next;});}
 async confirm(scope:string,revision:number,receipt:string){const db=await this.database(),result=await transaction(db,['spaces'],'readwrite',async tx=>{const space=await this.metadata(tx,scope);if(space.revision!==revision)return false;tx.objectStore('spaces').put({...space,pending:false,receipt});return true;});this.announce(scope);return result;}
 async close(){this.channel?.close();(await this.opening)?.close();this.opening=undefined;}
}
