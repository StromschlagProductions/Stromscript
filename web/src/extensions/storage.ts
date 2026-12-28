import {createStore,get,setMany,del,keys,update} from 'idb-keyval';
import {validKey} from './registry';
const store=createStore('stromscript-extensions-v1','extensions');
export type Data={revision:number;values:Record<string,unknown>};
export type Installed={offer:import('./package').Offer;bytes:Uint8Array;enabled:boolean};
export const installed=async()=>{const ids=(await keys(store)).filter(k=>String(k).startsWith('package:'));return (await Promise.all(ids.map(k=>get<Installed>(k,store)))).filter((v):v is Installed=>!!v);};
export const readData=async(id:string)=>(await get<Data>('data:'+id,store))??{revision:0,values:{}};
export const readInstalled=(id:string)=>get<Installed>('package:'+id,store);
export const saveInstalled=(v:Installed)=>setMany([['package:'+v.offer.manifest.id,v]],store);
export const uninstallPackage=(id:string)=>del('package:'+id,store);
export function checkedValue(key:string,value:unknown){const json=JSON.stringify(value);if(!validKey(key)||json===undefined||json.length>1024*1024)throw Error('Plugin-Daten zu groß oder ungültig.');return JSON.parse(json);}
export function checkedData(values:Record<string,unknown>){if(JSON.stringify(values).length>10*1024*1024)throw Error('Der lokale Plugin-Speicher ist voll (10 MB).');return values;}
export async function writeData(id:string,key:string,value:unknown){const safe=checkedValue(key,value);let result:Data|undefined;await update<Data>('data:'+id,old=>result={revision:(old?.revision??0)+1,values:checkedData({...old?.values,[key]:safe})},store);return result!;}
/** Code and data commit together; an interrupted transaction leaves the last good pair. */
export async function commitCandidate(v:Installed,data:Data,baseRevision:number,signal?:AbortSignal){
 checkedData(data.values);if(signal?.aborted)throw Error('Aktualisierung abgebrochen.');
 await store('readwrite',object=>new Promise<void>((resolve,reject)=>{
  const tx=object.transaction,request=object.get('data:'+v.offer.manifest.id),abort=()=>{try{tx.abort();}catch{}};
  signal?.addEventListener('abort',abort,{once:true});
  const done=()=>signal?.removeEventListener('abort',abort);
  request.onsuccess=()=>{const old=request.result as Data|undefined;if(signal?.aborted||(old?.revision??0)!==baseRevision){abort();return;}object.put({...data,revision:baseRevision+1},'data:'+v.offer.manifest.id);object.put(v,'package:'+v.offer.manifest.id);};
  tx.oncomplete=()=>{done();resolve();};tx.onerror=tx.onabort=()=>{done();reject(Error('Aktualisierung nicht übernommen. Die vorige Fassung und ihre Daten bleiben erhalten.'));};
 }));
 data.revision=baseRevision+1;
}
