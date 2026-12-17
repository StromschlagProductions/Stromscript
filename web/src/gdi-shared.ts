/** Windows WebView2's read-only shared reply buffer. Commands still use the
 * existing restricted Tauri command. Pixels never travel through a fetch
 * response, JSON array or base64. Only host completion markers; no incoming native message handler, port or external resource. */
type Invoke = (command:string,body?:unknown,options?:unknown)=>Promise<any>;
import {paintAcknowledgements} from './gdi-ack';
const capacity=33*1024*1024, prefix=16;
let initialization:Promise<boolean>|undefined, buffer:ArrayBuffer|undefined;
let generation=0,activeId=0,readPending:(()=>void)|undefined;
let serial=0, stopped=false, rejectPending:((error:Error)=>void)|undefined;
let acknowledgements:ReturnType<typeof paintAcknowledgements>|undefined;
const stats={transport:'invoke-white-runs',sharedBytes:0,replies:0,retries:0,pendingAcks:0,maxPendingAcks:0,lastPublishAgeMs:0,maxPublishAgeMs:0,notifications:0,inputPolls:0};
const webview=()=> (window as any).chrome?.webview;

function initialize(invoke:Invoke):Promise<boolean>{
  if(initialization)return initialization;
  (window as any).__STROM_GDI_TRANSPORT=stats;
  const host=webview();
  if(!host?.addEventListener)return initialization=Promise.resolve(false);
  const completed=(event:any)=>{
    const marker=event.data;
    if(stopped||marker?.type!=='strom-gdi-ready-v1'||marker.generation!==generation||marker.id!==activeId||!readPending)return;
    stats.notifications++;
    if(marker.failed===true)rejectPending?.(new Error(typeof marker.error==='string'?marker.error.slice(0,200):'Nativer Zeichendienst hat den Auftrag nicht abgeschlossen.'));
    else readPending();
  };
  host.addEventListener('message',completed);
  acknowledgements=paintAcknowledgements((id,incoming)=>!stopped&&id===activeId&&incoming===generation);
  (window as any).__STROM_GDI_ACK=acknowledgements.stats;
  // WebView2 can prioritize a sustained input stream over timers, animation
  // callbacks and the native completion message. Consume an already published
  // reply at the next input turn too. This never waits for native work: the
  // same bounded, generation/id/sequence-checked reader either copies one
  // ready reply or returns immediately. Author input/history stay untouched.
  const inputEvents=['keydown','keyup','beforeinput'] as const;
  const input=()=>{if(!stopped&&readPending){stats.inputPolls++;readPending();}};
  for(const name of inputEvents)document.addEventListener(name,input,true);
  initialization=new Promise<boolean>(resolve=>{
    let done=false,confirmed=false;
    const finish=(ok:boolean)=>{if(done)return;done=true;clearTimeout(timer);host.removeEventListener('sharedbufferreceived',received);resolve(ok);};
    const received=(event:any)=>{
      if(event.additionalData?.type!=='strom-gdi-reply-v1')return;
      const incoming=event.additionalData.generation;
      if(!Number.isInteger(incoming)||incoming<=0||incoming>0xffffffff){finish(false);return;}
      const candidate=event.getBuffer();
      if(stopped||!(candidate instanceof ArrayBuffer)||candidate.byteLength!==capacity){host.releaseBuffer(candidate);finish(false);return;}
      generation=incoming;buffer=candidate;stats.sharedBytes=capacity;stats.transport='shared-buffer-white-runs';if(confirmed)finish(true);
    };
    const timer=setTimeout(()=>finish(false),5000);
    host.addEventListener('sharedbufferreceived',received);
    // The buffer event can precede completion of native registration. Only
    // BOTH acknowledgements authorize header-based paint requests. A rejected
    // native initialization must use the existing ordinary response path.
    void invoke('native_gdi_shared_init').then(ok=>{if(ok!==true)finish(false);else{confirmed=true;if(buffer)finish(true);}},()=>finish(false));
  });
  window.addEventListener('pagehide',()=>{
    stopped=true;host.removeEventListener('message',completed);rejectPending?.(new Error('Nativer Zeichenkanal geschlossen.'));
    acknowledgements?.dispose();
    for(const name of inputEvents)document.removeEventListener(name,input,true);
    if(buffer){host.releaseBuffer(buffer);buffer=undefined;stats.sharedBytes=0;}
  },{once:true});
  return initialization;
}

export async function nativeCall(invoke:Invoke,encoded:Uint8Array):Promise<ArrayBuffer>{
  if(stopped)throw Error('Nativer Zeichenkanal geschlossen.');
  const ready=await initialize(invoke);
  if(stopped)throw Error('Nativer Zeichenkanal geschlossen.');
  if(!ready||!buffer){stats.transport='invoke-white-runs';return invoke('native_gdi_render',encoded);}
  if(stats.pendingAcks>=64)throw Error('GDI-Befehlsquittungen bleiben aus; Eingabe wird geschützt.');
  if(rejectPending)throw Error('Gemeinsamer GDI-Kanal hat bereits einen laufenden Auftrag.');
  const shared=buffer,words=new Uint32Array(shared,0,4),id=serial=(serial+1)>>>0||1;
  return new Promise<ArrayBuffer>((resolve,reject)=>{
    let done=false,frame=0,poll:ReturnType<typeof setTimeout>|undefined,timer:ReturnType<typeof setTimeout>|undefined;
    const finish=(error?:Error,value?:ArrayBuffer)=>{
      if(done)return;done=true;acknowledgements?.complete(id,generation,error);cancelAnimationFrame(frame);clearTimeout(poll);clearTimeout(timer);rejectPending=undefined;readPending=undefined;activeId=0;
      if(error)reject(error);else resolve(value!);
    };
    activeId=id;rejectPending=error=>finish(error);
    const read=()=>{
      if(done)return;
      // The writer publishes odd while copying and even after completion.
      // Copy only the bounded reply, then recheck the publication sequence.
      // Nothing is written from JavaScript into the READ_ONLY mapping.
      const sequence=Atomics.load(words,0);
      if(!(sequence&1)&&Atomics.load(words,1)===id){
        const length=Atomics.load(words,2);
        if(length<4||length>capacity-prefix){finish(new Error('Ungültiger gemeinsamer GDI-Pixelumfang.'));return;}
        const copy=new Uint8Array(shared,prefix,length).slice().buffer;
        if(Atomics.load(words,0)===sequence){const stamp=Atomics.load(words,3);if(stamp){stats.lastPublishAgeMs=Math.max(0,((Date.now()>>>0)-stamp)|0);stats.maxPublishAgeMs=Math.max(stats.maxPublishAgeMs,stats.lastPublishAgeMs);}
          stats.transport='shared-buffer-white-runs';stats.replies++;finish(undefined,copy);return;}
        stats.retries++;
      }
      schedule();
    };
    readPending=read;
    // The native completion marker consumes published pixels immediately.
    // Polling remains a bounded fallback if that marker is lost.
    // Chromium can defer low-priority timers during sustained input. A visible
    // render tick must also consume completed native ink; the timer remains
    // useful between frames and when a background view has no animation tick.
    // At most one of each is pending, and neither survives an idle channel.
    const schedule=()=>{
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;read();});
      if(!poll)poll=setTimeout(()=>{poll=undefined;read();},4);
    };
    timer=setTimeout(()=>finish(new Error('Gemeinsamer GDI-Zeichenkanal antwortet nicht rechtzeitig.')),5500);
    // Resolve at the native publication, not at the later IPC/fetch response.
    // The command promise remains observed so transport errors cannot vanish.
    stats.pendingAcks++;stats.maxPendingAcks=Math.max(stats.maxPendingAcks,stats.pendingAcks);
    void Promise.resolve().then(()=>invoke('native_gdi_render',encoded,{headers:{'x-strom-gdi-id':String(id),'x-strom-gdi-generation':String(generation)}})).then(response=>{
      if(!done&&response instanceof ArrayBuffer&&response.byteLength){stats.transport='invoke-white-runs';finish(undefined,response);}
    },error=>finish(error instanceof Error?error:new Error(String(error)))).finally(()=>stats.pendingAcks--);
    schedule();
  });
}
