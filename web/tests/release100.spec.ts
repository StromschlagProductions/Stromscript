import {test,expect,type Page} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import history from '../src/release-history.json' with {type:'json'};

/** V1.0 · B42/B43/B44/I47. Synthetic scripts, names and places only. */
test.describe.configure({timeout:120_000});
const url='./';
async function start(page:Page){
 await page.addInitScript(()=>localStorage.setItem('stromscript-show-intro','false'));
 await page.goto(url);await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT)expect((await(await page.request.get('build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
}
const panel=(page:Page)=>page.locator('#workspace-start');
const guest=(page:Page)=>expect(panel(page).getByRole('heading',{name:'STROMSCRIPT ist schon in einem anderen Fenster geöffnet'})).toBeVisible();
const here=(page:Page)=>panel(page).getByRole('button',{name:'Hier weiterarbeiten',exact:true});
async function write(page:Page,text:string){await page.locator('.tiptap p').last().click();await page.keyboard.press('Control+End');await page.keyboard.type(text);}
async function shot(page:Page,name:string){const dir=process.env.STROM_POST_SHOTS;if(dir){mkdirSync(dir,{recursive:true});await page.screenshot({path:join(dir,test.info().project.name+'-100-'+name+'.png')});}}
const uuid=(n:number)=>`60000000-0000-4000-8000-${String(n).padStart(12,'0')}`,roles=['MIRA','TOM'];
const load=async(page:Page,name:string,blocks:any[])=>{await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'stromscript',version:1,blocks:blocks.map(([kind,text,extra],i)=>({id:uuid(i),kind,...(kind===2?{role:uuid(900000+roles.indexOf(text))}:{}),runs:text?[[text,false,false]]:[],...extra}))}))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');};
const lines=(page:Page)=>page.locator('.tiptap').evaluate(root=>[...root.querySelectorAll('p')].map(p=>{const range=document.createRange(),walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),out:string[]=[];let last=-1e9,node:any;while(node=walk.nextNode())for(let i=0;i<node.length;i++){range.setStart(node,i);range.setEnd(node,i+1);const r=range.getClientRects()[0];if(r?.width&&r.top>last+4){out.push('');last=r.top;}if(out.length)out[out.length-1]+=node.data[i];}return out.map(l=>l.trim());}));
async function pdfLines(page:Page){
 const wait=page.waitForEvent('download');await page.locator('#pdf').evaluate((b:HTMLButtonElement)=>b.click());const chunks:Buffer[]=[];for await(const c of(await(await wait).createReadStream())!)chunks.push(c);
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs'),doc=await pdfjs.getDocument({data:new Uint8Array(Buffer.concat(chunks)),verbosity:0}).promise,out:string[]=[];
 for(let n=1;n<=doc.numPages;n++){const rows=new Map<number,string>();for(const i of(await(await doc.getPage(n)).getTextContent()).items as any[])if(i.str){const y=Math.round(i.transform[5]);rows.set(y,(rows.get(y)??'')+i.str);}out.push(...[...rows.values()].map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean));}
 const pages=doc.numPages;await doc.destroy();return {out,pages};
}

test('B42: only one window writes; the other takes over after a confirmed save and nothing is lost',async({page,context})=>{
 page.on('dialog',d=>d.accept());await start(page);await panel(page).getByRole('button',{name:'Neues Skript',exact:true}).click();await expect(panel(page)).toBeHidden();
 await write(page,'INT. ERSTES FENSTER');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await expect(page.locator('#sync-status')).toHaveText('◷ Nur lokal gesichert');
 const second=await context.newPage();second.on('dialog',d=>d.accept());await start(second);await guest(second);await shot(second,'zweites-fenster');
 await expect(second.locator('#quick-new')).toBeDisabled();await expect(second.locator('#quick-open')).toBeDisabled();await expect(second.locator('#document-tabs')).toHaveText('');
 // Changing the view of the guest never blocks the writing window.
 await second.locator('#workshop-section-7').click();await expect(second.getByRole('button',{name:'+ Sammlung',exact:true})).toBeEnabled();await second.locator('#workshop-section-0').click();
 // The last words are typed immediately before the change of windows.
 await write(page,' LETZTES WORT');await here(second).click();await expect(second.locator('.tiptap')).toContainText('ERSTES FENSTER LETZTES WORT');await guest(page);
 await write(second,' ZWEITES');await expect(second.locator('#status')).toHaveText('Lokal gespeichert');
 // A reload keeps the script in the window that was writing.
 await second.reload();await expect(second.locator('#status')).toHaveText('Lokal bereit');await expect(second.locator('.tiptap')).toContainText('LETZTES WORT ZWEITES');await expect(panel(second)).toBeHidden();await guest(page);
 // Closing the writing window hands the script over by itself.
 await second.close();await expect(page.locator('.tiptap')).toContainText('LETZTES WORT ZWEITES',{timeout:15000});await expect(panel(page)).toBeHidden();
 await write(page,' ENDE');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
});

test('B42: an empty window gives way at once, as when the installed app starts beside an open tab',async({page,context})=>{
 await start(page);await expect(panel(page)).toContainText('Kein Skript geöffnet');
 const app=await context.newPage();app.on('dialog',d=>d.accept());await start(app);await expect(panel(app)).toContainText('Kein Skript geöffnet');await expect(app.locator('#quick-new')).toBeEnabled();await guest(page);
 await load(app,'IN DER APP',[[0,'INT. APP - TAG'],[2,'MIRA'],[3,'Hier geht es weiter.']]);await expect(page.locator('#quick-new')).toBeDisabled();
});

test('B42: without window coordination a second version is kept as a local backup instead of blocking',async({page,context})=>{
 await context.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));
 page.on('dialog',d=>d.accept());await start(page);await panel(page).getByRole('button',{name:'Neues Skript',exact:true}).click();await write(page,'INT. GEMEINSAM');await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const second=await context.newPage();second.on('dialog',d=>d.accept());await start(second);await write(second,' FASSUNG B');await expect(second.locator('#status')).toHaveText('Lokal gespeichert');
 await write(page,' FASSUNG A');await expect(panel(page)).toContainText('Deine Fassung aus diesem Fenster ist nicht verloren');
 await here(page).click();await expect(page.locator('.tiptap')).toContainText('GEMEINSAM FASSUNG B');
 await page.locator('#local-backups').evaluate((b:HTMLButtonElement)=>b.click());await expect(page.locator('dialog[open]')).toContainText('Aus gleichzeitig geöffnetem Fenster');
});

test('B43: writing tools never change a script that is out of sight',async({page})=>{
 await start(page);await load(page,'WERKZEUGE',[[0,'INT. PROBERAUM - TAG'],[2,'MIRA'],[3,'Bleib genau so.']]);await page.locator('.tiptap p').nth(2).click({clickCount:3});
 const before=await page.locator('.tiptap').evaluate((el:any)=>JSON.stringify(el.editor.getJSON()));
 for(const area of [1,4,5,6]){await page.locator('#workshop-section-'+area).click();for(const id of ['quick-bold','quick-italic','quick-underline','quick-align-center','kind'])await expect(page.locator('#'+id),`${id} in ${area}`).toBeDisabled();
  await page.locator('#quick-bold').evaluate((b:HTMLButtonElement)=>b.click());await expect(page.locator('#quick-save')).toBeEnabled();}
 expect(await page.locator('.tiptap').evaluate((el:any)=>JSON.stringify(el.editor.getJSON()))).toBe(before);
 await page.locator('#workshop-section-0').click();await expect(page.locator('#quick-bold')).toBeEnabled();await page.locator('.tiptap p').nth(2).click({clickCount:3});await page.locator('#quick-bold').click();await expect(page.locator('.tiptap p').nth(2).locator('strong')).toHaveText('Bleib genau so.');
});

test('B44: editor and PDF end every line at the same word, also at full width, dashes and brackets',async({page})=>{
 await start(page);
 // Dialogue holds 36 characters, a direction 27 including both brackets.
 const full='Genau sechsunddreißig Zeichen stehen',dash='Wir nehmen den alten Leuchtturm-Aufzug nach oben.',direction='leise, dann ganz schnelles';
 expect(full).toHaveLength(36);expect(direction).toHaveLength(26);
 const blocks:any[]=[[0,'INT. PROBERAUM - TAG']];for(let i=0;i<40;i++)blocks.push([2,i%2?'MIRA':'TOM'],[4,direction],[3,`${full} hier und dann weiter. `],[2,'MIRA'],[3,dash]);
 await load(page,'UMBRUCH',blocks);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
 const pages=Number(await page.locator('#paper').getAttribute('data-pages')),pdf=await pdfLines(page);expect(pdf.pages).toBe(pages);
 await page.locator('#view-mode').click();const shown=await lines(page);expect(shown[3][0]).toBe(full);expect(shown[5]).toEqual(['Wir nehmen den alten Leuchtturm-','Aufzug nach oben.']);
 expect(pdf.out).toContain(full);expect(pdf.out).toContain('Wir nehmen den alten Leuchtturm-');expect(pdf.out).not.toContain(')');
 expect(pdf.out.filter(l=>l==='hier und dann weiter.')).toHaveLength(40);
});

test('I47: start view offers recent projects; phone uses the full width; small controls are aligned',async({page})=>{
 await start(page);await expect(panel(page)).toContainText('Kein Skript geöffnet');await load(page,'LETZTES PROJEKT',[[0,'INT. KAI - NACHT'],[2,'MIRA'],[3,'Los.'],[0,'EXT. KAI - TAG'],[2,'MIRA'],[3,'Weiter.']]);
 await page.locator('#workshop-section-1').click();const button=page.getByRole('button',{name:/umbenennen/i}).first(),[b,s]=[(await button.boundingBox())!,(await button.locator('svg').boundingBox())!];
 expect(Math.abs(b.x+b.width/2-s.x-s.width/2)).toBeLessThanOrEqual(1);expect(Math.abs(b.y+b.height/2-s.y-s.height/2)).toBeLessThanOrEqual(1);
 for(const area of [4,5]){await page.locator('#workshop-section-'+area).click();const [frame,title]=[(await page.locator('#workshop-content .workspace-dialog').boundingBox())!,(await page.locator('#workshop-content h2').first().boundingBox())!];expect(title.x-frame.x).toBeGreaterThanOrEqual(12);}
 await page.locator('#workshop-section-4').click();await shot(page,'castingtexte');expect(await page.locator('#workshop-content summary').first().evaluate(el=>getComputedStyle(el,'::before').content)).toContain('▸');await expect(page.locator('#workshop-content')).toContainText('2 Takes');
 await page.locator('#workshop-section-0').click();await page.setViewportSize({width:390,height:844});await expect.poll(()=>page.locator('main').evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(380);
 await page.locator('#navigator-toggle').click();await expect(page.locator('#scenes button')).toHaveCount(2);await page.locator('#scenes button').nth(1).click();await expect(page.locator('aside')).toHaveAttribute('aria-hidden','true');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await shot(page,'handy');
 await page.setViewportSize({width:1280,height:800});await page.locator('.document-tab button').last().click();const ask=page.getByRole('dialog',{name:'Änderungen speichern'});if(await ask.count())await ask.getByRole('button',{name:'Verwerfen',exact:true}).click();
 const recent=panel(page).getByRole('button',{name:/LETZTES PROJEKT/});await expect(recent).toBeVisible();await shot(page,'start');await recent.click();await expect(page.locator('.tiptap')).toContainText('INT. KAI');
});

test('V1.0: the product names one version everywhere',async({page})=>{
 await start(page);await page.locator('header nav > details > summary',{hasText:'Hilfe'}).click();await page.getByRole('button',{name:'Was ist neu?',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Was ist neu?'});await expect(dialog).toContainText('Geladene Programmfassung: '+history[0].version);await expect(dialog.locator('article h3').first()).toContainText(history[0].version+' · '+history[0].date);await expect(dialog).toContainText('V1.0 · 2026-12-25');
});
