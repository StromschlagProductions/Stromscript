import {test,expect,type Page,type Locator} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {zipSync,unzipSync,strToU8} from 'fflate';
import {workshopFixture} from './helpers/workshop-fixture';
import {openFileSubmenu} from './helpers/menus';
import {chooseUiScale,offeredScales} from './helpers/ui-scale';

/** 0.7.2 DEV. Synthetic scripts, names and pictures only. */
// Several complete journeys; the matrix also runs them in slower engines.
test.describe.configure({timeout:120_000});
const id=(n:number)=>`92000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const picture=()=>unzipSync(readFileSync('../shared/fixtures/import043/title-image.fadein'))['images/cover.png'];
const pixels=(png:Uint8Array)=>{const v=new DataView(png.buffer,png.byteOffset,png.byteLength);return [v.getUint32(16),v.getUint32(20)];};
async function start(page:Page){
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect((await(await page.request.get('build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
 if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='false')await page.locator('#workshop-toggle').click();
 await settled(page);
}
async function load(page:Page,name:string,buffer:Buffer,mimeType='application/json'){await page.locator('#file').setInputFiles({name,mimeType,buffer});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
const project=(page:Page)=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.attrs.native.project);
const source=(page:Page)=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.attrs.native.sourceImport);
async function shot(page:Page,name:string){const dir=process.env.STROM_POST_SHOTS;if(dir){mkdirSync(dir,{recursive:true});await page.screenshot({path:join(dir,test.info().project.name+'-072-'+name+'.png')});}}
const ideas=()=>[
 {id:id(1),text:'Der Funk kennt ihren Namen.',category:'handlung',plan:{at:.4},modelRole:{model:'save-cat',landmark:'catalyst',name:'Catalyst'}},
 {id:id(2),text:'Das Nebelhorn setzt aus.',category:'klang'}];
const fixture=()=>({...workshopFixture(),project:{ideas:ideas(),forgePlan:{targetSeconds:3600,modelLibrary:{format:'stromscript.narrative-library',version:1,id:id(90),preferences:{modelId:'save-cat',visible:true,basis:{kind:'target',seconds:3600}}}},scriptNotes:{format:'stromscript.script-notes',version:1,items:[{ideaId:id(1),position:0}],view:'combined'}}});
const fixtureFile=()=>Buffer.from(JSON.stringify(fixture()));

/* ---------- B41: Fade-In-Titelblatt aus Absätzen ---------- */
type Para={text?:string;style?:string;font?:string;image?:string;base?:string;bookmark?:string};
const para=({text='',style='',font='',image,base='Normal Text',bookmark}:Para)=>`<para${bookmark?` bookmark="${bookmark}"`:''}><style basestyle="${base}" ${style}/>${image?`<image src="${image}" scale="1.000"/>`:`<text ${font}>${text}</text>`}</para>`;
const container=(title:string,media:Record<string,Uint8Array>,settings='<settings page_width="2100" page_height="2969" margin_top="248" margin_bottom="226" margin_left="299" margin_right="299" normal_linesperinch="6.0" element_spacing="1.15"/>')=>{
 const xml=`<?xml version="1.0" encoding="UTF-8"?><document type="Open Screenplay Format document" version="41">${settings}<styles><style name="Normal Text" builtin_index="0" font="Courier Prime" size="12"/><style name="Titelzeile" basestyle="Normal Text" spacebefore="1.0" align="center"/><style name="Action" builtin_index="2" basestyle="Normal Text"/></styles><paragraphs><para><style basestyle="Action"/><text>Synthetische Handlung.</text></para></paragraphs><titlepage>${title}</titlepage></document>`;
 return {xml,bytes:Buffer.from(zipSync({'document.xml':strToU8(xml),...media}))};
};
const empty=(n:number,style='')=>Array.from({length:n},()=>para({style})).join('');
const line=25.4/6;
async function pdfPage(page:Page){
 const wait=page.waitForEvent('download');await page.locator('#pdf').evaluate((b:HTMLButtonElement)=>b.click());
 const chunks:Buffer[]=[];for await(const c of(await(await wait).createReadStream())!)chunks.push(c);
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');const doc=await pdfjs.getDocument({data:new Uint8Array(Buffer.concat(chunks)),verbosity:0}).promise,sheet=await doc.getPage(1);
 const height=sheet.view[3],mm=25.4/72,text=(await sheet.getTextContent()).items.filter((i:any)=>i.str?.trim()).map((i:any)=>({text:i.str,x:i.transform[4]*mm,baseline:(height-i.transform[5])*mm,right:(i.transform[4]+i.width)*mm}));
 const ops=await sheet.getOperatorList(),images:{x:number;y:number;width:number;height:number}[]=[];let matrix=[1,0,0,1,0,0];const stack:number[][]=[];
 ops.fnArray.forEach((fn:number,i:number)=>{const a=ops.argsArray[i] as any;if(fn===pdfjs.OPS.save)stack.push(matrix);if(fn===pdfjs.OPS.restore)matrix=stack.pop()??[1,0,0,1,0,0];
  if(fn===pdfjs.OPS.transform){const [m,n]=[matrix,a];matrix=[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];}
  if(fn===pdfjs.OPS.paintImageXObject)images.push({x:matrix[4]*mm,y:(height-matrix[5]-matrix[3])*mm,width:matrix[0]*mm,height:matrix[3]*mm});});
 await doc.destroy();return {text,images};
}

test('Fade In title page: extensionless picture, blank paragraphs, spacing and lower right contact block in editor and PDF',async({page})=>{
 const png=picture(),[pw,ph]=pixels(png),contact='TESTSTUDIO NORDWIND\nBeispielweg 7\n00000 Musterort\npost@example.invalid';
 const title=empty(12)+para({image:'0f1e2d3c4b5a6978',style:'align="center"',bookmark:'Title'})+empty(4,'align="center"')+para({text:'von',style:'align="center"'})+para({style:'align="center"'})+para({text:'Mira Muster',style:'align="center"',bookmark:'Author'})+empty(20)+empty(2,'leftindent="885"')+para({text:contact,style:'leftindent="885"',bookmark:'Contact'})+para({style:'leftindent="885"'})+para({text:'© 2099 Teststudio',style:'leftindent="885"',bookmark:'Copyright'})+para({text:'Alle Rechte vorbehalten.',style:'leftindent="885"'})+empty(2);
 const {xml,bytes}=container(title,{'0f1e2d3c4b5a6978':png,'nicht-verwendet':new Uint8Array([1,2,3])});
 const notices:string[]=[];page.on('dialog',async d=>{notices.push(d.message());await d.accept();});
 await start(page);await load(page,'SYNTHETISCHES-ABSATZTITELBLATT.fadein',bytes,'application/zip');
 const items=(await project(page)).cover.items,[image,von,author,address,rights]=items;expect(items).toHaveLength(5);
 const width=Math.min(150.2,pw*.15),height=width*ph/pw,top=24.8+12*line;
 expect(image).toMatchObject({type:'image'});expect(image.src).toMatch(/^data:image\/png;base64,/);expect(image.width).toBeCloseTo(width,1);expect(image.width/image.height).toBeCloseTo(pw/ph,2);expect(image.y).toBeCloseTo(top,1);expect(image.x+image.width/2).toBeCloseTo(105,1);
 expect(von).toMatchObject({text:'von',align:'center',size:12,font:'Courier Prime',lineHeight:1});expect(von.y).toBeCloseTo(top+height+4*line,1);expect(author.y-von.y).toBeCloseTo(2*line,1);
 const contactTop=author.y+23*line;expect(address).toMatchObject({text:contact,align:'left',name:'Kontaktinformationen'});expect(address.x).toBeCloseTo(118.4,1);expect(address.y).toBeCloseTo(contactTop,1);expect(address.height).toBeCloseTo(4*line,1);
 expect(rights).toMatchObject({text:'© 2099 Teststudio\nAlle Rechte vorbehalten.'});expect(rights.y).toBeCloseTo(contactTop+5*line,1);expect(rights.x).toBeCloseTo(118.4,1);
 // Nothing had to be guessed, therefore nothing about the title page is reported.
 expect(notices.join(' ')+(await source(page)).warnings.join(' ')).not.toMatch(/Titelblatt/);
 expect((await source(page)).xml).toBe(xml);expect(Buffer.from((await source(page)).archiveBase64,'base64')).toEqual(bytes);
 await expect(page.locator('#editor-cover img')).toBeVisible();expect(await page.locator('#editor-cover img').evaluate((i:HTMLImageElement)=>i.naturalWidth)).toBe(pw);
 const shown=await page.locator('#editor-cover').evaluate(sheet=>{const s=sheet.getBoundingClientRect(),unit=s.width/210,read=(e:Element)=>{const r=e.getBoundingClientRect();return {x:(r.x-s.x)/unit,y:(r.y-s.y)/unit,width:r.width/unit,height:r.height/unit};};return {image:read(sheet.querySelector('img')!),text:[...sheet.querySelectorAll('.cover-ink')].map(read)};});
 expect(shown.image.y).toBeCloseTo(top,0);expect(shown.image.width/shown.image.height).toBeCloseTo(pw/ph,1);expect(shown.text[2].x).toBeCloseTo(118.4,0);expect(shown.text[2].y).toBeGreaterThan(190);expect(shown.text[0].x+shown.text[0].width/2).toBeCloseTo(105,0);
 await page.locator('#editor-cover').scrollIntoViewIfNeeded();await shot(page,'titelblatt');
 const pdf=await pdfPage(page);expect(pdf.images).toHaveLength(1);expect(pdf.images[0].y).toBeCloseTo(top,0);expect(pdf.images[0].width/pdf.images[0].height).toBeCloseTo(pw/ph,1);
 const at=(text:string)=>pdf.text.find(t=>t.text.includes(text))!;expect((at('von').x+at('von').right)/2).toBeCloseTo(105,0);expect(at('TESTSTUDIO').x).toBeCloseTo(118.4,0);
 expect(at('Beispielweg').baseline-at('TESTSTUDIO').baseline).toBeCloseTo(line,1);expect(at('©').baseline-at('post@').baseline).toBeCloseTo(2*line,1);expect(at('TESTSTUDIO').baseline-at('Mira').baseline).toBeCloseTo(23*line,0);
});

test('Fade In paragraph styles: inherited alignment, spacing in lines, font size, right edge and other page formats',async({page})=>{
 const title=Array.from({length:3},()=>para({base:'Titelzeile'})).join('')+para({text:'EIN SYNTHETISCHES HÖRSPIEL',base:'Titelzeile',font:'size="24"'})+para({text:'Mira Muster',base:'Titelzeile'})+para({text:'Rechts außen',style:'align="right" rightindent="100"'})+para({text:'Schmal gesetzt und deshalb umbrochen',style:'leftindent="1000" rightindent="100"'})+para({text:'Danach'});
 await start(page);page.on('dialog',d=>d.accept());await load(page,'SYNTHETISCHE-ABSATZSTILE.fadein',container(title,{}).bytes,'application/zip');
 const [big,name,right,narrow,after]=(await project(page)).cover.items,gap=1.15*line;
 // The first paragraph of the page has no space above it.
 expect(big).toMatchObject({align:'center',size:24});expect(big.y).toBeCloseTo(24.8+3*line+3*gap,1);expect(big.height).toBeCloseTo(2*line,1);
 expect(name).toMatchObject({align:'center',size:12});expect(name.y).toBeCloseTo(big.y+2*line+gap,1);
 expect(right.align).toBe('right');expect(right.x+right.width).toBeCloseTo(210-29.9-10,1);expect(right.y).toBeCloseTo(name.y+line,1);
 expect(narrow.x).toBeCloseTo(129.9,1);expect(narrow.width).toBeCloseTo(40.2,1);expect(after.y).toBeCloseTo(narrow.y+3*line,1);
 expect((await source(page)).warnings.join(' ')).not.toMatch(/Titelblatt/);
 const letter=container(empty(4)+para({text:'Unten',style:'leftindent="800"'}),{},'<settings page_width="2159" page_height="2794" margin_top="254" margin_bottom="254" margin_left="381" margin_right="254" normal_linesperinch="6.0"/>');
 await load(page,'SYNTHETISCH-LETTER.fadein',letter.bytes,'application/zip');await expect.poll(async()=>(await project(page)).cover.items[0].text).toBe('Unten');const [low]=(await project(page)).cover.items;
 expect(low.x/210).toBeCloseTo(118.1/215.9,2);expect(low.y/297).toBeCloseTo((25.4+4*line)/279.4,2);expect((await source(page)).warnings.join(' ')).toContain('nicht A4');
});

test('Fade In resources: missing, damaged and foreign entries never become a picture',async({page})=>{
 await start(page);page.on('dialog',d=>d.accept());const png=picture(),damaged=png.slice(0,-200);
 for(const [name,media,count] of [['FEHLT',{},0],['ABGESCHNITTEN',{kennung:damaged},0],['BESCHAEDIGT',{kennung:png.map((b,i)=>i>60&&i<400?255-b:b)},0],['FREMD',{kennung:strToU8('<svg/>')},0],['GUT',{'.\\KENNUNG':png},1]] as const){
  await load(page,`SYNTHETISCH-${name}.fadein`,container(para({image:'kennung',style:'align="center"'})+para({text:name}),media as Record<string,Uint8Array>).bytes,'application/zip');
  await expect.poll(async()=>(await project(page)).cover?.items.at(-1)?.text).toBe(name);
  expect((await project(page)).cover.items.filter((i:any)=>i.type==='image'),name).toHaveLength(count);
  expect((await source(page)).warnings.join(' ').includes('Titelblattgrafik konnte nicht'),name).toBe(!count);
 }
});

/* ---------- Ansicht-Menü ---------- */
test('View menu: exact order, direct scale and cast choice, remembered values and script font under Google Drive',async({page})=>{
 await start(page);await load(page,'SYNTHETISCH.stromscript',fixtureFile());const before=await project(page);
 const view=page.locator('header nav > details').filter({has:page.locator(':scope > summary').filter({hasText:/^Ansicht$/})});await view.locator(':scope > summary').click();
 const names=await view.locator('.menu-items').evaluate(el=>[...el.children].map(n=>n.tagName==='HR'?'—':n.tagName==='LABEL'?n.firstChild!.textContent!.trim():n.tagName==='DETAILS'?n.querySelector('summary')!.textContent:n.textContent));
 expect(names).toEqual(['Oberflächenskalierung','Skriptzoom','Fokusmodus · F11','Schreibzeile in der Mitte','Rest abdunkeln','Rechte Seitenleiste ein-/ausblenden · F6','Linke Seitenleiste ein-/ausblenden · Umschalt+F6','Seitenübersicht','—','Layoutprofil','Formatfarben …','Take-Nummern','Szenenbesetzung','Seitenumbrüche …']);
 const scale=page.getByLabel('Oberflächenskalierung',{exact:true}),cast=view.getByLabel('Szenenbesetzung',{exact:true});
 await expect(scale).toHaveValue('100');await expect(scale.locator('option')).toHaveText(offeredScales.map(n=>`${n} %`));await expect(cast.locator('option')).toHaveText(['Links','Rechts','Ausgeblendet']);await shot(page,'ansicht');
 // A choice stays in the menu and triggers nothing next to it.
 const zoom=await page.locator('#zoom').inputValue(),bodyClass=await page.locator('body').getAttribute('class');
 for(const n of offeredScales){await scale.selectOption(String(n));await expect(page.locator('html')).toHaveAttribute('data-ui-scale',String(n));await expect(view.locator('.menu-items')).toBeVisible();const box=(await cast.boundingBox())!,size=page.viewportSize()!;expect(box.x+box.width).toBeLessThanOrEqual(size.width);}
 expect(await page.locator('#zoom').inputValue()).toBe(zoom);expect(await page.locator('body').getAttribute('class')).toBe(bodyClass);await expect(page.getByRole('dialog')).toHaveCount(0);
 await cast.selectOption('right');await expect(page.locator('body')).toHaveAttribute('data-cast-alignment','right');await cast.selectOption('hidden');await expect(page.locator('body')).toHaveAttribute('data-cast','hidden');await expect(page.locator('body')).toHaveAttribute('data-cast-alignment','right');await expect(cast).toHaveValue('hidden');
 expect((await project(page)).layout).toMatchObject({cast:false,castAlignment:'right'});await cast.selectOption('right');await expect(page.locator('body')).toHaveAttribute('data-cast','visible');expect((await project(page)).ideas).toEqual(before.ideas);
 await page.keyboard.press('Escape');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(page.locator('html')).toHaveAttribute('data-ui-scale','125');await view.locator(':scope > summary').click();await expect(scale).toHaveValue('125');await expect(view.locator('#font-import')).toHaveCount(0);
 await page.keyboard.press('Escape');await openFileSubmenu(page,'Google Drive');await expect(page.locator('#file-drive-menu #font-import')).toHaveText('Bohemian Typewriter einrichten …');await expect(page.locator('#font-import')).not.toHaveClass(/bohemian-confirmed/);await page.locator('#font-import').click();await expect(page.getByRole('dialog',{name:'Bohemian Typewriter einrichten',exact:true})).toBeVisible();
});

/* ---------- Lesbarkeit ---------- */
async function openForge(page:Page){await page.locator('#workshop-section-6').click();const toggle=page.getByRole('button',{name:'Modellzuordnung',exact:true});if(await toggle.getAttribute('aria-pressed')!=='true')await toggle.click();return toggle;}
async function openLab(page:Page){await page.locator('#workshop-section-7').click();await page.getByRole('button',{name:'+ Sammlung',exact:true}).click();let d=page.getByRole('dialog',{name:'Sammlung benennen',exact:true});await d.locator('input').fill('Leuchtturm');await d.getByRole('button',{name:'Übernehmen',exact:true}).click();await page.getByRole('button',{name:'+ Neue Notiz',exact:true}).click();d=page.getByRole('dialog',{name:'Notiz benennen',exact:true});await d.locator('input').fill('Stimme im Funk');await d.getByRole('button',{name:'Übernehmen',exact:true}).click();await page.getByLabel('Notiztext',{exact:true}).fill('Sie meldet sich nur bei Ebbe.');await expect(page.locator('.lab-status')).toContainText('Lokal gesichert');}
// A list may be redrawn between finding and reading an element.
const px=async(l:Locator,pseudo?:string)=>{let size=NaN;await expect.poll(async()=>{size=await l.first().evaluate((el,p)=>parseFloat(getComputedStyle(el,p).fontSize),pseudo);return Number.isFinite(size);}).toBe(true);return size;};

// B57 (27.12.2026): the author set 13 px for what only informs in passing.
test('small additional texts are 14 px, status and info 13 px, main texts keep their own sizes and the note uses black Courier Prime',async({page})=>{
 await start(page);await load(page,'SYNTHETISCH.stromscript',fixtureFile());if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')==='false')await page.locator('#navigator-toggle').click();
 const factor=async(n:number)=>{
  await page.locator('#workshop-section-0').click();await page.locator('.side-tabs > button').first().click();expect(await px(page.locator('#scenes button'),'::after')).toBeCloseTo(14*n,1);
  for(const s of ['#project-status #status','#project-status #sync-status','#drive-account-status','#project-location','#navigator-statistics','#scene-focus-toggle'])expect(await px(page.locator(s)),s).toBeCloseTo(13*n,1);
  expect(await px(page.locator('.side-tabs > button'))).toBeCloseTo(14*n,1);
  await page.locator('.side-tabs > button').nth(2).click();for(const [s,size] of [['.solo-name',14],['.solo-metrics',14],['.solo-s',14],['.solo-foot label',14],['#solo-show-all',14],['.solo-hint',13],['.solo-group',12]] as const)expect(await px(page.locator('#roles-panel '+s)),s).toBeCloseTo(size*n,1);
  expect(await page.locator('.side-tabs > button,#roles-panel .solo-foot button').evaluateAll(all=>all.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent))).toEqual([]);expect(await page.locator('.solo-metrics').evaluateAll(all=>all.every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);
  await page.locator('#side-tab-plan').click();const side=page.locator('.ideas[data-view="side"] .idea');expect(await px(side,'::after')).toBeCloseTo(14*n,1);expect(await px(side,'::before')).toBeCloseTo(14*n,1);expect(await px(side.locator('.idea-text'))).toBeCloseTo(16*n,1);
  const groups=page.getByRole('button',{name:'Nach Modellstationen',exact:true});await groups.click();expect(await px(page.locator('.idea-station-group-title'))).toBeCloseTo(14*n,1);expect(await px(page.locator('.idea-group-category'))).toBeCloseTo(14*n,1);await groups.click();
  expect(await px(page.locator('.script-note .script-note-time'))).toBeCloseTo(14,1);
  await openForge(page);if(await page.getByRole('button',{name:'Zeitleiste darunter',exact:true}).getAttribute('aria-pressed')!=='true')await page.getByRole('button',{name:'Zeitleiste darunter',exact:true}).click();
  const idea=page.locator('.ideas[data-view="forge"] .idea');expect(await px(idea,'::after')).toBeCloseTo(14*n,1);expect(await px(idea,'::before')).toBeCloseTo(14*n,1);expect(await px(idea.locator('.idea-text'))).toBeCloseTo(18*n,1);expect(await px(page.locator('.plan-preset'))).toBeCloseTo(14*n,1);
 };
 await factor(1);await expect(page.locator('.idea').first()).toHaveAttribute('data-category','handlung');await shot(page,'forge');
 // One family of switches: equal height, corner and text size, visible state.
 const controls=page.locator('.forge-ideas-bar > button');await expect(controls).toHaveCount(3);const looks=await controls.evaluateAll(all=>all.map(b=>{const s=getComputedStyle(b);return [b.getBoundingClientRect().height,s.borderRadius,s.fontSize,!!b.querySelector('.switch')].join();}));expect(new Set(looks).size).toBe(1);
 const pressed=await controls.evaluateAll(all=>all.map(b=>[b.getAttribute('aria-pressed'),getComputedStyle(b.querySelector('.switch')!).backgroundColor] as const));expect(new Set(pressed.filter(p=>p[0]==='true').map(p=>p[1])).size).toBe(1);expect(pressed.find(p=>p[0]==='false')![1]).not.toBe(pressed.find(p=>p[0]==='true')![1]);
 await openLab(page);const note=page.getByLabel('Notiztext',{exact:true});await expect(note).toHaveCSS('font-family',/^"?Courier Prime/);await expect(note).toHaveCSS('font-size','20px');await expect(note).toHaveCSS('font-weight','400');await expect(note).toHaveCSS('color','rgb(0, 0, 0)');await expect(page.locator('.lab-note')).toHaveCSS('background-color','rgb(233, 230, 222)');await expect(page.locator('.lab-sidebar')).toHaveCSS('background-color','rgb(48, 59, 69)');await expect(page.getByLabel('Notiztitel',{exact:true})).not.toHaveCSS('font-family',/Courier/);
 expect(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Courier Prime')&&f.status==='loaded'))).toBe(true);await shot(page,'idea-lab');
 await page.locator('#workshop-section-0').click();await chooseUiScale(page,125);await factor(1.25);await page.locator('#workshop-section-7').click();await expect(note).toHaveCSS('font-size','25px');
});

/* ---------- Trenner ---------- */
const split=(page:Page,name:string)=>page.getByRole('separator',{name,exact:true});
// A bar that is still sliding in cannot be measured or taken precisely. The
// main navigation also slides in on start, without the workshop-moving class.
const settled=(page:Page)=>expect.poll(()=>page.evaluate(()=>['#workshop','#workshop-content','main'].reduce((n,s)=>n+(document.querySelector(s)?.getAnimations().length??0),0))).toBe(0);
async function pull(page:Page,handle:Locator,dx:number,release=true){await expect(page.locator('body')).not.toHaveClass(/workshop-moving|navigator-moving/);await settled(page);if(!await handle.evaluate(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight-120&&r.bottom>160;}))await handle.evaluate(e=>e.scrollIntoView({block:'start'}));const r=(await handle.boundingBox())!,x=r.x+r.width/2,y=(Math.max(r.y,130)+Math.min(r.y+r.height,page.viewportSize()!.height-10))/2;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx/2,y+3,{steps:4});await page.mouse.move(x+dx,y+3,{steps:4});if(release)await page.mouse.up();}
const wide=async(l:Locator)=>(await l.boundingBox())!.width;

test('main navigation width: script stays centred and focused, logo and text keep their size, hidden and narrow states recover',async({page})=>{
 await start(page);await load(page,'SYNTHETISCH.stromscript',fixtureFile());const saved=await project(page),nav=page.locator('#workshop'),handle=split(page,'Breite der Hauptnavigation'),logo=page.locator('#workshop-brand > img');
 await page.locator('.tiptap p').last().click();const caret=await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.toJSON()),normal=await wide(nav),logoBox=(await logo.boundingBox())!,mark=(await page.locator('#workshop-brand strong').boundingBox())!,right=await wide(page.locator('#scene-navigator'));
 const text=await px(nav.locator('nav button')),centre=()=>page.evaluate(()=>{const m=document.querySelector('main')!.getBoundingClientRect(),s=document.querySelector('#script-frame')!.getBoundingClientRect();return Math.abs(m.x+m.width/2-s.x-s.width/2);});
 await expect(handle).toHaveCSS('cursor','col-resize');await pull(page,handle,110);expect(await wide(nav)).toBeCloseTo(normal+110,0);expect(await centre()).toBeLessThan(9);
 expect((await logo.boundingBox())!.height).toBeCloseTo(logoBox.height,0);expect((await logo.boundingBox())!.width).toBeCloseTo(logoBox.width,0);expect((await page.locator('#workshop-brand strong').boundingBox())!.width).toBeLessThanOrEqual(mark.width+1);expect(await px(nav.locator('nav button'))).toBe(text);expect(await wide(page.locator('#scene-navigator'))).toBeCloseTo(right,0);
 await expect(page.locator('.tiptap')).toBeFocused();expect(await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.toJSON())).toEqual(caret);await shot(page,'navigation-breit');
 await page.keyboard.press('Shift+F6');await expect(page.locator('#workshop-toggle')).toHaveAttribute('aria-expanded','false');await page.keyboard.press('Shift+F6');await expect.poll(()=>wide(nav)).toBeCloseTo(normal+110,0);
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');expect(await wide(nav)).toBeCloseTo(normal+110,0);
 await pull(page,handle,-600);const least=await wide(nav);expect(least).toBeGreaterThanOrEqual(170);expect(await nav.locator('nav button').evaluateAll(all=>all.every(b=>b.scrollWidth<=b.clientWidth+1))).toBe(true);const small=(await logo.boundingBox())!;expect(small.width/small.height).toBeCloseTo(logoBox.width/logoBox.height,1);await shot(page,'navigation-schmal');
 await handle.focus();await page.keyboard.press('ArrowRight');expect(await wide(nav)).toBeCloseTo(least+10,0);await page.keyboard.press('End');const most=await wide(nav);expect(most).toBeGreaterThan(normal);await page.setViewportSize({width:900,height:800});await expect.poll(()=>page.locator('main').evaluate(m=>m.getBoundingClientRect().width)).toBeGreaterThan(300);await page.setViewportSize({width:1500,height:1000});await expect.poll(()=>wide(nav)).toBeCloseTo(most,0);
 for(const n of [85,125]){await chooseUiScale(page,n);expect(await page.locator('main').evaluate(m=>m.getBoundingClientRect().width)).toBeGreaterThan(300);}
 await chooseUiScale(page,100);await handle.dblclick();expect(await wide(nav)).toBeCloseTo(normal,0);expect(await project(page)).toEqual(saved);
});

test('Idea Lab and Story Forge dividers are independent, leave ideas and notes alone and survive reload',async({page})=>{
 await start(page);await load(page,'SYNTHETISCH.stromscript',fixtureFile());const saved=await project(page),nav=await wide(page.locator('#workshop'));
 await openLab(page);const list=page.locator('.lab-sidebar'),lab=split(page,'Breite der Sammlungsliste'),first=await wide(list);await pull(page,lab,140);const labWidth=await wide(list);expect(labWidth).toBeCloseTo(first+140,0);await expect(page.locator('.lab-text')).toHaveCSS('font-size','20px');await shot(page,'idea-lab-liste-breit');
 await page.locator('#workshop-toggle').click();await expect(page.locator('#workshop-toggle')).toHaveAttribute('aria-expanded','false');await expect.poll(async()=>(await page.locator('#workshop-content').boundingBox())!.x).toBe(0);await pull(page,lab,-100);expect(await wide(list)).toBeCloseTo(labWidth-100,0);await page.locator('#workshop-toggle').click();expect(await wide(page.locator('#workshop'))).toBeCloseTo(nav,0);await expect(page.getByLabel('Notiztext',{exact:true})).toHaveValue('Sie meldet sich nur bei Ebbe.');
 const toggle=await openForge(page),column=page.locator('.forge-stations'),forge=split(page,'Breite der Modellstationen'),narrow=await wide(column);await pull(page,forge,120);const stations=await wide(column);expect(stations).toBeCloseTo(narrow+120,0);await expect(page.locator('.drop-line')).toHaveCount(0);expect((await project(page)).ideas).toEqual(saved.ideas);await shot(page,'forge-stationen-breit');
 // The idea drag keeps working beside the divider and does not move it.
 const grip=page.locator('.idea-handle').nth(1),target=page.locator('[data-station="opening"]');await grip.scrollIntoViewIfNeeded();await target.scrollIntoViewIfNeeded();const a=(await grip.boundingBox())!,b=(await target.boundingBox())!;await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});await expect(target).toHaveClass(/drop-target/);await page.mouse.up();
 await expect.poll(async()=>(await project(page)).ideas[1].modelRole?.landmark).toBe('opening');expect((await project(page)).ideas[0]).toEqual(saved.ideas[0]);expect(await wide(column)).toBeCloseTo(stations,0);
 await toggle.click();await expect(forge).toBeHidden();const area=(await page.locator('.forge-ideas-list').boundingBox())!,whole=(await page.locator('.forge-thought-layout').boundingBox())!;expect(area.x).toBeCloseTo(whole.x,0);expect(area.width).toBeCloseTo(whole.width,0);await toggle.click();expect(await wide(column)).toBeCloseTo(stations,0);
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await openForge(page);expect(await wide(column)).toBeCloseTo(stations,0);await page.locator('#workshop-section-7').click();expect(await wide(list)).toBeCloseTo(labWidth-100,0);
 expect(await page.evaluate(()=>['stromscript-workshop-width','stromscript-lab-list-width','stromscript-forge-stations-width'].map(k=>localStorage.getItem(k)!==null))).toEqual([false,true,true]);expect(JSON.stringify(await project(page))).not.toMatch(/list-width|stations-width|workshop-width/);
 for(const width of [1000,760]){await page.setViewportSize({width,height:800});await expect.poll(()=>page.locator('.lab-note').evaluate(e=>e.getBoundingClientRect().width)).toBeGreaterThan(200);expect(await page.locator('#workshop-content').evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);}
});

test('aborted divider drags restore the former width and leave no drag state behind',async({page})=>{
 await start(page);await load(page,'SYNTHETISCH.stromscript',fixtureFile());const saved=await project(page);await openForge(page);const column=page.locator('.forge-stations'),handle=split(page,'Breite der Modellstationen'),before=await wide(column);
 for(const reason of ['escape','blur','capture','area']){
  await pull(page,handle,90,false);await expect(page.locator('body')).toHaveClass(/resizing-pane/);expect(await wide(column)).toBeGreaterThan(before+50);
  if(reason==='escape')await page.keyboard.press('Escape');if(reason==='blur')await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  if(reason==='capture')await handle.evaluate(el=>{for(let i=0;i<10;i++)if(el.hasPointerCapture(i))el.releasePointerCapture(i);});
  // Browsers report a lost capture with the next pointer event.
  if(reason==='capture')await page.mouse.move(700,480);
  if(reason==='area')await page.locator('#workshop-section-7').evaluate((b:HTMLButtonElement)=>b.click());
  await expect(page.locator('body')).not.toHaveClass(/resizing-pane/);await page.mouse.move(700,500);await page.mouse.up();if(reason==='area')await openForge(page);
  expect(await wide(column),reason).toBeCloseTo(before,0);expect(await page.evaluate(()=>localStorage.getItem('stromscript-forge-stations-width')),reason).toBeNull();
 }
 await pull(page,handle,60);expect(await wide(column)).toBeCloseTo(before+60,0);expect(await project(page)).toEqual(saved);
});
