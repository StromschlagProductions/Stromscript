import {coreEnabled,coreLifetime,beforeCoreDisable} from '../extensions/core';
import {LabStore,type LabSnapshot} from './store';
import {LabSync,type LabConnection} from './sync';
import {dotKey,primary,type Note} from './model';
interface Draft {scope:string;id:string;value:Note;bases:string[];serial:number;saved:number;revision?:number;running?:Promise<void>;error?:string}
class ScriptActive extends Error {}
/** App lifetime owns persistence; mounting/unmounting a workspace owns no writes. */
class LabService {
 readonly store=new LabStore(scope=>{this.emit(scope);this.schedule();});
 private initialized?:Promise<LabSnapshot>;
 private listeners=new Set<(scope?:string)=>void>();
 private drafts=new Map<string,Draft>();
 private revisions=new Map<string,number>();
 private sync=new LabSync(this.store);
 private provider:()=>LabConnection|undefined=()=>undefined;
 private timer?:ReturnType<typeof setTimeout>;private busy=false;private activity=0;
 private bindingKey?:string;private installed=false;
 private controller?:AbortController;
 activeScope?:string;
 get signal(){return this.controller?.signal;}
 readonly statuses=new Map<string,{busy?:boolean;error?:string}>();
 connectionError?:{key:string;error:string};
 ready(){return this.initialized??=this.store.initialize().then(snapshot=>{this.activeScope=snapshot.space.id;return snapshot;});}
 async select(scope:string){await this.flush();const snapshot=await this.store.select(scope);this.activeScope=scope;this.emit();return snapshot;}
 watch(listener:(scope?:string)=>void){this.listeners.add(listener);return()=>{this.listeners.delete(listener);};}
 private emit(scope?:string){for(const listener of this.listeners)listener(scope);}
 private key(scope:string,id:string){return JSON.stringify([scope,id]);}
 draft(scope:string,id:string){return this.drafts.get(this.key(scope,id));}
 edit(scope:string,id:string,value:Note,bases:string[]){
  const key=this.key(scope,id);let draft=this.drafts.get(key);
  if(!draft){draft={scope,id,value,bases,serial:0,saved:0};this.drafts.set(key,draft);}
  draft.value={...value};draft.serial++;draft.error=undefined;void this.pump(draft);this.emit(scope);
 }
 private pump(draft:Draft):Promise<void>{
  if(draft.running)return draft.running;
  draft.running=(async()=>{
   while(draft.saved<draft.serial){const serial=draft.serial,value=structuredClone(draft.value);
    try{
     const result=await this.store.patch(draft.scope,'notes',draft.id,value,draft.bases);
     this.revisions.set(draft.scope,Math.max(this.revisions.get(draft.scope)??0,result.space.revision));
     const own=result.register.values.filter(v=>v.dot.device===result.deviceId).sort((a,b)=>b.dot.counter-a.dot.counter)[0];
     if(!own)throw Error('Die lokale Notizfassung wurde nicht bestätigt.');
     draft.bases=[dotKey(own.dot)];draft.revision=result.space.revision;draft.saved=serial;draft.error=undefined;
    }catch(error){draft.error=(error as Error).message;break;}
   }
  })().finally(()=>{draft.running=undefined;this.emit(draft.scope);this.schedule();if(draft.saved<draft.serial&&!draft.error)void this.pump(draft);});return draft.running;
 }
 async flush(scope?:string,retry=false){
  const drafts=[...this.drafts.values()].filter(d=>!scope||d.scope===scope);
  for(const d of drafts){if(retry)d.error=undefined;if(!d.error&&d.saved<d.serial)await this.pump(d);if(d.error)throw Error(d.error);}
 }
 forget(scope:string,id:string,coveredRevision=Infinity){const key=this.key(scope,id),d=this.drafts.get(key);if(!d||d.saved===d.serial&&(d.revision??0)<=coveredRevision)this.drafts.delete(key);}
 /** An explicit local collection/metadata action may supersede saved draft
  * bases in other rows too. Never discard newer or still-uncommitted input. */
 reconcile(snapshot:LabSnapshot){
  for(const [key,d]of this.drafts)if(d.scope===snapshot.space.id&&d.saved===d.serial&&snapshot.space.revision>=(d.revision??0)&&!snapshot.data.notes[d.id]?.values.some(v=>d.bases.includes(dotKey(v.dot))))this.drafts.delete(key);
 }
 localPending(scope?:string){return [...this.drafts.values()].some(d=>(!scope||d.scope===scope)&&d.saved<d.serial);}
 localError(scope:string){return [...this.drafts.values()].find(d=>d.scope===scope&&d.error)?.error;}
 latestRevision(scope:string){return this.revisions.get(scope)??0;}
 note(snapshot:LabSnapshot,id:string){return this.draft(snapshot.space.id,id)?.value??primary(snapshot.data.notes[id]).value;}
 connect(provider:()=>LabConnection|undefined){
  this.provider=provider;
  if(!this.installed){
   this.installed=true;
   beforeCoreDisable(async id=>{if(id==='idea-lab')await this.flush(undefined,true);});
   coreLifetime('idea-lab',()=>{
   const controller=this.controller=new AbortController(),signal=controller.signal;
   // The Drive area repeats its status every second. Only a different one is
   // news; the regular check below covers everything else.
   let reported:string|undefined;
   window.addEventListener('strom-drive-status',event=>{
    const status=JSON.stringify([(event as CustomEvent).detail??null,this.connection()?.key??null]);
    if(status===reported)return;reported=status;this.emit();this.schedule(100);
   },{signal});
   window.addEventListener('online',()=>this.schedule(100),{signal});window.addEventListener('focus',()=>this.schedule(200),{signal});
   document.querySelector('main')?.addEventListener('input',()=>{this.activity=Date.now();},{capture:true,signal});
   document.querySelector('main')?.addEventListener('keydown',event=>{if(!['Control','Shift','Alt','Meta'].includes(event.key))this.activity=Date.now();},{capture:true,signal});
   window.addEventListener('beforeunload',event=>{if(this.localPending()){event.preventDefault();event.returnValue='';}},{signal});
   const interval=setInterval(()=>{if(!document.hidden)this.schedule(100);},30000);
   this.schedule(100);
   return()=>{controller.abort();clearInterval(interval);clearTimeout(this.timer);this.statuses.clear();};
   });
  }
  this.schedule(100);
 }
 connection(){if(!coreEnabled('idea-lab'))return;try{return this.provider();}catch{return undefined;}}
 checkIdle(){if(!coreEnabled('idea-lab')||this.signal?.aborted)throw Error('Idea Lab ist deaktiviert.');if(Date.now()-this.activity<2000)throw new ScriptActive('Abgleich wartet auf eine Schreibpause.');}
 schedule(delay=1200){clearTimeout(this.timer);if(!coreEnabled('idea-lab'))return;this.timer=setTimeout(()=>void this.tick(),delay);}
 async tick(){
  if(!coreEnabled('idea-lab'))return;
  if(this.busy){this.schedule(1000);return;}
  if(Date.now()-this.activity<2000){this.schedule(2100);return;}
  const connection=this.connection();if(!connection||!navigator.onLine){this.emit();return;}
  const signal=this.signal;
  const c:LabConnection={...connection,check:()=>{if(signal!==this.signal||signal?.aborted)throw Error('Idea-Lab-Sitzung beendet.');connection.check();this.checkIdle();}};
  this.busy=true;let scope:string|undefined;
  this.connectionError=undefined;
  try{
   await this.ready();c.check();
   const key=JSON.stringify([c.accountId,c.root]);
   let target=(await this.store.spaces()).find(s=>!s.readOnly&&s.binding?.accountId===c.accountId&&s.binding.root===c.root);c.check();
   if(this.bindingKey!==key){await this.flush();c.check();target=(await this.store.connect({accountId:c.accountId,root:c.root},c.label,c.check)).space;c.check();this.bindingKey=key;this.activeScope=target.id;this.emit();}
   if(!target)throw Error('Idea-Lab-Speicherbereich ist nicht verfügbar.');scope=target.id;
   await this.flush(scope);c.check();this.statuses.set(scope,{busy:true});this.emit(scope);
   const run=()=>this.sync.run(scope!,c);
   const result=navigator.locks?await navigator.locks.request('stromscript-lab-sync:'+key,run):await run();c.check();
   this.statuses.set(scope,{});if(!result.confirmed)this.schedule(5000);
  }catch(error){
   if(error instanceof ScriptActive){if(scope)this.statuses.set(scope,{});this.schedule(2100);return;}
   // A retired session cannot report an error for its replacement's workspace.
   try{c.check();if(scope)this.statuses.set(scope,{error:(error as Error).message});else this.connectionError={key:c.key,error:(error as Error).message};}catch{}
   this.schedule(10000);
  }finally{this.busy=false;this.emit(scope);}
 }
}
export const labService=new LabService();
