import {canonical,emptyLab,mergeLabs,uuid,type LabData} from './model';
import {packLab,unpackLab,indexReferences,type LabIndex,type TextRef,type TextPayload} from './codec';
import type {LabDrive,RemoteLabIndex} from './drive';
import type {LabBinding,LabStore} from './store';
export interface LabConnection extends LabBinding {key:string;label:string;drive:LabDrive;generateId:()=>Promise<string>;check:()=>void}
export interface LabUploadPlan {version:1;id:string;binding:LabBinding;deviceId:string;folderId:string;indexId:string;index:LabIndex;texts:TextPayload[];previous?:RemoteLabIndex}
export type SyncStore=Pick<LabStore,'snapshot'|'merge'|'plan'|'confirm'>;
export interface LabSyncResult {confirmed:boolean;revision:number}
const bindingEqual=(a:LabBinding,b:LabBinding)=>a.root===b.root&&a.accountId===b.accountId;
/** A frozen, durable upload intent survives a reload. Its index is the only
 * remote commit point; a receipt additionally requires reading every byte back.
 * Parallel tabs share that intent and the server's real If-Match precondition. */
export class LabSync {
 private inFlight=new Map<string,Promise<LabSyncResult>>();
 private verified=new Map<string,string>();
 constructor(private store:SyncStore){}
 run(scope:string,connection:LabConnection):Promise<LabSyncResult>{
  const key=scope+'\n'+connection.key,previous=this.inFlight.get(key);if(previous)return previous;
  const running=this.perform(scope,connection).finally(()=>{if(this.inFlight.get(key)===running)this.inFlight.delete(key);});this.inFlight.set(key,running);return running;
 }
 private async perform(scope:string,c:LabConnection):Promise<LabSyncResult>{
  const step=async<T>(operation:Promise<T>)=>{const result=await operation;c.check();return result;};
  const clear=async(plan:LabUploadPlan)=>step(this.store.plan<LabUploadPlan>(scope,old=>old?.id===plan.id?undefined:old));
  const read=async(plan?:LabUploadPlan)=>{
   const listing=await step(c.drive.readIndexes(plan&&{folderId:plan.folderId,indexId:plan.indexId}));
   const fingerprint=canonical(listing.indexes.map(i=>[i.id,i.etag]));
   return {...listing,fingerprint};
  };
  const decode=async(listing:Awaited<ReturnType<typeof read>>)=>{
   const bytes=new Map<string,Promise<Uint8Array>>();const refs=new Map<string,TextRef>();let data=emptyLab();
   for(const index of listing.indexes){
    for(const ref of indexReferences(index.data)){const old=refs.get(ref.id);if(old&&canonical(old)!==canonical(ref))throw Error('Widersprüchliche Idea-Lab-Textquittungen.');refs.set(ref.id,ref);}
    const decoded=await step(unpackLab(index.data,c,ref=>{if(!bytes.has(ref.id))bytes.set(ref.id,step(c.drive.readText(ref,listing.folders)));return bytes.get(ref.id)!;},c.check));data=mergeLabs(data,decoded);
   }
   return {data,refs:new Map([...refs.values()].map(ref=>[ref.sha256,ref]))};
  };
  c.check();
  for(let attempt=0;attempt<3;attempt++){
   let local=await step(this.store.snapshot(scope));
   if(!local.space.binding||!bindingEqual(local.space.binding,c)||local.space.readOnly)throw Error('Dieser Idea-Lab-Bestand gehört nicht zur aktuellen Drive-Verbindung.');
   let plan=await step(this.store.plan<LabUploadPlan>(scope));
   if(plan&&(plan.version!==1||!bindingEqual(plan.binding,c)||plan.deviceId!==local.deviceId))throw Error('Unbekannter Idea-Lab-Übertragungsplan. Die lokale Sicherung bleibt erhalten.');
   try{
    const listing=await read(plan);
    if(!plan&&!local.space.pending&&this.verified.get(scope+'\n'+c.key)===listing.fingerprint)return {confirmed:true,revision:local.space.revision};
    const remote=await decode(listing);
    local=await step(this.store.merge(scope,remote.data));
    const covered=(data:LabData)=>canonical(mergeLabs(data,remote.data))===canonical(remote.data);
    if(!plan&&covered(local.data)){
     const confirmed=await step(this.store.confirm(scope,local.space.revision,listing.fingerprint));
     if(confirmed)this.verified.set(scope+'\n'+c.key,listing.fingerprint);return {confirmed,revision:local.space.revision};
    }
    if(!plan){
     const own=listing.indexes.filter(i=>i.data.deviceId===local.deviceId).sort((a,b)=>a.id.localeCompare(b.id))[0];
     const folderId=own?.folderId??listing.folders[0]??await step(c.generateId());
     const indexId=own?.id??await step(c.generateId());
     const packed=await step(packLab(local.data,c,local.deviceId,async payload=>remote.refs.get(payload.sha256)??{id:await step(c.generateId()),sha256:payload.sha256,bytes:payload.bytes},c.check));
     const intent:LabUploadPlan={version:1,id:uuid(),binding:{accountId:c.accountId,root:c.root},deviceId:local.deviceId,folderId,indexId,index:packed.index,texts:packed.texts,...(own?{previous:own}:{})};
     // Transactional compare-and-set: another tab's persisted plan wins.
     plan=await step(this.store.plan<LabUploadPlan>(scope,old=>old??intent));
     if(!plan)throw Error('Der Idea-Lab-Übertragungsplan konnte nicht gesichert werden.');
    }
    if(plan.version!==1||!bindingEqual(plan.binding,c)||plan.deviceId!==local.deviceId)throw Error('Der Idea-Lab-Übertragungsplan gehört zu einem anderen Bestand.');
    const folderId=await step(c.drive.ensureFolder(plan.folderId));
    // A concurrent folder may have appeared after IDs were reserved. Keep the
    // journal's target stable instead of silently adopting a different parent.
    if(folderId!==plan.folderId){await clear(plan);continue;}
    const refs=new Map(indexReferences(plan.index).map(ref=>[ref.sha256,ref]));
    for(const payload of plan.texts)await step(c.drive.writeText(folderId,refs.get(payload.sha256)!,payload));
    await step(c.drive.writeIndex(folderId,plan.indexId,plan.index,plan.previous));
    const final=await read(plan),verified=await decode(final);
    const current=await step(this.store.merge(scope,verified.data));
    // Do not acknowledge typing which arrived while this frozen plan uploaded.
    const isCovered=canonical(mergeLabs(current.data,verified.data))===canonical(verified.data);
    const confirmed=isCovered&&await step(this.store.confirm(scope,current.space.revision,final.fingerprint));
    await clear(plan);
    if(confirmed){this.verified.set(scope+'\n'+c.key,final.fingerprint);return {confirmed:true,revision:current.space.revision};}
   }catch(error){
    c.check();
    if((error as any)?.status!==412)throw error;
    // Only retire a stale intent after a complete fresh read/merge. A missing
    // Markdown file or future format must never turn into an empty repair.
    const latest=await read(plan),complete=await decode(latest);await step(this.store.merge(scope,complete.data));if(plan)await clear(plan);
   }
  }
  const current=await step(this.store.snapshot(scope));return {confirmed:false,revision:current.space.revision};
 }
}
