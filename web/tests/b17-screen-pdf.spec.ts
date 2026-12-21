import { selectLayoutProfile } from "./helpers/menus";
import {test,expect} from './helpers/platform-test';
import {workshopFixture} from './helpers/workshop-fixture';
import {writingFixture} from './helpers/writing';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import ts from 'typescript';

test('screen reader distinguishes spelling waves from author underlines',async({page})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const source=ts.transpileModule(readFileSync('tests/helpers/screen-geometry.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace('export class ScreenGeometry','window.B17Geometry = class ScreenGeometry');
 await page.evaluate(source);
 const result=await page.evaluate(()=>{
  const fixture=document.createElement('div');
  fixture.innerHTML='<p><span class="spelling-error" style="text-decoration:underline wavy red">wave</span></p><p><u><span class="spelling-error" style="text-decoration:underline wavy red">outer author</span></u></p><p><span class="spelling-error" style="text-decoration:underline wavy red"><u>inner author</u></span></p><p style="text-decoration:underline"><span class="spelling-error" style="text-decoration:underline wavy red">paragraph author</span></p>';
  document.body.append(fixture);
  try{return [...fixture.children].map(element=>{
   const texts:Text[]=[];const walk=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);let node;while(node=walk.nextNode())texts.push(node as Text);
   const reader=new (window as any).B17Geometry({rangeReads:0,layoutHits:0,layoutMisses:0,styleReads:0});
   return reader.read(element,texts,element.getBoundingClientRect(),1,-Infinity,Infinity,true,true).flatMap((line:any)=>line.runs.map((run:any)=>run.underline));
  });}finally{fixture.remove();}
 });
 expect(result).toEqual([[false],[true],[true],[true]]);
});

test('current screen geometry matches searchable embedded-font PDF of the same snapshot',async({page,nativeApp,browserName},info)=>{
 test.setTimeout(180000);await page.setViewportSize({width:1600,height:1000});await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const native=!!nativeApp;const failures:any[]=[];

 const source=ts.transpileModule(readFileSync('tests/helpers/screen-geometry.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText.replace('export class ScreenGeometry','window.B17Geometry = class ScreenGeometry');
 await page.evaluate(source);
 const formats=workshopFixture();formats.project.layout={colors:{0:'#123456',3:'#334455'}};
 const dialogue=formats.blocks.find((b:any)=>b.kind===3);dialogue.runs=[['FETT KURSIV',true,true,true],[' und originaler Skripttext.',false,false]];
 const cover=workshopFixture();cover.project.cover={enabled:true,items:[
  {id:'97000000-0000-4000-8000-000000000001',type:'text',x:20,y:35,width:170,height:28,text:'SYNTHETISCHES TITELBLATT',font:'Courier Prime',size:28,align:'center'},
  {id:'97000000-0000-4000-8000-000000000002',type:'text',x:25,y:110,width:160,height:24,text:'Originalschrift ÄÖÜäöüß',font:'Courier Prime',size:12,bold:true,italic:true,underline:true,color:'#1234aa',align:'left'},
  ...(native?[{id:'97000000-0000-4000-8000-000000000003',type:'text',x:25,y:160,width:160,height:24,text:'Windows Original Arial',font:'Arial',size:14,bold:true,align:'left'}]:[])]};
 for(const [name,fixture] of [['formats',formats],['pages',writingFixture(1)],['cover',cover]] as const){
  await page.locator('#file').setInputFiles({name:`SYNTHETIC-${name}.stromscript`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await expect(page.getByRole('tab',{selected:true})).toContainText(`SYNTHETIC-${name}`);
  await expect(page.locator('.tiptap>p')).toHaveCount(fixture.blocks.length);
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  if(name==='cover')await expect(page.locator('#editor-cover')).toContainText('SYNTHETISCHES TITELBLATT');
  for(const profile of ['classic','compact'])for(const zoom of [125,150]){
   await selectLayoutProfile(page, profile);await page.locator('#zoom').selectOption(String(zoom));
   await page.evaluate(()=>document.fonts.ready);
   await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
   const folder=info.outputPath(`${name}-${profile}-${zoom}`);mkdirSync(folder,{recursive:true});
   const geometry=await page.evaluate(()=>{
    const paper=document.querySelector<HTMLElement>('#paper')!,base=paper.getBoundingClientRect(),zoom=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a;
    const compiler=new (window as any).B17Geometry({rangeReads:0,layoutHits:0,layoutMisses:0,styleReads:0});
    const runs:any[]=[],pageStep=297*96/25.4+22,cover=document.querySelector<HTMLElement>('#editor-cover'),coverBase=cover?.getBoundingClientRect();
    for(const el of document.querySelectorAll<HTMLElement>('#paper .tiptap>p,#paper .scene-cast,#paper .page-number,#paper .page-more,#paper .page-continuation,#editor-cover>[data-cover-text=text]')){
     const texts:Text[]=[];const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode())if(!n.parentElement?.closest('.page-break'))texts.push(n as Text);
     const r=el.getBoundingClientRect();for(const line of compiler.read(el,texts,r,zoom,-Infinity,Infinity,true,true))for(const ink of line.runs){const isCover=!!el.dataset.coverText,origin=isCover?coverBase!:base,y=(r.top-origin.top)/zoom+ink.y,page=isCover?0:Math.floor(y/pageStep)+(cover?1:0);runs.push({...ink,x:((r.left-origin.left)/zoom+ink.x)*.75,y:(y-(isCover?0:(page-(cover?1:0))*pageStep))*.75,page});}
    }
    return {runs,pages:Number(paper.dataset.pages)+(cover?1:0),scale:zoom,dpr:devicePixelRatio};
   });
   if(native&&name==='cover'){
    await page.locator('#editor-cover>[data-cover-text=text]').last().scrollIntoViewIfNeeded();
   }
   const screenshot=await page.screenshot({path:join(folder,'actual-screen.png')});
   if(native&&profile==='classic'&&name!=='pages'&&zoom===150)console.log('B17_SAME_SNAPSHOT_SCREEN '+name+' '+screenshot.toString('base64'));
   const metadata=join(folder,'screen.json'),pdfPath=resolve(folder,'same-snapshot.pdf');writeFileSync(metadata,JSON.stringify(geometry));
   nativeApp?.dialogs([pdfPath]);const download=native?undefined:page.waitForEvent('download');
   await page.locator('#pdf').click();
   if(native)await expect.poll(()=>existsSync(pdfPath),{timeout:30000}).toBe(true);else await(await download!).saveAs(pdfPath);
   const result=spawnSync(process.env.PYTHON??'python',['../ci/b17/screen-pdf.py',metadata,pdfPath,folder],{encoding:'utf8'});
   console.log('B17_SCREEN_PDF',JSON.stringify({name,profile,zoom,native,status:result.status,result:result.stdout,error:result.stderr}));
   if(result.status!==0)failures.push({name,profile,zoom,status:result.status});
  }
 }
 expect(failures,'Actual PDF text, fonts, baseline, colors, numbers and page breaks must match the screen').toEqual([]);
});
