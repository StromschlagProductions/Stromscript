import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';
const root=resolve(import.meta.dirname,'../../web/dist');
const script=readFileSync(resolve(root,'sw.js'),'utf8');
function harness(corrupt=false){
  const handlers={},storage=new Map();let writes=0,skip=0;
  const context={crypto:webcrypto,Response,URL,Uint8Array,location:{origin:'https://workplace.invalid'},
    Request:class extends Request{constructor(url,options){super(new URL(url,'https://workplace.invalid'),options);}},
    fetch:async request=>{const path=new URL(request.url).pathname;return new Response(corrupt?'WRONG BUILD':readFileSync(resolve(root,path.slice(13)||'index.html')));},
    caches:{keys:async()=>[...storage.keys()],delete:async key=>storage.delete(key),
      open:async key=>{if(!storage.has(key))storage.set(key,new Map());const cache=storage.get(key);return{
        put:async(k,v)=>{writes++;cache.set(k,v);},match:async k=>cache.get(typeof k==='string'?k:k.url)?.clone()};},
      match:()=>{throw Error('Cross-build lookup forbidden');}},
    self:{addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:()=>skip++,clients:{claim:async()=>{}}}};
  runInNewContext(script,context);
  return {handlers,storage,get writes(){return writes;},get skips(){return skip;}};
}
async function install(h){let pending;h.handlers.install({waitUntil:p=>pending=p});await pending;}
test('complete integrity-checked package installs without taking over an open editor',async()=>{
  const h=harness();await install(h);assert.ok(h.writes>15);assert.equal(h.skips,0);
  let response;h.handlers.fetch({request:new Request('https://workplace.invalid/Stromscript/?office=1'),respondWith:p=>response=p});
  assert.equal(await (await response).text(),readFileSync(resolve(root,'index.html'),'utf8'));
  let privateCached=false;h.handlers.fetch({request:new Request('https://workplace.invalid/private-project.json'),respondWith:()=>privateCached=true});
  assert.equal(privateCached,false);
});
test('partial or stale server files cannot install or replace a working offline build',async()=>{
  const h=harness(true);await assert.rejects(install(h),/Incomplete/);assert.equal(h.writes,0);assert.equal(h.skips,0);
});
test('evicted own HTML never falls back to another build or unverified server HTML',async()=>{
  const h=harness();await install(h);for(const cache of h.storage.values())cache.delete('/Stromscript/');
  // New VM shares the installed cache, but its network now returns another deployment.
  const bad=harness(true);for(const [k,v]of h.storage)bad.storage.set(k,v);
  let response;bad.handlers.fetch({request:new Request('https://workplace.invalid/Stromscript/'),respondWith:p=>response=p});
  assert.equal((await response).status,503);
});
