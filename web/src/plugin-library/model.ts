/** Pure API-2 library data. Per-field observed registers preserve concurrent
 * author text; hierarchy, media and source references use stable identities. */
import {canonical,dotKey,mergeRegister,primary,type Clock,type Register,type Version} from '../idea-lab/model';
export {canonical,dotKey,primary};
export type Kind='world'|'category'|'entry'|'media';
export type Link={token:string;occurrence:number;target:string};
export type BlobRef={hash:string;bytes:number;mime:string};
export type Source={kind:'script'|'idea'|'lab';name:string;projectId?:string;blockId?:string;ideaId?:string;scope?:string;noteId?:string;excerpt?:string};
export type Fields={kind:Kind;title:string;parent:string|null;order:number;text:string;websiteText:string;aliases:string[];links:Link[];websiteLinks:Link[];materials:string[];websiteMaterials:string[];hero:string|null;websiteHero:string|null;caption:string;projects:{id:string;name:string}[];sources:Source[];blob:BlobRef|null;deleted:{batch:string}|null};
export type Field=keyof Fields;
export type RecordData={fields:Partial<{[K in Field]:Register<Fields[K]>}>};
export type History={record:string;field:Field;version:Version<unknown>};
export type LibraryData={format:'stromscript.plugin-library';version:1;plugin:string;library:string;clock:Clock;records:Record<string,RecordData>;history:Record<string,History>};
export const uuid=()=>crypto.randomUUID();
export const validId=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
export const validOwner=(plugin:string,library:string)=>/^de\.stromscript\.[a-z][a-z0-9.-]{0,100}$/.test(plugin)&&/^[a-z][a-z0-9.-]{0,79}$/.test(library);
export const keys:Field[]=['kind','title','parent','order','text','websiteText','aliases','links','websiteLinks','materials','websiteMaterials','hero','websiteHero','caption','projects','sources','blob','deleted'];
const object=(x:any):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>!['__proto__','constructor','prototype'].includes(k));
const text=(x:unknown,max=8*1024*1024)=>typeof x==='string'&&x.length<=max;
const array=(x:any,p:(x:any)=>boolean,max=50000)=>Array.isArray(x)&&x.length<=max&&x.every(p);
export function validField(key:Field,v:any):boolean{
 if(!keys.includes(key))return false;
 if(key==='kind')return ['world','category','entry','media'].includes(v);
 if(key==='parent'||key==='hero'||key==='websiteHero')return v===null||validId(v);
 if(key==='order')return typeof v==='number'&&Number.isFinite(v);
 if(key==='deleted')return v===null||object(v)&&validId(v.batch)&&Object.keys(v).length===1;
 if(key==='materials'||key==='websiteMaterials')return array(v,validId);
 if(key==='aliases')return array(v,x=>text(x,4096),10000);
 if(key==='links'||key==='websiteLinks')return array(v,x=>object(x)&&text(x.token,8192)&&Number.isSafeInteger(x.occurrence)&&x.occurrence>=0&&validId(x.target));
 if(key==='projects')return array(v,x=>object(x)&&validId(x.id)&&text(x.name,4096));
 if(key==='sources')return array(v,x=>object(x)&&['script','idea','lab'].includes(x.kind)&&text(x.name,4096)&&['projectId','blockId','ideaId','noteId'].every(k=>x[k]===undefined||validId(x[k]))&&(x.scope===undefined||text(x.scope,4096))&&(x.excerpt===undefined||text(x.excerpt)));
 if(key==='blob')return v===null||object(v)&&/^[a-f0-9]{64}$/.test(v.hash)&&Number.isSafeInteger(v.bytes)&&v.bytes>=0&&v.bytes<=128*1024*1024&&text(v.mime,100)&&/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(v.mime);
 return text(v,key==='title'||key==='caption'?4096:undefined);
}
export const emptyLibrary=(plugin:string,library:string):LibraryData=>{if(!validOwner(plugin,library))throw Error('Ungültiger Bibliotheksbereich.');return {format:'stromscript.plugin-library',version:1,plugin,library,clock:{},records:{},history:{}};};
export const heads=(r:Register<any>|undefined)=>r?.values.map(v=>dotKey(v.dot))??[];
export function value<K extends Field>(r:RecordData|undefined,key:K,fallback:Fields[K]):Fields[K]{const reg=r?.fields[key];return reg?primary(reg as Register<Fields[K]>).value:fallback;}
export const kind=(r:RecordData)=>value(r,'kind','entry');
const union=(a:Clock,b:Clock)=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,Math.max(a[k]??0,b[k]??0)]));
export function mergeLibraries(...inputs:LibraryData[]):LibraryData{
 if(!inputs.length)throw Error('Bibliothekskennung fehlt.');const result=emptyLibrary(inputs[0].plugin,inputs[0].library);
 for(const d of inputs){if(d.plugin!==result.plugin||d.library!==result.library)throw Error('Fremder Bibliotheksbereich.');result.clock=union(result.clock,d.clock);
  for(const [id,r]of Object.entries(d.records)){const out=result.records[id]??={fields:{}};for(const key of keys){const a=out.fields[key] as Register<any>|undefined,b=r.fields[key] as Register<any>|undefined;if(b)(out.fields as any)[key]=a?mergeRegister(a,b):structuredClone(b);}}
  for(const [key,h]of Object.entries(d.history)){if(result.history[key]&&canonical(result.history[key])!==canonical(h))throw Error('Widersprüchliche Archivfassung.');result.history[key]=structuredClone(h);}
 }return result;
}
export function writeFields(data:LibraryData,id:string,patch:Partial<Fields>,device:string,observed:Partial<Record<Field,string[]>>={},retain=false):LibraryData{
 if(!validId(id)||!validId(device)||!Object.keys(patch).length)throw Error('Ungültige Archivänderung.');
 const next={...data,clock:{...data.clock},records:{...data.records},history:retain?{...data.history}:data.history},counter=(next.clock[device]??0)+1;if(!Number.isSafeInteger(counter))throw Error('Archivzähler ausgeschöpft.');next.clock[device]=counter;
 const record=next.records[id]={fields:{...data.records[id]?.fields}};
 for(const key of Object.keys(patch) as Field[]){const v=patch[key];if(!validField(key,v))throw Error('Ungültiges Archivfeld: '+key);const old=record.fields[key] as Register<any>|undefined,seen=new Set(observed[key]??[]);
  if(retain&&old)for(const version of old.values){const h={record:id,field:key,version};next.history[id+':'+key+':'+dotKey(version.dot)]=structuredClone(h);}
  (record.fields as any)[key]={clock:union(old?.clock??{},{[device]:counter}),values:[...(old?.values.filter(v=>!seen.has(dotKey(v.dot)))??[]),{dot:{device,counter},value:structuredClone(v)}]};
 }return next;
}
export const observed=(r:RecordData|undefined)=>Object.fromEntries(keys.map(k=>[k,heads(r?.fields[k] as Register<any>|undefined)])) as Record<Field,string[]>;
export const directlyDeleted=(r:RecordData|undefined)=>!!r?.fields.deleted?.values.some(v=>v.value!==null);
export function ancestors(data:LibraryData,id:string):string[]{const seen=new Set<string>();let at:string|null=id;while(at&&data.records[at]&&!seen.has(at)){seen.add(at);at=value(data.records[at],'parent',null);}return [...seen];}
export const deleted=(data:LibraryData,id:string)=>ancestors(data,id).some(x=>directlyDeleted(data.records[x]));
export const worldOf=(data:LibraryData,id:string)=>ancestors(data,id).find(x=>kind(data.records[x])==='world');
export function children(data:LibraryData,parent:string|null,trash=false){return Object.keys(data.records).filter(id=>kind(data.records[id])!=='media'&&value(data.records[id],'parent',null)===parent&&(trash||!deleted(data,id))).sort((a,b)=>value(data.records[a],'order',0)-value(data.records[b],'order',0)||a.localeCompare(b));}
export const entries=(data:LibraryData,world?:string)=>Object.keys(data.records).filter(id=>kind(data.records[id])==='entry'&&!deleted(data,id)&&(!world||worldOf(data,id)===world));
export function createRecord(data:LibraryData,device:string,type:Kind,title:string,parent:string|null,id=uuid()){
 if(parent&&(!data.records[parent]||deleted(data,parent)||!['world','category'].includes(kind(data.records[parent]))))throw Error('Die Zielkategorie ist nicht verfügbar.');
 return {id,data:writeFields(data,id,{kind:type,title,parent,order:children(data,parent,true).length*100,text:'',websiteText:'',aliases:[],links:[],websiteLinks:[],materials:[],websiteMaterials:[],hero:null,websiteHero:null,caption:'',projects:[],sources:[],blob:null,deleted:null},device)};
}
export function moveRecord(data:LibraryData,device:string,id:string,parent:string|null,before?:string){
 const record=data.records[id];if(!record||deleted(data,id))throw Error('Der Eintrag ist nicht verfügbar.');
 if(kind(record)==='world'&&parent!==null||kind(record)!=='world'&&parent===null)throw Error('Wähle eine passende Welt oder Kategorie.');
 if(parent&&(!data.records[parent]||deleted(data,parent)||!['world','category'].includes(kind(data.records[parent]))||ancestors(data,parent).includes(id)))throw Error('Eine Kategorie kann nicht in sich selbst verschoben werden.');
 const siblings=children(data,parent).filter(x=>x!==id);let at=before?siblings.indexOf(before):siblings.length;if(at<0)throw Error('Das Ziehziel ist nicht mehr aktuell.');siblings.splice(at,0,id);
 let next=writeFields(data,id,{parent},device,observed(record));for(const [i,sibling]of siblings.entries())next=writeFields(next,sibling,{order:i*100},device,observed(next.records[sibling]));return next;
}
export function deleteTree(data:LibraryData,device:string,id:string){const batch=uuid();let next=data;for(const target of Object.keys(data.records).filter(x=>ancestors(data,x).includes(id)))next=writeFields(next,target,{deleted:{batch}},device,observed(next.records[target]));return next;}
export function restoreTree(data:LibraryData,device:string,id:string){const batches=new Set(data.records[id]?.fields.deleted?.values.flatMap(v=>v.value?[v.value.batch]:[])??[]);let next=data;
 for(const [target,r]of Object.entries(data.records)){const seen=r.fields.deleted?.values.filter(v=>v.value&&batches.has(v.value.batch)).map(v=>dotKey(v.dot))??[];if(seen.length)next=writeFields(next,target,{deleted:null},device,{deleted:seen});}return next;
}
export function duplicateTree(data:LibraryData,device:string,id:string,parent=value(data.records[id],'parent',null)){
 const ids=Object.keys(data.records).filter(x=>ancestors(data,x).includes(id)),map=new Map(ids.map(x=>[x,uuid()]));
 for(const key of ids)for(const media of [...value(data.records[key],'materials',[]),...value(data.records[key],'websiteMaterials',[]),value(data.records[key],'hero',null),value(data.records[key],'websiteHero',null)].filter((x):x is string=>!!x))if(!map.has(media)&&data.records[media])map.set(media,uuid());
 let next=data;for(const [old,fresh]of map){const r=data.records[old],patch:Partial<Fields>={};for(const k of keys)if(r.fields[k])(patch as any)[k]=value(r,k,null as never);
  patch.deleted=null;patch.title=old===id?value(r,'title','')+' (Kopie)':value(r,'title','');patch.parent=old===id?parent:(map.get(value(r,'parent','')!)??value(r,'parent',null));
  for(const k of ['materials','websiteMaterials'] as const)patch[k]=value(r,k,[]).map(x=>map.get(x)??x);
  for(const k of ['hero','websiteHero'] as const){const x=value(r,k,null);patch[k]=x?map.get(x)??x:null;}
  for(const k of ['links','websiteLinks'] as const)patch[k]=value(r,k,[]).map(x=>({...x,target:map.get(x.target)??x.target}));
  next=writeFields(next,fresh,patch,device);
 }return {data:next,id:map.get(id)!};
}
export function validateLibrary(input:unknown,plugin?:string,library?:string):LibraryData{
 const d=input as LibraryData,fail=():never=>{throw Error('Unbekannter, beschädigter oder zu großer Archivbestand. Vorhandene Daten bleiben erhalten.');};
 if(!object(d)||d.format!=='stromscript.plugin-library'||d.version!==1||!validOwner(d.plugin,d.library)||plugin&&d.plugin!==plugin||library&&d.library!==library||!object(d.clock)||!object(d.records)||!object(d.history))fail();
 if(Object.keys(d.records).length>100000||canonical(d).length>256*1024*1024)fail();
 const validClock=(c:any)=>object(c)&&Object.entries(c).every(([device,n])=>validId(device)&&Number.isSafeInteger(n)&&Number(n)>=0);
 if(!validClock(d.clock))fail();
 for(const [id,r]of Object.entries(d.records)){
  if(!validId(id)||!object(r)||!object(r.fields)||!r.fields.kind)fail();
  for(const [key,reg]of Object.entries(r.fields) as [Field,Register<any>][]){if(!keys.includes(key)||!object(reg)||!validClock(reg.clock)||!Array.isArray(reg.values)||!reg.values.length||reg.values.length>10000)fail();const seen=new Set<string>();
   for(const v of reg.values){if(!object(v)||!object(v.dot)||!validId(v.dot.device)||!Number.isSafeInteger(v.dot.counter)||v.dot.counter<=0||(reg.clock[v.dot.device]??0)<v.dot.counter||seen.has(dotKey(v.dot as any))||!validField(key,v.value))fail();seen.add(dotKey(v.dot as any));}
   for(const [device,n]of Object.entries(reg.clock))if((d.clock[device]??0)<Number(n))fail();
  }
  if(new Set(r.fields.kind!.values.map(v=>v.value)).size!==1)fail();
 }
 for(const [key,h]of Object.entries(d.history)){if(!object(h)||!validId(h.record)||!keys.includes(h.field)||!object(h.version)||!object(h.version.dot)||!validId(h.version.dot.device)||!Number.isSafeInteger(h.version.dot.counter)||h.version.dot.counter<=0||!validField(h.field,h.version.value)||key!==h.record+':'+h.field+':'+dotKey(h.version.dot))fail();}
 return structuredClone(d);
}
export function mediaHashes(data:LibraryData){const hashes=new Map<string,BlobRef>();for(const r of Object.values(data.records))for(const v of r.fields.blob?.values??[])if(v.value){const prior=hashes.get(v.value.hash);if(prior&&prior.bytes!==v.value.bytes)throw Error('Widersprüchliche Medienkennung.');hashes.set(v.value.hash,v.value);}return hashes;}
export const fold=(s:string)=>s.normalize('NFC').toLocaleLowerCase('de').replace(/[ßẞ]/g,'ss');
export function bindLinks(data:LibraryData,id:string,text:string,previous:Link[]=[]):Link[]{const counts=new Map<string,number>(),links:Link[]=[];const world=worldOf(data,id);
 for(const match of text.matchAll(/\[\[([^\]\n]+)\]\]/g)){const token=match[1],occurrence=counts.get(token)??0;counts.set(token,occurrence+1);const raw=token.split('|')[0],old=previous.find(l=>l.token===token&&l.occurrence===occurrence);let target=old?.target;
  if(!target){if(validId(raw)&&data.records[raw])target=raw;else{const found=entries(data).filter(x=>(worldOf(data,x)===world||raw.includes('/'))&&[value(data.records[x],'title',''),...value(data.records[x],'aliases',[])].some(name=>fold(name)===fold(raw)));if(found.length===1)target=found[0];}}
  if(target)links.push({token,occurrence,target});
 }return links;
}
