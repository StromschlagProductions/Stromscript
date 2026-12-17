import {test,expect} from '@playwright/test';
import {launchReal} from './helpers/native-app';
import {writingFixture} from './helpers/writing';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('diagnostic separates native response time from CDP network interception',async({},info)=>{
 test.skip(!process.env.STROM_TAURI_EXE,'Actual Windows IPC, not input qualification');
 const app=await launchReal(mkdtempSync(join(tmpdir(),'strom-ipc-')),9370);const results:any[]=[];
 try{const page=app.page;await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
 for(const documentSize of ['empty','224-pages']){
  if(documentSize!=='empty'){await page.locator('#file').setInputFiles({name:'SYNTH-IPC.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);}
  for(const intercepted of [false,true]){
   if(intercepted)await page.route('https://www.googleapis.com/**',route=>route.abort());
   for(const shape of ['empty','line','large'])for(const wire of ['rgba','white-runs']){
    const samples=await page.evaluate(async({shape,wire})=>{const tiles=shape==='empty'?[]:[{id:'diagnostic',key:'1',width:800,height:shape==='line'?64:500,scale:1.5,runs:[]}];const request=new TextEncoder().encode(JSON.stringify({epoch:'diagnostic',wire,tiles})),out=[];for(let i=0;i<8;i++){const start=performance.now();const b=await(window as any).__TAURI__.core.invoke('native_gdi_render',request);const elapsed=performance.now()-start;const n=new DataView(b).getUint32(0,true);const h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));out.push({elapsed,rust:h.rustTotalMs,queue:h.rustQueueMs,raster:h.rasterMs,bytes:h.bytes});}return out;},{shape,wire});
    results.push({documentSize,intercepted,shape,wire,samples});console.log('B17_IPC_DIAGNOSTIC',JSON.stringify(results.at(-1)));
   }
   if(intercepted)await page.unrouteAll({behavior:'wait'});
  }
 }
 writeFileSync(info.outputPath('ipc-response-diagnostic.json'),JSON.stringify({source:process.env.STROM_PERF_SOURCE,diagnosticOnly:true,results},null,2));
 }finally{await app.stop();}
});
