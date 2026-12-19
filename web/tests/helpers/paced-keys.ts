import type {Page} from '@playwright/test';
import {pacedNativeInput} from './native-input';
/** Send trusted Chromium input on fixed host deadlines. Never wait for the
 * previous key's processing/paint before issuing the next key. Keep dispatch
 * jitter separate from application latency. Synthetic ASCII probe only. */
export async function pacedKeys(page:Page,text:string,intervalMs:number,backspace=false){
 const native=pacedNativeInput(page,text,intervalMs,backspace);if(native)return native;
 const cdp=await page.context().newCDPSession(page),origin=Date.now()+30,sent:{key:string;planned:number;sent:number}[]=[];
 const jobs:Promise<unknown>[]=[];
 const send=(at:number,params:any)=>new Promise<void>((resolve,reject)=>setTimeout(()=>{
  const now=Date.now();if(params.type==='keyDown')sent.push({key:params.key,planned:at,sent:now});
  void cdp.send('Input.dispatchKeyEvent',{...params,timestamp:at/1000}).then(()=>resolve(),reject);
 },Math.max(0,at-Date.now())));
 for(let i=0;i<text.length;i++){
  const character=text[i],key=backspace?'Backspace':character,code=backspace?'Backspace':character===' '?'Space':character==='.'?'Period':'Key'+character.toUpperCase();
  const keyCode=backspace?8:character==='.'?190:character.toUpperCase().charCodeAt(0),at=origin+i*intervalMs;
  jobs.push(send(at,{type:'keyDown',key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode,...(backspace?{autoRepeat:i>0}:{text:character,unmodifiedText:character})}));
  if(!backspace)jobs.push(send(at+Math.min(30,intervalMs/2),{type:'keyUp',key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode}));
 }
 if(backspace)jobs.push(send(origin+text.length*intervalMs,{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8}));
 try{await Promise.all(jobs);return {intervalMs,keys:text.length,sent,maxDispatchJitterMs:Math.max(...sent.map(k=>k.sent-k.planned)),mode:'trusted-cdp-fixed-deadlines'};}
 finally{await cdp.detach();}
}
