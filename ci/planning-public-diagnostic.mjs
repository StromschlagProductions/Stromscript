// Temporary branch-only observation of the existing exact public acceptance.
// It neither changes the served application nor activates or deletes workers/caches.
import {readFile, writeFile, unlink} from 'node:fs/promises';
const path='scripts/check-public-diagnostic-temp.mjs';
let source=await readFile('scripts/check-public.mjs','utf8');
const observe=`
 const snapshot=async label=>{
  try { console.log('PUBLIC_DIAGNOSTIC '+JSON.stringify({label,...await page.evaluate(async()=>{
   const registrations=await navigator.serviceWorker.getRegistrations();
   const cachesInfo=[];
   for(const name of await caches.keys()){
    const cache=await caches.open(name), keys=await cache.keys();
    const html=await cache.match('/Stromscript/');
    cachesInfo.push({name,count:keys.length,htmlStatus:html?.status,htmlURL:html?.url,htmlHeaders:html?[...html.headers]:[],htmlPresent:!!html,paths:keys.map(k=>new URL(k.url).pathname)});
   }
   return {url:location.href,controller:navigator.serviceWorker.controller?.scriptURL,registrations:registrations.map(r=>({scope:r.scope,active:r.active?.state,waiting:r.waiting?.state,installing:r.installing?.state})),caches:cachesInfo};
  })})); } catch(error){console.log('PUBLIC_DIAGNOSTIC_SNAPSHOT_ERROR '+label+' '+String(error));}
 };
 page.on('requestfailed',r=>console.log('PUBLIC_REQUEST_FAILED '+JSON.stringify({url:r.url(),type:r.resourceType(),failure:r.failure()})));
 page.on('response',r=>{if(r.status()>=400)console.log('PUBLIC_HTTP_FAILURE '+JSON.stringify({url:r.url(),status:r.status(),worker:r.fromServiceWorker()}));});
 page.on('console',m=>{if(m.type()==='error')console.log('PUBLIC_CONSOLE_ERROR '+m.text());});
 context.on('serviceworker',worker=>console.log('PUBLIC_WORKER '+worker.url()));
`;
source=source.replace(" await page.addInitScript(()=>localStorage",observe+"\n await page.addInitScript(()=>localStorage");
source=source.replace(" const fixture=JSON.parse", " await snapshot('after existing readiness');\n const fixture=JSON.parse");
const original=" await context.setOffline(true);await page.reload();";
if(!source.includes(original))throw Error('Exact acceptance insertion point changed');
source=source.replace(original," await snapshot('before first offline reload');\n await context.setOffline(true);try{await page.reload();}catch(error){await snapshot('failed first offline reload');throw error;}");
source=source.replace(" await context.setOffline(false);expect(errors)"," await snapshot('after complete offline acceptance');\n await context.setOffline(false);expect(errors)");
await writeFile(path,source);
try {await import(new URL('../web/'+path,import.meta.url));} finally {await unlink(path);}
