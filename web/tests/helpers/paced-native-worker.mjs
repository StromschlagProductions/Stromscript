import {parentPort,workerData} from 'node:worker_threads';
import {performance} from 'node:perf_hooks';
import os from 'node:os';
let priority='normal';
if(process.platform==='win32'){
  // Only the measurement host gets scheduling priority; never the application.
  os.setPriority(0,os.constants.priority.PRIORITY_ABOVE_NORMAL);priority='controller-above-normal';
}
const ws=new WebSocket(workerData.endpoint),pending=new Map();let sequence=0,busy=false;
function send(params){const id=++sequence;const ack=new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));ack.catch(()=>{});ws.send(JSON.stringify({id,method:'Input.dispatchKeyEvent',params}));return ack;}
function finish(result){busy=false;parentPort.postMessage(result);if(workerData.text!==undefined)ws.close();}
ws.onerror=()=>finish({error:'Independent loopback input socket failed'});
ws.onmessage=event=>{const r=JSON.parse(String(event.data)),p=pending.get(r.id);if(!p)return;pending.delete(r.id);r.error?p.reject(Error(r.error.message)):p.resolve();};
function run({text,intervalMs,backspace}){
 if(busy){finish({error:'Overlapping controller jobs are forbidden'});return;}busy=true;
 const origin=performance.now()+80,wallOrigin=Date.now()+80,sent=[],events=[],acks=[];
 for(let i=0;i<text.length;i++){
  const c=text[i],key=backspace?'Backspace':c,code=backspace?'Backspace':c===' '?'Space':c==='.'?'Period':'Key'+c.toUpperCase();
  const keyCode=backspace?8:c==='.'?190:c.toUpperCase().charCodeAt(0),offset=i*intervalMs;
  const p={key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode};
  events.push({offset,params:{...p,type:'keyDown',...(backspace?{autoRepeat:i>0}:{text:c,unmodifiedText:c})}});
  if(!backspace)events.push({offset:offset+Math.min(30,intervalMs/2),params:{...p,type:'keyUp'}});
 }
 if(backspace)events.push({offset:text.length*intervalMs,params:{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8}});
 events.sort((a,b)=>a.offset-b.offset);
 function next(i){
  if(i===events.length){void Promise.all(acks).then(()=>finish({intervalMs,keys:text.length,sent,maxDispatchJitterMs:Math.max(...sent.map(k=>k.sent-k.planned)),clock:'monotonic-performance',priority,mode:'trusted-cdp-prepared-dedicated-fixed-deadlines'}),e=>finish({error:String(e)}));return;}
  const event=events[i],at=origin+event.offset;
  const fire=()=>{const remaining=at-performance.now();if(remaining>2){setTimeout(fire,remaining-1.5);return;}
   while(performance.now()<at){} // At most 2 ms of the independent controller thread.
   const now=performance.now();if(event.params.type==='keyDown')sent.push({key:event.params.key,planned:at,sent:now});
   acks.push(send({...event.params,timestamp:(wallOrigin+event.offset)/1000}));next(i+1);
  };setTimeout(fire,Math.max(0,at-performance.now()-1.5));
 }
 next(0);
}
ws.onopen=()=>{if(workerData.text!==undefined)run(workerData);else{parentPort.on('message',run);parentPort.postMessage({ready:true,clock:'monotonic-performance',priority});}};
