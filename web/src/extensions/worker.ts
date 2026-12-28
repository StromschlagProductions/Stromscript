/** Trusted bootstrap only. Downloaded code is WASM, never JavaScript. No WASI,
 * filesystem, network, DOM or credential imports exist in this ABI. */
const scope=self as unknown as {onmessage:(event:MessageEvent)=>void;postMessage:(v:unknown)=>void};
let memory:WebAssembly.Memory,instance:WebAssembly.Instance,emitted=0;
function validMemory(bytes:Uint8Array){
 let at=8;const uint=()=>{let value=0,shift=0,b=0;do{if(at>=bytes.length||shift>28)throw Error('Ungültiges WASM-Paket.');b=bytes[at++];value|=(b&127)<<shift;shift+=7;}while(b&128);return value>>>0;};
 while(at<bytes.length){const id=bytes[at++],length=uint(),end=at+length;if(end>bytes.length)throw Error('Ungültiger WASM-Abschnitt.');if(id===4){const count=uint();if(count>4)throw Error('Zu viele WASM-Tabellen.');for(let i=0;i<count;i++){const ref=bytes[at++],flags=uint(),min=uint(),max=flags&1?uint():min;if(![0x70,0x6f].includes(ref)||flags!==1||min>4096||max>4096)throw Error('WASM-Tabellen benötigen eine Grenze von höchstens 4096 Einträgen.');}}if(id===5&&uint()!==0)throw Error('Plugin-Speicher muss durch den Host begrenzt werden.');at=end;}
}
function deliver(event:unknown){emitted=0;const bytes=new TextEncoder().encode(JSON.stringify(event));if(bytes.length>2*1024*1024)throw Error('Plugin-Nachricht zu groß.');const allocate=instance.exports.allocate as (n:number)=>number,handle=instance.exports.handle as (p:number,n:number)=>void;const ptr=allocate(bytes.length);if(!Number.isInteger(ptr)||ptr<0||ptr+bytes.length>memory.buffer.byteLength)throw Error('Ungültiger Plugin-Speicherzugriff.');new Uint8Array(memory.buffer,ptr,bytes.length).set(bytes);handle(ptr,bytes.length);}
scope.onmessage=async({data})=>{try{
 if(data.type==='start'){
  const bytes=new Uint8Array(data.wasm);validMemory(bytes);const module=await WebAssembly.compile(bytes);
  for(const item of WebAssembly.Module.imports(module))if(item.module!=='stromscript'||!((item.name==='memory'&&item.kind==='memory')||(item.name==='emit'&&item.kind==='function')))throw Error('Nicht freigegebener WASM-Import.');
  memory=new WebAssembly.Memory({initial:16,maximum:256});
  instance=await WebAssembly.instantiate(module,{stromscript:{memory,emit:(ptr:number,length:number)=>{if(++emitted>128)throw Error('Zu viele Plugin-Nachrichten in einem Befehl.');if(!Number.isInteger(ptr)||!Number.isInteger(length)||ptr<0||length<0||length>65536||ptr+length>memory.buffer.byteLength)throw Error('Ungültige Plugin-Nachricht.');scope.postMessage({type:'emit',message:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(memory.buffer,ptr,length)))});}}});
  if(instance.exports.memory!==memory||typeof instance.exports.allocate!=='function'||typeof instance.exports.handle!=='function')throw Error('Plugin-ABI ist unvollständig.');
  deliver({type:'activate',apiVersion:data.apiVersion,hostVersion:data.hostVersion});scope.postMessage({type:'ready'});
 }else if(data.type==='event'){deliver(data.event);scope.postMessage({type:'handled',ticket:data.ticket});}
 }catch(error){scope.postMessage({type:'error',message:String(error)});}};
export {};
