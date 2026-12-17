import {test,expect} from './helpers/platform-test';
import {readFileSync} from 'node:fs';
import {assertNativePixels} from './helpers/gdi-proof';

test('current native editor, Story Room, models and help keep writing and reject late project pixels',async({page,nativeApp},info)=>{
 test.skip(!nativeApp,'Actual integrated Windows package');test.setTimeout(120000);
 await page.addInitScript(()=>{
  localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-status-display','[]');
  const w=window as any;w.integrationWorkers={live:0,max:0,created:0};w.integrationSW=0;
  const Original=window.Worker;
  window.Worker=class extends Original{
   tracked=false;closed=false;
   constructor(url:string|URL,options?:WorkerOptions){super(url,options);this.tracked=String(url).includes('runtime-worker');if(this.tracked){w.integrationWorkers.created++;w.integrationWorkers.live++;w.integrationWorkers.max=Math.max(w.integrationWorkers.max,w.integrationWorkers.live);}}
   terminate(){if(this.tracked&&!this.closed){this.closed=true;w.integrationWorkers.live--;}super.terminate();}
  };
  if(navigator.serviceWorker){const register=navigator.serviceWorker.register.bind(navigator.serviceWorker);navigator.serviceWorker.register=((...args:any[])=>{w.integrationSW++;return (register as any)(...args);}) as typeof register;}
 });
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.setViewportSize({width:1600,height:1000});
 const fixture=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));
 async function load(name:string,other=false){const doc=structuredClone(fixture);if(other)doc.blocks[0].runs=[['ANDERES SYNTHETISCHES PROJEKT',false,false]];await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
 const ready=async()=>{await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');};
 const inkHidden=async()=>{await expect(page.locator('#b17-gdi-surface')).toBeHidden();};
 const story=async()=>{await page.locator('#workshop-section-6').click();await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');await inkHidden();};
 const shot=async(label:string)=>{const bytes=await page.screenshot({path:info.outputPath(label+'.png')});console.log('INTEGRATED_SCREEN '+label+' '+bytes.toString('base64'));};
 await load('SYNTH-INTEGRATION-A');await page.locator('#zoom').selectOption('150');await ready();
 await load('SYNTH-INTEGRATION-B',true);await ready();await page.getByRole('tab',{name:/SYNTH-INTEGRATION-A/}).click();await ready();
 await page.locator('.tiptap').press('Control+End');await ready();
 // Delay only dispatch of a real render request. No substitute pixels or font
 // engine, no production hook, no replacement of the actual native response.
 await page.evaluate(()=>{
  const w=window as any,host=w.__TAURI__,invoke=host.core.invoke.bind(host.core);w.integrationGate={armed:false,held:false,expired:false};
  w.__TAURI__={...host,core:{...host.core,invoke:(command:string,body:any,options:any)=>{
   const gate=w.integrationGate;
   if(command==='native_gdi_render'&&gate.armed){const request=JSON.parse(new TextDecoder().decode(body));if(request.tiles?.length){gate.armed=false;gate.held=true;return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{gate.expired=true;gate.release();},4500);
    gate.release=()=>{if(!gate.held)return;gate.held=false;clearTimeout(timer);invoke(command,body,options).then(resolve,reject);};
   });}}
   return invoke(command,body,options);
  }}};
 });
 const arm=async()=>page.evaluate(()=>{const w=window as any;w.integrationGate.armed=true;w.integrationGate.expired=false;});
 const release=async()=>{const expired=await page.evaluate(()=>{const g=(window as any).integrationGate;g.release();return g.expired;});expect(expired,'The navigation really ran while native ink was pending').toBe(false);};
 await arm();await page.keyboard.type(' INTEGRATION');await expect.poll(()=>page.evaluate(()=>(window as any).integrationGate.held)).toBe(true);
 await page.keyboard.press('Shift+ArrowLeft');await page.keyboard.press('Shift+ArrowLeft');
 const before=await page.evaluate(()=>{const e=(window as any).__strom.editor;return{text:e.state.doc.textContent,selection:e.state.selection.toJSON(),scroll:document.querySelector('main')!.scrollTop};});
 try{
  await story();await page.getByLabel('Erzählmodell',{exact:true}).selectOption('three-act');
  await page.getByRole('button',{name:'? Hilfe',exact:true}).click();await expect(page.getByRole('region',{name:'Hilfe zum Story Room',exact:true})).toBeVisible();await inkHidden();
  await page.getByRole('button',{name:'? Hilfe',exact:true}).click();await page.locator('#workshop-section-0').click();
  expect(await page.evaluate(()=>{const e=(window as any).__strom.editor;return{text:e.state.doc.textContent,selection:e.state.selection.toJSON(),scroll:document.querySelector('main')!.scrollTop};})).toEqual(before);
 }finally{await release();}
 await ready();await shot('Editor-150');
 await story();
 for(const [model,count] of [['save-cat',3],['hero',12],['three-act',3],['circle',8],['custom',5]] as const){await page.getByLabel('Erzählmodell',{exact:true}).selectOption(model);await expect(page.locator('.narrative-phase')).toHaveCount(count);}
 await page.getByLabel('Erzählmodell',{exact:true}).selectOption('three-act');await shot('Story-Room-Modell');
 await page.getByRole('button',{name:'? Hilfe',exact:true}).click();await shot('Story-Room-Hilfe');await page.locator('#workshop-section-0').click();await ready();
 await page.keyboard.press('ArrowRight');await page.waitForTimeout(600); // Separate functional Undo group, outside any performance measurement.
 await arm();await page.keyboard.type('Z');await expect.poll(()=>page.evaluate(()=>(window as any).integrationGate.held)).toBe(true);
 try{
  await story();await page.getByRole('tab',{name:/SYNTH-INTEGRATION-B/}).click();await expect(page.getByLabel('Erzählmodell',{exact:true})).toHaveValue('none');await inkHidden();
 }finally{await release();}
 await page.locator('#workshop-section-0').click();await ready();await expect(page.locator('.tiptap')).toContainText('ANDERES SYNTHETISCHES PROJEKT');await expect(page.locator('.tiptap')).not.toContainText('INTEGRATION');
 await page.getByRole('tab',{name:/SYNTH-INTEGRATION-A/}).click();await ready();expect(await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent)).toBe(before.text+'Z');
 await page.keyboard.press('Control+z');await ready();expect(await page.evaluate(()=>(window as any).__strom.editor.state.doc.textContent)).toBe(before.text);
 await page.locator('#workshop-section-1').click();await inkHidden();await expect(page.locator('#workshop-content')).toContainText('Rollen und Besetzung');await shot('Rollen-und-Besetzung');
 await page.locator('#workshop-section-0').click();await page.evaluate(()=>document.querySelector('main')!.scrollTop=0);await ready();
 await assertNativePixels(page,info,'integrated-current-scene','#b17-gdi-surface canvas[data-gdi-kind="0"]');
 const state=await page.evaluate(()=>{const w=window as any;return{workers:w.integrationWorkers,serviceRegistrations:w.integrationSW,serviceController:!!navigator.serviceWorker?.controller,gdi:w.__STROM_GDI.engine};});
 expect(state.workers.created).toBeGreaterThan(0);expect(state.workers.max).toBe(1);expect(state.serviceRegistrations).toBe(0);expect(state.serviceController).toBe(false);expect(state.gdi).toContain('QWindowsFontEngine');
 console.log('INTEGRATED_FUNCTIONAL',JSON.stringify(state));
});
