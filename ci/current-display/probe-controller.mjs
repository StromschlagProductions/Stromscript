// Independent instrument check, not a product performance qualification.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {Worker} from 'node:worker_threads';
const {chromium}=createRequire(new URL('../../web/package.json',import.meta.url))('@playwright/test');
const server=createServer((req,res)=>{res.setHeader('content-type','text/html');res.end('<!doctype html><textarea autofocus></textarea>');});
await new Promise(resolve=>server.listen(9350,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--remote-debugging-port=9349']});
  const page=await browser.newPage();await page.goto('http://127.0.0.1:9350/');await page.locator('textarea').focus();
  await page.evaluate(()=>{window.keys=[];document.addEventListener('keydown',e=>window.keys.push({key:e.key,trusted:e.isTrusted,repeat:e.repeat}));});
  const session=await page.context().newCDPSession(page),{targetInfo}=await session.send('Target.getTargetInfo');await session.detach();
  const targets=await(await fetch('http://127.0.0.1:9349/json/list')).json(),endpoint=targets.find(t=>t.id===targetInfo.targetId).webSocketDebuggerUrl;
  for(const backspace of [false,true]){
    const result=await new Promise((resolve,reject)=>{
      const worker=new Worker(new URL('../../web/tests/helpers/paced-native-worker.mjs',import.meta.url),{workerData:{endpoint,text:'x'.repeat(320),intervalMs:20,backspace}});
      const timer=setTimeout(()=>{void worker.terminate();reject(Error('Controller probe timed out'));},20000);
      worker.once('message',r=>{clearTimeout(timer);r.error?reject(Error(r.error)):resolve(r);});worker.once('error',reject);
    });
    const content=await page.locator('textarea').inputValue(),keys=await page.evaluate(()=>window.keys);
    if(content!==(backspace?'':'x'.repeat(320))||!keys.every(k=>k.trusted)||keys.length!==(backspace?640:320))throw Error('Wrong independently observed input');
    if(result.maxDispatchJitterMs>=30)throw Error('Independent fixed-deadline controller missed its unchanged timing boundary');
    console.log(JSON.stringify({instrumentOnly:true,keys:result.keys,backspace,maxJitterMs:result.maxDispatchJitterMs,observedKeys:keys.length,allTrusted:true}));
  }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
