/** In-memory Google wire, exercising the real authenticated DriveApi methods.
 * Synthetic data only. Responses model atomic media/metadata and v2 ETags. */
export class LabDriveServer {
 files=new Map<string,any>();bodies=new Map<string,Uint8Array>();versions=new Map<string,number>();calls:{method:string;url:string;headers:Record<string,string>}[]=[];
 next=0;lostNextReply=false;truncateNext=false;raceNextPut=false;
 constructor(){this.files.set('root-a',{id:'root-a',name:'STROMSCRIPT',mimeType:'application/vnd.google-apps.folder',parents:['root'],capabilities:{canAddChildren:true},shared:false});}
 private json(value:any,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});}
 private etag(id:string){return '"version-'+(this.versions.get(id)??0)+'"';}
 private store(meta:any,bytes?:Uint8Array){const prior=this.files.get(meta.id);const file={...prior,...meta,createdTime:prior?.createdTime??'2026-12-23T00:00:00.000Z',capabilities:{canAddChildren:meta.mimeType==='application/vnd.google-apps.folder'},size:String(bytes?.length??0)};this.files.set(file.id,file);if(bytes)this.bodies.set(file.id,bytes);this.versions.set(file.id,(this.versions.get(file.id)??0)+1);return file;}
 fetch=async(input:RequestInfo|URL,init:RequestInit={}):Promise<Response>=>{
  const url=new URL(String(input)),method=init.method??'GET',headers=Object.fromEntries(new Headers(init.headers).entries());this.calls.push({method,url:url.href,headers});
  if(url.hostname!=='www.googleapis.com'||headers.authorization!=='Bearer synthetic-lab-token')return this.json({error:'Wrong auth or target'},403);
  if(url.pathname==='/drive/v3/files/generateIds')return this.json({ids:['generated-'+(++this.next)]});
  const match=url.pathname.match(/^\/drive\/v[23]\/files\/([^/]+)$/);
  if(match&&method==='GET'){
   const id=match[1],file=this.files.get(id);if(!file||file.trashed)return this.json({error:'not found'},404);
   if(url.searchParams.get('alt')==='media')return new Response(this.bodies.get(id)??new Uint8Array(),{headers:{'Content-Type':file.mimeType,'Content-Length':String(this.bodies.get(id)?.length??0)}});
   return this.json({...file,etag:this.etag(id)});
  }
  if(url.pathname==='/drive/v3/files'&&method==='GET'){
   const q=url.searchParams.get('q')??'',parents=[...q.matchAll(/'([^']+)' in parents/g)].map(m=>m[1]),props=[...q.matchAll(/appProperties has \{ key='([^']+)' and value='([^']*)' \}/g)],mime=q.match(/mimeType='([^']+)'/)?.[1];
   return this.json({files:[...this.files.values()].filter(f=>!f.trashed&&parents.every(p=>f.parents?.includes(p))&&(!mime||f.mimeType===mime)&&props.every(([,k,v])=>f.appProperties?.[k]===v))});
  }
  if(url.pathname==='/drive/v3/files'&&method==='POST'){
   const meta=JSON.parse(String(init.body));if(this.files.has(meta.id))return this.json({error:'duplicate'},409);return this.json(this.store(meta));
  }
  if(url.pathname.startsWith('/upload/drive/')){
   const content=typeof init.body==='string'?init.body:await(init.body as Blob).text(),boundary=headers['content-type'].match(/boundary=(.+)$/)![1];
   const parts=content.split('--'+boundary),meta=JSON.parse(parts[1].slice(parts[1].indexOf('\r\n\r\n')+4).replace(/\r\n$/,''));
   let body=parts[2].slice(parts[2].indexOf('\r\n\r\n')+4).replace(/\r\n$/,'');
   const id=method==='POST'?meta.id:url.pathname.split('/').at(-1)!;
   if(method==='POST'&&this.files.has(id))return this.json({error:'duplicate'},409);
   if(method==='PUT'){
    if(this.raceNextPut){this.raceNextPut=false;this.versions.set(id,(this.versions.get(id)??0)+1);}
    if(headers['if-match']!==this.etag(id))return this.json({error:'stale etag'},412);
   }
   if(this.truncateNext){this.truncateNext=false;body=body.slice(0,-1);}
   const appProperties=meta.appProperties??Object.fromEntries((meta.properties??[]).map((p:any)=>[p.key,p.value]));
   const file=this.store({...this.files.get(id),...meta,id,name:meta.name??meta.title,appProperties},new TextEncoder().encode(body));
   if(this.lostNextReply){this.lostNextReply=false;throw new TypeError('Synthetic lost upload reply');}
   return this.json({id:file.id,etag:this.etag(id)});
  }
  throw Error('Unhandled synthetic Google request: '+method+' '+url.pathname);
 };
}
