import {stopLibraries} from '../plugin-library/bridge';
import {version} from '../../package.json';
import {catalogURL,trustedOffer,unpack,type Offer} from './package';
import {installed,readInstalled,readData,writeData,checkedValue,checkedData,saveInstalled,commitCandidate,uninstallPackage,type Installed,type Data} from './storage';
import {validateContribution,registerContributions,removeContributions,type Contribution,type OwnedContribution} from './registry';
export type Host={read:()=>unknown;list:()=>unknown;insert:(text:string)=>Promise<unknown>};
let host:Host={read:()=>null,list:()=>[],insert:async()=>{throw Error('Kein Skript verfügbar.');}};
export const extensionErrors=new Map<string,string>();
const notify=()=>window.dispatchEvent(new Event('strom-extensions-changed'));
class Live {
 worker:Worker;data:Data;staging=true;entries:Contribution[]=[];private rpc=Promise.resolve();private writes=Promise.resolve();error?:unknown;dead=false;
 private readyResolve!:()=>void;private readyReject!:(e:unknown)=>void;private timer:ReturnType<typeof setTimeout>;private tickets=new Map<number,{resolve:()=>void;reject:(e:unknown)=>void;timer:ReturnType<typeof setTimeout>}>();private serial=0;
 readonly ready:Promise<void>;
 constructor(readonly record:Installed,data:Data,wasm:Uint8Array){
  this.data=structuredClone(data);this.ready=new Promise((resolve,reject)=>{this.readyResolve=resolve;this.readyReject=reject;});
  this.worker=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});
  this.timer=setTimeout(()=>this.fail(Error('Die Erweiterung antwortet beim Laden nicht.')),3000);
  this.worker.onmessage=({data})=>{
   if(data.type==='emit')this.rpc=this.rpc.then(()=>this.message(data.message)).catch(e=>this.fail(e));
   else if(data.type==='ready')void this.flush().then(()=>{clearTimeout(this.timer);this.readyResolve();},e=>this.fail(e));
   else if(data.type==='handled'){const t=this.tickets.get(data.ticket);if(t){this.tickets.delete(data.ticket);clearTimeout(t.timer);void this.flush().then(()=>{t.resolve();},t.reject);}}
   else if(data.type==='error')this.fail(Error(data.message));
  };
  this.worker.onerror=()=>this.fail(Error('Die Erweiterung konnte nicht ausgeführt werden.'));
  this.worker.postMessage({type:'start',wasm:wasm.slice().buffer,hostVersion:version,apiVersion:record.offer.manifest.apiVersion});
 }
 private allowed(permission:string){if(!this.record.offer.manifest.permissions.includes(permission as any))throw Error('Berechtigung fehlt: '+permission);}
 private async message(m:any){
  if(this.dead)return;
  if(!m||typeof m.op!=='string')throw Error('Ungültiger Plugin-Aufruf.');
  try{let value:unknown;
   if(m.op==='register'){
    const entry=m.entry as Contribution;validateContribution(entry);if(entry.view?.type==='library'||entry.action==='library.capture'){if(this.record.offer.manifest.apiVersion!==2)throw Error('Bibliotheken benötigen API 2.');this.allowed('library');if(entry.action)this.allowed('library.capture');}if(entry.view?.fields?.length)this.allowed('storage');if(!this.entries.some(c=>c.id===entry.id)&&this.entries.length>=32)throw Error('Zu viele Plugin-Einträge.');
    this.entries=this.entries.filter(c=>c.id!==entry.id);this.entries.push(structuredClone(entry));if(!this.staging)this.publish();
   }else if(m.op==='library.validate'){this.allowed('library');if(this.record.offer.manifest.apiVersion!==2||typeof m.library!=='string'||!/^[a-z][a-z0-9.-]{0,79}$/.test(m.library))throw Error('Ungültige Bibliothek.');value={schema:1,apiVersion:2};}
   else if(m.op==='storage.get'){this.allowed('storage');await this.writes;value=Object.hasOwn(this.data.values,m.key)?this.data.values[m.key]:null;}
   else if(m.op==='storage.set'){this.allowed('storage');await this.write(m.key,m.value);}
   else if(m.op==='project.read'){this.allowed('project.read');if(this.staging)throw Error('Projektzugriff erst nach Aktivierung.');value=host.read();}
   else if(m.op==='projects.list'){this.allowed('projects.list');if(this.staging)throw Error('Projektzugriff erst nach Aktivierung.');value=host.list();}
   else if(m.op==='project.insert'){this.allowed('project.insert');if(this.staging||typeof m.text!=='string'||m.text.length>100000)throw Error('Ungültige Einfügeanfrage.');value=await host.insert(m.text);}
   else throw Error('Unbekannter Plugin-Aufruf.');
   if(m.requestId!==undefined){const response={type:'response',requestId:m.requestId,ok:true,value};if(new TextEncoder().encode(JSON.stringify(response)).length>2*1024*1024)throw Error('Die Antwort überschreitet die API-1-Nachrichtengrenze von 2 MiB.');this.worker.postMessage({type:'event',event:response});}
  }catch(error){if(m.requestId!==undefined)this.worker.postMessage({type:'event',event:{type:'response',requestId:m.requestId,ok:false,error:String(error)}});else throw error;}
 }
 private owned(entry:Contribution):OwnedContribution{return {...entry,plugin:this.record.offer.manifest.id,permissions:[...this.record.offer.manifest.permissions],active:()=>!this.dead&&!this.staging,invoke:()=>{if(!this.dead)void this.event({type:'command',id:entry.id}).catch(e=>this.fail(e));},read:key=>Object.hasOwn(this.data.values,key)?this.data.values[key]:null,write:(key,value)=>this.write(key,value)};}
 private publish(){const values=this.entries.map(c=>this.owned(c));registerContributions(this.record.offer.manifest.id,values);if(values.some(c=>c.view?.type==='library'&&c.permissions?.includes('library.sync')))void import('../plugin-library/service').then(m=>m.resumeLibraries(values)).catch(()=>{});}
 write(key:string,value:unknown){
  this.allowed('storage');const safe=checkedValue(key,value);
  const task=this.writes.then(async()=>{if(this.staging)this.data.values=checkedData({...this.data.values,[key]:safe});else this.data=await writeData(this.record.offer.manifest.id,key,safe);});
  this.writes=task.catch(e=>{this.error=e;});return task;
 }
 async flush(){await this.rpc;await this.writes;if(this.error)throw this.error;}
 promote(){this.entries.forEach(validateContribution);this.staging=false;this.publish();}
 event(event:unknown){if(this.dead)return Promise.reject(Error('Erweiterung ist nicht aktiv.'));const ticket=++this.serial;return new Promise<void>((resolve,reject)=>{const timer=setTimeout(()=>{this.tickets.delete(ticket);reject(Error('Erweiterung antwortet nicht.'));},3000);this.tickets.set(ticket,{resolve,reject,timer});this.worker.postMessage({type:'event',event,ticket});});}
 fail(error:unknown){this.error=error;this.readyReject(error);for(const t of this.tickets.values()){clearTimeout(t.timer);t.reject(error);}this.tickets.clear();clearTimeout(this.timer);this.worker.terminate();this.dead=true;
  if(!this.staging){extensionErrors.set(this.record.offer.manifest.id,String(error));removeContributions(this.record.offer.manifest.id);void saveInstalled({...this.record,enabled:false}).catch(()=>{});notify();}
 }
 async stop(){if(!this.staging)await stopLibraries(this.record.offer.manifest.id);if(this.dead){await this.writes;this.dispose();return;}await this.flush();if(!this.dead){await this.event({type:'deactivate'});await this.flush();}this.dispose();}
 dispose(){clearTimeout(this.timer);for(const t of this.tickets.values()){clearTimeout(t.timer);t.reject(Error('Erweiterung beendet.'));}this.tickets.clear();this.dead=true;this.worker.terminate();if(!this.staging)removeContributions(this.record.offer.manifest.id);}
}
const live=new Map<string,Live>(),operations=new Map<string,AbortController>();
async function start(record:Installed){const {wasm}=await unpack(record.bytes,record.offer,version),data=await readData(record.offer.manifest.id),session=new Live(record,data,wasm);try{await session.ready;await session.event({type:'validate'});await session.flush();return session;}catch(e){session.dispose();throw e;}}
async function activate(record:Installed){const session=await start(record);try{await commitCandidate({...record,enabled:true},session.data,session.data.revision);session.promote();live.set(record.offer.manifest.id,session);return session;}catch(e){session.dispose();throw e;}}
async function exclusive(id:string,fn:(signal:AbortSignal)=>Promise<void>){if(operations.has(id))throw Error('Ein Vorgang für diese Erweiterung läuft bereits.');const controller=new AbortController();operations.set(id,controller);notify();try{await fn(controller.signal);}finally{operations.delete(id);notify();}}
export const extensionRuntime={
 async initialize(adapter:Host){host=adapter;for(const record of await installed())if(record.enabled)try{await exclusive(record.offer.manifest.id,async()=>{await activate(record);});}catch(e){extensionErrors.set(record.offer.manifest.id,String(e));await saveInstalled({...record,enabled:false});}notify();},
 installed,
 busy:(id:string)=>operations.has(id),
 async catalog(signal?:AbortSignal):Promise<Offer[]>{const response=await fetch(catalogURL,{cache:'no-store',credentials:'omit',signal,redirect:'error'});if(response.status===404)return [];if(!response.ok)throw Error('Erweiterungskatalog ist momentan nicht erreichbar.');const text=await response.text();if(text.length>262144)throw Error('Katalog zu groß.');const c=JSON.parse(text);if(c.format!=='stromscript.catalog'||c.version!==1||!Array.isArray(c.plugins)||c.plugins.length>100)throw Error('Ungültiger Erweiterungskatalog.');const ids=new Set<string>();return c.plugins.map((o:Offer)=>{trustedOffer(o);if(ids.has(o.manifest.id))throw Error('Doppelte Plugin-Kennung.');ids.add(o.manifest.id);return o;});},
 cancel(id:string){operations.get(id)?.abort();},
 async install(offer:Offer){trustedOffer(offer,version);const id=offer.manifest.id;await exclusive(id,async signal=>{
  let candidate:Live|undefined;const previous=await readInstalled(id),old=live.get(id);let stopped=false;
  const check=()=>{if(signal.aborted)throw Error('Installation wurde abgebrochen.');};
  try{const response=await fetch(offer.url,{cache:'no-store',credentials:'omit',signal,redirect:'error'});if(!response.ok)throw Error('Plugin-Paket nicht erreichbar.');if(Number(response.headers.get('content-length'))>2*1024*1024)throw Error('Plugin-Paket zu groß.');const bytes=new Uint8Array(await response.arrayBuffer());check();const {wasm}=await unpack(bytes,offer,version);check();
   if(old){await old.stop();live.delete(id);stopped=true;}const data=await readData(id),record:Installed={offer,bytes,enabled:previous?.enabled??true};candidate=new Live(record,data,wasm);await candidate.ready;await candidate.event({type:'validate'});await candidate.flush();candidate.entries.forEach(validateContribution);check();
   await commitCandidate(record,candidate.data,data.revision,signal);if(record.enabled){candidate.promote();live.set(id,candidate);}else candidate.dispose();extensionErrors.delete(id);notify();
  }catch(e){candidate?.dispose();if(stopped&&previous?.enabled)try{await activate(previous);}catch(restoreError){extensionErrors.set(id,String(restoreError));}throw e;}
 });},
 async enable(id:string,on:boolean){await exclusive(id,async()=>{const record=await readInstalled(id);if(!record)throw Error('Plugin ist nicht installiert.');if(on){if(live.has(id)&&!live.get(id)!.dead)return;await activate(record);extensionErrors.delete(id);}
 else{await live.get(id)?.stop();live.delete(id);await saveInstalled({...record,enabled:false});}});},
 async uninstall(id:string){await exclusive(id,async()=>{await live.get(id)?.stop();live.delete(id);await uninstallPackage(id);extensionErrors.delete(id);});},
};
