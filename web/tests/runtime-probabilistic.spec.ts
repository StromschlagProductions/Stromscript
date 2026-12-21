import {showForge} from './helpers/forge-ui';
import {test,expect} from './helpers/platform-test';
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
import {ready} from './helpers/drive';
import {syntheticDataset,syntheticScript} from '../../shared/runtime-analysis/fixtures/probabilistic-synthetic.js';
const fixture=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));
async function open(page:any){await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#runtime-model-comparison').click();return page.getByRole('dialog',{name:'Spielzeitmodelle vergleichen',exact:true});}
async function load(page:any,document=fixture){await page.locator('#file').setInputFiles({name:'MODELLPROBE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
// A ready analysis can precede the first visible-axis ResizeObserver delivery.
// Compare the same complete rendered text after normal fonts/layout have painted.
async function timelineText(page:any){
 await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
 return page.locator('.scene-timeline').innerText();
}
test('three actual worker models compare without replacing Story Room, changing source or invoking AI',async({page,nativeApp},info)=>{
 const workers:string[]=[];page.on('worker',w=>workers.push(w.url()));await page.addInitScript(()=>{localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-status-display',JSON.stringify(['runtimeTotal','runtimeScene','runtimeCursor']));});await ready(page);await load(page);await page.setViewportSize({width:1600,height:1000});
 await showForge(page,true);await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');const oldTime=await timelineText(page);await page.locator('#workshop-section-0').click();expect(workers.some(w=>w.includes('comparison'))).toBe(false);
 await expect(page.locator('#navigator-statistics')).toContainText('Dialogposition');await expect(page.locator('#navigator-statistics')).not.toContainText('wird berechnet');const footer=await page.locator('#navigator-statistics').innerText();
 const panel=await open(page);await expect(panel.getByRole('status')).toContainText('Vergleich fertig');await expect(panel).toContainText('Keine empirisch validierte Trefferwahrscheinlichkeit');await expect(panel.locator('tbody tr')).toHaveCount(2);
 let report:any;
 if(nativeApp){const target=info.outputPath('comparison-export.json');nativeApp.dialogs([target]);await panel.getByRole('button',{name:'Vergleich lokal exportieren',exact:true}).click();await expect.poll(()=>existsSync(target)).toBe(true);report=JSON.parse(readFileSync(target,'utf8'));}
 else {const event=page.waitForEvent('download');await panel.getByRole('button',{name:'Vergleich lokal exportieren',exact:true}).click();const file=await event,stream=await file.createReadStream(),parts=[];for await(const p of stream!)parts.push(p);report=JSON.parse(Buffer.concat(parts).toString());}
 expect(report.comparison.activeModel).toBe('runtime-analysis/1');expect(report.comparison.existing).toEqual(report.timeline);expect(report.comparison.candidate.calibrated).toBe(false);expect(report.comparison.candidate.total.high).toBeNull();expect(report.parameters).toEqual(report.comparison.candidate.parameters);
 await panel.getByLabel('Parameterprofil laden',{exact:false}).setInputFiles({name:'exported-profile.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(report))});await panel.getByRole('button',{name:'Neu vergleichen',exact:true}).click();await expect(panel.getByRole('status')).toContainText('Vergleich fertig');
 if(process.env.STROM_CANDIDATE_SHOTS){mkdirSync(process.env.STROM_CANDIDATE_SHOTS,{recursive:true});await page.screenshot({path:process.env.STROM_CANDIDATE_SHOTS+'/comparison-'+info.project.name+'.png'});}
 await panel.getByRole('button',{name:'Schließen',exact:true}).click();await expect(page.locator('#navigator-statistics')).toHaveText(footer);await showForge(page,true);await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');expect(await timelineText(page)).toBe(oldTime);
});
test('writing cancels an outstanding comparison; late answers cannot replace results, source or undo',async({page})=>{
 await page.addInitScript(()=>{
  const Original=Worker;(window as any).comparisonPosts=0;(window as any).comparisonTerminations=0;
  (window as any).Worker=class extends Original {
   comparison:boolean;constructor(url:string|URL,options?:WorkerOptions){super(url,options);this.comparison=String(url).includes('comparison');}
   postMessage(data:any,...rest:any[]){if(this.comparison)(window as any).comparisonPosts++;return (Original.prototype.postMessage as any).call(this,data,...rest);}
   addEventListener(type:string,listener:any,options?:any){return super.addEventListener(type,type==='message'&&this.comparison?((event:MessageEvent)=>setTimeout(()=>listener(event),1000)):listener,options);}
   terminate(){if(this.comparison)(window as any).comparisonTerminations++;super.terminate();}
  };
 });
 await ready(page);await load(page,syntheticScript({scenes:30,turns:30}));const panel=await open(page);await expect.poll(()=>page.evaluate(()=>(window as any).comparisonPosts)).toBe(1);
 await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' WEITERSCHREIBEN');await expect(panel.getByRole('status')).toHaveText('Dokument geändert – neu vergleichen.');await expect.poll(()=>page.evaluate(()=>(window as any).comparisonTerminations)).toBe(1);await page.waitForTimeout(1100);await expect(panel.locator('tbody tr')).toHaveCount(0);await expect(panel.getByRole('button',{name:'Vergleich lokal exportieren',exact:true})).toBeDisabled();
 await page.keyboard.press('Control+z');await expect(page.locator('.tiptap')).not.toContainText('WEITERSCHREIBEN');await panel.getByRole('button',{name:'Neu vergleichen',exact:true}).click();await expect(panel.getByRole('status')).toContainText('Vergleich fertig');await panel.getByRole('button',{name:'Schließen',exact:true}).click();
});
test('local calibration and profile files stay optional and do not alter author documents',async({page})=>{
 await ready(page);await load(page);const before=await page.locator('.tiptap').innerText(),panel=await open(page);await expect(panel.getByRole('status')).toContainText('Vergleich fertig');
 await panel.getByLabel('Kalibrierungsdaten laden',{exact:false}).setInputFiles({name:'SYNTHETIC-only.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(syntheticDataset()))});await panel.getByRole('button',{name:'Neu vergleichen',exact:true}).click();await expect(panel.getByRole('status')).toContainText('Vergleich fertig');await expect(panel).toContainText('Lokale Parameteranpassung: 2 Produktionen, 6 Szenen (synthetic)');expect(await page.locator('.tiptap').innerText()).toBe(before);
 await panel.getByLabel('Parameterprofil laden',{exact:false}).setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({parameters:{speechScale:0}}))});await panel.getByRole('button',{name:'Neu vergleichen',exact:true}).click();await expect(panel.getByRole('status')).toContainText('Vergleich nicht verfügbar');expect(await page.locator('.tiptap').innerText()).toBe(before);
 await panel.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' SCHREIBEN BLEIBT MOEGLICH');await expect(page.locator('.tiptap')).toContainText('SCHREIBEN BLEIBT MOEGLICH');
});
test('built offline app lazily loads the comparison worker without Node or AI',async({page},info)=>{
 test.skip(!!process.env.STROM_TAURI_EXE||info.config.metadata.candidateBuilt!==true,'Actual built package only');const context=page.context();await ready(page);await load(page);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
 await context.setOffline(true);try{await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');const panel=await open(page);await expect(panel.getByRole('status')).toContainText('Vergleich fertig');await expect(panel.locator('tbody tr')).toHaveCount(2);await panel.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('.tiptap').press('Control+End');await page.keyboard.type(' OFFLINE');await expect(page.locator('.tiptap')).toContainText('OFFLINE');}finally{await context.setOffline(false);}
});
