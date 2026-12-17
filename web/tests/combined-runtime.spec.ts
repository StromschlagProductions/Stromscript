import {test,expect} from './helpers/platform-test';
import {readFileSync,mkdirSync} from 'node:fs';
import {ready} from './helpers/drive';
const fixture=JSON.parse(readFileSync('../shared/fixtures/studio-v1.json','utf8'));

test('combined model comparison rejects a late previous project and returns to real writing without extra analysis',async({page,nativeApp},info)=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>{
  localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-status-display','[]');
  const Original=Worker,w=window as any;w.combinedWorkers={candidate:0,regular:0,posts:0};
  window.Worker=class extends Original {
   comparison:boolean;constructor(url:string|URL,options?:WorkerOptions){super(url,options);this.comparison=String(url).includes('comparison');w.combinedWorkers[this.comparison?'candidate':'regular']++;}
   postMessage(data:any,...rest:any[]){if(this.comparison)w.combinedWorkers.posts++;return (Original.prototype.postMessage as any).call(this,data,...rest);}
   addEventListener(type:string,listener:any,options?:any){return super.addEventListener(type,type==='message'&&this.comparison?((event:MessageEvent)=>setTimeout(()=>listener(event),1000)):listener,options);}
  };
 });
 await ready(page);await page.setViewportSize({width:1600,height:1000});
 async function load(name:string,title:string){const doc=structuredClone(fixture);doc.blocks[0].runs=[[title,false,false]];await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
 await load('MODELLPROBE-A','ERSTE MODELLPROBE');await load('MODELLPROBE-B','ZWEITE MODELLPROBE');await page.getByRole('tab',{name:/MODELLPROBE-A/}).click();
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished.catch(()=>{})));});
 await page.locator('.tiptap').press('Control+End');await page.keyboard.press('ArrowLeft');
 // Native browser selectionchange and scrollIntoView complete asynchronously.
 // Capture the real settled writing position rather than an older PM selection.
 await expect.poll(()=>page.evaluate(()=>{const e=(document.querySelector('.tiptap') as any).editor,s=getSelection();return !!s?.focusNode&&e.state.selection.head===e.view.posAtDOM(s.focusNode,s.focusOffset);})).toBe(true);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const before=await page.evaluate(()=>{const e=(document.querySelector('.tiptap') as any).editor;return{text:e.state.doc.textContent,selection:e.state.selection.toJSON(),scroll:document.querySelector('main')!.scrollTop};});
 expect((await page.evaluate(()=>(window as any).combinedWorkers)).candidate).toBe(0);
 await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#runtime-model-comparison').click();
 const panel=page.getByRole('dialog',{name:'Spielzeitmodelle vergleichen',exact:true});await expect.poll(()=>page.evaluate(()=>(window as any).combinedWorkers.posts)).toBe(1);
 await page.getByRole('tab',{name:/MODELLPROBE-B/}).focus();await page.keyboard.press('Enter');await expect(panel.getByRole('status')).toHaveText('Dokument geändert – neu vergleichen.');
 await page.waitForTimeout(1200);await expect(panel.locator('tbody tr')).toHaveCount(0);await expect(panel.getByRole('button',{name:'Vergleich lokal exportieren',exact:true})).toBeDisabled();
 await panel.getByRole('button',{name:'Neu vergleichen',exact:true}).click();await expect(panel.getByRole('status')).toContainText('Vergleich fertig');await expect(panel.locator('tbody')).toContainText('ZWEITE MODELLPROBE');await expect(panel.locator('tbody')).not.toContainText('ERSTE MODELLPROBE');
 // The nonmodal dialog must actually cover native ink as well as HTML.
 expect(await panel.evaluate(d=>{const r=d.getBoundingClientRect();return d.contains(document.elementFromPoint(r.x+r.width/2,r.y+20));})).toBe(true);
 await panel.getByRole('button',{name:'Schließen',exact:true}).click();await page.getByRole('tab',{name:/MODELLPROBE-A/}).click();
 expect(await page.evaluate(()=>{const e=(document.querySelector('.tiptap') as any).editor;return{text:e.state.doc.textContent,selection:e.state.selection.toJSON(),scroll:document.querySelector('main')!.scrollTop};})).toEqual(before);
 const posts=await page.evaluate(()=>(window as any).combinedWorkers.posts);
 await page.locator('.tiptap').focus();await page.keyboard.type(' INTEGRIERT');await expect(page.locator('.tiptap')).toContainText('INTEGRIERT');await page.keyboard.press('Control+z');expect(await page.evaluate(()=>(document.querySelector('.tiptap') as any).editor.state.doc.textContent)).toBe(before.text);await page.keyboard.press('Control+Shift+z');await expect(page.locator('.tiptap')).toContainText('INTEGRIERT');
 if(nativeApp){await expect(page.locator('#b17-gdi-surface')).toBeVisible();await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');expect(await page.evaluate(()=>(window as any).__STROM_GDI.proofTiles().length)).toBeGreaterThan(0);}
 expect(await page.evaluate(()=>(window as any).combinedWorkers.posts)).toBe(posts);
 if(process.env.STROM_CANDIDATE_SHOTS){mkdirSync(process.env.STROM_CANDIDATE_SHOTS,{recursive:true});await page.screenshot({path:process.env.STROM_CANDIDATE_SHOTS+'/combined-editor.png'});}
 console.log('COMBINED_WORKER_LIFETIME',JSON.stringify(await page.evaluate(()=>(window as any).combinedWorkers)));
});
