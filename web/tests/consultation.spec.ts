import {test,expect,type Page} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {PDFDocument} from 'pdf-lib';
const id=(n:number)=>`03100000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const sample=JSON.parse(readFileSync('../shared/fixtures/feedback-v1.json','utf8'));
const fixture=()=>({format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:'WURZEL'},blocks:[{id:id(70),kind:3,runs:[['SYNTHETISCHER SCHREIBTEXT. Heute ist alles richtig.',true,false]]}],project:{futureProject:{keep:'PROJEKT'},forgePlan:{targetSeconds:3600,futurePlan:17},ideas:[
 {id:id(1),text:'Mara hört am Leuchtturm ein Signal.',futureIdea:{keep:3},plan:{at:.2}},
 {id:id(2),text:'Klang: Eine alte Tonaufnahme.',category:'klang'},
 {id:id(3),text:'Frage: Wer hat das Licht gesehen?'},
 {id:id(4),text:'Eine zweite, mehrzeilige Idee.\nEine weitere Zeile.'}
]}});
async function project(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().attrs.native.project);}
async function body(page:Page){return page.locator('.tiptap').evaluate((el:any)=>el.editor.getJSON().content);}
const dialog=(page:Page,name:string)=>page.getByRole('dialog',{name,exact:true});
async function forge(page:Page){await page.locator('#workshop-section-6').click();await page.locator('#forge-view-ideas').click();await expect(page.locator('.forge-ideas .ideas-doc')).toBeVisible();}
async function start(page:Page,doc:any=fixture(),clipboard:'stub'|'deny'='stub'){
 await page.addInitScript(({clipboard})=>{
  localStorage.setItem('stromscript-workshop-open','true');localStorage.setItem('stromscript-forge-view','ideas');
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async(value:string)=>{if(clipboard==='deny')throw Error('SYNTHETISCHE SPERRE');(window as any).consultationClipboard=value;}}});
 },{clipboard});
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 if(process.env.STROM_EXPECTED_COMMIT){expect(await page.evaluate(async()=>(await(await fetch('build-info.json')).json()).sourceCommit)).toBe(process.env.STROM_EXPECTED_COMMIT);}
 if(process.env.STROM_CONSULTATION_BUILT==='1'||process.env.STROM_CONSULTATION_PUBLIC)await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE-BERATUNG.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await forge(page);
}
async function create(page:Page,task='George & Steven fragen …'){
 await page.getByRole('button',{name:task,exact:true}).click();const d=dialog(page,'George & Steven fragen');
 await d.getByLabel('Idee 1 für Auftrag auswählen',{exact:true}).check();await d.getByLabel('Idee 2 für Auftrag auswählen',{exact:true}).check();
 await d.getByRole('button',{name:'Prompt kopieren',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText(/lokal gespeichert/);
 const data=await project(page);return data.ideaConsultation.requests.at(-1);
}
async function importAnswer(page:Page,request:any,source='Synthetische KI A',data:any=sample,fenced=true){
 const builder=dialog(page,'George & Steven fragen');if(await builder.count())await builder.getByRole('button',{name:'Antwort zu diesem Auftrag mitbringen …',exact:true}).click();
 else await dialog(page,'Notizen von George & Steven').getByRole('button',{name:'Antwort mitbringen …',exact:true}).click();
 const input=dialog(page,'Antwort mitbringen');await input.getByLabel('Auftrag',{exact:true}).selectOption(request.id);await input.getByLabel('Quelle (optional)',{exact:true}).fill(source);
 const answer=JSON.stringify({...data,request_id:request.id});const raw=fenced?'SYNTHETISCHER VORSPANN\n```json\n'+answer+'\n```\nSYNTHETISCHER NACHTRAG':answer;
 await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(raw);await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();
 await expect(dialog(page,'Notizen von George & Steven')).toBeVisible();return raw;
}
async function download(page:Page,selector:string){const pending=page.waitForEvent('download');await page.locator(selector).evaluate((b:HTMLButtonElement)=>b.click());const file=await pending,parts=[];for await(const p of (await file.createReadStream())!)parts.push(p);return Buffer.concat(parts);}

test('consultation selection: individual, shift range, all/clear, keyboard and preserved editing/reorder in both hosts',async({page})=>{
 await start(page);const before=await body(page);const root=page.locator('.forge-ideas .ideas');
 await root.getByRole('button',{name:'Auswählen',exact:true}).click();await root.getByLabel('Idee 1 auswählen',{exact:true}).click();await root.getByLabel('Idee 4 auswählen',{exact:true}).click({modifiers:['Shift']});
 await expect(root.locator('.idea-choice input:checked')).toHaveCount(4);await root.getByRole('button',{name:'Auswahl aufheben',exact:true}).click();await expect(root.locator('.idea-choice input:checked')).toHaveCount(0);
 await root.getByLabel('Idee 2 auswählen',{exact:true}).focus();await page.keyboard.press('Space');await expect(root.locator('.idea-choice input:checked')).toHaveCount(1);
 // Keep mode active while moving: stable IDs keep the selection, ordinal
 // accessible names must follow the actual new pool order in both directions.
 await root.locator(`.idea[data-idea-id="${id(2)}"] .idea-text`).click();await page.keyboard.press('End');await page.keyboard.press('Alt+ArrowUp');
 await expect.poll(async()=>(await project(page)).ideas[0].id).toBe(id(2));
 const names=()=>root.locator('.idea-choice input').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('aria-label')));
 await expect.poll(names).toEqual([1,2,3,4].map(n=>`Idee ${n} auswählen`));expect(await root.locator('.idea-choice input:checked').getAttribute('data-idea-choice')).toBe(id(2));
 await page.keyboard.press('Alt+ArrowDown');await expect.poll(async()=>(await project(page)).ideas.map((e:any)=>e.id)).toEqual(fixture().project.ideas.map(e=>e.id));await expect.poll(names).toEqual([1,2,3,4].map(n=>`Idee ${n} auswählen`));
 await root.getByRole('button',{name:'Alle auswählen',exact:true}).click();await expect(root.locator('.idea-choice input:checked')).toHaveCount(4);
 await root.getByRole('button',{name:'Fertig',exact:true}).click();await expect(root.locator('.idea-choice')).toHaveCount(0);
 const second=root.locator(`.idea[data-idea-id="${id(2)}"] .idea-text`);await second.click();await page.keyboard.press('End');await page.keyboard.type(' BEARBEITET');await page.keyboard.press('Alt+ArrowUp');
 await expect.poll(async()=>(await project(page)).ideas[0].id).toBe(id(2));expect((await project(page)).ideas[0].text).toContain('BEARBEITET');expect(await body(page)).toEqual(before);
 await page.locator('#workshop-section-0').click();await page.locator('#side-tab-plan').click();const side=page.locator('#plan-panel .ideas');await expect(side).toBeVisible();await side.getByRole('button',{name:'Auswählen',exact:true}).click();await side.getByRole('button',{name:'Auswahl aufheben',exact:true}).click();await side.getByRole('button',{name:'Auswahl besprechen …',exact:true}).click();
 const d=dialog(page,'George & Steven fragen');await expect(d.getByRole('button',{name:'Prompt kopieren',exact:true})).toBeDisabled();await expect(d).toContainText('Ohne Auswahl wird niemals der ganze Pool übergeben');
});
test('consultation prompts: all tasks, own question, explicit model and edited preview with manual clipboard fallback',async({page})=>{
 await start(page,fixture(),'deny');
 for(const [label,value]of [['Ideen besprechen','discuss'],['Weiterdenken','develop'],['Aufbau prüfen','structure']]){
  await page.getByRole('button',{name:label,exact:true}).click();const d=dialog(page,'George & Steven fragen');await expect(d.getByLabel('Aufgabe',{exact:true})).toHaveValue(value);await d.getByRole('button',{name:'Schließen',exact:true}).click();
 }
 await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();const d=dialog(page,'George & Steven fragen');await expect(d.getByRole('button',{name:'Prompt kopieren',exact:true})).toBeDisabled();
 await d.getByLabel('Idee 2 für Auftrag auswählen',{exact:true}).check();await d.getByLabel('Idee 1 für Auftrag auswählen',{exact:true}).check();await d.getByLabel('Aufgabe',{exact:true}).selectOption('question');await d.getByLabel('Eigene Frage',{exact:true}).fill('Welche Fragen bleiben offen?');await d.getByLabel('Erzählmodell',{exact:true}).selectOption('hero');await d.getByLabel('Antwortumfang',{exact:true}).selectOption('short');
 const preview=d.getByLabel('Vollständige bearbeitbare Prompt-Vorschau',{exact:true});let prompt=await preview.inputValue();expect(prompt).toContain('Christopher Vogler');expect(prompt.indexOf(fixture().project.ideas[0].text)).toBeLessThan(prompt.indexOf(fixture().project.ideas[1].text));expect(prompt).toContain('100–180');
 await preview.fill(prompt+'\nEIGENE PRÄZISIERUNG');await d.getByLabel('Antwortumfang',{exact:true}).selectOption('long');await expect(preview).toHaveValue(prompt+'\nEIGENE PRÄZISIERUNG');await expect(d.getByRole('button',{name:'Prompt kopieren',exact:true})).toBeDisabled();
 await d.getByRole('button',{name:'Vorschau neu erstellen (manuelle Änderungen ersetzen)',exact:true}).click();prompt=await preview.inputValue();expect(prompt).toContain('500–800');await preview.fill(prompt+'\nLETZTE EIGENE FRAGE');await d.getByRole('button',{name:'Prompt kopieren',exact:true}).click();await expect(d.locator('.consultation-status')).toContainText('Strg+C');
 const stored=(await project(page)).ideaConsultation.requests[0];expect(stored.prompt).toBe(prompt+'\nLETZTE EIGENE FRAGE');expect(stored.snapshot.map((s:any)=>s.id)).toEqual([id(1),id(2)]);expect(stored.snapshot[0].extra.futureIdea).toEqual({keep:3});expect(stored.task).toBe('question');expect(stored.model.id).toBe('hero');
});
test('consultation notebook: full safe prose and raw input, deliberate revision/comment/add, atomic undo and redo',async({page},info)=>{
 await start(page);const originalBody=await body(page);const r=await create(page);const raw=await importAnswer(page,r);const book=dialog(page,'Notizen von George & Steven');
 await expect.poll(()=>book.locator('.story-portraits img').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(190);expect(await book.locator('label').first().evaluate(el=>getComputedStyle(el).color)).toBe('rgb(38, 44, 49)');
 await expect(book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true})).toBeDisabled();await expect(book.locator('.consultation-prose')).toContainText(sample.consultation.George);await expect(book.locator('.consultation-prose img')).toHaveCount(0);await book.getByText('Vollständige Originalantwort und Begleittext',{exact:true}).click();await expect(book.getByLabel('Originalantwort',{exact:true})).toHaveValue(raw);
 await book.getByLabel('Synthetische KI A · S_revise auswählen',{exact:true}).check();await book.getByLabel('Synthetische KI A · S_comment auswählen',{exact:true}).check();await book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true}).check();await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(book.locator('.consultation-status')).toContainText('lokal gespeichert');
 const data=await project(page);expect(data.ideas).toHaveLength(5);expect(data.ideas[0]).toMatchObject({id:id(1),text:sample.suggestions[1].text,futureIdea:{keep:3},plan:{at:.2}});expect(data.ideas[1].text).toBe(fixture().project.ideas[1].text);expect(JSON.stringify(data.ideas[1])).toContain('Quellenlage ungesichert');expect(data.ideaConsultation.requests[0].replies[0].raw).toBe(raw);expect(Object.keys(data.ideaConsultation.requests[0].replies[0].applied)).toHaveLength(3);expect(await body(page)).toEqual(originalBody);
 await book.getByRole('button',{name:'Rückgängig',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas.map((e:any)=>e.text)).toEqual(fixture().project.ideas.map(e=>e.text));expect((await project(page)).ideaConsultation.requests[0].replies[0].applied).toEqual({});
 await book.getByRole('button',{name:'Wiederholen',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas.length).toBe(5);await expect(book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true})).toBeDisabled();
 await page.screenshot({path:info.outputPath('notizbuch-gross.png')});await page.setViewportSize({width:420,height:800});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await book.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(250, 247, 237)');expect(await book.locator('.consultation-prose').evaluate(el=>getComputedStyle(el).overflowY)).toBe('visible');await page.screenshot({path:info.outputPath('notizbuch-schmal.png')});
});
test('consultation conflicts: authors newer text survives; normal apply is atomic and explicit alternative is safe',async({page})=>{
 await start(page);const r=await create(page);await dialog(page,'George & Steven fragen').getByRole('button',{name:'Schließen',exact:true}).click();
 await page.locator(`.idea[data-idea-id="${id(1)}"] .idea-text`).click();await page.keyboard.press('End');await page.keyboard.type(' NEUER AUTORENTEXT');
 await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();await dialog(page,'George & Steven fragen').getByRole('button',{name:'Antwort mitbringen …',exact:true}).click();
 const input=dialog(page,'Antwort mitbringen');await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(JSON.stringify({...sample,request_id:r.id}));await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();
 const book=dialog(page,'Notizen von George & Steven');await expect(book).toContainText('Ausgangsidee inzwischen bearbeitet');const card=book.locator('.consultation-suggestion').filter({hasText:'Alternativfassung'});await card.getByRole('checkbox').check();await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(book.locator('.consultation-status')).toContainText('Ausgangsidee');expect((await project(page)).ideas).toHaveLength(4);
 await card.getByLabel('Übernahmeart',{exact:true}).selectOption('alternative');await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas.length).toBe(5);const after=(await project(page)).ideas;expect(after[0].text).toContain('NEUER AUTORENTEXT');expect(after.at(-1).text).toBe(sample.suggestions[1].text);
});
test('consultation replies: wrong/ambiguous data, multiple sources, duplicate detection and editable source',async({page})=>{
 await start(page);const r=await create(page);await dialog(page,'George & Steven fragen').getByRole('button',{name:'Antwort zu diesem Auftrag mitbringen …',exact:true}).click();let input=dialog(page,'Antwort mitbringen');await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(JSON.stringify(sample));await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();await expect(input.locator('.consultation-status')).toContainText('anderen Auftrag');expect((await project(page)).ideaConsultation.requests[0].replies).toHaveLength(0);
 const good=JSON.stringify({...sample,request_id:r.id});await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill('```json\n'+good+'\n```\n```json\n'+good+'\n```');await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();await expect(input.locator('.consultation-status')).toContainText('Mehrere');
 await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(good);await input.getByLabel('Quelle (optional)',{exact:true}).fill('Quelle A');await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();let book=dialog(page,'Notizen von George & Steven');
 const variant=structuredClone(sample);variant.consultation.Steven+=' ANDERE ANTWORT';variant.suggestions[0].text+=' ANDERE RICHTUNG';await importAnswer(page,r,'Quelle B',variant,false);book=dialog(page,'Notizen von George & Steven');await book.getByLabel('Antwort anzeigen',{exact:true}).selectOption('all');await expect(book.locator('.consultation-answer')).toHaveCount(2);
 await book.getByLabel('Quelle A · S_add auswählen',{exact:true}).check();await book.getByLabel('Quelle B · S_add auswählen',{exact:true}).check();await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas.length).toBe(6);expect(new Set((await project(page)).ideas.slice(-2).map((e:any)=>e.stromscriptFeedback.items[0].replyId)).size).toBe(2);
 await book.getByRole('button',{name:'Antwort mitbringen …',exact:true}).click();input=dialog(page,'Antwort mitbringen');await input.getByLabel('Vollständige Antwort einfügen',{exact:true}).fill(good);await input.getByRole('button',{name:'Antwort prüfen und speichern',exact:true}).click();await expect(input.locator('.consultation-status')).toContainText('bereits vorhanden');expect((await project(page)).ideaConsultation.requests[0].replies).toHaveLength(2);await expect(input.getByLabel('Vollständige Antwort einfügen',{exact:true})).toHaveValue(good);
 await input.getByRole('button',{name:'Vorhandene Antwort öffnen',exact:true}).click();book=dialog(page,'Notizen von George & Steven');await book.getByRole('button',{name:'Quelle bearbeiten …',exact:true}).click();await dialog(page,'Quelle bearbeiten').getByLabel('Quellenbezeichnung',{exact:true}).fill('Von mir benannte Quelle');await dialog(page,'Quelle bearbeiten').getByRole('button',{name:'Quelle speichern',exact:true}).click();await expect(dialog(page,'Notizen von George & Steven')).toContainText('Von mir benannte Quelle');
});
test('consultation persistence: save/reopen, raw/source/status and unknown fields survive; PDF and script stay unchanged',async({page},info)=>{
 await start(page);await page.locator('#workshop-section-0').click();const beforePdf=await download(page,'#pdf');await forge(page);
 const r=await create(page);const raw=await importAnswer(page,r);let book=dialog(page,'Notizen von George & Steven');await book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true}).check();await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(book.locator('.consultation-status')).toContainText('lokal gespeichert');await book.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#workshop-section-0').click();
 const afterPdf=await download(page,'#pdf');const texts=[];for(const [name,bytes]of [['before',beforePdf],['after',afterPdf]] as const){const path=info.outputPath(name+'.pdf');writeFileSync(path,bytes);texts.push(execFileSync('python',['-c','import fitz,sys;d=fitz.open(sys.argv[1]);print("".join(p.get_text() for p in d))',path],{encoding:'utf8'}));const pdf=await PDFDocument.load(bytes);expect(pdf.getPageCount()).toBe(1);expect(pdf.getPage(0).getWidth()).toBeCloseTo(595.276,1);}
 expect(texts[1]).toBe(texts[0]);expect(texts[1]).not.toContain('SYNTHETISCHE BERATUNG');
 const native=JSON.parse((await download(page,'#download-copy')).toString());expect(native.futureRoot).toEqual(fixture().futureRoot);expect(native.project.futureProject).toEqual(fixture().project.futureProject);expect(native.project.forgePlan).toEqual(fixture().project.forgePlan);expect(native.blocks).toEqual(fixture().blocks);expect(native.project.ideaConsultation.requests[0].replies[0]).toMatchObject({source:'Synthetische KI A',raw});
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await forge(page);await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();await dialog(page,'George & Steven fragen').getByRole('button',{name:'Aufträge & Notizen öffnen',exact:true}).click();await dialog(page,'Aufträge & Notizen').getByRole('button',{name:'Notizen öffnen',exact:true}).click();await expect(dialog(page,'Notizen von George & Steven').getByLabel('Synthetische KI A · S_add auswählen',{exact:true})).toBeDisabled();
 await dialog(page,'Notizen von George & Steven').getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#file').setInputFiles({name:'BERATUNG-KOPIE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(native))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');expect((await project(page)).ideaConsultation).toEqual(native.project.ideaConsultation);
});
test('consultation own excerpt and stale project actions: editable deliberate selection never changes another project',async({page})=>{
 await start(page);const r=await create(page);await importAnswer(page,r);const book=dialog(page,'Notizen von George & Steven');await book.locator('.consultation-prose p').first().evaluate(el=>{const range=document.createRange();range.setStart(el.firstChild!,0);range.setEnd(el.firstChild!,23);getSelection()!.removeAllRanges();getSelection()!.addRange(range);});
 await book.getByRole('button',{name:'Als eigene Idee übernehmen …',exact:true}).click();const own=dialog(page,'Als eigene Idee übernehmen');await expect(own.getByLabel('Text der eigenen Idee',{exact:true})).not.toHaveValue('');await own.getByLabel('Text der eigenen Idee',{exact:true}).fill('EIGENE BEARBEITETE IDEE');await own.getByRole('button',{name:'Eigene Idee anlegen',exact:true}).click();await expect.poll(async()=>(await project(page)).ideas.at(-1).text).toBe('EIGENE BEARBEITETE IDEE');
 const old=await dialog(page,'Notizen von George & Steven').getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).elementHandle();
 const second=fixture();second.documentId=id(91);second.project.ideas[0].text='ANDERES PROJEKT';await page.locator('#file').setInputFiles({name:'ANDERES-PROJEKT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(second))});await expect(dialog(page,'Notizen von George & Steven')).toHaveCount(0);await old!.evaluate((b:HTMLButtonElement)=>b.click());expect((await project(page)).ideas).toEqual(second.project.ideas);expect((await project(page)).ideaConsultation).toBeUndefined();
});
test('consultation empty pool and keyboard/touch controls are clear; built offline restart retains notes and applied states',async({page,context})=>{
 const empty=fixture();empty.project.ideas=[];await start(page,empty);await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();let d=dialog(page,'George & Steven fragen');await expect(d).toContainText('Ideenpool ist leer');await expect(d.getByRole('button',{name:'Prompt kopieren',exact:true})).toBeDisabled();await page.keyboard.press('Escape');
 await page.locator('#file').setInputFiles({name:'GEFUELLTER-POOL.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');const r=await create(page);await importAnswer(page,r);let book=dialog(page,'Notizen von George & Steven');await book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true}).focus();await page.keyboard.press('Space');await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).click();await expect(book.locator('.consultation-status')).toContainText('lokal gespeichert');await book.getByRole('button',{name:'Schließen',exact:true}).click();
 if(process.env.STROM_CONSULTATION_BUILT==='1'||process.env.STROM_CONSULTATION_PUBLIC){
  await context.setOffline(true);try{await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await forge(page);await page.getByRole('button',{name:'George & Steven fragen …',exact:true}).click();d=dialog(page,'George & Steven fragen');await d.getByRole('button',{name:'Aufträge & Notizen öffnen',exact:true}).click();await dialog(page,'Aufträge & Notizen').getByRole('button',{name:'Notizen öffnen',exact:true}).click();book=dialog(page,'Notizen von George & Steven');await expect(book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true})).toBeDisabled();await expect(book.locator('.consultation-prose')).toContainText(sample.consultation.Steven);}finally{await context.setOffline(false);}
 }
});

test('consultation touch: narrow touch selection and deliberate acceptance use the same accessible components',async({browser,baseURL},info)=>{
 const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:420,height:800}});
 try{
  const page=await context.newPage();await start(page);const root=page.locator('.forge-ideas .ideas');await root.getByRole('button',{name:'Auswählen',exact:true}).tap();await root.getByLabel('Idee 1 auswählen',{exact:true}).tap();await expect(root.locator('.idea-choice input:checked')).toHaveCount(1);await root.getByRole('button',{name:'Alle auswählen',exact:true}).tap();await root.getByRole('button',{name:'Auswahl besprechen …',exact:true}).tap();
  const d=dialog(page,'George & Steven fragen');await expect(d.getByLabel('Idee 4 für Auftrag auswählen',{exact:true})).toBeChecked();await d.getByRole('button',{name:'Prompt kopieren',exact:true}).tap();await expect(d.locator('.consultation-status')).toContainText('lokal gespeichert');const r=(await project(page)).ideaConsultation.requests[0];await importAnswer(page,r);const book=dialog(page,'Notizen von George & Steven');await book.getByLabel('Synthetische KI A · S_add auswählen',{exact:true}).tap();await book.getByRole('button',{name:'Ausgewählte Änderungen übernehmen',exact:true}).tap();await expect(book.locator('.consultation-status')).toContainText('lokal gespeichert');await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:info.outputPath('notizbuch-touch.png')});
 }finally{await context.close();}
});
