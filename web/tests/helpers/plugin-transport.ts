import type {Page} from '@playwright/test';
import type {Offer} from '../../src/extensions/package';
/** WebKit does not route some fetches after a production service worker takes
 * control. Intercept ONLY the synthetic catalog origin at the Fetch boundary.
 * The actual application, its immutable service worker and all offline resource
 * traffic remain unchanged. No production host hook or direct storage seeding. */
export async function pluginTransport(page:Page,read:()=>{offers:Offer[];bytes:Uint8Array;interrupt?:boolean;catalogError?:boolean}){
 await page.exposeFunction('__stromPluginTransportFixture',async(url:string)=>{
  const state=read();
  if(url.endsWith('/catalog.json'))return state.catalogError?{error:'Synthetischer Katalogausfall'}:{status:200,text:JSON.stringify({format:'stromscript.catalog',version:1,plugins:state.offers}),type:'application/json'};
  if(state.interrupt){await new Promise(resolve=>setTimeout(resolve,2000));return {error:'Synthetisch unterbrochener Paketabruf'};}
  return {status:200,base64:Buffer.from(state.bytes).toString('base64'),type:'application/octet-stream'};
 });
 await page.addInitScript(()=>{
  const real=window.fetch.bind(window),root='https://raw.githubusercontent.com/StromschlagProductions/Stromscript/extensions-catalog/';
  window.fetch=(async(input:RequestInfo|URL,init?:RequestInit)=>{
   const url=typeof input==='string'?new URL(input,location.href).href:input instanceof URL?input.href:input.url;
   if(!url.startsWith(root))return real(input,init);
   const signal=init?.signal??(input instanceof Request?input.signal:undefined);
   if(!navigator.onLine)throw new TypeError('Synthetic offline fixture');
   if(signal?.aborted)throw new DOMException('Aborted','AbortError');
   const result=await (window as any).__stromPluginTransportFixture(url);
   if(signal?.aborted)throw new DOMException('Aborted','AbortError');
   if(result.error)throw new TypeError(result.error);
   const body=result.base64?Uint8Array.from(atob(result.base64),c=>c.charCodeAt(0)):result.text;
   return new Response(body,{status:result.status,headers:{'Content-Type':result.type}});
  }) as typeof fetch;
 });
}
