import {test,expect,type Page} from '@playwright/test';
import {resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
const d=(p:Page)=>p.getByRole('dialog',{name:'Schreibmaschinensound',exact:true});
async function open(page:Page){
 await page.addInitScript({path:resolve('../ci/typewriter/signal-capture.js')});
 // The development server loads one file per module; keep every timing entry.
 await page.addInitScript(()=>performance.setResourceTimingBufferSize(2000));
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);
 await page.locator('#quick-new').click();await page.locator('#kind').selectOption('3');await page.locator('.tiptap').click();
}
async function settings(page:Page){await page.getByText('Werkzeuge',{exact:true}).click();await page.locator('#typewriter-settings-open').click();await expect(d(page)).toBeVisible();}
const starts=(p:Page)=>p.evaluate(()=>(window as any).__typewriterCapture.starts);
async function count(page:Page,n:number){await expect.poll(async()=>(await starts(page)).length).toBe(n);}
async function editor(page:Page){await page.locator('.tiptap').evaluate((e:any)=>{e.editor.commands.setTextSelection(e.editor.state.doc.content.size-1);e.editor.view.focus();});}

test('approved keyboard samples really render, vary without repeats, overlap and stay silent for excluded actions',async({page},info)=>{
 await open(page);await page.keyboard.type('Ohne Klang');await count(page,0);
 await settings(page);await expect(d(page).getByLabel('Schreibmaschinensound aktivieren')).not.toBeChecked();await expect(page.locator('.toolbar-commands #typewriter-settings-open')).toHaveCount(0);
 await d(page).getByLabel('Schreibmaschinensound aktivieren').check();await expect(d(page).locator('p[role=status]')).toHaveText('Klänge bereit');await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.contexts[0]?.state)).toBe('running');
 const manifest=JSON.parse(readFileSync('../assets/audio/typewriter-approved/manifest.json','utf8'));
 const resources=await page.evaluate(async files=>Promise.all(files.map(async(f:{name:string})=>{
  const prefix=f.name.replace(/\.wav$/,'');const entry=performance.getEntriesByType('resource').find(e=>(e as PerformanceResourceTiming).initiatorType==='fetch'&&e.name.includes(prefix));if(!entry)throw Error('Approved audio resource was not loaded: '+f.name);
  const bytes=await(await fetch(entry.name)).arrayBuffer();const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');return {name:f.name,bytes:bytes.byteLength,sha256:digest};
 })),manifest.files);expect(resources).toEqual(manifest.files);

 await d(page).getByRole('button',{name:'Schließen',exact:true}).click();await editor(page);await page.keyboard.type('abcdef gh');await count(page,9);
 const typed=await starts(page);expect(new Set(typed.map((s:any)=>s.buffer)).size).toBeGreaterThan(1);for(let i=1;i<typed.length;i++)expect(typed[i].buffer).not.toBe(typed[i-1].buffer);expect(typed.every((s:any)=>s.rate===1&&s.when===0)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.energy)).toBeGreaterThan(.001);await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.peak)).toBeGreaterThan(.001);
 const beforeShortcuts=(await starts(page)).length;
 for(const key of ['Delete','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])await page.keyboard.press(key);
 await count(page,beforeShortcuts);
 // V1.8: shortcut text stays silent; the physical Control key has its own sound.
 await page.keyboard.press('Control+z');await count(page,beforeShortcuts+1);const control=(await starts(page)).at(-1);
 await page.keyboard.press('Control+y');await count(page,beforeShortcuts+2);expect((await starts(page)).at(-1).buffer).toBe(control.buffer);
 await page.keyboard.insertText('Eingefügter ganzer Text bleibt stumm.');await count(page,beforeShortcuts+2);
 await page.keyboard.press('Control+f');const search=page.getByRole('dialog',{name:'Suchen und Ersetzen',exact:true});await search.getByLabel('Suchen nach',{exact:true}).fill('Suchfeld bleibt stumm');await search.getByRole('button',{name:'Schließen',exact:true}).click();await count(page,beforeShortcuts+3);
 const silentBefore=beforeShortcuts+3;
 await editor(page);await page.keyboard.press('Enter');await count(page,silentBefore+1);const carriage=(await starts(page)).at(-1);expect(carriage.buffer).not.toBe(typed[0].buffer);
 await page.keyboard.down('x');await page.keyboard.down('x');await page.keyboard.down('x');await page.keyboard.up('x');await count(page,silentBefore+2);
 // V1.8: the supplied delete recording, unmodified and once per physical press.
 await page.keyboard.down('Backspace');await page.keyboard.down('Backspace');await page.keyboard.up('Backspace');await count(page,silentBefore+3);const erased=(await starts(page)).at(-1);expect(erased.rate).toBe(1);expect(erased.buffer).not.toBe(carriage.buffer);
 await page.keyboard.press('ArrowLeft');await page.keyboard.press('Delete');await count(page,silentBefore+4);await page.keyboard.press('End');await page.keyboard.press('Control+Backspace');await count(page,silentBefore+6);
 const before=(await starts(page)).length;await page.locator('.tiptap').evaluate((e:any)=>{e.dispatchEvent(new CompositionEvent('compositionstart',{data:''}));e.dispatchEvent(new InputEvent('beforeinput',{data:'Diktat',inputType:'insertText',bubbles:true}));e.editor.commands.insertContent('Programmgesteuert');e.dispatchEvent(new CompositionEvent('compositionend',{data:'Diktat'}));});await count(page,before);
 await settings(page);await d(page).getByLabel('Lautstärke',{exact:true}).fill('37');await d(page).getByLabel('Schreibmaschinensound aktivieren').uncheck();await d(page).locator('.window-head').focus();await page.screenshot({path:info.outputPath('typewriter-settings.png')});
 const captured=await page.evaluate(()=>{const p=(window as any).__typewriterCapture;return {starts:p.starts,stops:p.stops,ended:p.ended,peak:p.peak,energy:p.energy,frames:p.frames,sampleRate:p.sampleRate,pcm:p.pcm};});
 const {pcm,...proof}=captured;expect(proof.frames).toBeGreaterThan(0);expect(proof.peak).toBeGreaterThan(0);
 const evidence=info.outputPath('actual-rendered-audio.json');writeFileSync(evidence,JSON.stringify(proof,null,2));await info.attach('actual-rendered-audio.json',{path:evidence,contentType:'application/json'});
 const wave=Buffer.alloc(44+pcm.length*2);wave.write('RIFF',0);wave.writeUInt32LE(wave.length-8,4);wave.write('WAVEfmt ',8);wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22);wave.writeUInt32LE(proof.sampleRate,24);wave.writeUInt32LE(proof.sampleRate*2,28);wave.writeUInt16LE(2,32);wave.writeUInt16LE(16,34);wave.write('data',36);wave.writeUInt32LE(pcm.length*2,40);pcm.forEach((v:number,i:number)=>wave.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));
 const recording=info.outputPath('actual-rendered-audio.wav');writeFileSync(recording,wave);await info.attach('actual-rendered-audio.wav',{path:recording,contentType:'audio/wav'});
 await d(page).locator('.window-close').click();await page.reload();await settings(page);await expect(d(page).getByLabel('Schreibmaschinensound aktivieren')).not.toBeChecked();await expect(d(page).getByLabel('Lautstärke',{exact:true})).toHaveValue('37');
});

test('one common gain controls actual recorded sound, off stops voices immediately and first offline use retains device settings',async({page},info)=>{
 await open(page);await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').check();await d(page).getByLabel('Lautstärke',{exact:true}).fill('100');await expect(d(page).locator('p[role=status]')).toHaveText('Klänge bereit');await d(page).locator('.window-close').click();await editor(page);
 await page.keyboard.press('Enter');await count(page,1);await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.ended)).toBe(1);
 const full=await page.evaluate(()=>(window as any).__typewriterCapture.peak);expect(full).toBeGreaterThan(.001);
 await settings(page);await d(page).getByLabel('Lautstärke',{exact:true}).fill('25');await d(page).locator('.window-close').click();await editor(page);await page.evaluate(()=>{(window as any).__typewriterCapture.peak=0;});await page.keyboard.press('Enter');await count(page,2);await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.ended)).toBe(2);
 const quarter=await page.evaluate(()=>(window as any).__typewriterCapture.peak);expect(quarter/full).toBeGreaterThan(.22);expect(quarter/full).toBeLessThan(.28);
 await settings(page);await d(page).getByLabel('Lautstärke',{exact:true}).fill('100');await d(page).locator('.window-close').click();await editor(page);await page.keyboard.type('abcdefghij',{delay:0});await count(page,12);await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').uncheck();const off=(await starts(page)).length;await d(page).locator('.window-close').click();await editor(page);await page.keyboard.type('stumm');await count(page,off);await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.ended)).toBe(off);
 if(info.config.metadata.fourImprovementsBuilt){
  await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').check();await d(page).getByLabel('Lautstärke',{exact:true}).fill('25');await d(page).locator('.window-close').click();await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});await page.context().setOffline(true);await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await settings(page);await expect(d(page).getByLabel('Schreibmaschinensound aktivieren')).toBeChecked();await expect(d(page).getByLabel('Lautstärke',{exact:true})).toHaveValue('25');await expect(d(page).locator('p[role=status]')).toHaveText('Klänge bereit');await d(page).locator('.window-close').click();await editor(page);await page.keyboard.type('offline');await count(page,7);await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.energy)).toBeGreaterThan(.001);
 }
});

test('native browser composition commits at most one audible stroke rather than a stream of intermediate IME updates',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','Native browser composition protocol is Chromium-only; both engines also exercise untrusted/dictation guards.');
 await open(page);await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').check();await expect(d(page).locator('p[role=status]')).toHaveText('Klänge bereit');await d(page).locator('.window-close').click();await editor(page);
 await page.evaluate(()=>{const e=(document.querySelector('.tiptap') as any).editor,w=window as any;w.__imeTrace=[];for(const name of ['compositionstart','compositionupdate','compositionend','keydown','keyup','beforeinput','input'])e.view.dom.addEventListener(name,(event:any)=>w.__imeTrace.push({event:name,trusted:event.isTrusted,key:event.key,data:event.data,inputType:event.inputType,composing:event.isComposing,pmComposing:e.view.composing,text:e.state.doc.textContent}));e.on('update',()=>w.__imeTrace.push({event:'editor-update',pmComposing:e.view.composing,text:e.state.doc.textContent}));});
 const session=await page.context().newCDPSession(page);
 await session.send('Input.imeSetComposition',{text:'a',selectionStart:1,selectionEnd:1});
 await session.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Process',windowsVirtualKeyCode:229});
 await session.send('Input.imeSetComposition',{text:'ä',selectionStart:1,selectionEnd:1});await count(page,0);
 await session.send('Input.insertText',{text:'ä'});await session.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Process',windowsVirtualKeyCode:229});
 await expect(page.locator('.tiptap')).toContainText('ä');try{await count(page,1);}finally{const trace=await page.evaluate(()=>({events:(window as any).__imeTrace,audio:(window as any).__typewriterCapture.contexts[0]?.state}));console.log('FOUR_IME_TRACE',JSON.stringify(trace));writeFileSync(info.outputPath('ime-trace.json'),JSON.stringify(trace,null,2));}await expect.poll(()=>page.evaluate(()=>(window as any).__typewriterCapture.energy)).toBeGreaterThan(.001);
 await session.send('Input.imeSetComposition',{text:'b',selectionStart:1,selectionEnd:1});await session.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Process',windowsVirtualKeyCode:229});await session.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});await session.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Process',windowsVirtualKeyCode:229});await expect(page.locator('.tiptap')).toHaveText('ä');await count(page,1);
 await session.detach();
});

function suppliedDuration(name:string){
 const b=readFileSync('../assets/audio/typewriter-approved/'+name);let rate=0,channels=0,bits=0,bytes=0;
 for(let at=12;at+8<=b.length;){const tag=b.toString('ascii',at,at+4),size=b.readUInt32LE(at+4);if(tag==='fmt '){channels=b.readUInt16LE(at+10);rate=b.readUInt32LE(at+12);bits=b.readUInt16LE(at+22);}if(tag==='data')bytes=size;at+=8+size+(size%2);}
 return bytes/(rate*channels*bits/8);
}
test('V1.8 · special keys use the exact supplied recordings at original speed without repeated modifiers or empty deletes',async({page})=>{
 await open(page);await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').check();await expect(d(page).locator('p[role=status]')).toHaveText('Klänge bereit');await d(page).locator('.window-close').click();await editor(page);
 const original=await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.toJSON());
 let n=0,modifierBuffer:number|undefined;
 for(const key of ['Shift','Control','Alt']){
  await page.keyboard.down(key);await count(page,++n);const stroke=(await starts(page)).at(-1);expect(stroke.rate).toBe(1);expect(stroke.duration).toBeCloseTo(suppliedDuration('typew-shift.wav'),4);if(modifierBuffer!==undefined)expect(stroke.buffer).toBe(modifierBuffer);modifierBuffer=stroke.buffer;
  await page.keyboard.down(key);await page.keyboard.down(key);await count(page,n);await page.keyboard.up(key);
 }
 expect(await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.toJSON())).toEqual(original);
 await page.keyboard.press('Delete');await count(page,n);
 await page.keyboard.press('Space');await count(page,++n);const space=(await starts(page)).at(-1);expect(space.duration).toBeCloseTo(suppliedDuration('typew-space.wav'),4);expect(space.rate).toBe(1);expect(space.buffer).not.toBe(modifierBuffer);
 await page.keyboard.type('x');await count(page,++n);expect((await starts(page)).at(-1).buffer).not.toBe(space.buffer);
 await page.keyboard.press('Backspace');await count(page,++n);const erased=(await starts(page)).at(-1);expect(erased.duration).toBeCloseTo(suppliedDuration('typew-backspace.wav'),4);expect(erased.rate).toBe(1);expect(erased.buffer).not.toBe(space.buffer);expect(erased.buffer).not.toBe(modifierBuffer);
 await page.locator('.tiptap').evaluate((el:any)=>{el.editor.commands.setTextSelection(1);el.editor.view.focus();});await page.keyboard.press('Delete');await count(page,++n);expect((await starts(page)).at(-1).buffer).toBe(erased.buffer);
 expect(await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.textContent)).toBe('');
 await page.keyboard.press('Delete');await count(page,n);
 await settings(page);await d(page).getByLabel('Schreibmaschinensound aktivieren').uncheck();await d(page).locator('.window-close').click();await editor(page);for(const key of ['Shift','Control','Alt','Space','Backspace','Delete'])await page.keyboard.press(key);await count(page,n);
});
