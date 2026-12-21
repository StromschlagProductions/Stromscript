// Read-only diagnosis, never an acceptance retry or a deployment.
import {webkit,request} from '@playwright/test';
const url='https://larseickstaedt.de/Stromscript/';
const source='0c53e3484069c40f67a03573c2fc7ba2c742d024';
const api=await request.newContext();
const build=await(await api.get(url+'build-info.json')).json();
if(build.sourceCommit!==source)throw Error('Unexpected public program');
console.log('FONT_DIAG_SOURCE',JSON.stringify(build));
const browser=await webkit.launch();let failures=0;
try{for(let i=0;i<60&&failures<6;i++){
  const context=await browser.newContext({viewport:{width:1280,height:720}});
  const page=await context.newPage(),network=[],errors=[];
  page.on('requestfailed',r=>network.push({url:r.url(),failure:r.failure()}));
  page.on('response',r=>{if(/\.ttf(?:\?|$)|\.css(?:\?|$)/.test(r.url()))network.push({url:r.url(),status:r.status(),headers:r.headers()});});
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{
    const probe=window.__fontProbe={iterations:[],loads:[],events:[]};
    const face=f=>({family:f.family,style:f.style,weight:f.weight,status:f.status});
    const iterator=FontFaceSet.prototype[Symbol.iterator];
    FontFaceSet.prototype[Symbol.iterator]=function*(){
      const sample={at:performance.now(),ready:document.readyState,faces:[]};
      probe.iterations.push(sample);
      for(const f of iterator.call(this)){sample.faces.push(face(f));yield f;}
    };
    const load=FontFace.prototype.load;
    FontFace.prototype.load=function(){
      const sample={at:performance.now(),face:face(this)};probe.loads.push(sample);
      return load.call(this).then(f=>{sample.finished=performance.now();sample.result=face(f);return f;},e=>{sample.finished=performance.now();sample.error={name:e.name,message:e.message};throw e;});
    };
    for(const name of ['loading','loadingdone','loadingerror'])document.fonts.addEventListener(name,e=>probe.events.push({name,at:performance.now(),faces:[...e.fontfaces??[]].map(face)}));
  });
  try{
    await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Lokal bereit'||document.querySelector('#status')?.getAttribute('role')==='alert',null,{timeout:20000});
    const result=await page.evaluate(()=>({status:document.querySelector('#status')?.textContent,probe:window.__fontProbe,faces:[...document.fonts].map(f=>({family:f.family,style:f.style,weight:f.weight,status:f.status})),sheets:[...document.styleSheets].map(s=>({href:s.href,disabled:s.disabled}))}));
    const failed=result.status!=='Lokal bereit';if(failed)failures++;
    console.log('FONT_DIAG_CASE',JSON.stringify(failed?{i,failed,result,network,errors}:{i,failed,status:result.status,iterations:result.probe.iterations,loads:result.probe.loads}));
  }catch(e){failures++;console.log('FONT_DIAG_EXCEPTION',JSON.stringify({i,error:String(e),network,errors}));}
  finally{await context.close();}
}}
finally{await browser.close();await api.dispose();}
console.log('FONT_DIAG_SUMMARY',JSON.stringify({source,failures,acceptance:false,publication:false}));
