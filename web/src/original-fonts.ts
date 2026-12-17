/** Original font bytes for PDF embedding; never persisted with scripts or logged. */
import type { Document } from './model';
export interface OriginalFont { family:string;style:string;bytes:ArrayBuffer }
const originals=new Map<string,{bytes:ArrayBuffer;source:ArrayBuffer}>();
const system=new Map<string,ArrayBuffer>();
const pending=new Map<string,Promise<ArrayBuffer>>();
const bridge=()=> (window as any).__TAURI__?.core;
export function registerOriginalFont(alias:string,bytes:ArrayBuffer){
  if(bytes.byteLength>15_000_000)throw Error('Originalschrift maximal 15 MB.');
  if(originals.get(alias)?.source===bytes)return;
  originals.set(alias,{bytes:bytes.slice(0),source:bytes});
  window.dispatchEvent(new Event('strom-font-resources'));
}
export function removeOriginalFont(alias:string){originals.delete(alias);}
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
      let request=pending.get(key);
      if(!request){
        request=Promise.resolve().then(async()=>{
          const response=await bridge().invoke('native_output_font',{family,bold:!!item.bold,italic:!!item.italic});
          const data=response instanceof ArrayBuffer?response:Array.isArray(response)?Uint8Array.from(response).buffer:undefined;
          if(!data?.byteLength||data.byteLength>15_000_000)throw Error(`Originalschrift „${family}“ nicht verfügbar.`);
          if([...system.values()].reduce((sum,b)=>sum+b.byteLength,data.byteLength)>32_000_000)system.clear();
          system.set(key,data);return data;
        }).finally(()=>pending.delete(key));
        pending.set(key,request);
      }
      bytes=await request;
    }
    result.push({family,style,bytes});
  }
  return result;
}
