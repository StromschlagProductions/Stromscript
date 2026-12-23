import {emptyLab,validateLab,canonical,mergeLabs,writeNote,writeCollection,uuid,type LabData,type Clock,type Register,type Note,type Collection} from './model';
export interface LabBinding {accountId:string;root:string}
export interface LabSpace {id:string;label:string;binding?:LabBinding;clock:Clock;revision:number;pending:boolean;receipt?:string;readOnly?:boolean}
interface Config {version:1;deviceId:string;activeScope:string;boundOnce:boolean}
interface EntityRow {space:string;kind:'notes'|'collections';id:string;register:Register<any>}
export interface LabSnapshot {space:LabSpace;data:LabData;deviceId:string}
const databaseName='stromscript-idea-lab-v1';
const request=<T>(q:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Idea Lab konnte nicht gelesen werden.'));});
async function transaction<T>(db:IDBDatabase,stores:string[],mode:IDBTransactionMode,run:(tx:IDBTransaction)=>Promise<T>):Promise<T>{
 const tx=db.transaction(stores,mode),done=new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error??Error('Lokale Idea-Lab-Sicherung fehlgeschlagen.'));tx.onabort=()=>reject(tx.error??Error('Lokale Idea-Lab-Sicherung wurde nicht abgeschlossen.'));});
 void done.catch(()=>{});
 try{const result=await run(tx);await done;return result;}catch(error){try{tx.abort();}catch{}await done.catch(()=>{});throw error;}
}
const scopeId=(b:LabBinding)=>'drive:'+JSON.stringify([b.accountId,b.root]);
const sameBinding=(a:LabBinding|undefined,b:LabBinding)=>a?.accountId===b.accountId&&a.root===b.root;
const newSpace=(id:string,label:string,binding?:LabBinding):LabSpace=>({id,label,...(binding?{binding}:{}),clock:{},revision:0,pending:false});
function spaceValue(value:any):LabSpace{
 if(!value||typeof value.id!=='string'||typeof value.label!=='string'||!Number.isSafeInteger(value.revision)||value.revision<0||typeof value.pending!=='boolean'||!value.clock||typeof value.clock!=='object')throw Error('Idea-Lab-Bereich ist beschädigt. Die vorhandenen Daten bleiben erhalten.');
 return value;
}
/** Typing writes only its register and scope counter. Whole snapshots are for
 * synchronization/group actions, never for every script keystroke. */
export class LabStore {
 private opening?:Promise<IDBDatabase>;
 private channel?:BroadcastChannel;
 constructor(private changed:(scope:string)=>void=()=>{}){
  if(typeof BroadcastChannel!=='undefined'){this.channel=new BroadcastChannel('stromscript-idea-lab-v1');this.channel.onmessage=event=>{if(typeof event.data?.scope==='string')this.changed(event.data.scope);};}
 }
 private database(){return this.opening??=new Promise<IDBDatabase>((resolve,reject)=>{
  let settled=false;
  const q=indexedDB.open(databaseName,1);
  q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('config');db.createObjectStore('spaces',{keyPath:'id'});db.createObjectStore('entities',{keyPath:['space','kind','id']}).createIndex('space','space');db.createObjectStore('plans');};
  q.onsuccess=()=>{const db=q.result;if(settled){db.close();return;}settled=true;db.onversionchange=()=>{db.close();this.opening=undefined;};resolve(db);};
  q.onerror=()=>{settled=true;this.opening=undefined;reject(q.error??Error('Idea Lab kann die lokale Ablage nicht öffnen.'));};
  q.onblocked=()=>{settled=true;this.opening=undefined;reject(Error('Eine andere Idea-Lab-Ansicht hält eine andere Ablageversion offen.'));};
 });}
 private announce(scope:string){
  // A disposed observer cannot turn an already committed save into a failure.
  try{this.channel?.postMessage({scope});}catch{/* The owning view may have closed while its transaction completed. */}
  queueMicrotask(()=>this.changed(scope));
 }
 private async config(tx:IDBTransaction){
  const config=await request<Config|undefined>(tx.objectStore('config').get('state'));
  if(config&&(config.version!==1||typeof config.deviceId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(config.deviceId)||typeof config.activeScope!=='string'||typeof config.boundOnce!=='boolean'))throw Error('Unbekannte Idea-Lab-Geräteablage. Vorhandene Daten bleiben erhalten.');
  return config;
 }
 private async metadata(tx:IDBTransaction,scope:string){return spaceValue(await request(tx.objectStore('spaces').get(scope)));}
 private async read(tx:IDBTransaction,scope:string):Promise<LabSnapshot>{
  const [config,space,rows]=await Promise.all([this.config(tx),this.metadata(tx,scope),request<EntityRow[]>(tx.objectStore('entities').index('space').getAll(IDBKeyRange.only(scope)))]);
  if(config?.version!==1||!config.deviceId)throw Error('Unbekannte Idea-Lab-Geräteablage.');
  const data=emptyLab();data.clock=space.clock;
  for(const row of rows){if(row.kind!=='notes'&&row.kind!=='collections')throw Error('Unbekannte Idea-Lab-Daten.');(data[row.kind] as Record<string,Register<any>>)[row.id]=row.register;}
  return {space,data:validateLab(data),deviceId:config.deviceId};
 }
 async initialize():Promise<LabSnapshot>{
  const db=await this.database();
  const scope=await transaction(db,['config','spaces'],'readwrite',async tx=>{
   let config=await this.config(tx);
   if(!config){config={version:1,deviceId:uuid(),activeScope:'local',boundOnce:false};tx.objectStore('config').put(config,'state');tx.objectStore('spaces').put(newSpace('local','Nur auf diesem Gerät'));}
   if(config.version!==1)throw Error('Unbekannte Idea-Lab-Geräteablage. Vorhandene Daten bleiben erhalten.');return config.activeScope;
  });return this.snapshot(scope);
 }
 async snapshot(scope?:string):Promise<LabSnapshot>{
  const db=await this.database();return transaction(db,['config','spaces','entities'],'readonly',async tx=>{const selected=scope??(await this.config(tx))?.activeScope;if(!selected)throw Error('Idea Lab ist noch nicht geöffnet.');return this.read(tx,selected);});
 }
 async spaces(){const db=await this.database();return transaction(db,['spaces'],'readonly',async tx=>(await request<LabSpace[]>(tx.objectStore('spaces').getAll())).map(spaceValue));}
 async select(scope:string){const db=await this.database();await transaction(db,['config','spaces'],'readwrite',async tx=>{await this.metadata(tx,scope);const config=await this.config(tx);if(!config)throw Error('Idea Lab ist noch nicht geöffnet.');tx.objectStore('config').put({...config,activeScope:scope},'state');});this.announce(scope);return this.snapshot(scope);}
 private async save(tx:IDBTransaction,before:LabSnapshot,next:LabData):Promise<LabSnapshot>{
  if(before.space.readOnly)throw Error('Diese lokale Ausgangskopie ist schreibgeschützt. Sammlung exportieren oder eine Notiz bewusst übernehmen.');
  validateLab(next);const entities=tx.objectStore('entities');let changed=canonical(before.data.clock)!==canonical(next.clock);
  for(const kind of ['collections','notes'] as const){
   for(const id of Object.keys(before.data[kind]))if(!next[kind][id])throw Error('Idea-Lab-Historie darf nicht unbemerkt entfernt werden.');
   for(const [id,register]of Object.entries(next[kind]))if(canonical(before.data[kind][id])!==canonical(register)){entities.put({space:before.space.id,kind,id,register} satisfies EntityRow);changed=true;}
  }
  if(!changed)return before;
  const space={...before.space,clock:next.clock,revision:before.space.revision+1,pending:true};tx.objectStore('spaces').put(space);
  return {space,data:next,deviceId:before.deviceId};
 }
 async mutate(scope:string,action:(data:LabData,device:string)=>LabData):Promise<LabSnapshot>{
  const db=await this.database(),result=await transaction(db,['config','spaces','entities'],'readwrite',async tx=>{const before=await this.read(tx,scope);return this.save(tx,before,action(before.data,before.deviceId));});this.announce(scope);return result;
 }
 async patch(scope:string,kind:'notes',id:string,value:Note,bases:string[]):Promise<{space:LabSpace;register:Register<Note>;deviceId:string}>;
 async patch(scope:string,kind:'collections',id:string,value:Collection,bases:string[]):Promise<{space:LabSpace;register:Register<Collection>;deviceId:string}>;
 async patch(scope:string,kind:'notes'|'collections',id:string,value:Note|Collection,bases:string[]){
  const db=await this.database(),result=await transaction(db,['config','spaces','entities'],'readwrite',async tx=>{
   const [config,space,prior]=await Promise.all([this.config(tx),this.metadata(tx,scope),request<EntityRow|undefined>(tx.objectStore('entities').get([scope,kind,id]))]);
   if(!config||space.readOnly)throw Error('Dieser Idea-Lab-Bestand kann nicht bearbeitet werden.');
   const mini=emptyLab();mini.clock=space.clock;if(prior)(mini[kind] as Record<string,Register<any>>)[id]=prior.register;
   if(kind==='notes'){
    const parents=new Set([(value as Note).collectionId,...(prior?.register.values.map(v=>(v.value as Note).collectionId)??[])]);
    for(const parent of parents){const row=await request<EntityRow|undefined>(tx.objectStore('entities').get([scope,'collections',parent]));if(row)mini.collections[parent]=row.register;}
   }
   const next=kind==='notes'?writeNote(mini,id,value as Note,config.deviceId,bases):writeCollection(mini,id,value as Collection,config.deviceId,bases);validateLab(next);
   const register=next[kind][id],updated={...space,clock:next.clock,revision:space.revision+1,pending:true};
   tx.objectStore('entities').put({space:scope,kind,id,register});tx.objectStore('spaces').put(updated);return {space:updated,register,deviceId:config.deviceId};
  });this.announce(scope);return result;
 }
 /** First binding keeps the local scope ID so queued typing stays with it.
  * The independent pre-binding snapshot is retained in the same transaction. */
 async connect(binding:LabBinding,label:string,check:()=>void=()=>{}):Promise<LabSnapshot>{
  // Persist only identity, never an authenticated capability passed by a caller.
  binding={accountId:binding.accountId,root:binding.root};
  const db=await this.database();
  const id=await transaction(db,['config','spaces','entities'],'readwrite',async tx=>{
   const config=await this.config(tx);if(!config)throw Error('Idea Lab ist noch nicht geöffnet.');
   const spaces=await request<LabSpace[]>(tx.objectStore('spaces').getAll());check();let target=spaces.find(s=>sameBinding(s.binding,binding)&&!s.readOnly);
   if(!target&&!config.boundOnce){
    const local=await this.read(tx,'local');check();const backup=newSpace('local-backup:'+uuid(),'Lokale Ausgangskopie');backup.clock=local.data.clock;backup.readOnly=true;tx.objectStore('spaces').put(backup);
    for(const kind of ['collections','notes'] as const)for(const [entityId,register]of Object.entries(local.data[kind]))tx.objectStore('entities').put({space:backup.id,kind,id:entityId,register});
    target={...local.space,label,binding,pending:!!Object.keys(local.data.collections).length};
   }
   target??=newSpace(scopeId(binding),label,binding);tx.objectStore('spaces').put(target);tx.objectStore('config').put({...config,boundOnce:true,activeScope:target.id},'state');return target.id;
  });this.announce(id);return this.snapshot(id);
 }
 async merge(scope:string,data:LabData){validateLab(data);return this.mutate(scope,local=>mergeLabs(local,data));}
 async plan<T>(scope:string,update?:(previous:T|undefined)=>T|undefined):Promise<T|undefined>{
  const db=await this.database();return transaction(db,['config','spaces','plans'],update?'readwrite':'readonly',async tx=>{if(!await this.config(tx))throw Error('Idea Lab ist noch nicht geöffnet.');await this.metadata(tx,scope);const store=tx.objectStore('plans'),previous=await request<T|undefined>(store.get(scope));if(!update)return previous;const next=update(previous);if(next===undefined)store.delete(scope);else store.put(next,scope);return next;});
 }
 async confirm(scope:string,revision:number,receipt:string){
  const db=await this.database();const confirmed=await transaction(db,['config','spaces'],'readwrite',async tx=>{if(!await this.config(tx))throw Error('Idea Lab ist noch nicht geöffnet.');const space=await this.metadata(tx,scope);if(space.revision!==revision)return false;tx.objectStore('spaces').put({...space,pending:false,receipt});return true;});this.announce(scope);return confirmed;
 }
 async close(){this.channel?.close();const db=await this.opening;db?.close();this.opening=undefined;}
}
