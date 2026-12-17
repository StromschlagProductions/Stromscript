import {test,expect} from '@playwright/test';
import {launchReal} from './helpers/native-app';import{writingFixture}from'./helpers/writing';
import{mkdtempSync,writeFileSync}from'node:fs';import{tmpdir}from'node:os';import{join}from'node:path';
test('diagnostic physical text plane compositing ownership',async({},info)=>{
 test.skip(!process.env.STROM_TAURI_EXE,'Actual Windows compositor');const app=await launchReal(mkdtempSync(join(tmpdir(),'strom-layers-')),9372);
 try{const page=app.page;await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#file').setInputFiles({name:'SYNTH-LAYERS.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(writingFixture(12)))});await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.pending)).toBe(0);
 const cdp=await page.context().newCDPSession(page);let current:any[]=[];cdp.on('LayerTree.layerTreeDidChange',v=>current=v.layers??[]);await cdp.send('LayerTree.enable');const results=[];
 for(const promoted of [false,true]){if(promoted)await page.locator('#b17-gdi-surface').evaluate((el:HTMLElement)=>el.style.willChange='transform');await page.waitForTimeout(150);const layers=[];for(const l of current.slice(0,30)){let node:any,reasons:any;try{if(l.backendNodeId)node=(await cdp.send('DOM.describeNode',{backendNodeId:l.backendNodeId})).node;reasons=await cdp.send('LayerTree.compositingReasons',{layerId:l.layerId});}catch{}const attributes=node?.attributes??[],at=attributes.indexOf('id');layers.push({tag:node?.nodeName,id:at>=0?attributes[at+1]:undefined,width:l.width,height:l.height,drawsContent:l.drawsContent,paintCount:l.paintCount,reasons:reasons?.compositingReasons});}results.push({promoted,layers});console.log('B17_LAYER_DIAGNOSTIC',JSON.stringify(results.at(-1)));}
 writeFileSync(info.outputPath('native-plane-layers.json'),JSON.stringify(results,null,2));await cdp.detach();
 }finally{await app.stop();}
});
