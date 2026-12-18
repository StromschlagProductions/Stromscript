// Read-only diagnosis of the old harness scroll, independently compared with
// real browser input. Nothing here changes the application's zoom controller.
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
const require=createRequire(new URL('../../web/package.json',import.meta.url));
const {chromium,webkit,expect}=require('@playwright/test'),ts=require('typescript');
const transpile=path=>ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {writingFixture}=await import('data:text/javascript;base64,'+Buffer.from(transpile('tests/helpers/writing.ts')).toString('base64'));
const {browseToAuthorParagraph}=await import('data:text/javascript;base64,'+Buffer.from(transpile('tests/helpers/author-scroll.ts').replace(/^import .*?;\n/gm,'' )).toString('base64'));
const fixture=Buffer.from(JSON.stringify(writingFixture(16))),folder=resolve(process.env.STROM_CLOSURE_OUT??'closure-evidence');mkdirSync(folder,{recursive:true});
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const results=[];
async function snapshot(page,id,label){
 return page.evaluate(async({id,label})=>{
  const {zoomAnchorActive,zoomRevision}=await import('/Stromscript/src/zoom-anchor.ts');
  const editor=document.querySelector('.tiptap').editor,p=document.getElementById(id),main=document.querySelector('main'),v=main.getBoundingClientRect(),r=p.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(p);
  const rects=[...range.getClientRects()].map(r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}));
  const point=rects.find(r=>r.width>30&&r.top>v.top+8&&r.bottom<v.bottom-8);
  return {label,at:performance.now(),scrollTop:main.scrollTop,paragraph:{top:r.top,bottom:r.bottom,height:r.height},viewport:{top:v.top,bottom:v.bottom,left:v.left,right:v.right},rects,oldPoint:point?{x:point.left+Math.min(50,point.width/2),y:point.top+point.height/2}:null,
   anchor:{active:zoomAnchorActive(editor.view.dom),revision:zoomRevision(editor.view.dom)},pagination:document.querySelector('#paper').dataset.pagination,pages:document.querySelector('#paper').dataset.pages,
   fonts:{status:document.fonts.status,faces:[...document.fonts].map(f=>({family:f.family,status:f.status,weight:f.weight,style:f.style}))},selection:editor.state.selection.toJSON(),focused:editor.isFocused,activeElement:document.activeElement?.tagName};
 },{id,label});
}
for(const name of (process.env.STROM_CLOSURE_ENGINES??'chromium,webkit').split(',')){
 const browser=await({chromium,webkit}[name]).launch(name==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  for(const mode of ['old-dom-scroll','actual-wheel']){
   const context=await browser.newContext({viewport:{width:1600,height:1000},baseURL:'http://127.0.0.1:5173/Stromscript/'}),page=await context.newPage();
   const trace={engine:name,mode,samples:[]};results.push(trace);
   try{
    await page.addInitScript(()=>{
     window.closureEvents=[];
     for(const type of ['wheel','pointerdown','keydown','strom-layout'])document.addEventListener(type,e=>window.closureEvents.push({type,at:performance.now(),trusted:e.isTrusted,key:e.key,deltaY:e.deltaY,target:e.target?.tagName}),true);
     for(const type of ['loading','loadingdone','loadingerror'])document.fonts.addEventListener(type,()=>window.closureEvents.push({type:'fonts-'+type,at:performance.now()}));
    });
    await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
    await page.locator('#file').setInputFiles({name:'SYNTHETISCH-LANG.stromscript',mimeType:'application/json',buffer:fixture});await expect(page.locator('#status')).toHaveText('Lokal gespeichert',{timeout:60000});
    await page.selectOption('#profile','classic');await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
    if(mode==='actual-wheel'){
     await page.locator('#zoom').click();await page.keyboard.press('Home');for(let i=0;i<3;i++)await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
     await expect(page.locator('#zoom')).toHaveValue('125');
    }else await page.selectOption('#zoom','125');
    await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready',{timeout:60000});
    const id=await page.evaluate(()=>{const e=document.querySelector('.tiptap').editor,rows=[];e.state.doc.forEach(n=>{if(n.attrs.kind===3)rows.push(n.attrs.id);});return rows[Math.floor(rows.length/2)];});
    const p=page.locator(`.tiptap p[id="${id}"]`);trace.target=id;
    const before=await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON());trace.beforeHash=hash(before);
    trace.samples.push(await snapshot(page,id,'before-scroll'));
    if(mode==='old-dom-scroll')await p.scrollIntoViewIfNeeded();
    else{const result=await browseToAuthorParagraph(page,p);trace.realWheelGestures=result.gestures;trace.actualPoint=result.point;}
    trace.samples.push(await snapshot(page,id,'immediately-after-scroll'));
    for(let i=0;i<8;i++){await page.evaluate(()=>new Promise(requestAnimationFrame));trace.samples.push(await snapshot(page,id,'frame-'+i));}
    await page.screenshot({path:join(folder,name+'-'+mode+'.png')});
    trace.events=await page.evaluate(()=>window.closureEvents);
    trace.afterScrollHash=hash(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON()));expect(trace.afterScrollHash).toBe(trace.beforeHash);
    if(mode==='actual-wheel'){
     expect(trace.realWheelGestures).toBeGreaterThan(0);expect(trace.events.filter(e=>e.type==='wheel').every(e=>e.trusted)).toBe(true);
     expect(trace.samples.at(-1).oldPoint).not.toBeNull();
     expect(new Set(trace.samples.slice(1).map(s=>s.scrollTop)).size).toBe(1);
     await page.mouse.click(trace.actualPoint.x,trace.actualPoint.y);
     await expect(page.locator('.tiptap')).toBeFocused();
     expect(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.selection.$head.parent.attrs.id)).toBe(id);
     const original=await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON());
     await page.keyboard.type(' probe',{delay:80});expect(hash(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON()))).not.toBe(hash(original));
     await page.keyboard.press('Control+z');expect(hash(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON()))).toBe(hash(original));
     await page.keyboard.press('Control+Shift+z');expect(hash(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON()))).not.toBe(hash(original));
     await page.keyboard.press('Control+z');expect(hash(await page.evaluate(()=>document.querySelector('.tiptap').editor.state.doc.toJSON()))).toBe(hash(original));
     trace.realClickTypingUndoRedo=true;trace.finalEvents=await page.evaluate(()=>window.closureEvents);
    }
    console.log('CONTROL_SCROLL_PROBE '+JSON.stringify({engine:name,mode,gestures:trace.realWheelGestures,samples:trace.samples.map(s=>({label:s.label,scrollTop:s.scrollTop,targetTop:s.paragraph.top,point:!!s.oldPoint,anchor:s.anchor,pagination:s.pagination,fontStatus:s.fonts.status})),realClickTypingUndoRedo:trace.realClickTypingUndoRedo}));
   }finally{
    console.log('CONTROL_SCROLL_DETAIL '+JSON.stringify({engine:name,mode,gestures:trace.realWheelGestures,actualPoint:trace.actualPoint,samples:trace.samples.map(s=>({label:s.label,scrollTop:s.scrollTop,paragraph:s.paragraph,viewport:s.viewport,oldPoint:s.oldPoint,rects:s.rects,anchor:s.anchor,pagination:s.pagination,fonts:s.fonts.status})),events:trace.events?.slice(-10)}));
    writeFileSync(join(folder,'measurements.json'),JSON.stringify(results,null,2));await context.close();
   }
  }
 }finally{await browser.close();}
}
