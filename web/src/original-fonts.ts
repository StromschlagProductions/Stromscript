/** Original device font resources. Never persisted with documents or logged.
 * Web aliases identify existing FontFaces; the native service resolves their
 * real family from these same bytes instead of substituting Courier Prime. */
import type { Document } from './model';
import { decodeNativeTiles } from './gdi-packet';
import { nativeCall } from './gdi-shared';
export interface OriginalFont { family:string;style:string;bytes:ArrayBuffer }
const originals=new Map<string,{bytes:ArrayBuffer;source:ArrayBuffer;revision:number}>();
const uploaded=new Map<string,number>();
const retired=new Set<string>();
const system=new Map<string,ArrayBuffer>();
let revision=0,tail:Promise<unknown>=Promise.resolve();
export function registerOriginalFont(alias:string,bytes:ArrayBuffer){
  if(bytes.byteLength>15_000_000)throw Error('Originalschrift maximal 15 MB.');
  if(originals.get(alias)?.source===bytes)return;
  retired.delete(alias);originals.set(alias,{bytes:bytes.slice(0),source:bytes,revision:++revision});
  window.dispatchEvent(new Event('strom-font-resources'));
}
export function removeOriginalFont(alias:string){originals.delete(alias);uploaded.delete(alias);retired.add(alias);}
function lane<T>(fn:()=>Promise<T>):Promise<T>{const result=tail.catch(()=>{}).then(fn);tail=result.catch(()=>{});return result;}
const bridge=()=> (window as any).__TAURI__?.core;
export async function nativePaint(encoded:Uint8Array){
  return lane(async()=>{
    const core=bridge();if(!core)throw Error('Nativer Zeichendienst fehlt.');
    while(retired.size){const aliases=[...retired].slice(0,8);decodeNativeTiles(await nativeCall(core.invoke.bind(core),new TextEncoder().encode(JSON.stringify({forgetFonts:aliases}))));for(const alias of aliases)retired.delete(alias);}
    for(const [alias,font] of originals){
      if(uploaded.get(alias)===font.revision)continue;
      const head=new TextEncoder().encode(JSON.stringify({font:{alias,bytes:font.bytes.byteLength}})+'\n');
      const packet=new Uint8Array(head.length+font.bytes.byteLength);packet.set(head);packet.set(new Uint8Array(font.bytes),head.length);
      const response=decodeNativeTiles(await nativeCall(core.invoke.bind(core),packet));
      if(!(response.header as any).fontLoaded)throw Error('Originalschrift konnte nicht nativ geladen werden.');
      uploaded.set(alias,font.revision);
    }
    return nativeCall(core.invoke.bind(core),encoded);
  }).catch(error=>{uploaded.clear();throw error;});
}
export const coverFamily=(name:string)=>['Helvetica','Sans Serif'].includes(name)?'Arial':['Times Roman','Serif'].includes(name)?'Times New Roman':name;
export function captureOutputFonts(doc:Document):OriginalFont[]{
  const result:OriginalFont[]=[];
  if(!doc.project?.cover?.enabled)return result;
  for(const item of doc.project.cover.items){
    if(item.type!=='text')continue;
    const family=coverFamily(item.font??'Courier Prime'),style=(item.bold?'bold':'')+(item.italic?'italic':'')||'regular';
    const bytes=originals.get(family)?.bytes??system.get(family+':'+style);
    if(bytes&&!result.some(f=>f.family===family&&f.style===style))result.push({family,style,bytes});
  }
  return result;
}
export async function outputOriginalFonts(doc:Document,known=captureOutputFonts(doc)):Promise<OriginalFont[]>{
  const result:OriginalFont[]=[];
  if(!doc.project?.cover?.enabled)return result;
  for(const item of doc.project.cover.items){
    if(item.type!=='text')continue;
    const family=coverFamily(item.font??'Courier Prime');if(family==='Courier Prime')continue;
    const style=(item.bold?'bold':'')+(item.italic?'italic':'')||'regular';
    if(result.some(f=>f.family===family&&f.style===style))continue;
    const local=known.find(f=>f.family===family&&f.style===style)?.bytes;
    if(local){result.push({family,style,bytes:local});continue;}
    if(!['Arial','Times New Roman'].includes(family)||!bridge())throw Error(`Originalschrift „${family}“ für das Titelblatt ist für die PDF-Einbettung nicht verfügbar.`);
    const key=family+':'+style;
    let bytes=system.get(key);
    if(!bytes){
      const response=await lane(()=>nativeCall(bridge().invoke.bind(bridge()),new TextEncoder().encode(JSON.stringify({systemFont:{family,bold:!!item.bold,italic:!!item.italic}}))));
      const decoded=decodeNativeTiles(response as ArrayBuffer);
      if((decoded.header as any).fontFamily!==family||!decoded.pixels.length)throw Error(`Originalschrift „${family}“ nicht verfügbar.`);
      bytes=decoded.pixels.slice().buffer as ArrayBuffer;
      if([...system.values()].reduce((s,b)=>s+b.byteLength,bytes.byteLength)>32_000_000)system.clear();
      system.set(key,bytes);
    }
    result.push({family,style,bytes});
  }
  return result;
}
