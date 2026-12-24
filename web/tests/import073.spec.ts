import {test,expect,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {zipSync,strToU8} from 'fflate';

/** 0.7.3 DEV · I46. Synthetic script, names and places only. */
test.describe.configure({timeout:120_000});
async function start(page:Page){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect((await(await page.request.get('build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
}
const load=async(page:Page,name:string,buffer:Buffer,mimeType='application/zip')=>{await page.locator('#file').setInputFiles({name,mimeType,buffer});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');};
async function shot(page:Page,name:string){const dir=process.env.STROM_POST_SHOTS;if(dir){mkdirSync(dir,{recursive:true});await page.screenshot({path:join(dir,test.info().project.name+'-073-'+name+'.png')});}}
const native=(page:Page)=>page.locator('.tiptap').evaluate((el:any)=>{const doc=el.editor.state.doc,blocks:any[]=[];doc.forEach((n:any)=>blocks.push({kind:n.attrs.kind,text:n.textContent,...n.attrs.extra}));return {...doc.attrs.native,blocks};});
const p=(base:string,text='',style='',textAttributes='')=>`<para><style basestyle="${base}" ${style}/><text ${textAttributes}>${text}</text></para>`;
const scene=(name:string,style='')=>p('Scene Heading',name,style),say=(role:string,line:string)=>p('Character',role)+p('Dialogue',line);
const container=(body:string,sceneStyle='pagebreakbefore="1"')=>Buffer.from(zipSync({'document.xml':strToU8(`<?xml version="1.0" encoding="UTF-8"?><document type="Open Screenplay Format document" version="41"><settings page_width="2100" page_height="2969" normal_linesperinch="6.0" element_spacing="1.15"/><styles>
<style name="Normal Text" builtin_index="0" size="12" spacebefore="1.0"/><style name="Scene Heading" builtin_index="1" basestyle="Normal Text" spacebefore="2.0" ${sceneStyle}/><style name="Action" builtin_index="2" basestyle="Normal Text" color="#C80000"/>
<style name="Character" builtin_index="3" basestyle="Normal Text"/><style name="Parenthetical" builtin_index="4" basestyle="Normal Text"/><style name="Dialogue" builtin_index="5" basestyle="Normal Text"/><style name="Cast List" basestyle="Normal Text" color="#0000C4" align="right" allcaps="1"/>
<style name="Einzeilig" basestyle="Normal Text" spacebefore="0.0"/><style name="Einzeilig tief" basestyle="Normal Text" spacebefore="0.0" leftindent="190"/></styles><paragraphs>${body}</paragraphs></document>`)}));
const script=container(p('Normal Text','PROBEHINWEIS','align="center"')+p('Normal Text','Bitte langsam sprechen.')
 +p('Normal Text','NAMENLISTE','align="center" pagebreakbefore="1"')+p('Normal Text','Mira: [Mii-ra]')+p('Einzeilig')+p('Einzeilig','MIRA')+p('Einzeilig','TOM')+p('Einzeilig tief','TOMS BRUDER')
 +scene('INT. LEUCHTTURM - NACHT')+p('Cast List','Cast: Mira, Tom, Nebelchor')+p('Action','Das Nebelhorn DRÖHNT.')+say('MIRA','Hörst du das?')+say('TOM (V.O.)','Ja.')
 +scene('EXT. STEG - MORGEN')+p('Cast List','CAST: MIRA')+p('Action','Möwen SCHREIEN.')+say('MIRA','Endlich hell.')+p('Normal Text','TOM: Nur ein altes Band.')
 +scene('EXT. MOLE - ABEND')+p('Cast List','CAST: NIEMAND')+p('Action','Stille.')+p('Normal Text')+p('Normal Text','ENDE','align="center"'));

type Item={text:string;x:number;y:number;right:number;page:number;color?:string};
async function pdf(page:Page){
 const wait=page.waitForEvent('download');await page.locator('#pdf').evaluate((b:HTMLButtonElement)=>b.click());
 const chunks:Buffer[]=[];for await(const c of(await(await wait).createReadStream())!)chunks.push(c);
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');const doc=await pdfjs.getDocument({data:new Uint8Array(Buffer.concat(chunks)),verbosity:0}).promise,lines:Item[]=[];
 for(let n=1;n<=doc.numPages;n++){const sheet=await doc.getPage(n),mm=25.4/72,rows=new Map<string,Item>();
  for(const i of (await sheet.getTextContent()).items as any[]){if(!i.str?.trim())continue;const y=(sheet.view[3]-i.transform[5])*mm,key=y.toFixed(1),x=i.transform[4]*mm,right=x+i.width*mm,row=rows.get(key);
   if(row){if(x>row.right+30)continue;row.text+=(x-row.right>.5?' ':'')+i.str;row.right=right;}else rows.set(key,{text:i.str,x,y,right,page:n});}
  lines.push(...rows.values());}
 const count=doc.numPages;await doc.destroy();return {count,line:(text:string)=>{const found=lines.find(l=>l.text.replace(/\s+/g,' ').includes(text));if(!found)throw Error('PDF-Zeile fehlt: '+text);return found;},all:lines};
}

test('Fade In: centred lines, single-spaced lists, own pages, colour and CAST lines in editor and PDF',async({page})=>{
 const alerts:string[]=[];page.on('dialog',async d=>{alerts.push(d.message());await d.accept();});
 await start(page);await load(page,'SYNTHETISCHER-VORSPANN.fadein',script);
 const notices=page.locator('#import-notices');await expect(notices).toBeVisible();await expect(notices).toContainText('Nebelchor – INT. LEUCHTTURM - NACHT');
 await expect(notices).toContainText('Eine Zeile sieht aus wie Dialog');await expect(notices).toContainText('TOM: Nur ein altes Band.');await expect(notices).not.toContainText('[Mii-ra]');await expect(notices).not.toContainText(/Textfarbe|unbekannt/);
 await shot(page,'hinweise');const box=(await notices.boundingBox())!;expect(box.width).toBeLessThanOrEqual(700);
 await notices.locator('.window-footer button',{hasText:'Schließen'}).click();await expect(notices).toHaveCount(0);expect(alerts).toEqual([]);

 const saved=await native(page),block=(text:string)=>saved.blocks.find((b:any)=>b.text===text);
 expect(saved.project.layout).toMatchObject({sceneStartNewPage:true,colors:{1:'#C80000'}});
 expect(block('NAMENLISTE')).toMatchObject({kind:1,alignment:'center',pageBreakBefore:true,textColor:'#000000'});expect(block('NAMENLISTE').spaceBefore).toBeUndefined();
 expect(block('TOM')).toMatchObject({kind:1,spaceBefore:0});expect(block('TOMS BRUDER')).toMatchObject({spaceBefore:0,indentLeft:19});
 expect(saved.blocks.filter((b:any)=>/^cast:/i.test(b.text)).map((b:any)=>b.text)).toEqual(['CAST: NIEMAND']);
 expect(saved.sourceImport.castLines.map((c:any)=>c.text)).toEqual(['Cast: Mira, Tom, Nebelchor','CAST: MIRA']);expect(saved.sourceImport.xml).toContain('Cast: Mira, Tom, Nebelchor');

 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 const look=(text:string)=>page.locator('.tiptap p',{hasText:new RegExp('^'+text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first().evaluate(el=>{const c=getComputedStyle(el);return {align:c.textAlign,top:parseFloat(c.marginTop),left:parseFloat(c.marginLeft),color:c.color};});
 expect((await look('NAMENLISTE')).align).toBe('center');expect((await look('NAMENLISTE')).color).toBe('rgb(0, 0, 0)');expect((await look('Das Nebelhorn DRÖHNT.')).color).toBe('rgb(200, 0, 0)');
 expect((await look('TOMS BRUDER')).top).toBe(0);expect((await look('TOMS BRUDER')).left).toBeCloseTo(19*96/25.4,0);expect((await look('Bitte langsam sprechen.')).top).toBeCloseTo(18.4,1);

 const out=await pdf(page),centre=(l:Item)=>(l.x+l.right)/2,line=25.4/6;
 expect(out.count).toBe(5);expect(['PROBEHINWEIS','NAMENLISTE','INT. LEUCHTTURM','EXT. STEG','EXT. MOLE'].map(t=>out.line(t).page)).toEqual([1,2,3,4,5]);
 for(const text of ['PROBEHINWEIS','NAMENLISTE','ENDE'])expect(centre(out.line(text)),text).toBeCloseTo(105,0);
 const [mira,tom,brother]=['MIRA','TOM','TOMS BRUDER'].map(t=>out.all.find(l=>l.page===2&&l.text===t)!);expect(tom.y-mira.y).toBeCloseTo(line,1);expect(brother.y-tom.y).toBeCloseTo(line,1);expect(brother.x-tom.x).toBeCloseTo(19,0);
 expect(out.line('Bitte langsam sprechen.').y-out.line('PROBEHINWEIS').y).toBeCloseTo(line*2.15,1);
 expect(out.all.filter(l=>/^CAST:/.test(l.text)&&l.page===3)).toHaveLength(1);
 // The editor shows the same pages.
 expect(await page.locator('.tiptap .page-break').count()).toBe(4);
 await page.locator('.tiptap p',{hasText:'NAMENLISTE'}).scrollIntoViewIfNeeded();await shot(page,'vorspann');
});

test('Imported look follows the text, can be reset, undone and stays in the saved project without a new notice',async({page})=>{
 await start(page);await load(page,'SYNTHETISCHER-VORSPANN.fadein',script);await page.locator('#import-notices .window-footer button').click();
 const row=page.locator('.tiptap p',{hasText:'TOMS BRUDER'}),state=async()=>(await native(page)).blocks.find((b:any)=>b.text==='TOMS BRUDER');
 await row.click();await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.type('X');
 expect((await native(page)).blocks.find((b:any)=>b.text==='X'||b.text==='x')).not.toHaveProperty('indentLeft');
 await row.click();await page.locator('#quick-align-default').evaluate((b:HTMLButtonElement)=>b.click());expect(await state()).not.toHaveProperty('spaceBefore');expect(await state()).not.toHaveProperty('indentLeft');
 await page.locator('#undo').evaluate((b:HTMLButtonElement)=>b.click());expect(await state()).toMatchObject({spaceBefore:0,indentLeft:19});
 // Page break before ordinary text.
 const heading=page.locator('.tiptap p',{hasText:'NAMENLISTE'}),broken=async()=>(await native(page)).blocks.find((b:any)=>b.text==='NAMENLISTE').pageBreakBefore;
 await heading.click();await page.locator('#page-settings').evaluate((b:HTMLButtonElement)=>b.click());const dialog=page.locator('dialog[aria-label="Seitenumbrüche"]'),box=dialog.getByLabel('Seitenumbruch vor dem Absatz an der Schreibmarke');
 await expect(box).toBeChecked();await box.uncheck();await dialog.getByRole('button',{name:'Übernehmen'}).click();await expect(dialog).toHaveCount(0);expect(await broken()).toBeUndefined();
 await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');await expect(page.locator('.tiptap .page-break')).toHaveCount(3);
 // Reopening the project reports nothing again and keeps every value.
 const file=await native(page),copy=await page.locator('.tiptap').evaluate((el:any)=>{const json=el.editor.getJSON();return {...json.attrs.native,blocks:json.content.map((b:any)=>({...b.attrs.extra,id:b.attrs.id,kind:b.attrs.kind,...(b.attrs.role?{role:b.attrs.role}:{}),runs:(b.content??[]).map((n:any)=>[n.text??'\u2028',false,false])}))};});
 await load(page,'WIEDER-OEFFNEN.stromscript',Buffer.from(JSON.stringify(copy)),'application/json');await expect(page.locator('#import-notices')).toHaveCount(0);
 expect((await native(page)).blocks.map(({kind,text,...look}:any)=>[kind,text,look])).toEqual(file.blocks.map(({kind,text,...look}:any)=>[kind,text,look]));
});

test('Blank lines, black and almost black text stay quiet; real colour differences name their place',async({page})=>{
 const alerts:string[]=[];page.on('dialog',async d=>{alerts.push(d.message());await d.accept();});await start(page);
 const quiet=scene('INT. PROBERAUM - TAG')+p('Action','Schritte.')+p('Character','MIRA')+p('Dialogue','Eingefügter Text.','','color="#1C1917"')+p('Dialogue','Getippter Text.')+p('Normal Text','','color="#000000"')+p('Normal Text','THE END','align="center"','color="#000000"');
 await load(page,'SYNTHETISCH-SCHWARZ.fadein',container(quiet,''));await expect(page.locator('#import-notices')).toHaveCount(0);expect(alerts).toEqual([]);
 let saved=await native(page);expect(saved.sourceImport.warnings).toEqual([]);expect(saved.project.layout).not.toHaveProperty('sceneStartNewPage');expect(saved.blocks.at(-1)).toMatchObject({text:'THE END',alignment:'center'});
 const mixed=scene('INT. PROBERAUM - TAG')+scene('EXT. HOF - TAG','pagebreakbefore="1"')+p('Character','MIRA')+p('Dialogue','Schwarz.')+p('Dialogue','Auch schwarz.')+p('Dialogue','Grüne Stelle.','','color="#00AA00"');
 await load(page,'SYNTHETISCH-GRUEN.fadein',container(mixed,''));const notices=page.locator('#import-notices');await expect(notices).toContainText('Dialog: In der Vorlage haben einzelne Stellen eine eigene Textfarbe');await expect(notices.locator('li')).toHaveText(['Grüne Stelle.']);
 await page.keyboard.press('Escape');await expect(notices).toHaveCount(0);saved=await native(page);expect(saved.blocks.map((b:any)=>b.pageBreakBefore===true)).toEqual([false,true,false,false,false,false]);
});
