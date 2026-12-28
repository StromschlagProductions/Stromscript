import type {LibrarySync} from './sync';
import type {OwnedContribution} from '../extensions/registry';
import {LibraryStore,type Snapshot} from './store';
import {observed,bindLinks,primary,dotKey,type Fields,type Field,type LibraryData} from './model';
import {watchLibraryStop,type Descriptor} from './bridge';
type Draft={id:string;patch:Partial<Fields>;bases:Partial<Record<Field,string[]>>;serial:number};
const services=new Map<string,LibraryService>();
export function libraryService(plugin:string,descriptor:Descriptor){const key=plugin+':'+descriptor.id;let service=services.get(key);if(!service){service=new LibraryService(plugin,descriptor);services.set(key,service);}return service;}
export class LibraryService{
 readonly store:LibraryStore;sync?:LibrarySync;enabled?:()=>boolean;structure=0;snapshot?:Snapshot;error='';status='';private drafts=new Map<string,Draft>();private writing?:Promise<void>;private serial=0;private reloadTimer?:ReturnType<typeof setTimeout>;private loading?:Promise<Snapshot>;private listeners=new Set<()=>void>();private busy=0;
 constructor(readonly plugin:string,readonly descriptor:Descriptor){this.store=new LibraryStore(plugin,descriptor.id,(scope,external)=>{if(!external)return;const reload=()=>{clearTimeout(this.reloadTimer);if(this.snapshot?.space.id!==scope)return;if(this.drafts.size||this.busy){this.reloadTimer=setTimeout(reload,180);return;}void this.reload().catch(e=>this.fail(e));};clearTimeout(this.reloadTimer);this.reloadTimer=setTimeout(reload,180);});
  watchLibraryStop(async p=>{if(p===plugin){await this.flush();if(this.drafts.size)throw Error('Archivänderungen sind noch nicht gesichert. Bitte zuerst die Sicherung wiederholen.');this.stopSync?.();}});
  window.addEventListener('beforeunload',event=>{if(this.drafts.size||this.writing){event.preventDefault();event.returnValue='';}});
 }
 stopSync?:()=>void;
 subscribe(fn:()=>void){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 private notify(){for(const fn of this.listeners)try{fn();}catch(e){console.error('Bibliotheksansicht:',e);}}
 fail(e:unknown){this.error=String(e);this.status='Nicht gespeichert – Ansicht geöffnet lassen und erneut sichern.';this.notify();}
 async open(){return this.snapshot??(this.loading??=this.store.initialize().then(s=>{this.snapshot=s;this.structure++;this.status=s.space.pending?'Lokal gespeichert':'Lokal gespeichert';this.notify();return s;}).finally(()=>this.loading=undefined));}
 async reload(){const current=this.snapshot?.space.id;if(!current)return this.open();const s=await this.store.snapshot(current);if(this.snapshot?.space.id===current&&!this.drafts.size){this.snapshot=s;this.structure++;this.notify();}return s;}
 edit(id:string,patch:Partial<Fields>,lease?:Partial<Record<Field,string[]>>){const s=this.snapshot;if(!s||s.space.readOnly)throw Error('Dieser Archivbereich ist schreibgeschützt.');const prior=this.drafts.get(id),bases=prior?.bases??lease??Object.fromEntries(Object.entries(s.data.records[id]?.fields??{}).map(([key,reg])=>[key,[dotKey(primary(reg as any).dot)]]));
  for(const key of Object.keys(patch) as Field[])if(bases[key]===undefined&&lease?.[key])bases[key]=lease[key];
  if(patch.text!==undefined)patch={...patch,links:bindLinks(s.data,id,patch.text,patch.links??s.data.records[id]?.fields.links?.values[0]?.value??[])};
  if(patch.websiteText!==undefined)patch={...patch,websiteLinks:bindLinks(s.data,id,patch.websiteText,patch.websiteLinks??s.data.records[id]?.fields.websiteLinks?.values[0]?.value??[])};
  this.drafts.set(id,{id,patch:{...prior?.patch,...patch},bases,serial:++this.serial});this.status='Wird gespeichert …';this.error='';this.notify();void this.drain();
 }
 pendingValue<K extends Field>(id:string,key:K):Fields[K]|undefined{return this.drafts.get(id)?.patch[key];}
 private drain(){if(this.writing)return this.writing;this.writing=(async()=>{while(this.drafts.size){const draft=this.drafts.values().next().value!,s=this.snapshot!;try{const result=await this.store.patch(s.space.id,draft.id,draft.patch,draft.bases);if(this.snapshot?.space.id!==s.space.id)throw Error('Der Archivbereich wurde während einer Sicherung gewechselt.');
    s.data.records[draft.id]=result.record;s.data.clock=result.space.clock;this.snapshot={...s,space:result.space};const current=this.drafts.get(draft.id);
    for(const key of Object.keys(draft.patch) as Field[])draft.bases[key]=[s.device+':'+result.space.clock[s.device]];if(current?.serial===draft.serial)this.drafts.delete(draft.id);
    this.status=this.drafts.size?'Wird gespeichert …':'Lokal gespeichert';this.error='';this.notify();
   }catch(e){this.fail(e);break;}}})().finally(()=>this.writing=undefined);return this.writing;}
 async flush(){await this.open();await this.drain();if(this.drafts.size)throw Error(this.error||'Archivänderungen sind noch nicht gesichert.');}
 async action(fn:(data:LibraryData,device:string)=>LibraryData){await this.flush();const scope=this.snapshot!.space.id;this.busy++;try{this.snapshot=await this.store.mutate(scope,fn);this.structure++;this.status='Lokal gespeichert';this.error='';this.notify();return this.snapshot;}catch(e){this.fail(e);throw e;}finally{this.busy--;}}
 async refreshAfter<T>(fn:()=>Promise<T>){await this.flush();this.busy++;try{const result=await fn();await this.reload();return result;}finally{this.busy--;}}
 async select(scope:string){await this.flush();this.snapshot=await this.store.select(scope);this.structure++;this.notify();}
}

/** Resume only explicitly bound libraries of a successfully activated module.
 * Their queue outlives views; disabling the owning module stops it. */
export async function resumeLibraries(values:OwnedContribution[]){for(const c of values){if(c.view?.type!=='library'||!c.permissions?.includes('library.sync')||!c.active?.())continue;const service=libraryService(c.plugin,c.view.library!);service.enabled=c.active;try{await service.open();if(!c.active?.()||!service.snapshot?.space.binding)continue;const {LibrarySync}=await import('./sync');if(c.active?.()){service.sync?.stop();new LibrarySync(service).start();}}catch(e){service.fail(e);}}}
