// DIAGNOSTIC ONLY. Same fixed Qt binary, binary packets and frontend; isolates
// the Tauri response hop. CSP bypass is confined to the controlled test page.
import{spawn}from'node:child_process';import{randomBytes}from'node:crypto';import{createRequire}from'node:module';import{dirname,join}from'node:path';import type{Page}from'@playwright/test';
const require=createRequire(import.meta.url);
const{wsServer}=require(join(dirname(require.resolve('playwright-core')),'lib','utilsBundle.js'));
export async function diagnosticGdiSocket(page:Page,executable:string){
 const origin=await page.evaluate(()=>location.origin),token=randomBytes(24).toString('hex');
 const child=spawn(executable,[],{stdio:['pipe','pipe','ignore']});let dead=false,count=0,total=0,offset=0;
 const chunks:Buffer[]=[],reads:{n:number;resolve:(b:Buffer)=>void;reject:(e:Error)=>void}[]=[];
 const fail=()=>{dead=true;for(const r of reads.splice(0))r.reject(Error('Diagnostic native painter closed'));};
 const pump=()=>{while(reads.length&&total>=reads[0].n){const r=reads.shift()!,parts:Buffer[]=[];let n=r.n;while(n){const c=chunks[0],take=Math.min(n,c.length-offset);parts.push(c.subarray(offset,offset+take));n-=take;offset+=take;total-=take;if(offset===c.length){chunks.shift();offset=0;}}r.resolve(parts.length===1?parts[0]:Buffer.concat(parts,r.n));}};
 child.stdout!.on('data',(chunk:Buffer)=>{chunks.push(chunk);total+=chunk.length;if(total>33*1024*1024){child.kill();fail();return;}pump();});child.on('error',fail);child.on('exit',fail);
 const read=(n:number)=>new Promise<Buffer>((resolve,reject)=>{if(dead){reject(Error('Diagnostic native painter unavailable'));return;}reads.push({n,resolve,reject});pump();});
 let tail:Promise<unknown>=Promise.resolve();
 const server=new wsServer({host:'127.0.0.1',port:0,maxPayload:16*1024*1024,perMessageDeflate:false,
  verifyClient:(info:any)=>info.origin===origin&&String(info.req.headers['sec-websocket-protocol']??'').split(',').map((s:string)=>s.trim()).includes(token),
  handleProtocols:()=> 'strom-gdi-diagnostic'});
 try{await new Promise<void>((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});}catch{child.kill();fail();throw Error('Diagnostic local listener unavailable');}
 const clients=new Set<any>();
 server.on('connection',(socket:any)=>{clients.add(socket);socket.on('error',()=>{});socket.on('close',()=>clients.delete(socket));socket.on('message',(data:Buffer,binary:boolean)=>{
  if(!binary){socket.close(1003);return;}
  tail=tail.then(async()=>{if(dead)throw Error('Diagnostic painter unavailable');count++;
   await new Promise<void>((resolve,reject)=>child.stdin!.write(Buffer.concat([data,Buffer.from('\n')]),e=>e?reject(e):resolve()));
   const prefix=await read(4),length=prefix.readUInt32LE();if(length<1||length>128*1024)throw Error('Diagnostic invalid header');const header=await read(length),meta=JSON.parse(header.toString('utf8'));
   if(!Number.isInteger(meta.bytes)||meta.bytes<0||meta.bytes>32*1024*1024)throw Error('Diagnostic invalid pixel count');const pixels=await read(meta.bytes);
   if(socket.readyState===1)socket.send(Buffer.concat([prefix,header,pixels]),{binary:true});
  }).catch(()=>{socket.close(1011,'Diagnostic painter unavailable');});
 });});
 const config={url:`ws://127.0.0.1:${server.address().port}`,token};
 const install=({url,token}:{url:string;token:string})=>{
  const run=()=>{const w=window as any,api=w.__TAURI_INTERNALS__;if(!api?.invoke)throw Error('Diagnostic native API unavailable');const original=api.invoke.bind(api);let channel:Promise<WebSocket>|undefined,waiting:{resolve:(b:ArrayBuffer)=>void;reject:(e:Error)=>void;timer:ReturnType<typeof setTimeout>}|undefined;
   const diagnostic=w.__STROM_GDI_SOCKET_DIAGNOSTIC={enabled:true,calls:0};
   const connect=()=>channel??=(new Promise<WebSocket>((resolve,reject)=>{const s=new WebSocket(url,['strom-gdi-diagnostic',token]);s.binaryType='arraybuffer';s.onopen=()=>resolve(s);s.onmessage=e=>{const r=waiting;waiting=undefined;if(r){clearTimeout(r.timer);e.data instanceof ArrayBuffer?r.resolve(e.data):r.reject(Error('Diagnostic binary reply missing'));}};const failed=()=>{channel=undefined;if(waiting){clearTimeout(waiting.timer);waiting.reject(Error('Diagnostic local transport closed'));waiting=undefined;}reject(Error('Diagnostic local transport unavailable'));};s.onerror=failed;s.onclose=failed;}));
   const send=async(args:any)=>{diagnostic.calls++;const s=await connect();if(waiting)throw Error('Diagnostic concurrent packet');return new Promise<ArrayBuffer>((resolve,reject)=>{waiting={resolve,reject,timer:setTimeout(()=>{waiting=undefined;s.close();reject(Error('Diagnostic local transport timeout'));},5000)};s.send(args);});};
   const wrapped=async(cmd:string,args:any,options:any)=>cmd==='native_gdi_render'?send(args):original(cmd,args,options);
   try{api.invoke=wrapped;}catch{}
   if(api.invoke===wrapped)diagnostic.hook='invoke';else{
    const fetchOriginal=window.fetch.bind(window);diagnostic.hook='fetch';
    window.fetch=async(input:RequestInfo|URL,init?:RequestInit)=>{const target=new URL(input instanceof Request?input.url:String(input),location.href);
     if((target.protocol==='ipc:'||target.hostname==='ipc.localhost')&&target.pathname==='/native_gdi_render'){
      const body=await new Request(input,init).arrayBuffer();return new Response(await send(body),{headers:{'Content-Type':'application/octet-stream','Tauri-Response':'ok'}});
     }return fetchOriginal(input,init);
    };
   }
  };if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 };
 const stop=async()=>{for(const socket of clients)socket.terminate();await new Promise<void>(resolve=>server.close(()=>resolve()));child.kill();fail();console.log('GDI_SOCKET_DIAGNOSTIC',JSON.stringify({requests:count,programUnchanged:true,cspBypassDiagnosticOnly:true}));};
 try{const cdp=await page.context().newCDPSession(page);try{await cdp.send('Page.setBypassCSP',{enabled:true});}finally{await cdp.detach();}await page.addInitScript(install,config);await page.evaluate(install,config);}catch(error){await stop();throw error;}
 return stop;
}
