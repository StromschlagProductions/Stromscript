/** Tauri 2.13's Windows IPC uses fetch + a second body-read promise. During
 * sustained input that body task can lag behind the already published native
 * result. Retire only this completed paint request, including its fetch/body
 * and normal Tauri callbacks. No second IPC path, replay, or author command.
 */
export function paintAcknowledgements(owns:(id:number,generation:number)=>boolean){
 const original=window.fetch;
 const stats={active:0,peak:0,publication:0,response:0,aborted:0};
 type Pending={id:number;generation:number;finish(error?:Error):void};
 let pending:Pending|undefined,disposed=false;
 const managed:typeof fetch=(input,init)=>{
  const url=input instanceof Request?input.url:String(input);
  let paint=false;
  try{const u=new URL(url,location.href);paint=['http:','https:'].includes(u.protocol)&&u.hostname==='ipc.localhost'&&u.pathname==='/native_gdi_render'&&init?.method==='POST';}catch{}
  if(disposed||!paint)return original.call(window,input,init);
  const headers=new Headers(init?.headers??(input instanceof Request?input.headers:undefined));
  const id=Number(headers.get('x-strom-gdi-id')),generation=Number(headers.get('x-strom-gdi-generation'));
  if(!Number.isInteger(id)||id<=0||!Number.isInteger(generation)||generation<=0||!owns(id,generation))return original.call(window,input,init);
  if(pending)return Promise.reject(new Error('Nativer Zeichenkanal hat einen laufenden HTTP-Auftrag.'));
  return new Promise<Response>((resolve,reject)=>{
   let done=false;const controller=new AbortController();stats.active++;stats.peak=Math.max(stats.peak,stats.active);
   const clear=()=>{done=true;stats.active--;if(pending===slot)pending=undefined;};
   const slot:Pending={id,generation,finish(error){
    if(done)return;clear();stats.publication++;stats.aborted++;
    // Resolve the owned wrapper BEFORE aborting the obsolete network/body
    // read. Tauri sees a legitimate completed command, not a fetch failure
    // which would otherwise replay the command through postMessage.
    resolve(new Response(error?JSON.stringify(error.message):null,{status:200,headers:{'Tauri-Response':error?'error':'ok','Content-Type':error?'application/json':'application/octet-stream'}}));
    controller.abort();
   }};
   pending=slot;
   const signal=init?.signal?AbortSignal.any([controller.signal,init.signal]):controller.signal;
   void Promise.resolve().then(()=>original.call(window,input,{...init,signal})).then(async response=>{
    // Keep ownership through the body read too. Returning the original
    // streaming response would leave the exact same deferred body backlog.
    const bytes=await response.arrayBuffer();if(done)return;
    clear();stats.response++;
    resolve(new Response(bytes.byteLength?bytes:null,{status:response.status,statusText:response.statusText,headers:response.headers}));
   },error=>{if(!done){clear();reject(error);}}).catch(error=>{if(!done){clear();reject(error);}});
  });
 };
 window.fetch=managed;
 return{stats,complete(id:number,generation:number,error?:Error){if(pending?.id===id&&pending.generation===generation)pending.finish(error);},dispose(){disposed=true;pending?.finish(new Error('Nativer Zeichenkanal geschlossen.'));if(window.fetch===managed)window.fetch=original;}};
}
