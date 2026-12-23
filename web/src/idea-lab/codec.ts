import {canonical,validateLab,type LabData,type Note,type NoteCopy,type Register} from './model';
import type {LabBinding} from './store';
export interface TextRef {id:string;sha256:string;bytes:number}
export interface TextPayload {title:string;body:string;sha256:string;bytes:number}
interface WireCopy extends Omit<NoteCopy,'text'> {text:TextRef}
interface WireNote extends Omit<Note,'text'|'alternatives'> {text:TextRef;alternatives?:WireCopy[]}
export interface LabIndex {format:'stromscript.idea-lab-index';version:1;scope:LabBinding;deviceId:string;data:Omit<LabData,'notes'>&{notes:Record<string,Register<WireNote>>}}
const encoder=new TextEncoder(),maxIndex=16*1024*1024,maxText=32*1024*1024;
const object=(x:any):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export async function checksum(bytes:Uint8Array):Promise<string>{return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes).buffer))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function reference(value:unknown):TextRef{
 if(!object(value)||Object.keys(value).some(k=>!['id','sha256','bytes'].includes(k))||typeof value.id!=='string'||!/^[a-zA-Z0-9_-]+$/.test(value.id)||typeof value.sha256!=='string'||!/^[a-f0-9]{64}$/.test(value.sha256)||!Number.isSafeInteger(value.bytes)||value.bytes<0||value.bytes>maxText)throw Error('Ungültige Idea-Lab-Textreferenz. Lokale Daten bleiben erhalten.');
 return value as unknown as TextRef;
}
export async function textPayload(title:string,text:string):Promise<TextPayload>{
 const body='# '+title+'\n\n'+text,bytes=encoder.encode(body);if(bytes.byteLength>maxText)throw Error('Die Idea-Lab-Notiz ist für eine einzelne Drive-Datei zu groß.');
 if(new TextDecoder().decode(bytes)!==body)throw Error('Die Notiz enthält ungültige Unicode-Zeichen. Die lokale Originalfassung bleibt erhalten.');
 return {title,body,sha256:await checksum(bytes),bytes:bytes.byteLength};
}
/** Allocate/reserve only. The caller uploads every returned Markdown payload
 * before publishing this complete index as the multi-file commit point. */
export async function packLab(data:LabData,scope:LabBinding,deviceId:string,allocate:(payload:TextPayload)=>Promise<TextRef>,check:()=>void=()=>{}):Promise<{index:LabIndex;texts:TextPayload[]}>{
 check();validateLab(data);const payloads=new Map<string,TextPayload>(),refs=new Map<string,Promise<TextRef>>();
 const ref=async(title:string,text:string)=>{
  check();const payload=await textPayload(title,text),key=payload.sha256;check();
  if(!refs.has(key)){const pending=(async()=>{const assigned=reference(await allocate(payload));if(assigned.sha256!==payload.sha256||assigned.bytes!==payload.bytes)throw Error('Die vorgemerkte Textdatei gehört zu einer anderen Notizfassung.');return assigned;})();refs.set(key,pending);payloads.set(key,payload);}
  return refs.get(key)!;
 };
 const notes:Record<string,Register<WireNote>>={};
 for(const [id,register]of Object.entries(data.notes)){
  const values=[];
  for(const version of register.values){const {text,alternatives,...rest}=version.value;
   const value:WireNote={...rest,text:await ref(version.value.title,text)};
   if(alternatives)value.alternatives=await Promise.all(alternatives.map(async({text,...copy})=>({...copy,text:await ref(copy.title,text)})));
   values.push({dot:{...version.dot},value});
  }
  notes[id]={clock:{...register.clock},values};
 }
 const index:LabIndex={format:'stromscript.idea-lab-index',version:1,scope:{accountId:scope.accountId,root:scope.root},deviceId,data:{...structuredClone(data),notes}};
 if(encoder.encode(canonical(index)).byteLength>maxIndex)throw Error('Die Idea-Lab-Verwaltungsdatei ist zu groß. Keine Übertragung wurde bestätigt.');
 return {index,texts:[...payloads.values()]};
}
export function inspectIndex(input:unknown,scope:LabBinding):LabIndex{
 if(!object(input)||input.format!=='stromscript.idea-lab-index'||input.version!==1)throw Error('Unbekannte Idea-Lab-Indexversion. Keine lokale Fassung wurde ersetzt.');
 if(Object.keys(input).some(k=>!['format','version','scope','deviceId','data'].includes(k))||!object(input.scope)||Object.keys(input.scope).some(k=>!['accountId','root'].includes(k))||input.scope.accountId!==scope.accountId||input.scope.root!==scope.root)throw Error('Idea-Lab-Index gehört zu einem anderen Konto oder Speicherort.');
 if(typeof input.deviceId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(input.deviceId)||!object(input.data)||!object(input.data.notes)||Object.keys(input.data.notes).length>10000||encoder.encode(JSON.stringify(input)).byteLength>maxIndex)throw Error('Ungültige Idea-Lab-Verwaltungsdatei.');
 for(const register of Object.values(input.data.notes) as any[]){
  if(!object(register)||!Array.isArray(register.values)||register.values.length>1000)throw Error('Ungültige Idea-Lab-Textfassungen.');
  for(const v of register.values){if(!object(v)||!object(v.value)||typeof v.value.title!=='string')throw Error('Ungültige Idea-Lab-Notizmetadaten.');reference(v.value.text);
   if(v.value.alternatives!==undefined){if(!Array.isArray(v.value.alternatives)||v.value.alternatives.length>2000)throw Error('Ungültige Idea-Lab-Konfliktkopien.');for(const copy of v.value.alternatives){if(!object(copy)||typeof copy.title!=='string')throw Error('Ungültige Idea-Lab-Konfliktkopie.');reference(copy.text);}}
  }
 }
 return input as unknown as LabIndex;
}
export function indexReferences(index:LabIndex):TextRef[]{
 const refs=new Map<string,TextRef>();
 for(const r of Object.values(index.data.notes))for(const v of r.values)for(const ref of [v.value.text,...(v.value.alternatives??[]).map(copy=>copy.text)]){
  reference(ref);if(refs.has(ref.id)&&canonical(refs.get(ref.id))!==canonical(ref))throw Error('Widersprüchliche Idea-Lab-Dateireferenz.');refs.set(ref.id,ref);
 }
 if([...refs.values()].reduce((sum,r)=>sum+r.bytes,0)>64*1024*1024)throw Error('Die Idea-Lab-Textreferenzen überschreiten die Speichergrenze.');
 return [...refs.values()];
}
export async function unpackLab(raw:unknown,scope:LabBinding,load:(ref:TextRef)=>Promise<Uint8Array>,check:()=>void=()=>{}):Promise<LabData>{
 check();const index=inspectIndex(raw,scope),bytes=new Map<string,string>();
 for(const ref of indexReferences(index)){
  const body=await load(ref);
  if(!(body instanceof Uint8Array)||body.byteLength!==ref.bytes||await checksum(body)!==ref.sha256)throw Error('Eine Idea-Lab-Textdatei wurde nicht vollständig und unverändert bestätigt.');
  check();let decoded:string;try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(body);}catch{throw Error('Eine Idea-Lab-Textdatei ist kein gültiges UTF-8.');}bytes.set(ref.id,decoded);
 }
 const text=(title:string,ref:TextRef)=>{const body=bytes.get(ref.id),prefix='# '+title+'\n\n';if(body===undefined||!body.startsWith(prefix))throw Error('Titel und Markdown-Fassung des Idea Lab stimmen nicht überein.');return body.slice(prefix.length);};
 const notes:LabData['notes']={};
 for(const [id,r]of Object.entries(index.data.notes))notes[id]={clock:{...r.clock},values:r.values.map(v=>{
  const {text:ref,alternatives,...rest}=v.value,value:Note={...rest,text:text(rest.title,ref)};
  if(alternatives)value.alternatives=alternatives.map(copy=>({...copy,text:text(copy.title,copy.text)}));
  return {...v,dot:{...v.dot},value};
 })};
 check();return validateLab({...structuredClone(index.data),notes});
}
