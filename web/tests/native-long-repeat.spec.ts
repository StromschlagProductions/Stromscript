import {test,expect} from './helpers/platform-test';
import {writingFixture} from './helpers/writing';
import {pacedKeys} from './helpers/paced-keys';
import {writeFileSync} from 'node:fs';

test('extended native deletion keeps pending command acknowledgements bounded and restores author history',async({page,nativeApp},info)=>{
 test.skip(!nativeApp||process.env.STROM_LONG_REPEAT!=='1','Explicit current Windows channel soak');test.setTimeout(120000);
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const fixture=writingFixture(12),dialogs=fixture.blocks.filter((b:any)=>b.kind===3),block=dialogs[Math.floor(dialogs.length/2)];
 block.runs=[['Independent longer imported paragraph. '.repeat(24),false,false]];
 await page.locator('#file').setInputFiles({name:'SYNTH-LONG-REPEAT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await expect(page.getByRole('tab',{selected:true})).toContainText('SYNTH-LONG-REPEAT');
 await expect(page.locator('.tiptap>p')).toHaveCount(fixture.blocks.length);await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const records:any[]=[];
 for(const zoom of [125,150]){
  await page.locator('#zoom').selectOption(String(zoom));await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
  await page.evaluate(id=>{const e=(window as any).__strom.editor;let at=0;e.state.doc.forEach((n:any,pos:number)=>{if(n.attrs.id===id)at=pos+1+n.content.size;});if(!at)throw Error('Imported target paragraph is not active');e.commands.setTextSelection(at);e.commands.focus();},block.id);
  await expect(page.locator('.tiptap')).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>{const s=(window as any).__STROM_GDI;return s.status==='ready'&&s.pending===0&&s.scale===new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#paper')!).transform).a*devicePixelRatio;})).toBe(true);
  await page.waitForTimeout(600);
  await page.evaluate(()=>{
   const w=window as any,e=w.__strom.editor,from=e.state.selection.from;
   w.ackRepeat={before:e.state.doc,expected:e.state.tr.delete(from-320,from).doc,selection:e.state.selection.toJSON(),keys:[]};
   if(!w.ackRepeatInstalled){w.ackRepeatInstalled=true;let serial=0;const versions=new WeakMap();
    e.on('transaction',({transaction}:any)=>{if(transaction.docChanged){versions.set(e.state.doc,++serial);const k=w.ackRepeat?.keys.at(-1);if(k)k.version=serial;}});
    document.addEventListener('keydown',event=>{if(event.key==='Backspace')w.ackRepeat.keys.push({at:performance.now(),trusted:event.isTrusted,paint:0,version:0,pendingAcks:w.__STROM_GDI_TRANSPORT.pendingAcks});},true);
    window.addEventListener('strom-gdi-painted',(event:any)=>{const version=versions.get(event.detail.doc);if(!version)return;const keys=w.ackRepeat.keys.filter((k:any)=>k.version&&k.version<=version&&!k.paint&&!k.scheduled);for(const k of keys)k.scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const k of keys)k.paint=performance.now()-k.at;}));});
   }
  });
  let cadence:any,complete=false;
  try{
   cadence=await pacedKeys(page,'x'.repeat(320),20,true);
   expect(cadence.maxDispatchJitterMs,'Controller must keep independent 20 ms deadlines').toBeLessThan(30);
   await page.waitForFunction(()=>{const w=window as any;return w.ackRepeat.keys.length===320&&w.ackRepeat.keys.every((k:any)=>k.paint>0);},{},{timeout:10000});
   expect(await page.evaluate(()=>{const w=window as any;return w.__strom.editor.state.doc.eq(w.ackRepeat.expected);})).toBe(true);
   const keys=await page.evaluate(()=>(window as any).ackRepeat.keys);
   expect(keys.every((k:any)=>k.trusted)).toBe(true);expect(Math.max(...keys.map((k:any)=>k.paint)),'Unchanged repeated-delete limit').toBeLessThanOrEqual(300);
   await page.keyboard.press('Control+z');
   await expect.poll(()=>page.evaluate(()=>{const w=window as any,e=w.__strom.editor;return e.state.doc.eq(w.ackRepeat.before)&&JSON.stringify(e.state.selection.toJSON())===JSON.stringify(w.ackRepeat.selection);})).toBe(true);
   await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI.status)).toBe('ready');
   await expect.poll(()=>page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT.pendingAcks)).toBe(0);
   expect(await page.evaluate(()=>(window as any).__STROM_GDI_TRANSPORT.maxPendingAcks)).toBeLessThan(64);
   const http=await page.evaluate(()=>(window as any).__STROM_GDI_ACK);
   expect(http).toMatchObject({active:0,peak:1});expect(http.publication+http.response).toBeGreaterThan(0);
   complete=true;
  }finally{
   const state=await page.evaluate(()=>{const w=window as any;return{keys:w.ackRepeat.keys,http:w.__STROM_GDI_ACK,shared:w.__STROM_GDI_TRANSPORT,native:{status:w.__STROM_GDI.status,error:w.__STROM_GDI.lastError,samples:w.__STROM_GDI.samples}};});
   const result={zoom,complete,cadence, ...state};records.push(result);writeFileSync(info.outputPath('extended-repeat.json'),JSON.stringify(records,null,2));
   console.log('EXTENDED_NATIVE_REPEAT',JSON.stringify({zoom,complete,keys:state.keys.length,maxPaint:Math.max(...state.keys.map((k:any)=>k.paint)),maxEventPendingAcks:Math.max(...state.keys.map((k:any)=>k.pendingAcks)),shared:state.shared,http:state.http,native:state.native.status,error:state.native.error,cadenceJitter:cadence?.maxDispatchJitterMs}));
  }
 }
});
