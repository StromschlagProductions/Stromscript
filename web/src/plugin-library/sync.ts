import {libraryConnection,type Connection} from './bridge';
import {canonical,validateLibrary,mergeLibraries,mediaHashes,type LibraryData} from './model';
import {digest} from '../extensions/package';
import type {LibraryService} from './service';
const api='https://www.googleapis.com/drive/v3/files/',upload='https://www.googleapis.com/upload/drive/v3/files';
const googleId=(id:unknown):id is string=>typeof id==='string'&&/^[a-zA-Z0-9_-]+$/.test(id);
type Plan={version:1;revision:number;folder:string;commit:string;data:LibraryData;media:{hash:string;id:string}[]};
async function bytes(response:Response,limit:number){if(!response.ok||Number(response.headers.get('Content-Length'))>limit)throw Error('Eine Archivdatei auf Drive ist nicht lesbar oder zu groß.');const reader=response.body?.getReader();if(!reader){const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)throw Error('Archivdatei zu groß.');return bytes;}let size=0;const parts:Uint8Array[]=[];try{for(;;){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>limit){await reader.cancel();throw Error('Archivdatei zu groß.');}parts.push(next.value);}}finally{reader.releaseLock();}const result=new Uint8Array(size);let at=0;for(const p of parts){result.set(p,at);at+=p.length;}return result;}
/** Immutable commits are published after every original attachment. There is
 * no mutable last-writer index. Interrupted uploads use a persisted frozen
 * plan with reserved Drive IDs and are read back before being acknowledged. */
export class LibrarySync{
 private cache=new Map<string,{hash:string;data:LibraryData}>();private running?:Promise<void>;private stopped=false;private timer?:ReturnType<typeof setTimeout>;private lastInput=0;
 constructor(readonly service:LibraryService){service.sync?.stop();service.sync=this;window.addEventListener('keydown',this.typing,true);window.addEventListener('beforeinput',this.typing,true);service.stopSync=()=>this.stop();}
 private typing=()=>{this.lastInput=performance.now();};
 stop(){this.stopped=true;this.cache.clear();clearTimeout(this.timer);window.removeEventListener('keydown',this.typing,true);window.removeEventListener('beforeinput',this.typing,true);}
 start(){this.stopped=false;window.addEventListener('keydown',this.typing,true);window.addEventListener('beforeinput',this.typing,true);this.schedule();}
 private schedule(){clearTimeout(this.timer);if(!this.stopped)this.timer=setTimeout(()=>void this.tick().catch(()=>{}).finally(()=>this.schedule()),15000);}
 async tick(){if(this.running)return this.running;this.running=this.run().finally(()=>this.running=undefined);return this.running;}
 private async run(){const service=this.service;if(service.enabled&&!service.enabled()){this.stop();return;}const s=await service.open(),scope=s.space.id,binding=s.space.binding,c=libraryConnection.current();if(!binding)return;
  if(!c||binding.accountId!==c.accountId||binding.root!==c.root)throw Error('Dieser Archivbereich gehört zu einem anderen Google-Konto oder Speicherordner. Lokal weiterarbeiten oder den passenden Speicherort verbinden.');
  const check=()=>{c.check();const current=libraryConnection.current();if(this.stopped||service.enabled&&!service.enabled()||current?.key!==c.key||service.snapshot?.space.id!==scope)throw Error('Archivabgleich pausiert. Konto oder Speicherort hat sich geändert.');if(performance.now()-this.lastInput<1200)throw Error('Archivabgleich wartet auf eine Schreibpause.');};
  const properties=(role:string,extra:Record<string,string>={})=>({ssApp:'stromscript',ssRole:role,ssSchema:'1',ssPlugin:service.plugin,ssLibrary:service.descriptor.id,ssAccount:c.accountId,ssRoot:c.root,...extra});
  const valid=(file:any,role:string,parents:string[])=>{const p=properties(role);if(!file||file.trashed||file.shared!==false||file.driveId||file.parents?.length!==1||!parents.includes(file.parents[0])||Object.entries(p).some(([k,v])=>file.appProperties?.[k]!==v))throw Error('Der private Archivspeicher auf Drive wurde verändert. Lokale Daten bleiben erhalten.');return file;};
  const call=async<T>(fn:()=>Promise<T>)=>{check();const value=await fn();check();return value;};
  const folders=async(planned?:string)=>{const root=await call(()=>c.wire.checkFolder(c.root));if(root.shared!==false||root.driveId)throw Error('Das Archiv benötigt einen privaten STROMSCRIPT-Speicherordner.');const list=await call(()=>c.wire.list(`trashed = false and '${c.root}' in parents and appProperties has { key='ssApp' and value='stromscript' } and appProperties has { key='ssRole' and value='plugin-library' } and appProperties has { key='ssPlugin' and value='${service.plugin}' } and appProperties has { key='ssLibrary' and value='${service.descriptor.id}' }`));if(planned&&!list.some(f=>f.id===planned)){const f=await call(()=>c.wire.file(planned));if(f)list.push(f);}for(const f of list)valid(await call(()=>c.wire.checkFolder(f.id)),'plugin-library',[c.root]);return list.map(f=>f.id).sort() as string[];};
  const readFile=async(file:any,role:string,parents:string[],limit:number)=>{valid(file,role,parents);const raw=await bytes(await call(()=>c.wire.request(api+encodeURIComponent(file.id)+'?alt=media&supportsAllDrives=true')),limit);check();if(await digest(raw)!==file.appProperties.ssHash)throw Error('Eine Drive-Archivdatei hat eine ungültige Prüfsumme.');check();return raw;};
  const remote=async(ids:string[])=>{const commits:any[]=[],files:any[]=[];for(const folder of ids)files.push(...await call(()=>c.wire.list(`trashed = false and '${folder}' in parents and appProperties has { key='ssApp' and value='stromscript' }`)));
   let data=validateLibrary({format:'stromscript.plugin-library',version:1,plugin:service.plugin,library:service.descriptor.id,clock:{},records:{},history:{}});const blobs=new Map<string,Blob>(),missing:string[]=[],repair:string[]=[],verified=new Set<string>();
   for(const f of files.filter(f=>f.appProperties?.ssRole==='plugin-library-commit')){valid(f,'plugin-library-commit',ids);const cached=this.cache.get(f.id);let d:LibraryData;if(cached&&cached.hash===f.appProperties.ssHash&&f.sha256Checksum===cached.hash)d=cached.data;else{const raw=await readFile(f,'plugin-library-commit',ids,256*1024*1024);d=validateLibrary(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)),service.plugin,service.descriptor.id);this.cache.set(f.id,{hash:f.appProperties.ssHash,data:d});}data=mergeLibraries(data,d);commits.push(f);}
   for(const [hash,ref]of mediaHashes(data)){const local=await service.store.blob(scope,hash),localValid=!!local&&local.size===ref.bytes&&await digest(new Uint8Array(await local.arrayBuffer()))===hash;const candidates=files.filter(f=>f.appProperties?.ssRole==='plugin-library-media'&&f.appProperties?.ssHash===hash);let found=false;
    for(const f of candidates)try{valid(f,'plugin-library-media',ids);if(localValid&&f.sha256Checksum===hash&&Number(f.size)===ref.bytes){found=true;break;}const raw=await readFile(f,'plugin-library-media',ids,ref.bytes);if(raw.length!==ref.bytes)throw Error('Ungültige Dateilänge.');if(!localValid)blobs.set(hash,new Blob([raw as Uint8Array<ArrayBuffer>],{type:ref.mime}));found=true;break;}catch{check();}
    if(found)verified.add(hash);else if(localValid)repair.push(hash);else missing.push(hash);
   }return {data,blobs,missing,repair,verified,commits};
  };
  const confirm=async(revision:number)=>{await service.flush();check();const ok=await service.store.confirm(scope,revision,'Drive gelesen und bestätigt');service.status=ok?'Lokal gespeichert · Drive-Stand bestätigt':'Lokal gespeichert · Drive-Abgleich ausstehend';await service.reload();return ok;};
  try{
   await service.flush();check();let plan=await service.store.plan<Plan>(scope),ids=await folders(plan?.folder),read=await remote(ids);check();
   await service.store.import(scope,read.data,read.blobs);await service.reload();
   if(read.missing.length)throw Error(read.missing.length+' Originaldatei(en) fehlen auf Drive oder sind beschädigt. Texte bleiben erhalten; eine vollständige Sicherung ist noch nicht bestätigt.');
   for(let round=0;round<3;round++){
    const snapshot=await service.store.snapshot(scope);if(!plan){
     if(!read.repair.length&&canonical(snapshot.data)===canonical(read.data)){await confirm(snapshot.space.revision);return;}
     const folder=ids[0]??await call(()=>c.generateId()),commit=await call(()=>c.generateId()),media:Plan['media']=[];for(const hash of mediaHashes(snapshot.data).keys())if(!read.verified.has(hash))media.push({hash,id:await call(()=>c.generateId())});
     plan={version:1,revision:snapshot.space.revision,folder,commit,data:snapshot.data,media};check();const frozen=plan;plan=(await service.store.plan<Plan>(scope,old=>old??frozen))!;
    }
    const additions:Plan['media']=[];for(const hash of mediaHashes(plan.data).keys())if(!read.verified.has(hash)&&!plan.media.some(m=>m.hash===hash))additions.push({hash,id:await call(()=>c.generateId())});if(additions.length){const prior=plan;plan=(await service.store.plan<Plan>(scope,old=>{if(!old||old.commit!==prior.commit)throw Error('Der Archivabgleich wurde in einem anderen Fenster fortgesetzt.');return {...old,media:[...old.media,...additions.filter(m=>!old.media.some(p=>p.hash===m.hash))]};}))!;}
    validateLibrary(plan.data,service.plugin,service.descriptor.id);if(plan.version!==1||![plan.folder,plan.commit,...plan.media.map(m=>m.id)].every(googleId))throw Error('Der vorgemerkte Archivabgleich ist beschädigt. Lokale Daten bleiben erhalten.');
    if(!ids.includes(plan.folder)){try{await call(()=>c.wire.createMetadata({id:plan!.folder,name:service.descriptor.title,mimeType:'application/vnd.google-apps.folder',parents:[c.root],appProperties:properties('plugin-library')}));}catch(e){if(!await call(()=>c.wire.file(plan!.folder)))throw e;}valid(await call(()=>c.wire.checkFolder(plan!.folder)),'plugin-library',[c.root]);ids=await folders(plan.folder);}
    const put=async(id:string,role:string,raw:Uint8Array,mime:string,name:string)=>{const hash=await digest(raw),prior=await call(()=>c.wire.file(id));
     if(!prior){const boundary='stromscript-'+crypto.randomUUID(),meta={id,name,mimeType:mime,parents:[plan!.folder],appProperties:properties(role,{ssHash:hash})},body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: '+mime+'\r\n\r\n',raw as Uint8Array<ArrayBuffer>,'\r\n--'+boundary+'--']);
      try{await call(()=>c.wire.request(upload+'?uploadType=multipart&supportsAllDrives=true&ignoreDefaultVisibility=true&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body}));}catch(e){if(!await call(()=>c.wire.file(id)))throw e;}
     }const file=await call(()=>c.wire.file(id)),actual=await readFile(file,role,[plan!.folder],raw.length);if(await digest(actual)!==hash)throw Error('Eine reservierte Drive-Kennung enthält andere Archivdaten. Keine Überschreibung.');
    };
    for(const {hash,id}of plan.media){const ref=mediaHashes(plan.data).get(hash);if(!ref)throw Error('Unvollständiger Archivabgleich.');const blob=await service.store.blob(scope,hash);if(!blob||blob.size!==ref.bytes)throw Error('Eine lokale Originaldatei fehlt. Archivabgleich bleibt vorgemerkt.');const raw=new Uint8Array(await blob.arrayBuffer());if(await digest(raw)!==hash)throw Error('Eine lokale Originaldatei ist beschädigt.');await put(id,'plugin-library-media',raw,ref.mime,hash);}
    await put(plan.commit,'plugin-library-commit',new TextEncoder().encode(canonical(plan.data)),'application/json','Archivbestand.json');
    read=await remote(await folders(plan.folder));check();await service.store.import(scope,read.data,read.blobs);const current=await service.store.snapshot(scope);
    if(read.missing.length||read.repair.length||canonical(mergeLibraries(read.data,plan.data))!==canonical(read.data))throw Error('Drive hat den vollständigen Archivstand noch nicht bestätigt.');
    await service.store.plan<Plan>(scope,old=>old?.commit===plan!.commit?undefined:old);plan=undefined;await service.reload();
    if(canonical(current.data)===canonical(read.data)&&await confirm(current.space.revision)){await service.reload();return;}
   }throw Error('Weitere lokale Änderungen warten auf die nächste Schreibpause.');
  }catch(e){service.status='Lokal gespeichert · '+(e instanceof Error?e.message:String(e));throw e;}
 }
}
