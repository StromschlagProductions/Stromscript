import {expect,type Page} from '@playwright/test';
import {fakeGoogle,type Stored} from './drive';
/** Synthetic private-font transport layered over the existing project fixture.
 * Binary multipart bytes stay binary, including in an offline-worker page.
 * No fake credential is ever sent to the real Google service. */
export async function fontGoogle(page:Page,files=new Map<string,Stored>()){
 const base=await fakeGoogle(page,files,{workerSafe:true});
 const role=(f:any)=>f?.meta.appProperties?.ssRole;
 const store=files as Map<string,Stored&{fontBytes?:Buffer}>;
 let account='synthetic-account-a',sequence=0,writes=0,reads=0,failResponse=false,failRead=false,etag=true,race=false;
 let gate:Promise<void>|undefined,release:(()=>void)|undefined,held=false;
 await page.exposeBinding('__syntheticFontFetch',async(_,input:{url:string;method:string;headers:Record<string,string>;bytes:number[]})=>{
  const u=new URL(input.url),path=u.pathname,method=input.method,id=decodeURIComponent(path.split('/').at(-1)||''),file=store.get(id);
  const json=(value:unknown,status=200)=>({status,body:JSON.stringify(value),contentType:'application/json'});
  if(method==='GET'&&path==='/drive/v3/files'&&/value='(?:fonts|bohemian-typewriter-v1)'/.test(u.searchParams.get('q')||'')){
   const q=u.searchParams.get('q')||'',parent=q.match(/'([^']+)' in parents/),mime=q.match(/mimeType='([^']+)'/),props=[...q.matchAll(/key='([^']+)' and value='([^']+)'/g)];
   return json({files:[...store.values()].filter(f=>!f.meta.trashed&&(!parent||f.meta.parents?.includes(parent[1]))&&(!mime||f.meta.mimeType===mime[1])&&props.every(p=>f.meta.appProperties?.[p[1]]===p[2])).map(f=>f.meta)});
  }
  if(method==='GET'&&path.startsWith('/drive/v3/files/')&&(u.searchParams.get('fields')||'').includes('shared')){
   if(!file)return json({},404);if(file.meta.__fontOwner&&file.meta.__fontOwner!==account)return json({},403);
   return json({id,shared:file.meta.shared??false,driveId:file.meta.driveId});
  }
  if(method==='GET'&&role(file)==='bohemian-typewriter-v1'){
   if(file!.meta.__fontOwner&&file!.meta.__fontOwner!==account)return json({},403);
   if(path.startsWith('/drive/v2/files/'))return json({id,...(etag?{etag:'"'+(file!.meta.testVersion||0)+'"'}:{})});
   if(u.searchParams.get('alt')==='media'){
    reads++;if(failRead)return json({},503);
    if(gate){held=true;await gate;gate=undefined;held=false;}
    if(file!.meta.trashed||!file!.fontBytes)return json({},404);
    return {status:200,bytes:Array.from(file!.fontBytes),contentType:file!.meta.mimeType};
   }
   return json(file!.meta);
  }
  if((method==='POST'&&path==='/upload/drive/v3/files'&&u.searchParams.get('uploadType')==='multipart')||(method==='PUT'&&path.startsWith('/upload/drive/v2/files/')&&role(file)==='bohemian-typewriter-v1')){
   const body=Buffer.from(input.bytes),boundary=input.headers['content-type'].split('boundary=')[1];
   const divider=Buffer.from('\r\n--'+boundary),header=body.indexOf('\r\n\r\n'),metaEnd=body.indexOf(divider,header+4);
   const meta=JSON.parse(body.subarray(header+4,metaEnd).toString('utf8'));
   if(method==='POST'&&meta.appProperties?.ssRole!=='bohemian-typewriter-v1')return null;
   expect(input.headers.authorization).toBe('Bearer SYNTHETIC_ACCESS_TOKEN');
   const secondHeader=body.indexOf('\r\n\r\n',metaEnd+divider.length),dataEnd=body.indexOf(divider,secondHeader+4),binary=body.subarray(secondHeader+4,dataEnd);
   if(method==='POST'){
    expect(store.has(meta.id)).toBe(false);writes++;
    store.set(meta.id,{meta:{...meta,size:String(binary.length),shared:false,trashed:false,createdTime:new Date(Date.UTC(2026,0,2,0,0,++sequence)).toISOString(),testVersion:0,__fontOwner:account},fontBytes:Buffer.from(binary)});
   }else{
    if(race){file!.meta.testVersion=(file!.meta.testVersion||0)+1;race=false;}
    if(input.headers['if-match']!=='"'+(file!.meta.testVersion||0)+'"')return json({},412);
    writes++;file!.meta.name=meta.title;file!.meta.mimeType=meta.mimeType;file!.meta.size=String(binary.length);file!.meta.testVersion=(file!.meta.testVersion||0)+1;
    for(const property of meta.properties)if(property.visibility==='PRIVATE')file!.meta.appProperties[property.key]=property.value;
    file!.fontBytes=Buffer.from(binary);
   }
   if(failResponse){failResponse=false;throw Error('Synthetic lost font response after commit');}
   return json({id:method==='POST'?meta.id:id});
  }
  return null;
 });
 await page.addInitScript(()=>{
  const original=window.fetch.bind(window);
  window.fetch=async(input,init)=>{
   const request=new Request(input,init),url=new URL(request.url);
   if(url.hostname!=='www.googleapis.com')return original(input,init);
   if(!navigator.onLine)throw new TypeError('Synthetic offline network');request.signal.throwIfAborted();
   const payload={url:request.url,method:request.method,headers:Object.fromEntries(request.headers),bytes:Array.from(new Uint8Array(await request.clone().arrayBuffer()))};
   let cancel:()=>void=()=>{};
   const abort=new Promise<never>((_,reject)=>{cancel=()=>reject(new DOMException('Aborted','AbortError'));request.signal.addEventListener('abort',cancel,{once:true});});
   try{
    const result=await Promise.race([(window as any).__syntheticFontFetch(payload),abort]);
    if(!result)return original(input,init);
    return new Response(result.bytes?Uint8Array.from(result.bytes):result.body,{status:result.status,headers:{'Content-Type':result.contentType}});
   }finally{request.signal.removeEventListener('abort',cancel);}
  };
 });
 return {...base,get fontWrites(){return writes;},get fontReads(){return reads;},get held(){return held;},
  failNextFontResponse(){failResponse=true;},failFontReads(value:boolean){failRead=value;},omitFontEtag(value:boolean){etag=!value;},raceNextFont(){race=true;},
  holdNextFontRead(){gate=new Promise(resolve=>release=resolve);},releaseFontRead(){release?.();},
  setAccount(value:string){account=value;base.setAccount(value);},
  fontFiles(){return [...store.values()].filter(f=>role(f)==='bohemian-typewriter-v1'&&!f.meta.trashed);}
 };
}
