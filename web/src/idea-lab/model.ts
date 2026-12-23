/** Project-independent, observed-remove multi-value registers. Wall time never
 * decides which author's text survives. All functions are transport/DOM free. */
export type Clock=Record<string,number>;
export interface Dot {device:string;counter:number}
export interface Version<T> {dot:Dot;value:T}
export interface Register<T> {clock:Clock;values:Version<T>[]}
export interface Deletion {batch:string;collectionId?:string}
export interface Collection {title:string;order:number;deleted?:Deletion}
export interface NoteCopy {key:string;title:string;text:string;collectionId:string;order:number}
export interface Note {title:string;text:string;collectionId:string;order:number;deleted?:Deletion;alternatives?:NoteCopy[]}
export interface LabData {format:'stromscript.idea-lab';version:1;clock:Clock;collections:Record<string,Register<Collection>>;notes:Record<string,Register<Note>>}
export const emptyLab=():LabData=>({format:'stromscript.idea-lab',version:1,clock:{},collections:{},notes:{}});
export const dotKey=(dot:Dot)=>`${dot.device}:${dot.counter}`;
export const uuid=()=>crypto.randomUUID();
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const object=(x:any):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const count=(n:any)=>Number.isSafeInteger(n)&&n>=0;
export function canonical(value:unknown):string {
  const sort=(x:any):any=>Array.isArray(x)?x.map(sort):object(x)?Object.fromEntries(Object.keys(x).sort().map(key=>[key,sort(x[key])])):x;
  return JSON.stringify(sort(value));
}
function clockUnion(...clocks:Clock[]):Clock {const out:Clock={};for(const clock of clocks)for(const [id,n]of Object.entries(clock))out[id]=Math.max(out[id]??0,n);return out;}
export function primary<T>(register:Register<T>):Version<T> {
  if(!register.values.length)throw Error('Idea-Lab-Fassung fehlt.');
  return [...register.values].sort((a,b)=>b.dot.counter-a.dot.counter||a.dot.device.localeCompare(b.dot.device))[0];
}
export function mergeRegister<T>(a:Register<T>,b:Register<T>):Register<T>{
  const left=new Map(a.values.map(v=>[dotKey(v.dot),v])),right=new Map(b.values.map(v=>[dotKey(v.dot),v]));
  const values:Version<T>[]=[];
  for(const key of new Set([...left.keys(),...right.keys()])){
    const av=left.get(key),bv=right.get(key);
    if(av&&bv&&canonical(av)!==canonical(bv))throw Error('Widersprüchliche Idea-Lab-Fassungskennung. Keine Fassung wurde ersetzt.');
    const v=av??bv!;
    if(av&&bv||(av?b.clock[v.dot.device]??0:a.clock[v.dot.device]??0)<v.dot.counter)values.push(v);
  }
  return {clock:clockUnion(a.clock,b.clock),values:values.sort((a,b)=>dotKey(a.dot).localeCompare(dotKey(b.dot)))};
}
export function mergeLabs(...inputs:LabData[]):LabData{
  const result=emptyLab();
  for(const input of inputs){result.clock=clockUnion(result.clock,input.clock);
    for(const kind of ['collections','notes'] as const){
      const target=result[kind] as Record<string,Register<any>>;
      for(const [id,register]of Object.entries(input[kind]))target[id]=target[id]?mergeRegister(target[id],register):{clock:{...register.clock},values:structuredClone([...register.values].sort((a,b)=>dotKey(a.dot).localeCompare(dotKey(b.dot))))};
    }
  }
  return result;
}
export function hasDeletion(register:Register<{deleted?:Deletion}>|undefined){return !!register?.values.some(v=>v.value.deleted);}
export function noteDeleted(data:LabData,id:string){const r=data.notes[id];return !r||hasDeletion(r)||r.values.some(v=>hasDeletion(data.collections[v.value.collectionId]));}
export const collectionIds=(data:LabData,deleted=false)=>Object.keys(data.collections).filter(id=>hasDeletion(data.collections[id])===deleted).sort((a,b)=>primary(data.collections[a]).value.order-primary(data.collections[b]).value.order||a.localeCompare(b));
export const noteIds=(data:LabData,collectionId?:string,deleted=false)=>Object.keys(data.notes).filter(id=>noteDeleted(data,id)===deleted&&(!collectionId||data.notes[id].values.some(v=>v.value.collectionId===collectionId))).sort((a,b)=>primary(data.notes[a]).value.order-primary(data.notes[b]).value.order||a.localeCompare(b));
function put<T>(data:LabData,kind:'notes'|'collections',id:string,value:T,device:string,observed:string[]):LabData{
  if(!idPattern.test(id)||!idPattern.test(device))throw Error('Ungültige Idea-Lab-Identität.');
  const records=data[kind] as Record<string,Register<T>>,prior=records[id];
  const counter=(data.clock[device]??0)+1;if(!Number.isSafeInteger(counter))throw Error('Idea-Lab-Zähler ist ausgeschöpft.');
  const selected=new Set(observed),version={dot:{device,counter},value:structuredClone(value)};
  const register={clock:clockUnion(prior?.clock??{},{[device]:counter}),values:[...(prior?.values.filter(v=>!selected.has(dotKey(v.dot)))??[]),version].sort((a,b)=>dotKey(a.dot).localeCompare(dotKey(b.dot)))};
  return {...data,clock:{...data.clock,[device]:counter},[kind]:{...records,[id]:register}};
}
export function writeCollection(data:LabData,id:string,value:Collection,device:string,observed:string[]=[]){return put(data,'collections',id,value,device,observed);}
export function writeNote(data:LabData,id:string,value:Note,device:string,observed:string[]=[]){if(!data.collections[value.collectionId])throw Error('Die Ziel-Sammlung fehlt.');return put(data,'notes',id,value,device,observed);}
export const heads=<T>(register:Register<T>)=>register.values.map(v=>dotKey(v.dot));
function copies(register:Register<Note>,except?:string):NoteCopy[]{
  const out=new Map<string,NoteCopy>();
  for(const v of register.values){for(const copy of v.value.alternatives??[])out.set(copy.key,copy);
    const key=dotKey(v.dot);if(key!==except)out.set(key,{key,title:v.value.title,text:v.value.text,collectionId:v.value.collectionId,order:v.value.order});
  }
  return [...out.values()].sort((a,b)=>a.key.localeCompare(b.key));
}
export function resolveNote(data:LabData,id:string,chosen:string,device:string):LabData{
  const register=data.notes[id],version=register?.values.find(v=>dotKey(v.dot)===chosen);
  if(!version)throw Error('Die gewählte Konfliktfassung ist nicht mehr aktuell.');
  if(hasDeletion(register)&&!version.value.deleted)throw Error('Diese Notiz liegt im Papierkorb. Bitte ausdrücklich wiederherstellen.');
  return writeNote(data,id,{...version.value,alternatives:copies(register,chosen)},device,heads(register));
}
export function deleteNote(data:LabData,id:string,device:string,batch=uuid(),collectionId?:string):LabData{
  const register=data.notes[id];if(!register)throw Error('Notiz fehlt.');
  const value=primary(register).value;
  return writeNote(data,id,{...value,alternatives:copies(register),deleted:{batch,...(collectionId?{collectionId}:{})}},device,heads(register));
}
export function restoreNote(data:LabData,id:string,device:string,batch?:string):LabData{
  const register=data.notes[id];if(!register)throw Error('Notiz fehlt.');
  const relevant=register.values.filter(v=>v.value.deleted&&(!batch||v.value.deleted.batch===batch));
  if(!relevant.length)return data;
  const value={...primary({clock:register.clock,values:relevant}).value};delete value.deleted;
  value.alternatives=copies(register);
  return writeNote(data,id,value,device,batch?relevant.map(v=>dotKey(v.dot)):heads(register));
}
export function deleteCollection(data:LabData,id:string,device:string):LabData{
  const register=data.collections[id];if(!register)throw Error('Sammlung fehlt.');
  const batch=uuid(),children=noteIds(data,id);
  let result=writeCollection(data,id,{...primary(register).value,deleted:{batch}},device,heads(register));
  for(const child of children)result=deleteNote(result,child,device,batch,id);
  return result;
}
export function restoreCollection(data:LabData,id:string,device:string):LabData{
  const register=data.collections[id];if(!register)throw Error('Sammlung fehlt.');
  const batches=new Set(register.values.flatMap(v=>v.value.deleted?[v.value.deleted.batch]:[]));
  const value={...primary(register).value};delete value.deleted;
  let result=writeCollection(data,id,value,device,heads(register));
  for(const [noteId,note]of Object.entries(data.notes))for(const batch of batches)if(note.values.some(v=>v.value.deleted?.batch===batch&&v.value.deleted.collectionId===id))result=restoreNote(result,noteId,device,batch);
  return result;
}
export function duplicateNote(data:LabData,id:string,device:string,newId=uuid()):{data:LabData;id:string}{
  const source=primary(data.notes[id]).value;
  return {id:newId,data:writeNote(data,newId,{title:source.title+' (Kopie)',text:source.text,collectionId:source.collectionId,order:source.order+1},device)};
}
export function exportCollection(data:LabData,id:string,markdown:boolean):string{
  const collection=primary(data.collections[id]).value;
  const heading=(title:string,level:number)=>markdown?'#'.repeat(level)+' '+title.replace(/[\r\n]/g,' '):title;
  return [heading(collection.title,1),...noteIds(data,id).map(noteId=>{const note=primary(data.notes[noteId]).value;return heading(note.title,2)+'\n\n'+note.text;})].join('\n\n')+'\n';
}
export function validateLab(input:unknown):LabData{
  if(!object(input)||input.format!=='stromscript.idea-lab'||input.version!==1)throw Error('Unbekanntes Idea-Lab-Format. Der vorhandene Bestand bleibt erhalten.');
  const fail=()=>{throw Error('Ungültiger oder zu großer Idea-Lab-Bestand. Keine Daten wurden ersetzt.');};
  const known=(value:Record<string,unknown>,keys:string[])=>Object.keys(value).every(key=>keys.includes(key));
  if(!known(input,['format','version','clock','collections','notes']))fail();
  if(new TextEncoder().encode(JSON.stringify(input)).byteLength>64*1024*1024)fail();
  const validClock=(v:any):v is Clock=>object(v)&&Object.keys(v).length<=10000&&Object.entries(v).every(([id,n])=>idPattern.test(id)&&count(n));
  if(!validClock(input.clock)||!object(input.collections)||!object(input.notes)||Object.keys(input.collections).length>1000||Object.keys(input.notes).length>10000)fail();
  for(const kind of ['collections','notes'] as const)for(const [id,r]of Object.entries(input[kind]) as [string,any][]){
    if(!idPattern.test(id)||!object(r)||!known(r,['clock','values'])||!validClock(r.clock)||!Array.isArray(r.values)||!r.values.length||r.values.length>1000)fail();
    const seen=new Set<string>();
    for(const v of r.values){
      if(!object(v)||!known(v,['dot','value'])||!object(v.dot)||!known(v.dot,['device','counter'])||!idPattern.test(v.dot.device)||!count(v.dot.counter)||v.dot.counter===0||(r.clock[v.dot.device]??0)<v.dot.counter||(input.clock[v.dot.device]??0)<(r.clock[v.dot.device]??0))fail();
      const key=dotKey(v.dot);if(seen.has(key))fail();seen.add(key);
      const x=v.value;
      if(!object(x)||!known(x,kind==='notes'?['title','text','collectionId','order','deleted','alternatives']:['title','order','deleted'])||typeof x.title!=='string'||x.title.length>4096||!Number.isFinite(x.order))fail();
      if(x.deleted&&(!object(x.deleted)||!known(x.deleted,['batch','collectionId'])||!idPattern.test(x.deleted.batch)||x.deleted.collectionId!==undefined&&!idPattern.test(x.deleted.collectionId)))fail();
      if(kind==='notes'){
        if(typeof x.text!=='string'||x.text.length>8*1024*1024||!idPattern.test(x.collectionId)||!input.collections[x.collectionId])fail();
        if(x.alternatives!==undefined&&(!Array.isArray(x.alternatives)||x.alternatives.length>2000||x.alternatives.some((a:any)=>!object(a)||!known(a,['key','title','text','collectionId','order'])||typeof a.key!=='string'||typeof a.title!=='string'||typeof a.text!=='string'||!idPattern.test(a.collectionId)||!Number.isFinite(a.order))))fail();
      }
    }
    for(const [device,n]of Object.entries(r.clock))if((input.clock[device]??0)<Number(n))fail();
  }
  return structuredClone(input) as LabData;
}
