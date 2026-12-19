import {test,expect} from './helpers/platform-test';
import {writingFixture} from './helpers/writing';
import {pacedKeys} from './helpers/paced-keys';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

test('extended native deletion preserves visible DOM paint and restores author history',async({page,nativeApp},info)=>{
 test.skip(!nativeApp||process.env.STROM_LONG_REPEAT!=='1','Explicit current Windows deletion soak');test.setTimeout(120000);
 const osWindow=spawnSync(process.env.PYTHON??'python',['../ci/audit33/window-state.py',String(nativeApp!.pid),process.env.STROM_REPEAT_FOREGROUND??'passive'],{encoding:'utf8'});
 expect(osWindow.status,osWindow.stdout+osWindow.stderr).toBe(0);console.log('REPEAT_OS_WINDOW',osWindow.stdout.trim());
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
  await page.waitForTimeout(600);
  await page.evaluate(()=>{
   const w=window as any,e=w.__strom.editor,from=e.state.selection.from;
   w.ackRepeat={before:e.state.doc,expected:e.state.tr.delete(from-320,from).doc,selection:e.state.selection.toJSON(),keys:[]};
   if(!w.ackRepeatInstalled){w.ackRepeatInstalled=true;let serial=0;const versions=new WeakMap();
    e.on('transaction',({transaction}:any)=>{if(transaction.docChanged){versions.set(e.state.doc,++serial);const k=w.ackRepeat?.keys.at(-1);if(k)k.version=serial;}});
    document.addEventListener('keydown',event=>{if(event.key==='Backspace'){const key={at:performance.now(),trusted:event.isTrusted,paint:0,version:0,delay:Math.max(0,performance.now()-event.timeStamp)};w.ackRepeat.keys.push(key);requestAnimationFrame(()=>requestAnimationFrame(()=>key.paint=performance.now()-key.at));}},true);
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
   expect(Math.max(...keys.map((k:any)=>k.delay))).toBeLessThanOrEqual(100);
   complete=true;
  }finally{
   const state=await page.evaluate(()=>{const w=window as any;return{keys:w.ackRepeat.keys,renderer:'browser-dom'};});
   console.log('EXTENDED_DOM_REPEAT',JSON.stringify({zoom,complete,keys:state.keys.length,maxPaint:Math.max(...state.keys.map((k:any)=>k.paint)),cadenceJitter:cadence?.maxDispatchJitterMs}));
   const result={zoom,complete,cadence, ...state};records.push(result);writeFileSync(info.outputPath('extended-repeat.json'),JSON.stringify(records,null,2));
  }
 }
});
