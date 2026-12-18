import {browseToAuthorParagraph} from './helpers/author-scroll';
import {test,expect} from './helpers/platform-test';
import {mkdtempSync,writeFileSync,readFileSync,existsSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const id=(n:number)=>`a3000000-0000-4000-8000-${String(n).padStart(12,'0')}`;

test('K2/K3 actual Windows file, repeated restart and real speaker PDFs keep role ownership and authored text',async({page,nativeApp},info)=>{
 test.skip(!nativeApp,'Actual Windows package required; browser/Drive contracts are checked separately');
 let app=nativeApp!;
 try {
 const root=mkdtempSync(join(process.env.RUNNER_TEMP??tmpdir(),'audit33-file-')),file=join(root,'AUDIT33.stromscript');
 const original={format:'stromscript',version:2,documentId:id(80),sourceImport:{format:'fadein',xml:'<synthetic/>',future:{keep:true}},speakers:{[id(20)]:'Stimme A',[id(21)]:'Stimme B'},project:{roles:{[id(20)]:{name:'Groß'},[id(21)]:{name:'Gross'}}},blocks:[{id:id(1),kind:0,runs:[['INT. Prüfraum – Tag',false,false]]},{id:id(2),kind:2,role:id(20),runs:[['Groß',false,false]]},{id:id(3),kind:3,runs:[['Erster Dialog.',false,false]]},{id:id(4),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]},{id:id(5),kind:3,runs:[['Zweiter Dialog.',false,false]]}]};
 writeFileSync(file,JSON.stringify(original));const initialFile=readFileSync(file,'utf8');
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 nativeApp!.dialogs([file]);await page.locator('#quick-open').click();await page.locator('[data-action=native-open]').click();
 await expect(page.locator('.tiptap>p[data-kind="2"]').nth(1)).toHaveText('GROSS (TELEFON)');
 const role=()=>page.locator('.tiptap').evaluate(el=>{const out:string[]=[];(el as any).editor.state.doc.forEach((n:any)=>{if(n.attrs.kind===2)out.push(n.attrs.role);});return out;});
 const p=page.locator('.tiptap>p[data-kind="2"]').nth(1);const point=(await browseToAuthorParagraph(page,p)).point;await page.mouse.click(point.x,point.y);await page.keyboard.press('End');await page.keyboard.type('X');await page.keyboard.press('Backspace');expect(await role()).toEqual([id(20),id(21)]);
 for(let i=0;i<' (TELEFON)'.length;i++)await page.keyboard.press('Backspace');await page.keyboard.press('Escape');expect(await role()).toEqual([id(20),id(21)]);
 await page.locator('.tiptap>p').last().click();await page.keyboard.press('End');await page.keyboard.press('Enter');await page.keyboard.press('Control+1');await page.keyboard.type('INT. Küche – Abend');await page.keyboard.press('Escape');
 expect(readFileSync(file,'utf8')).toBe(initialFile);
 await page.keyboard.press('Control+s');await expect(page.locator('#native-target')).toHaveAttribute('data-state','saved');
 const saved=readFileSync(file,'utf8'),written=JSON.parse(saved),mtime=statSync(file).mtimeMs;
 expect(written.blocks.some((b:any)=>b.runs.some((r:any)=>r[0]==='INT. Küche – Abend'))).toBe(true);expect(written.speakers[id(21)]).toBe('Stimme B');expect(written.sourceImport.future).toEqual({keep:true});
 for(let i=0;i<2;i++){
  app=await app.restart();page=app.page;await expect(page.locator('#status')).toHaveText(/Lokal/,{timeout:60000});await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
  await expect(page.locator('.tiptap')).toContainText('INT. Küche – Abend');expect(await role()).toEqual([id(20),id(21)]);expect(readFileSync(file,'utf8')).toBe(saved);expect(statSync(file).mtimeMs).toBe(mtime);
 }
  await page.locator('#workshop-section-5').click();await page.getByLabel('Bericht',{exact:true}).selectOption('Sprecher');
  for(const speaker of ['A','B']){
   const path=info.outputPath(`native-speaker-${speaker}.pdf`);app.dialogs([path]);await page.locator('#workshop-content tr').filter({hasText:`Stimme ${speaker}`}).getByRole('button',{name:'Sprecherskript PDF',exact:true}).click();
   await expect.poll(()=>existsSync(path)).toBe(true);const check=spawnSync(process.env.PYTHON??'python',['../ci/audit33/check-pdf.py',path,speaker],{encoding:'utf8'});expect(check.status,check.stdout+check.stderr).toBe(0);
  }
 }finally{await app.stop();}
});
