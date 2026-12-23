import {canonical} from './model';
import {checksum,inspectIndex,indexReferences,type LabIndex,type TextRef,type TextPayload} from './codec';
import type {LabBinding} from './store';
export interface LabWire {request(url:string,init?:RequestInit):Promise<Response>;list(query:string):Promise<any[]>;file(id:string):Promise<any|undefined>;checkFolder(id:string):Promise<any>;createMetadata(meta:any):Promise<any>}
export interface RemoteLabIndex {id:string;folderId:string;etag:string;data:LabIndex}
export class LabDriveError extends Error {constructor(message:string,public status=0){super(message);}}
const api='https://www.googleapis.com/drive/v3/',upload='https://www.googleapis.com/upload/drive/v3/files';
const own="trashed = false and appProperties has { key='ssApp' and value='stromscript' }";
const googleId=(id:unknown):id is string=>typeof id==='string'&&/^[a-zA-Z0-9_-]+$/.test(id);
const quoted=(etag:unknown):etag is string=>typeof etag==='string'&&/^"[\x21\x23-\x7e]+"$/.test(etag);
const role={folder:'idea-lab',index:'idea-lab-index',text:'idea-lab-text'};
const invalid=(message:string):never=>{throw new LabDriveError(message);};
/** All requests go through the existing authenticated/abortable Drive client.
 * This capability is scoped to one verified account and selected app root. */
export class LabDrive {
 constructor(private wire:LabWire,readonly scope:LabBinding,private checkIdle:()=>void=()=>{}){if(!googleId(scope.root)||!googleId(scope.accountId))invalid('Ungültiger Idea-Lab-Speicherbereich.');}
 private properties(kind:string,extra:Record<string,string>={}){return {ssApp:'stromscript',ssRole:kind,ssSchema:'1',ssAccount:this.scope.accountId,ssRoot:this.scope.root,...extra};}
 private check(file:any,kind:string,parents:string[]){
  const p=file?.appProperties;
  if(!file||file.trashed||p?.ssApp!=='stromscript'||p.ssRole!==kind||p.ssSchema!=='1'||p.ssAccount!==this.scope.accountId||p.ssRoot!==this.scope.root||file.parents?.length!==1||!parents.includes(file.parents[0]))invalid('Die appverwaltete Idea-Lab-Ressource wurde verschoben oder verändert. Lokale Daten bleiben erhalten.');
  return file;
 }
 async folders(plannedId?:string):Promise<string[]>{
  await this.wire.checkFolder(this.scope.root);
  const files=await this.wire.list(own+` and mimeType='application/vnd.google-apps.folder' and '${this.scope.root}' in parents and appProperties has { key='ssRole' and value='${role.folder}' } and appProperties has { key='ssAccount' and value='${this.scope.accountId}' }`);
  if(plannedId&&!files.some(f=>f.id===plannedId)){const planned=await this.wire.file(plannedId);if(planned)files.push(planned);}
  const ids:string[]=[];
  for(const candidate of files){const folder=await this.wire.checkFolder(candidate.id);this.check(folder,role.folder,[this.scope.root]);if(!ids.includes(folder.id))ids.push(folder.id);}
  return ids.sort();
 }
 async ensureFolder(plannedId:string):Promise<string>{
  if(!googleId(plannedId))invalid('Idea-Lab-Ordnerkennung fehlt.');
  const folders=await this.folders(plannedId);if(folders.includes(plannedId))return plannedId;if(folders.length)return folders[0];
  try{await this.wire.createMetadata({id:plannedId,name:'Idea Lab',mimeType:'application/vnd.google-apps.folder',parents:[this.scope.root],appProperties:this.properties(role.folder)});}
  catch(error){if((error as any)?.status!==409)throw error;}
  const folder=await this.wire.checkFolder(plannedId);this.check(folder,role.folder,[this.scope.root]);return folder.id;
 }
 private async etag(id:string){
  if(!googleId(id))invalid('Ungültige Idea-Lab-Dateikennung.');
  const g=await(await this.wire.request(`https://www.googleapis.com/drive/v2/files/${id}?supportsAllDrives=true&fields=id,etag`)).json();
  if(g.id!==id||!quoted(g.etag))invalid('Drive hat keinen bedingt ersetzbaren Idea-Lab-Stand bestätigt.');return g.etag as string;
 }
 private async bytes(response:Response,limit:number):Promise<Uint8Array>{
  if(Number(response.headers.get('Content-Length'))>limit)invalid('Idea-Lab-Datei ist zu groß.');
  if(!response.body){const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)invalid('Idea-Lab-Datei ist zu groß.');return bytes;}
  const reader=response.body.getReader(),parts:Uint8Array[]=[];let size=0;
  try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();invalid('Idea-Lab-Datei ist zu groß.');}parts.push(value);}}finally{reader.releaseLock();}
  const result=new Uint8Array(size);let offset=0;for(const part of parts){result.set(part,offset);offset+=part.length;}return result;
 }
 private async readIndex(id:string,folders:string[]):Promise<RemoteLabIndex>{
  const etag=await this.etag(id),file=this.check(await this.wire.file(id),role.index,folders);
  if(file.mimeType!=='application/json'||Number(file.size)>16*1024*1024)invalid('Ungültige Idea-Lab-Verwaltungsdatei.');
  const response=await this.wire.request(api+`files/${id}?alt=media&supportsAllDrives=true`),bytes=await this.bytes(response,16*1024*1024);
  if(await this.etag(id)!==etag)throw new LabDriveError('Idea-Lab-Index wurde während des Lesens geändert.',412);
  if(await checksum(bytes)!==file.appProperties.ssDigest)invalid('Drive hat den Idea-Lab-Index nicht unverändert bestätigt.');
  this.checkIdle();let parsed:unknown;try{parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{invalid('Idea-Lab-Verwaltungsdatei ist beschädigt.');}
  const data=inspectIndex(parsed,this.scope);if(file.appProperties.ssDevice!==data.deviceId)invalid('Die Idea-Lab-Gerätezuordnung wurde verändert.');
  return {id,folderId:file.parents[0],etag,data};
 }
 async readIndexes(planned?:{folderId:string;indexId:string}):Promise<{folders:string[];indexes:RemoteLabIndex[]}>{
  const folders=await this.folders(planned?.folderId),files:any[]=[];
  for(const folder of folders)files.push(...await this.wire.list(own+` and '${folder}' in parents and appProperties has { key='ssRole' and value='${role.index}' } and appProperties has { key='ssAccount' and value='${this.scope.accountId}' }`));
  if(planned&&!files.some(f=>f.id===planned.indexId)){const file=await this.wire.file(planned.indexId);if(file)files.push(file);}
  const indexes:RemoteLabIndex[]=[];for(const id of [...new Set<string>(files.map(f=>f.id))].sort())indexes.push(await this.readIndex(id,folders));
  return {folders,indexes};
 }
 async readText(ref:TextRef,folders:string[]):Promise<Uint8Array>{
  const file=this.check(await this.wire.file(ref.id),role.text,folders);
  if(file.mimeType!=='text/markdown'||Number(file.size)!==ref.bytes||file.appProperties.ssDigest!==ref.sha256)invalid('Idea-Lab-Textdatei und Verwaltungsstand stimmen nicht überein.');
  const bytes=await this.bytes(await this.wire.request(api+`files/${ref.id}?alt=media&supportsAllDrives=true`),32*1024*1024);
  if(bytes.length!==ref.bytes||await checksum(bytes)!==ref.sha256)invalid('Die Idea-Lab-Textdatei ist unvollständig oder verändert.');return bytes;
 }
 private async multipart(id:string,folderId:string,kind:string,name:string,mime:string,body:string,digest:string,deviceId?:string,previous?:RemoteLabIndex){
  if(!googleId(id))invalid('Die vorgemerkte Idea-Lab-Dateikennung fehlt.');
  if(previous&&(previous.id!==id||!quoted(previous.etag)))invalid('Die sichere Idea-Lab-Indexquittung fehlt.');
  const properties=this.properties(kind,{ssDigest:digest,...(deviceId?{ssDevice:deviceId}:{})});
  const meta=previous?{title:name,mimeType:mime,properties:Object.entries(properties).map(([key,value])=>({key,value,visibility:'PRIVATE'}))}:{id,name,mimeType:mime,parents:[folderId],appProperties:properties};
  let boundary:string;do{boundary='stromscript_lab_'+crypto.randomUUID();}while(body.includes(boundary));
  const content=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${mime}; charset=UTF-8\r\n\r\n`,body,`\r\n--${boundary}--\r\n`]);
  return this.wire.request(previous?`https://www.googleapis.com/upload/drive/v2/files/${id}?uploadType=multipart&supportsAllDrives=true&fields=id,etag`:upload+'?uploadType=multipart&supportsAllDrives=true&ignoreDefaultVisibility=true&fields=id',{
   method:previous?'PUT':'POST',headers:{'Content-Type':`multipart/related; boundary=${boundary}`,...(previous?{'If-Match':previous.etag}:{})},body:content,
  });
 }
 async writeText(folderId:string,ref:TextRef,payload:TextPayload){
  const folders=await this.folders(folderId);if(!folders.includes(folderId))invalid('Idea-Lab-Ordner fehlt.');
  if(payload.sha256!==ref.sha256||payload.bytes!==ref.bytes)invalid('Vorgemerkte Idea-Lab-Fassung stimmt nicht überein.');
  const outgoing=new TextEncoder().encode(payload.body);if(outgoing.length!==ref.bytes||await checksum(outgoing)!==ref.sha256)invalid('Der vollständige Idea-Lab-Text stimmt nicht mit seiner Übertragungsquittung überein.');
  const current=await this.wire.file(ref.id);
  if(!current){
   const name=payload.title.replace(/[\x00-\x1f/\\]/g,' ').slice(0,160).trim()||'Notiz';
   try{await this.multipart(ref.id,folderId,role.text,name+'--'+ref.sha256.slice(0,12)+'.md','text/markdown',payload.body,ref.sha256);}
   catch(error){if((error as any)?.status===403||(error as any)?.status===401)throw error;const present=await this.wire.file(ref.id).catch(()=>undefined);if(!present)throw error;}
  }
  await this.readText(ref,folders);return ref;
 }
 async writeIndex(folderId:string,id:string,index:LabIndex,previous?:RemoteLabIndex):Promise<RemoteLabIndex>{
  inspectIndex(index,this.scope);const folders=await this.folders(folderId);if(!folders.includes(folderId))invalid('Idea-Lab-Ordner fehlt.');
  // Never publish the multi-file commit point while a referenced text is absent.
  for(const ref of indexReferences(index))await this.readText(ref,folders);
  const current=await this.wire.file(id),text=canonical(index),digest=await checksum(new TextEncoder().encode(text));
  if(current){
   const read=await this.readIndex(id,folders);
   if(read.data.deviceId!==index.deviceId)invalid('Diese Idea-Lab-Dateikennung gehört zu einem anderen Gerät.');
   if(canonical(read.data)===text)return read;
   if(!previous||read.etag!==previous.etag)throw new LabDriveError('Idea-Lab-Index wurde gleichzeitig geändert.',412);
  }else if(previous)throw new LabDriveError('Der bisherige Idea-Lab-Index fehlt; Abgleich bleibt ausstehend.',412);
  try{await this.multipart(id,folderId,role.index,'Index-'+index.deviceId+'.json','application/json',text,digest,index.deviceId,previous);}
  catch(error){if((error as any)?.status===412||(error as any)?.status===403||(error as any)?.status===401)throw error;const present=await this.wire.file(id).catch(()=>undefined);if(!present)throw error;const read=await this.readIndex(id,folders);if(canonical(read.data)!==text)throw error;return read;}
  const result=await this.readIndex(id,folders);if(canonical(result.data)!==text)throw new LabDriveError('Die vollständige Idea-Lab-Verwaltungsdatei wurde nicht bestätigt.',412);return result;
 }
}
