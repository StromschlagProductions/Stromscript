import { selectLayoutProfile } from "./helpers/menus";
import {test,expect} from '@playwright/test';
import {workshopFixture} from './helpers/workshop-fixture';
test('actual screen lines and generated numbers match the embedded PDF geometry',async({page},info)=>{
 // Spelling marks split a visible word into two text nodes ("ATMO" + ":") as
 // soon as the dictionary is ready; positions stay the same.
 await page.addInitScript(()=>localStorage.setItem('stromscript-spelling','false'));
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'SYNTH.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(workshopFixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 for(const profile of ['classic','compact']){
 await selectLayoutProfile(page, profile);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 const result=await page.evaluate(async(profile)=>{
 const {editor}=await import('/Stromscript/src/main.ts' as string),{ScreenGeometry}=await import('/Stromscript/tests/helpers/screen-geometry.ts' as string),{output}=await import('/Stromscript/src/output.ts' as string);
 const fixture=JSON.parse(JSON.stringify((window as any).__gdiFixture));
 const pdf=await output(fixture,profile as any);const paper=document.querySelector<HTMLElement>('#paper')!,box=paper.getBoundingClientRect(),scale=new DOMMatrixReadOnly(getComputedStyle(paper).transform).a;
 const compiler=new ScreenGeometry({rangeReads:0,layoutHits:0,layoutMisses:0,styleReads:0});
 const elements=[...paper.querySelectorAll<HTMLElement>('.tiptap>p,.scene-cast,.page-number')].slice(0,16);
 const screen=elements.map(el=>{const bounds=el.getBoundingClientRect(),texts:Text[]=[];const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode())texts.push(n as Text);const css=getComputedStyle(el),canvas=document.createElement("canvas").getContext("2d")!;canvas.font=`${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;const m=canvas.measureText("Mg");let range:DOMRect|null=null;if(texts[0]){const r=document.createRange();r.selectNodeContents(texts[0]);range=r.getBoundingClientRect();}return {metrics:{font:canvas.font,ascent:m.fontBoundingBoxAscent,descent:m.fontBoundingBoxDescent,top:(bounds.top-box.top)/scale,rangeTop:range?(range.top-box.top)/scale:null,rangeHeight:range?range.height/scale:null,lineHeight:css.lineHeight},label:el.textContent,kind:el.dataset.kind,lines:compiler.read(el,texts,bounds,scale,-Infinity,Infinity,true,true).map((l:any)=>l.runs.map((r:any)=>({...r,x:(r.x+(bounds.left-box.left)/scale)*.75,y:(r.y+(bounds.top-box.top)/scale)*.75})))}});
 return {profile,screen,pdf:pdf.placements};
 },profile);
 await info.attach(profile,{body:JSON.stringify(result,null,2),contentType:'application/json'});
 // The browser supplies actual ranges/baselines, independently from PDF's
 // vector layout. A narrow .15-pt tolerance covers CSS 1/64px rounding only.
 // It is stricter than a physical pixel at either qualified zoom.
 let checked=0;const deviations:any[]=[];
 for(const element of result.screen)for(const line of element.lines){
   const first=line[0];if(!first)continue;
   const label=line.map((r:any)=>r.text).join('').trim();if(!label)continue;
   const near=result.pdf.filter((p:any)=>p.page===0&&Math.abs(p.baseline-first.y)<.15).sort((a:any,b:any)=>a.x-b.x);
   expect(near.map((p:any)=>p.text).join(''),`${profile}: visible line ${label}`).toContain(label);
   for(const run of line){
     const match=near.find((p:any)=>Math.abs(p.x-run.x)<.15&&run.text.trimStart().startsWith(p.text.trimStart()));
     expect(match,`${profile}: ${run.text} baseline ${run.y}, x ${run.x}`).toBeTruthy();
     expect(match!.size).toBe(run.points);
     expect((match!.color??'#000000').toLowerCase()).toBe(run.color);
     if(run.underline)expect(match!.underline).toBe(true);
     const bold=match!.font==='bold'||match!.font==='bolditalic';
     const italic=match!.font==='italic'||match!.font==='bolditalic';
     expect(bold,`${profile}: real bold ${run.text}`).toBe(run.bold);
     expect(italic,`${profile}: real italic ${run.text}`).toBe(run.italic);
     deviations.push({text:run.text,dx:match!.x-run.x,baseline:match!.baseline!-run.y});checked++;
   }
 }
 expect(checked).toBeGreaterThan(20);
 console.log('SCREEN_PDF_GEOMETRY',JSON.stringify({profile,checked,maxX:Math.max(...deviations.map(x=>Math.abs(x.dx))),maxBaseline:Math.max(...deviations.map(x=>Math.abs(x.baseline)))}));
 }
});
test.beforeEach(async({page})=>page.addInitScript(f=>(window as any).__gdiFixture=f,workshopFixture()));

test('PDF refuses unavailable original cover faces instead of silently substituting',async({page})=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 const result=await page.evaluate(async()=>{
  const {output}=await import('/Stromscript/src/output.ts' as string);
  const d=(window as any).__gdiFixture;
  d.project.cover={enabled:true,items:[{id:'synthetic',type:'text',x:20,y:20,width:100,height:20,text:'Originalschrift',font:'Arial',size:12}]};
  try{await output(d,'classic');return 'unexpected substitute';}catch(e){return String(e);}
 });
 expect(result).toContain('Originalschrift „Arial“');expect(result).toContain('keine Ersatzschrift');
});
