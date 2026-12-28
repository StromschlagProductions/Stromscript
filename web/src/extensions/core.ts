import {keys} from 'idb-keyval';
export const corePlugins=[
 {id:'idea-lab',name:'Idea Lab',icon:'M9 3h6m-5 0v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3M8 14h8',description:'Projektübergreifend Ideen und Notizen sammeln.'},
 {id:'ideas',name:'Ideenpool',icon:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h8',description:'Projektbezogene Gedanken sammeln und ins Skript übernehmen.'},
 {id:'forge',name:'Story Forge',icon:'M12 3a6 6 0 0 0-4 10.5c1.5 1 1.5 2 1.5 3.5h5c0-1.5 0-2.5 1.5-3.5A6 6 0 0 0 12 3zM10 21h4',description:'Geschichten entwickeln, strukturieren und dramaturgisch planen.'},
 {id:'assistants',name:'George & Steven',icon:'',description:'Kreative Unterstützung und Ideenberatung durch KI.'},
] as const;
export type CoreId=typeof corePlugins[number]['id'];
const key='stromscript-core-plugins-v1';
// Snapshot before the host initializes a fresh workspace or device preferences.
const hadLocal=(()=>{try{return Object.keys(localStorage).some(k=>k.startsWith('stromscript-')&&k!==key);}catch{return true;}})();
const priorKeys=keys().catch(()=>null);
let flags:Record<CoreId,boolean>={'idea-lab':hadLocal,ideas:hadLocal,forge:hadLocal,assistants:hadLocal};
const listeners=new Set<()=>void>();
const guards=new Set<(id:CoreId)=>Promise<void>|void>();
export const coreReady=(async()=>{
 const raw=(()=>{try{return localStorage.getItem(key);}catch{return null;}})();
 if(raw){try{const saved=JSON.parse(raw);if(saved.version===1&&corePlugins.every(p=>typeof saved.enabled?.[p.id]==='boolean')){flags={...saved.enabled};return;}}catch{}
 // Unreadable settings must not strand existing work.
 flags=Object.fromEntries(corePlugins.map(p=>[p.id,true])) as typeof flags;return;}
 const existing=hadLocal||await priorKeys.then(k=>k===null||k.some(v=>String(v).startsWith('stromscript'))).catch(()=>true);
 flags=Object.fromEntries(corePlugins.map(p=>[p.id,existing])) as typeof flags;
 try{localStorage.setItem(key,JSON.stringify({version:1,enabled:flags}));}catch{/* In-memory defaults preserve access; a deliberate change reports persistence errors. */}
})();
export const coreEnabled=(id:CoreId)=>flags[id];
export const watchCore=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};};
export const beforeCoreDisable=(fn:(id:CoreId)=>Promise<void>|void)=>{guards.add(fn);return()=>{guards.delete(fn);};};
function savedFlags(){try{const s=JSON.parse(localStorage.getItem(key)??'null');if(s?.version===1&&corePlugins.every(p=>typeof s.enabled?.[p.id]==='boolean'))return Object.fromEntries(corePlugins.map(p=>[p.id,s.enabled[p.id]])) as typeof flags;}catch{}return undefined;}
async function flushDisabling(next:typeof flags){for(const p of corePlugins)if(flags[p.id]&&!next[p.id])for(const guard of guards)await guard(p.id);}
let changing=false;
export async function setCore(id:CoreId,on:boolean){
 if(changing)throw Error('Eine Änderung wird noch gespeichert.');
 changing=true;try{const change=async()=>{const next={...(savedFlags()??flags),[id]:on};await flushDisabling(next);localStorage.setItem(key,JSON.stringify({version:1,enabled:next}));flags=next;for(const listener of listeners)listener();};if(navigator.locks)await navigator.locks.request('stromscript-core-plugins',change);else await change();}finally{changing=false;}
}
/** An owned UI/action lifetime; enabling mounts once, disabling disposes once. */
export function coreLifetime(id:CoreId,mount:()=>void|(()=>void)){
 let active=false,dispose:(()=>void)|undefined;
 const update=()=>{if(coreEnabled(id)===active)return;active=coreEnabled(id);if(active)dispose=mount()||undefined;else{dispose?.();dispose=undefined;}};
 const unwatch=watchCore(update);update();return()=>{unwatch();dispose?.();};
}
let externalChanges=Promise.resolve();
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return;
 const raw=e.newValue;
 // Serialize asynchronous draft flushes and discard superseded notifications.
 externalChanges=externalChanges.then(async()=>{if(localStorage.getItem(key)!==raw)return;const next=savedFlags();if(!next)return;await flushDisabling(next);if(localStorage.getItem(key)!==raw)return;flags=next;for(const l of listeners)l();}).catch(error=>{window.dispatchEvent(new CustomEvent('strom-core-error',{detail:String(error)}));});
});
