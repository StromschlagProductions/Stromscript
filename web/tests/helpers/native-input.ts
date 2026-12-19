import type {Page} from '@playwright/test';
import {Worker} from 'node:worker_threads';
import os from 'node:os';
let priorityBeforeControllers:number|undefined;let activeControllers=0;
const endpoints=new WeakMap<Page,string>();
const controllers=new WeakMap<Page,{worker:Worker;ready:Promise<void>;release:()=>void;pending?:{resolve:(x:any)=>void;reject:(e:Error)=>void;timer:ReturnType<typeof setTimeout>}}>();
export async function registerNativeInput(page:Page,endpoint:string){
 const url=new URL(endpoint);if(url.protocol!=='ws:'||url.hostname!=='127.0.0.1')throw Error('Native input must address the owned loopback target');
 endpoints.set(page,endpoint);
 if(process.env.STROM_OUTPUT_PERF||process.env.STROM_LONG_REPEAT)await prepare(page);
}
async function prepare(page:Page){
 let c=controllers.get(page);if(c){await c.ready;return c;}
 const endpoint=endpoints.get(page);if(!endpoint)throw Error('No owned native input endpoint');
 let readyResolve!:()=>void,readyReject!:(e:Error)=>void;
 const ready=new Promise<void>((resolve,reject)=>{readyResolve=resolve;readyReject=reject;});
 if(activeControllers++===0)priorityBeforeControllers=os.getPriority(0);
 let released=false;
 const release=()=>{if(released)return;released=true;if(--activeControllers===0&&priorityBeforeControllers!==undefined){const before=os.getPriority(0);os.setPriority(0,priorityBeforeControllers);console.log('NATIVE_CONTROLLER_PRIORITY_RESTORED',JSON.stringify({before,after:os.getPriority(0)}));priorityBeforeControllers=undefined;}};
 const worker=new Worker(new URL('./paced-native-worker.mjs',import.meta.url),{workerData:{endpoint}});
 worker.once('exit',release);
 c={worker,ready,release};controllers.set(page,c);const controller=c;
 const boot=setTimeout(()=>{readyReject(Error('Controller startup timeout'));void worker.terminate();},20000);
 worker.on('message',result=>{if(result.ready){clearTimeout(boot);readyResolve();return;}const p=controller.pending;if(!p)return;clearTimeout(p.timer);controller.pending=undefined;result.error?p.reject(Error(result.error)):p.resolve(result);});
 worker.on('error',error=>{clearTimeout(boot);readyReject(error);if(controller.pending){clearTimeout(controller.pending.timer);controller.pending.reject(error);controller.pending=undefined;}});
 page.once('close',()=>{void worker.terminate();});await ready;return controller;
}
export async function disposeNativeInput(page:Page){const c=controllers.get(page);if(c){controllers.delete(page);try{await c.worker.terminate();}finally{c.release();}}}
/** Prepare outside the measured input interval. Process/thread/socket creation
 * is instrument startup, not application input stall. No key waits on paint. */
export function pacedNativeInput(page:Page,text:string,intervalMs:number,backspace:boolean){
 if(!endpoints.has(page))return;
 return prepare(page).then(c=>new Promise<any>((resolve,reject)=>{
  if(c.pending){reject(Error('Overlapping paced input'));return;}
  const timer=setTimeout(()=>{c.pending=undefined;reject(Error('Independent native input controller timed out'));},text.length*intervalMs+20000);
  c.pending={resolve,reject,timer};c.worker.postMessage({text,intervalMs,backspace});
 }));
}
