import {test,expect,type Page} from '@playwright/test';
import {selectLayoutProfile} from './helpers/menus';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const studio=JSON.parse(readFileSync('../shared/studio.json','utf8'));
const id=(n:number)=>`13401800-0000-4000-8000-${String(n).padStart(12,'0')}`;
function fixture(many=false){const names=many?Array.from({length:32},(_,i)=>'SYNTHETISCHE ROLLE '+String(i+1).padStart(2,'0')):['ZETA','ALPHA'];return {format:'stromscript',version:2,documentId:id(1000),future:{keep:true},blocks:[{id:id(1),kind:0,runs:[['INT. SYNTHETISCHES STUDIO - TAG',false,false]]},...names.flatMap((name,i)=>[{id:id(10+i*2),kind:2,role:id(100+i),runs:[[name,false,false]]},{id:id(11+i*2),kind:3,runs:[['Ein kurzer synthetischer Satz.',false,false]]}])],project:{roles:Object.fromEntries(names.map((name,i)=>[id(100+i),{name}]))}};}
async function open(page:Page,many=false){await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');if(process.env.STROM_EXPECTED_COMMIT)expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);const data=fixture(many);await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-CAST-ZEILE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.waitForFunction(()=>document.querySelector('#paper')?.getAttribute('data-pagination')==='ready');return data;}
async function view(page:Page){const menu=page.locator('header nav > details').filter({has:page.locator(':scope > summary').filter({hasText:/^Ansicht$/})});if(!await menu.evaluate((e:HTMLDetailsElement)=>e.open))await page.getByText('Ansicht',{exact:true}).click();}
async function align(page:Page,value:'left'|'right'){await view(page);await page.locator('#cast-alignment').focus();await page.locator('#cast-alignment').selectOption(value);await page.keyboard.press('Escape');await expect(page.locator('body')).toHaveAttribute('data-cast-alignment',value);await page.waitForFunction(()=>document.querySelector('#paper')?.getAttribute('data-pagination')==='ready');}
async function download(page:Page,command:string){const waiting=page.waitForEvent('download');await page.locator(command).evaluate((b:HTMLButtonElement)=>b.click());const file=await waiting,chunks:Buffer[]=[];for await(const chunk of(await file.createReadStream())!)chunks.push(chunk);return Buffer.concat(chunks);}
function readPDF(path:string,bytes:Buffer){writeFileSync(path,bytes);return JSON.parse(execFileSync('python',['-c',`import fitz,sys,json
p=fitz.open(sys.argv[1]);out=[]
for i,page in enumerate(p):
 for b in page.get_text('dict')['blocks']:
  for line in b.get('lines',[]):
   spans=line['spans'];out.append({'page':i,'text':''.join(s['text'] for s in spans),'box':line['bbox'],'spans':spans})
print(json.dumps(out))`,path],{encoding:'utf8'}));}

test('CAST has normal weight, one real script-line gap and shared project alignment in both profiles and independently read PDFs',async({page},info)=>{
 const original=await open(page);const cast=page.locator('.scene-cast').first();await expect(cast).toHaveText('CAST: ZETA, ALPHA');await expect(cast.locator('.cast-legend')).toHaveCSS('font-weight','400');await expect(cast).toHaveCSS('color','rgb(0, 0, 204)');await expect(cast).toHaveCSS('text-align','left');
 for(const profile of ['classic','compact'] as const){await selectLayoutProfile(page,profile);for(const alignment of ['left','right'] as const){await align(page,alignment);await expect(cast).toHaveCSS('text-align',alignment);await expect(cast).toHaveCSS('margin-top','16px');
  const rows=readPDF(info.outputPath(profile+'-'+alignment+'.pdf'),await download(page,'#pdf'));const castRows=rows.filter((line:any)=>line.spans.some((s:any)=>s.color===204));expect(castRows).toHaveLength(1);expect(castRows[0].text).toBe('CAST: ZETA, ALPHA');expect(castRows[0].spans.every((s:any)=>s.size===12&&!/Bold/i.test(s.font))).toBe(true);
  const geometry=studio.profiles[profile==='compact'?1:0],edge=alignment==='left'?geometry.left*72/25.4:(210-geometry.right)*72/25.4;expect(Math.abs(castRows[0].box[alignment==='left'?0:2]-edge)).toBeLessThan(.2);
  const scene=rows.find((line:any)=>line.text==='INT. SYNTHETISCHES STUDIO - TAG');expect(scene).toBeTruthy();expect(scene.page).toBe(castRows[0].page);if(profile==='classic')expect(Math.abs(castRows[0].spans[0].origin[1]-scene.spans[0].origin[1]-24)).toBeLessThan(.1);
 }}
 const native=JSON.parse((await download(page,'#download-copy')).toString());expect(native.project.layout.castAlignment).toBe('right');expect(native.blocks.map((b:any)=>[b.id,b.kind,b.runs])).toEqual(original.blocks.map(b=>[b.id,b.kind,b.runs]));expect(native.future).toEqual({keep:true});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await expect(cast).toHaveCSS('text-align','right');await expect(page.locator('body')).toHaveAttribute('data-profile','compact');await page.screenshot({path:info.outputPath('cast-right-compact.png')});
 await page.emulateMedia({media:'print'});await expect(cast).toHaveCSS('text-align','right');await expect(cast).toHaveCSS('margin-top','16px');await page.emulateMedia({media:'screen'});
});

test('long CAST lists wrap, heading stays with CAST, overview refreshes and monochrome remains respected',async({page},info)=>{
 const original=await open(page,true);await align(page,'right');const cast=page.locator('.scene-cast').first();const bounds=await cast.boundingBox();expect(bounds!.height).toBeGreaterThan(32);
 const rows=readPDF(info.outputPath('cast-long.pdf'),await download(page,'#pdf'));const castRows=rows.filter((line:any)=>line.spans.some((s:any)=>s.color===204));expect(castRows.length).toBeGreaterThan(2);expect(castRows.map((r:any)=>r.text).join(' ')).toContain('SYNTHETISCHE ROLLE 32');const heading=rows.find((line:any)=>line.text==='INT. SYNTHETISCHES STUDIO - TAG');expect(castRows[0].page).toBe(heading.page);
 for(const line of castRows)expect(Math.abs(line.box[2]-(210-studio.profiles[0].right)*72/25.4)).toBeLessThan(.2);
 await page.locator('#page-overview-toggle').click();await expect(page.locator('.page-overview canvas').first()).toBeVisible();await page.locator('#page-overview-toggle').click();await align(page,'left');await page.locator('#page-overview-toggle').click();await expect(page.locator('.page-overview canvas').first()).toBeVisible();await page.locator('#page-overview-toggle').click();
 await view(page);await page.locator('#format-colors').click();const colors=page.getByRole('dialog',{name:'Formatfarben',exact:true});await colors.getByRole('radio',{name:'Monochrom',exact:true}).check();await colors.getByRole('button',{name:'Schließen',exact:true}).click();await expect(cast).toHaveCSS('color','rgb(0, 0, 0)');const monochrome=readPDF(info.outputPath('cast-monochrome.pdf'),await download(page,'#pdf'));expect(monochrome.flatMap((r:any)=>r.spans).every((s:any)=>s.color===0)).toBe(true);
 const saved=JSON.parse((await download(page,'#download-copy')).toString());expect(saved.blocks.map((b:any)=>b.id)).toEqual(original.blocks.map(b=>b.id));await page.screenshot({path:info.outputPath('cast-long-monochrome.png')});
});

test('redundant toolbar button is gone while the menu and real Ctrl+Enter function remain',async({page})=>{
 await open(page);await expect(page.locator('.toolbar-commands #insert-direction')).toHaveCount(0);await page.getByText('Bearbeiten',{exact:true}).click();await expect(page.locator('#insert-direction')).toHaveCount(0);await page.keyboard.press('Escape');
 await page.locator('.tiptap').evaluate((e:any)=>{e.editor.commands.setTextSelection(e.editor.state.doc.content.size-1);e.editor.view.focus();});await page.keyboard.press('Control+Enter');await expect(page.locator('#kind')).toHaveValue('4');await page.keyboard.type('leise');await page.keyboard.press('Enter');await expect(page.locator('#kind')).toHaveValue('3');await page.keyboard.type('Weitergesprochen.');await expect(page.locator('.tiptap p[data-kind="3"]').last()).toContainText('Weitergesprochen.');
});
