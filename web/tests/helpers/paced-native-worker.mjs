import {parentPort,workerData} from 'node:worker_threads';
const {endpoint,text,intervalMs,backspace}=workerData;
const ws=new WebSocket(endpoint),pending=new Map();let sequence=0,finished=false;
function finish(value){if(finished)return;finished=true;parentPort.postMessage(value);ws.close();}
ws.onerror=()=>finish({error:'Independent loopback input socket failed'});
ws.onmessage=event=>{
  const response=JSON.parse(String(event.data)),job=pending.get(response.id);
  if(!job)return;pending.delete(response.id);
  if(response.error)job.reject(Error(response.error.message));else job.resolve();
};
ws.onopen=()=>{
  const origin=Date.now()+80,sent=[],events=[],acks=[];
  for(let i=0;i<text.length;i++){
    const character=text[i],key=backspace?'Backspace':character;
    const code=backspace?'Backspace':character===' '?'Space':character==='.'?'Period':'Key'+character.toUpperCase();
    const keyCode=backspace?8:character==='.'?190:character.toUpperCase().charCodeAt(0),at=origin+i*intervalMs;
    const params={key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode};
    events.push({at,params:{...params,type:'keyDown',...(backspace?{autoRepeat:i>0}:{text:character,unmodifiedText:character})}});
    if(!backspace)events.push({at:at+Math.min(30,intervalMs/2),params:{...params,type:'keyUp'}});
  }
  if(backspace)events.push({at:origin+text.length*intervalMs,params:{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8}});
  events.sort((a,b)=>a.at-b.at);
  // All deadlines are absolute; a late wake never shifts the remaining keys.
  function next(index){
    if(finished)return;
    if(index===events.length){
      void Promise.all(acks).then(()=>finish({intervalMs,keys:text.length,sent,
        maxDispatchJitterMs:Math.max(...sent.map(k=>k.sent-k.planned)),mode:'trusted-cdp-dedicated-fixed-deadlines'}),error=>finish({error:String(error)}));
      return;
    }
    const event=events[index];
    setTimeout(()=>{
      const id=++sequence,now=Date.now();
      if(event.params.type==='keyDown')sent.push({key:event.params.key,planned:event.at,sent:now});
      const acknowledgement=new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
      // Attach rejection immediately; a fast error must not become an unhandled
      // rejection before the final aggregate acknowledgement is awaited.
      acknowledgement.catch(()=>{});acks.push(acknowledgement);
      ws.send(JSON.stringify({id,method:'Input.dispatchKeyEvent',params:{...event.params,timestamp:event.at/1000}}));
      next(index+1);
    },Math.max(0,event.at-Date.now()));
  }
  next(0);
};
