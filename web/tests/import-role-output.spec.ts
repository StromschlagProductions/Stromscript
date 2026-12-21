import {showForge} from './helpers/forge-ui';
import { test, expect, type Page } from '@playwright/test';
import { zipSync, strToU8 } from 'fflate';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { Schema } from '@tiptap/pm/model';
import { scriptIndex } from '../src/script-index';
const id = (n: number) => `a1000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const dialogue = 'Grüße, Mira. Am frühen Morgen bleibt dieser Dialog gemischt – Straße!';
const scene = 'INT. Prüfzimmer – Am frühen Morgen';
const upperScene = 'INT. PRÜFZIMMER – AM FRÜHEN MORGEN';
test('derived cast follows UUIDs and current extension metadata without altering takes or words',()=>{
 const schema=new Schema({nodes:{doc:{content:'paragraph+',attrs:{native:{default:null}}},paragraph:{content:'text*',attrs:{id:{default:null},kind:{default:1},role:{default:null}}},text:{group:'inline'}}});
 const paragraph=(n:number,kind:number,text:string,role?:string)=>schema.node('paragraph',{id:id(n),kind,role},schema.text(text));
 const content=[paragraph(1,0,scene),paragraph(2,2,'Mira (Radiozusatz)',id(20)),paragraph(3,3,'Ein Dialog.'),paragraph(4,2,'MIRA',id(20))];
 const doc=schema.node('doc',{native:{project:{}}},content),before=scriptIndex(doc);
 expect(before.cast[0]).toEqual(['MIRA (RADIOZUSATZ)']);
 const withExtension=doc.type.create({native:{project:{roleExtensions:['Radiozusatz']}}},doc.content),after=scriptIndex(withExtension);
 expect(after.cast[0]).toEqual(['MIRA']);expect(after.words).toBe(before.words);expect(after.takes).toEqual(before.takes);expect(after.roles).toEqual(before.roles);
 expect(scriptIndex(doc).cast[0]).toEqual(['MIRA (RADIOZUSATZ)']);
 const distinct=doc.type.create({native:{project:{roleExtensions:['Radiozusatz']}}},[...content.slice(0,3),paragraph(4,2,'MIRA',id(21))]);
 expect(scriptIndex(distinct).cast[0]).toEqual(['MIRA','MIRA']);
});
export const fadeinXML = `<?xml version="1.0"?><document><styles>
<style name="Scene Heading" id="scene"/><style name="Character" id="role"/>
<style name="Dialogue" id="speech"/><style name="SFX" id="fx"><font color="#FFB01020"/></style>
<style name="Action" id="action"/></styles>
<cast><member name="Mira" source_id="private-synthetic-cast"/><unknown future="keep"/></cast>
<paragraphs><para><style basestyle="scene"/><text>${scene}</text></para>
<para><style basestyle="role"/><text>Mi</text><text bold="true">ra</text></para>
<para><style basestyle="speech"/><text italic="true">${dialogue}</text></para>
<para><style basestyle="role"/><text>mIRA (Telefon)</text></para><para><style basestyle="speech"/><text>Ein zweiter Satz.</text></para>
<para><style basestyle="fx"/><text>FARBSIGNAL Ein rotes Signal.</text></para>
<para><style basestyle="action"/><text>Cast: Mira und andere Figuren – bewusst geschriebene Autorenzeile.</text></para>
</paragraphs><future unknown="preserve"/></document>`;
async function ready(page: Page) {
  page.on('dialog', d => d.accept());
  await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit');
}
async function load(page: Page, name: string, value: string | Buffer) {
  await page.locator('#file').setInputFiles({ name, mimeType:'application/octet-stream', buffer: typeof value === 'string' ? Buffer.from(value) : value });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
async function saved(page: Page) {
  const pending = page.waitForEvent('download');
  await page.getByText('Datei',{exact:true}).click(); await page.locator('#download-copy').click();
  const download=await pending, stream=await download.createReadStream(), chunks: Buffer[]=[];
  for await (const chunk of stream!) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
function legacy() {
  return {format:'stromscript',version:2,documentId:id(80),futureRoot:{keep:['unbekannt']},
    sourceImport:{format:'fadein',xml:'<document><future keep="true"/></document>',futureSource:{keep:17}},
    speakers:{[id(20)]:'Stimme A',[id(21)]:'Stimme B'},project:{futureProject:{keep:true},
      roles:{[id(20)]:{name:'Groß',aliases:['Groß','groß'],futureRole:{keep:2}},[id(21)]:{name:'Gross',color:'#112233'}},
      roleOrder:[id(21),id(20)],people:{[id(30)]:{alias:'Teststimme'}},final:{[id(20)]:id(30)},
      applications:[{id:id(40),role:id(21),person:id(30),notes:'synthetisch privat'}],coordination:{[id(20)]:{confirmed:true,notes:'erhalten'}},layout:{colors:{6:'#123456'}}},
    blocks:[{id:id(1),kind:0,futureBlock:{keep:3},runs:[['INT. Prüfraum – Später Nachmittag',false,true,true]]},
      {id:id(2),kind:2,role:id(20),runs:[['Groß',false,false]]}, {id:id(3),kind:3,runs:[[dialogue,true,true,true]]},
      {id:id(4),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]}, {id:id(5),kind:3,runs:[['Ein weiterer Dialog.',false,false]]},
      {id:id(6),kind:9,runs:[['Freie Notiz bleibt Gemischt.',false,true]]}]};
}
test('all offered classified imports normalize actual text and retain dialogue and source styles',async({page},info)=>{
  await ready(page);
  const fdx=`<FinalDraft><Content><Paragraph Type="Scene Heading"><Text>${scene}</Text></Paragraph><Paragraph Type="Character"><Text>Mira</Text></Paragraph><Paragraph Type="Dialogue"><Text Style="Italic">${dialogue}</Text></Paragraph></Content></FinalDraft>`;
  const files:[string,string|Buffer][]=[['TEST.fadein',Buffer.from(zipSync({'document.xml':strToU8(fadeinXML),'unknown.bin':new Uint8Array([9,8,7])}))],['TEST.fdx',fdx],['TEST.fountain',`.${scene}\n\n@Mira\n${dialogue}\n`],['TEST.txt',`${scene}\nMIRA\n${dialogue}`]];
  for(const [name,value] of files){
    await load(page,name,value);
    await expect(page.locator('.tiptap>p[data-kind="0"]').first()).toHaveText(upperScene);
    await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('MIRA');
    await expect(page.locator('#scenes')).toContainText('AM FRÜHEN MORGEN');
    const doc=await saved(page);
    expect(doc.blocks.find((b:any)=>b.kind===3).runs.map((r:any)=>r[0]).join('')).toBe(dialogue);
    expect(doc.blocks.filter((b:any)=>b.kind===2).every((b:any)=>b.runs.map((r:any)=>r[0]).join('')===b.runs.map((r:any)=>r[0]).join('').toLocaleUpperCase('de'))).toBe(true);
    if(name.endsWith('fadein')){
      expect(doc.sourceImport.xml).toBe(fadeinXML); expect(Buffer.from(doc.sourceImport.archiveBase64,'base64')).toEqual(value);
      expect(doc.blocks.filter((b:any)=>b.kind===2).map((b:any)=>b.role)).toEqual([doc.blocks[1].role,doc.blocks[1].role]);
      expect(doc.project.layout.colors['6']).toBe('#B01020');
      await expect(page.locator('.tiptap>p[data-kind="6"]')).toHaveCSS('color','rgb(176, 16, 32)');
      await expect(page.locator('.scene-cast')).toHaveCount(1);
      await expect(page.locator('.tiptap>p[data-kind="0"]')).toHaveAttribute('data-cast','MIRA');
      await expect(page.locator('.tiptap')).toContainText('Cast: Mira und andere Figuren – bewusst geschriebene Autorenzeile.');
      const pdf=resolve(info.outputPath('import-colors.pdf')),pending=page.waitForEvent('download');await page.locator('#pdf').click();await(await pending).saveAs(pdf);
      const checked=spawnSync(process.env.PYTHON??'python',['../ci/b17/import-pdf.py',pdf],{encoding:'utf8'});
      expect(checked.status,checked.stdout+checked.stderr).toBe(0);
      await page.screenshot({path:info.outputPath('import-colors.png')});
      await showForge(page,true);
      await expect(page.locator('.scene-timeline')).toHaveAttribute('data-state','ready');
      await expect(page.locator('.timeline-table')).toContainText('AM FRÜHEN MORGEN');
      await page.locator('.timeline-figures > summary').click();
      await expect(page.getByRole('checkbox',{name:/^MIRA(?: \(TELEFON\))?$/})).toBeVisible();
      await page.locator('#workshop-section-0').click();
    }
  }
  // B33 explicitly corrects native names too, preserving unrelated author prose.
  const authored=legacy();delete (authored as any).sourceImport;
  await load(page,'AUTOR.stromscript',JSON.stringify(authored));
  expect((await saved(page)).blocks[1].runs[0][0]).toBe('GROSS');
});
test('already imported projects retain colliding role identities, unknown fields, casting and undo across tabs and reload',async({page})=>{
  await ready(page);const raw=legacy();await load(page,'ALTBESTAND.stromscript',JSON.stringify(raw));
  const fixed=await saved(page);
  expect(fixed.documentId).toBe(raw.documentId);expect(fixed.blocks[1].runs[0][0]).toBe('GROSS');expect(fixed.blocks[3].runs[0][0]).toBe('GROSS (TELEFON)');
  expect(fixed.blocks[1].role).toBe(id(20));expect(fixed.blocks[3].role).toBe(id(21));
  await expect(page.locator('.tiptap>p[data-kind="0"]')).toHaveAttribute('data-cast','GROSS, GROSS');
  expect(fixed.project.roles[id(20)].name).toBe('GROSS');expect(fixed.project.roles[id(21)].name).toBe('GROSS');
  for(const key of ['roleOrder','people','final','applications','coordination','futureProject','layout'])expect(fixed.project[key]).toEqual((raw.project as any)[key]);
  expect(fixed.project.roles[id(20)].aliases).toEqual(['Groß','groß']);expect(fixed.futureRoot).toEqual(raw.futureRoot);
  expect(fixed.blocks[0].futureBlock).toEqual(raw.blocks[0].futureBlock);expect(fixed.blocks[2]).toEqual(raw.blocks[2]);expect(fixed.blocks[5]).toEqual(raw.blocks[5]);
  expect(fixed.sourceImport.xml).toBe(raw.sourceImport.xml);expect(fixed.sourceImport.futureSource).toEqual(raw.sourceImport.futureSource);
  expect(fixed.sourceImport.stromscriptUppercaseV1.blocks.some((b:any)=>b.runs[0][0]==='Groß')).toBe(true);
  await page.locator('.tiptap').click();await page.keyboard.press('Control+z');
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('Groß');
  await page.keyboard.press('Control+Shift+z');await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  const again=await saved(page);expect(again.blocks.map((b:any)=>[b.id,b.role])).toEqual(fixed.blocks.map((b:any)=>[b.id,b.role]));
  const other=legacy();delete (other as any).sourceImport;other.blocks[2].runs=[["Anderer unveränderter Dialog.",false,false]];
  await load(page,'ANDERES.stromscript',JSON.stringify(other));const untouched=await saved(page);
  await page.getByRole('tab',{name:/ALTBESTAND/}).click();await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  await page.getByRole('tab',{name:/ANDERES/}).click();expect((await saved(page)).blocks).toEqual(untouched.blocks);
});
test('classified HTML paste uppercases headings only; unknown cast-like author text remains',async({page})=>{
  await ready(page);await page.locator('#quick-new').click();await page.locator('.tiptap').click();
  await page.evaluate(({scene,dialogue})=>{
    const data=new DataTransfer();data.setData('text/html',`<p data-kind="0">${scene}</p><p data-kind="2"><b>Mira</b></p><p data-kind="3"><i>${dialogue}</i></p><p data-kind="1">Cast: Dies ist eine Autorenzeile.</p>`);
    document.querySelector('.tiptap')!.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
  },{scene,dialogue});
  await expect(page.locator('.tiptap')).toContainText('MIRA');
  await expect(page.locator('.tiptap>p[data-kind="0"]').first()).toHaveText(upperScene);
  await expect(page.locator('.tiptap')).toContainText(dialogue);await expect(page.locator('.tiptap')).toContainText('Cast: Dies ist eine Autorenzeile.');
});
test('workspace migration maps expanded Unicode positions and a delayed file never rewrites another project',async({page})=>{
  await ready(page);const raw=legacy(),entryId=id(90),roleStart=raw.blocks[0].runs[0][0].length+2+1;
  await page.evaluate(async({raw,entryId,caret})=>{
    const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('keyval-store');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    const tx=db.transaction('keyval','readwrite');tx.objectStore('keyval').put({version:4,commit:'synthetic-before-import-correction',active:entryId,order:[entryId],documents:{[entryId]:{id:entryId,name:'GESPEICHERTER IMPORT',document:raw,selection:{anchor:caret,head:caret},view:{}}}},'stromscript-workspace-04');
    await new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();
  },{raw,entryId,caret:roleStart+4});
  await page.reload();await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  await expect.poll(()=>page.evaluate(()=>window.getSelection()?.anchorOffset)).toBe(5);
  expect((await saved(page)).blocks[1].role).toBe(id(20));
  await page.evaluate(()=>{const original=File.prototype.text;File.prototype.text=async function(){if(this.name==='VERZÖGERT.fdx')await new Promise<void>(resolve=>(window as any).releaseImport=resolve);return original.call(this);};});
  const delayed=`<FinalDraft><Content><Paragraph Type="Scene Heading"><Text>EXT. Zweites Projekt – Kurz vor Mitternacht</Text></Paragraph><Paragraph Type="Character"><Text>Jörn</Text></Paragraph><Paragraph Type="Dialogue"><Text>Verzögerter eigener Dialog.</Text></Paragraph></Content></FinalDraft>`;
  await page.locator('#file').setInputFiles({name:'VERZÖGERT.fdx',mimeType:'text/xml',buffer:Buffer.from(delayed)});
  await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseImport)).toBe('function');
  await page.locator('#quick-new').click();await page.locator('.tiptap').click();await page.keyboard.type('Anderes Projekt bleibt Unverändert.');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const tab=await page.getByRole('tab',{selected:true}).textContent(),before=await saved(page);
  await page.evaluate(()=>(window as any).releaseImport());await expect(page.getByRole('tab',{selected:true})).toContainText('VERZÖGERT');
  await expect(page.locator('.tiptap')).toContainText('JÖRN');await expect(page.locator('.tiptap')).toContainText('KURZ VOR MITTERNACHT');
  await page.getByRole('tab',{name:tab!,exact:true}).click();expect((await saved(page)).blocks).toEqual(before.blocks);
});
test('native file opening confirms read bytes and writes normalized imports only after explicit save',async({page})=>{
 const raw=legacy();
 await page.addInitScript(({raw,grant})=>{
  const w=window as any;w.nativeWrites=[];w.readDocument=raw;
  w.__TAURI__={core:{invoke:async(command:string,args:any,options:any)=>{
   if(command==='native_info')return{version:'SYNTHETIC',keepBackups:10};
   if(command==='native_open')return{path:'ALT.stromscript',grant,version:'sha256:'+'a'.repeat(64),text:JSON.stringify(w.readDocument)};
   if(command==='native_write'){
    const written=JSON.parse(new TextDecoder().decode(args));w.nativeWrites.push(written);w.readDocument=written;
    return{path:'ALT.stromscript',bytes:args.length,backup:null,version:'sha256:'+'b'.repeat(64),commit:options.headers['x-commit']};
   }
   throw Error('Unexpected synthetic native command '+command);
  }},window:{getCurrentWindow:()=>({onCloseRequested:async()=>()=>{},destroy:async()=>{}})}};
 },{raw,grant:id(99)});
 await ready(page);await page.locator('#quick-open').click();await page.locator('[data-action=native-open]').click();
 await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const entry=()=>page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('keyval-store');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const read=(key:string)=>new Promise<any>((resolve,reject)=>{const r=db.transaction('keyval').objectStore('keyval').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const manifest=await read('stromscript-workspace-04'),record=manifest.version===5?await read('stromscript-workspace-04:entry:'+manifest.active):manifest.documents[manifest.active];db.close();return record;
 });
 await expect.poll(async()=>(await entry()).savedDocument?.blocks[1].runs[0][0]).toBe('Groß');
 expect(await page.evaluate(()=>(window as any).nativeWrites.length)).toBe(0);
 const before=await entry();expect(before.document.blocks[1].runs[0][0]).toBe('GROSS');expect(before.changed).toBe(true);expect(before.file.path).toBe('ALT.stromscript');
 await page.keyboard.press('Control+s');await expect.poll(()=>page.evaluate(()=>(window as any).nativeWrites.length)).toBe(1);
 await expect.poll(async()=>(await entry()).savedDocument?.blocks[1].runs[0][0]).toBe('GROSS');
 const written=await page.evaluate(()=>(window as any).nativeWrites[0]);
 expect(written.blocks[1].role).toBe(id(20));expect(written.blocks[3].role).toBe(id(21));expect(written.project.final).toEqual(raw.project.final);
 expect(written.blocks[2]).toEqual(raw.blocks[2]);expect(written.sourceImport.xml).toBe(raw.sourceImport.xml);
});
