import {get,update} from 'idb-keyval';
import type {DriveApi} from './drive-client';
export interface FontConnection {
 api:DriveApi;accountId:string;root:string;accountLabel:string;rootLabel:string;key:string;check():void;
}
let provider:()=>FontConnection|undefined=()=>undefined;
let connector:()=>Promise<boolean>=async()=>false;
/** Uses the existing verified account and selected app storage, never credentials. */
export function initializeBohemianDrive(connection:typeof provider,connect:typeof connector){provider=connection;connector=connect;window.dispatchEvent(new Event('strom-font-drive-ready'));}
export function fontConnection(){try{return provider();}catch{return undefined;}}
export const connectFontDrive=()=>connector();
const validPlan=(v:any,c:FontConnection):v is {accountId:string;root:string;folderId:string;fileId:string}=>v?.accountId===c.accountId&&v.root===c.root&&[v.folderId,v.fileId].every(id=>typeof id==='string'&&/^[a-zA-Z0-9_-]+$/.test(id));
export async function uploadBohemian(bytes:ArrayBuffer,c:FontConnection){
 const key='stromscript-bohemian-plan-v1:'+c.accountId+':'+c.root;
 const run=async()=>{
  c.check();let plan=await get(key);c.check();
  let discarded=false;
  if(validPlan(plan,c)){
   const folder=await c.api.file(plan.folderId);c.check();const file=await c.api.file(plan.fileId);c.check();discarded=folder?.trashed===true||file?.trashed===true;
  }
  if(!validPlan(plan,c)||discarded){
   const folderId=await c.api.generateId();c.check();const fileId=await c.api.generateId();c.check();
   const candidate={accountId:c.accountId,root:c.root,folderId,fileId};
   // Atomic local plan ownership also covers browsers without Web Locks.
   const previous=plan;
   await update(key,(stored:any)=>validPlan(stored,c)&&!(discarded&&stored.folderId===previous?.folderId&&stored.fileId===previous?.fileId)?stored:candidate);c.check();
   plan=await get(key);c.check();
  }
  if(!validPlan(plan,c))throw Error('Schrifteinrichtung konnte nicht sicher vorgemerkt werden. Die lokale Schrift bleibt erhalten.');
  const result=await c.api.writeBohemianResource(c.root,c.accountId,bytes,plan);c.check();
  return result;
 };
 return navigator.locks?navigator.locks.request(key,run):run();
}
export async function downloadBohemian(c:FontConnection){c.check();const result=await c.api.readBohemianResource(c.root,c.accountId);c.check();return result;}
