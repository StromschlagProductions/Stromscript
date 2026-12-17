import type {Page} from '@playwright/test';
import {Worker} from 'node:worker_threads';
const endpoints=new WeakMap<Page,string>();
export function registerNativeInput(page:Page,endpoint:string){
  const url=new URL(endpoint);
  if(url.protocol!=='ws:'||url.hostname!=='127.0.0.1')throw Error('Native input endpoint must be the owned loopback debugger');
  endpoints.set(page,endpoint);
}
/** A separate host thread/socket schedules trusted input. It never waits for a
 * previous key response, nor shares Playwright's DOM/PDF/log processing queue. */
export function pacedNativeInput(page:Page,text:string,intervalMs:number,backspace:boolean){
  const endpoint=endpoints.get(page);if(!endpoint)return;
  return new Promise<any>((resolve,reject)=>{
    const worker=new Worker(new URL('./paced-native-worker.mjs',import.meta.url),{workerData:{endpoint,text,intervalMs,backspace}});
    const timer=setTimeout(()=>{void worker.terminate();reject(Error('Independent native input controller timed out'));},text.length*intervalMs+20000);
    worker.once('message',result=>{clearTimeout(timer);if(result.error)reject(Error(result.error));else resolve(result);});
    worker.once('error',error=>{clearTimeout(timer);reject(error);});
    worker.once('exit',code=>{if(code!==0){clearTimeout(timer);reject(Error('Independent native input controller exited '+code));}});
  });
}
