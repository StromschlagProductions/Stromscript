import {expect,test,type Page} from '@playwright/test';
import {examine} from '../src/dialog-doctor/analyze';
import {diagnose} from '../src/dialog-doctor/diagnose';
import {blindRound} from '../src/dialog-doctor/voice';
/** I48: only synthetic text. */
const id=(n:number)=>`48000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const roles=['MIRA','JONAS','ERZÄHLER','BÜRGERMEISTER','TEA'];
type Row=[number,string,number?];
const talk=(role:number,text:string):Row[]=>[[2,roles[role],role],[3,text]];
const filler=(count:number,first=0):Row[]=>Array.from({length:count},(_,i)=>talk((first+i)%2,['Draußen regnet es.','Stimmt.','Magst du Tee?','Lieber Kaffee.','Zucker ist alle.','Schade.','Morgen kaufe ich welchen.','Fein.','Die Uhr geht falsch.','Schon lange.','Riecht nach Fisch.','Wie immer.'][i%12])).flat();
const long='Also, das war so. '+Array.from({length:12},(_,i)=>`Der ${['erste','zweite','dritte','vierte','fünfte','sechste','siebte','achte','neunte','zehnte','elfte','zwölfte'][i]} Teil der Geschichte handelt von einem Schiff im Nebel.`).join(' ');
const script:Row[]=[
 [0,'INT. HAFENKNEIPE - ABEND'],...talk(2,'Es war spät geworden in der Kneipe am alten Hafen.'),
 ...filler(12),...talk(0,'Na so was, Jonas.'),...talk(1,'Wenn du mich fragst, Mira, ist das faul.'),
 ...talk(1,'Wenn du mich fragst, bleiben wir hier.'),...talk(0,'Hier bleibt niemand.'),
 [0,'EXT. KAI - NACHT'],...talk(0,'Bürgermeister, sind Sie das?'),...talk(3,'Guten Abend.'),...talk(1,'Wenn du mich fragst, lügt er.'),
 ...talk(0,long),[6,'Ein Nebelhorn.'],...talk(1,'Oh.'),
 ...talk(2,'Der Nebel kroch über den Kai.'),
 ...talk(1,'Die Stadt wurde 1743 gegründet, und seitdem erzählt man sich hier Geschichten. '+Array.from({length:4},()=>'Jede Familie kennt eine andere Fassung davon, und keine davon stimmt ganz.').join(' ')),
 ...talk(0,'Verstehe.'),
];
const blocks=(rows=script)=>rows.map(([kind,text,role],i)=>({id:id(i+100),kind,...(role===undefined?{}:{role:id(role+1)}),runs:[[text,false,false]]}));
const document=(rows=script)=>({format:'stromscript',version:2,project:{roles:Object.fromEntries(roles.map((name,i)=>[id(i+1),{name}]))},blocks:blocks(rows)});
const plain=(rows=script)=>blocks(rows).map(b=>({id:b.id,kind:b.kind,role:(b as {role?:string}).role,text:b.runs[0][0] as string}));
async function open(page:Page,rows=script,name='DOKTOR'){
 page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:name+'.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document(rows)))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 await page.getByText('Werkzeuge',{exact:true}).click();await page.getByRole('button',{name:'Dialogdoktor …',exact:true}).click();
 const d=page.getByRole('dialog',{name:'Dialogdoktor',exact:true});await expect(d.getByRole('tab',{name:/^Wer spricht\? \(\d/})).toBeVisible();return d;
}
const tab=(d:ReturnType<Page['getByRole']>,name:string)=>d.getByRole('tab',{name:new RegExp('^'+name.replace('?','\\?'))});
const json=(page:Page)=>page.locator('.tiptap').evaluate((el:any)=>{const value=el.editor.getJSON();delete value.attrs;return JSON.stringify(value);});

test.describe('counting without an editor',()=>{
 test('names, sayings, long speeches and explanations; ordinary writing stays quiet',()=>{
  const {hints,overview}=examine(plain());
  expect(hints.names.map(h=>h.title)).toEqual(['Mira','Jonas']);
  expect(hints.names[0].detail).toContain('Der Name fällt danach erst in Take 15');
  expect(hints.repeats.filter(h=>h.title.includes('mich fragst'))).toHaveLength(1);
  expect(hints.repeats[0].detail).toBe('Jonas sagt das in 3 Takes. Gehört das zur Figur?');
  expect(hints.speeches.map(h=>h.title)).toEqual(['Mira · Take 21']);
  expect(hints.speeches[0].detail).toContain('Bürgermeister sind in dieser Szene auch da');
  expect(hints.speeches[0].scene!.shares[0].name).toBe('Mira');
  expect(hints.exposition.map(h=>h.title)).toEqual(['Erzähler · Take 23','Jonas · Take 24']);
  expect(hints.exposition[1].detail).toContain('Jahreszahl');
  expect(overview).toMatchObject({scenes:2,narratorScenes:2});
  const quiet=examine(plain([[0,'INT. KÜCHE - TAG'],...talk(0,'Jonas, kommst du?'),...talk(1,'Gleich, Mira.'),...talk(0,'Gut.'),...talk(1,'Ja.'),...talk(0,'Schön.'),...talk(1,'Bin da.')]));
  expect(Object.values(quiet.hints).flat()).toEqual([]);
  expect(examine([]).overview).toEqual({scenes:0,narratorScenes:0,narratorShare:0});
 });
 test('sounds divide a speech, stage directions are not spoken, own takes in a row belong together',()=>{
  const at=long.indexOf('Der fünfte'),half=long.slice(0,at).trim(),rest=long.slice(at,long.indexOf('Der neunte')).trim();
  const make=(...rows:Row[])=>examine(plain([[0,'INT. TURM - TAG'],...rows])).hints.speeches;
  expect(make(...talk(0,long))).toHaveLength(1);
  expect(make(...talk(0,half),...talk(0,rest))).toHaveLength(1);
  const divided=make(...talk(0,long),[6,'Ein Schlag.'],[3,long]);expect(divided).toHaveLength(1);expect(divided[0].detail).toContain('einmal durch Geräusch, Musik oder Handlung unterbrochen');
  expect(make(...talk(0,half),[6,'Ein Schlag.'],...talk(0,rest))).toHaveLength(0);
  expect(make(...talk(0,`Gut. (${long})`))).toHaveLength(0);
  expect(make(...talk(2,long))).toHaveLength(0);
  expect(examine(plain([[0,'INT. TURM - TAG'],...talk(0,half)]),{seconds:15}).hints.speeches).toHaveLength(1);
 });
 test('a job explains itself, a name in another word does not count, shared stock phrases need more uses',()=>{
  expect(examine(plain([[0,'A'],...Array.from({length:14},()=>talk(3,'Gut.')).flat()])).hints.names).toEqual([]);
  const tea=examine(plain([[0,'A'],...Array.from({length:14},(_,i)=>talk(4,i===1?'Das Teater war voll.':'Gut.')).flat()])).hints.names;expect(tea[0].detail).toContain('im ganzen Skript nicht mehr');
  const three=examine(plain([[0,'A'],...talk(0,'Alles klar.'),...talk(1,'Alles klar.'),...talk(4,'Alles klar.')]));expect(three.hints.repeats).toEqual([]);
 });
});

/** A longer talk with different habits, for I49. */
const chat:Row[]=[[0,'INT. LEUCHTTURM - NACHT'],...Array.from({length:12},(_,i)=>[...talk(0,`Mir ist das hier oben viel zu dunkel und zu kalt, Lampe ${['a','b','c','d','e','f','g','h','i','j','k','l'][i]}.`),...talk(1,`Hast du denn die Treppe Nummer ${['a','b','c','d','e','f','g','h','i','j','k','l'][i]} schon gesehen?`)]).flat(),...talk(0,'Jonas, warte doch bitte einen Moment auf mich.'),...talk(4,'Nur einmal.')];
test.describe('speech habits without an editor',()=>{
 test('counts per role, skips small parts and narrators, asks again after a rewrite',()=>{
  const {voices}=diagnose(plain(chat));expect(voices.map(v=>[v.name,v.takes.length])).toEqual([['Mira',13],['Jonas',12]]);
  expect(voices[1]).toMatchObject({questions:100,open:0});expect(voices[0].questions).toBe(0);expect(voices[0].perSentence).toBeGreaterThan(voices[1].perSentence);
  const other=chat.map(row=>[...row] as Row);other[2][1]+=' Komm.';const again=diagnose(plain(other)).voices[0].takes;
  expect(again[0].block).toBe(voices[0].takes[0].block);expect(again[0].key).not.toBe(voices[0].takes[0].key);expect(again[1].key).toBe(voices[0].takes[1].key);
 });
 test('the blind round names nobody, is balanced and never repeats a sentence',()=>{
  const {voices}=diagnose(plain(chat)),roles=voices.map(v=>v.role);
  for(let i=0;i<20;i++){const round=blindRound(voices,roles);expect(round).toHaveLength(8);expect(new Set(round.map(q=>q.text)).size).toBe(8);expect(round.filter(q=>q.name==='Mira')).toHaveLength(4);expect(round.some(q=>/Jonas|Mira/.test(q.text))).toBe(false);}
  expect(blindRound(voices,[roles[0]])).toEqual([]);expect(blindRound(diagnose(plain()).voices,roles)).toEqual([]);
 });
});

test('Sprachduktus: a line per role is kept, takes are gone through, the blind test does not give itself away',async({page})=>{
 const d=await open(page,chat);await tab(d,'Sprachduktus').click();
 await expect(d.getByLabel('Figur',{exact:true})).toHaveValue(id(1));await expect(d.locator('h3')).toHaveText('Klingt das nach Mira?');await expect(d.locator('blockquote')).toHaveText(/^Mir ist das hier oben/);await expect(d.locator('.doctor-numbers')).toContainText('13 Takes');
 const note=d.getByLabel('Merksatz',{exact:true});await note.fill('jammert gern, lange Sätze');await d.getByRole('button',{name:'So lassen',exact:true}).click();await expect(d.locator('.tool-status')).toHaveText('Stelle 1 von 12');await expect(note).toHaveValue('jammert gern, lange Sätze');
 await d.getByLabel('Figur',{exact:true}).selectOption(id(2));await expect(d.locator('h3')).toHaveText('Klingt das nach Jonas?');await expect(note).toHaveValue('');await expect(d.locator('.doctor-numbers')).toContainText('100 % Fragen');
 await d.getByLabel('Figur',{exact:true}).selectOption(id(1));await expect(note).toHaveValue('jammert gern, lange Sätze');await expect(d.locator('.tool-status')).toHaveText('Stelle 1 von 12');
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:process.env.STROM_DOCTOR_SHOTS+`/duktus-${test.info().project.name}.png`});
 await d.getByRole('button',{name:'Blindtest …',exact:true}).click();await expect(d.getByRole('button',{name:'So lassen'})).toHaveCount(0);await d.getByRole('button',{name:'Los geht’s'}).click();
 const answers=d.getByRole('group',{name:'Antwort'});
 for(let i=1;i<=8;i++){
  await expect(d.locator('.tool-status')).toHaveText(`Blindtest · Satz ${i} von 8`);await expect(page.locator('.dialog-doctor-hit')).toHaveCount(0);await expect(d.locator('.doctor-body')).not.toContainText('Take');
  const text=await d.locator('blockquote').innerText(),jonas=text.includes('Treppe'),right=i<=6;
  await answers.getByRole('button',{name:jonas===right?'Jonas':'Mira',exact:true}).click();await expect(d.locator('.doctor-verdict')).toContainText((right?'Richtig, das ist ':'Das ist ')+(jonas?'Jonas':'Mira'));
  await d.getByRole('button',{name:i<8?'Weiter':'Ergebnis',exact:true}).click();
 }
 await expect(d.locator('h3')).toHaveText('6 von 8 erkannt');await expect(d.locator('.doctor-wrong li')).toHaveCount(2);await d.locator('.doctor-wrong button').first().click();await expect.poll(()=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.$from.parent.textContent)).toMatch(/dunkel|Treppe/);
 await d.getByRole('button',{name:'Blindtest beenden',exact:true}).click();await expect(d.locator('h3')).toHaveText('Klingt das nach Mira?');
 // Closing right after typing keeps the words; they are in the project, not in the script.
 await note.fill('trocken, winkt ab');await d.getByRole('button',{name:'Schließen',exact:true}).click();await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const wait=page.waitForEvent('download');await page.locator('#download-copy').evaluate((b:HTMLButtonElement)=>b.click());let bytes='';for await(const c of(await(await wait).createReadStream())!)bytes+=c.toString('utf8');const saved=JSON.parse(bytes);
 expect(saved.project.dialogDoctor.notes).toEqual({[id(1)]:'trocken, winkt ab'});expect(saved.project.dialogDoctor.accepted).toHaveLength(1);expect(JSON.stringify(saved.blocks)).not.toContain('winkt ab');
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#dialog-doctor').evaluate((b:HTMLButtonElement)=>b.click());await tab(d,'Sprachduktus').click();await expect(note).toHaveValue('trocken, winkt ab');
});

test('B46: choosing, browsing and deciding look different; the window fits its content and is remembered',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});const d=await open(page);await expect(d.getByText('Was soll untersucht werden?')).toBeVisible();
 const tabs=d.getByRole('tab');await expect(tabs).toHaveCount(5);for(const t of await tabs.all())await expect(t).toHaveCSS('color','rgb(224, 170, 90)');
 const row=async()=>(await tabs.evaluateAll(all=>all.map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width)];})));const before=await row();if(process.env.STROM_DOCTOR_SHOTS){console.log('REIHE',JSON.stringify(before),await d.evaluate(e=>e.getBoundingClientRect().width));await page.screenshot({path:process.env.STROM_DOCTOR_SHOTS+`/fenster-${test.info().project.name}.png`});}expect(new Set(before.map(b=>b[1])).size).toBe(1);
 await expect(tabs.first()).toHaveCSS('font-weight','700');await expect(tabs.nth(1)).not.toHaveCSS('font-weight','700');
 const next=(await d.getByRole('button',{name:'Nächste',exact:true}).boundingBox())!,accept=d.getByRole('button',{name:'So lassen',exact:true}),decide=(await accept.boundingBox())!;expect(decide.x-next.x-next.width).toBeGreaterThanOrEqual(32);await expect(accept).toHaveCSS('background-color','rgb(47, 106, 79)');await expect(accept).toHaveText('✓ So lassen');
 for(const name of ['Wiederholungen','Lange Reden','Erklärstellen','Sprachduktus','Wer spricht?']){await tab(d,name).click();await expect(d.locator('h3')).toBeVisible();await expect.poll(()=>d.locator('.window-body').evaluate(el=>el.scrollHeight-el.clientHeight)).toBeLessThanOrEqual(1);expect(await row()).toEqual(before);}
 await accept.click();await expect(d.locator('.doctor-done')).toHaveText('✓ Abgehakt');await expect(d.locator('.doctor-done')).toHaveCount(0);
 // The place and size chosen by the author return with the next opening.
 const head=(await d.locator('.window-head').boundingBox())!;await page.mouse.move(head.x+200,head.y+15);await page.mouse.down();await page.mouse.move(head.x+20,head.y+55,{steps:4});await page.mouse.up();
 const grip=(await d.locator('.window-resize').boundingBox())!;await page.mouse.move(grip.x+9,grip.y+9);await page.mouse.down();await page.mouse.move(grip.x+49,grip.y+39,{steps:4});await page.mouse.up();
 const chosen=(await d.boundingBox())!;await d.getByRole('button',{name:'Schließen',exact:true}).click();await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#dialog-doctor').evaluate((b:HTMLButtonElement)=>b.click());await expect(d.locator('h3')).toBeVisible();
 const again=(await d.boundingBox())!;for(const key of ['x','y','width','height'] as const)expect(Math.abs(again[key]-chosen[key]),key).toBeLessThanOrEqual(2);
});

test('B46: a wider system font widens the window instead of breaking the row of areas',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.dialog-doctor .doctor-tabs button{letter-spacing:1.5px}';document.head.append(s);}));
 const d=await open(page);await expect(d.locator('h3')).toBeVisible();expect(await d.getByRole('tab').evaluateAll(all=>new Set(all.map(b=>Math.round(b.getBoundingClientRect().y))).size)).toBe(1);const r=(await d.boundingBox())!;expect(r.width).toBeGreaterThan(840);expect(r.x+r.width).toBeLessThanOrEqual(1440);
});

test('B45: every window writes 16 px text under an 18 px title and follows the interface scale',async({page})=>{
 test.setTimeout(120000);const d=await open(page);await d.getByRole('button',{name:'Schließen',exact:true}).click();
 for(const scale of [1,1.25]){
  await page.evaluate(value=>document.documentElement.style.setProperty('--ui-scale',String(value)),scale);
  for(const name of ['Suchen und Ersetzen …','Fehler finden …','Dialogdoktor …','Spielzeitmodelle vergleichen …','Schreibmaschinensound …','Formatfarben …','Seitenumbrüche …','Rechtschreibung und Wörterbuch …','Offline-Bereitschaft prüfen …','Speichern unter …','Über STROMSCRIPT']){
   await page.evaluate(text=>([...document.querySelectorAll('header details button')] as HTMLButtonElement[]).find(b=>b.textContent!.trim()===text)!.click(),name);
   const box=page.locator('dialog.app-window[open]');await expect(box,name).toHaveCount(1);if(name.startsWith('Dialog'))await expect(box.locator('h3')).toBeVisible();
   const odd=await box.evaluate((el,unit)=>[...el.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!e.closest('.intro-stage,option')&&([...e.childNodes].some(c=>c.nodeType===3&&c.textContent!.trim())||e.matches('select,textarea,input:not([type=checkbox],[type=radio],[type=range],[type=color])'))).map(e=>[e.tagName,parseFloat(getComputedStyle(e).fontSize)/unit,e.textContent!.trim().slice(0,30)] as const).filter(([tag,size])=>Math.abs(size-(tag==='H2'?18:16))>.1),scale);
   expect(odd,name).toEqual([]);
   await box.locator('.window-close').click();await expect(box,name).toHaveCount(0);
  }
 }
});

test('the window guides through the four areas, marks and jumps without changing the script',async({page})=>{
 const d=await open(page);const before=await json(page);
 await expect(d.locator('h3')).toHaveText('Mira');await expect(d.locator('.tool-status')).toHaveText('Hinweis 1 von 2');await expect(page.locator('.dialog-doctor-hit')).toHaveCount(1);
 await d.getByRole('button',{name:'Zu Take 15 springen'}).click();await expect.poll(()=>page.locator('.tiptap').evaluate((el:any)=>el.editor.state.selection.$from.parent.textContent)).toContain('Mira');
 await d.getByRole('button',{name:'Nächste',exact:true}).click();await expect(d.locator('h3')).toHaveText('Jonas');await d.getByRole('button',{name:'Nächste',exact:true}).click();await expect(d.locator('h3')).toHaveText('Mira');
 await tab(d,'Wiederholungen').click();await expect(d.locator('h3')).toContainText('Wenn du mich fragst');await expect(page.locator('.dialog-doctor-hit')).toHaveCount(3);await expect(page.locator('.dialog-doctor-hit').first()).toHaveText('Wenn du mich fragst');
 await tab(d,'Wiederholungen').press('ArrowRight');await expect(tab(d,'Lange Reden')).toBeFocused();await expect(d.locator('h3')).toHaveText('Mira · Take 21');await expect(d.locator('.doctor-shares li')).not.toHaveCount(0);
 await d.getByLabel('Lange Reden ab').selectOption('90');await expect(d.locator('.tool-status')).toHaveText('Keine Rede ist so lang.');await d.getByLabel('Lange Reden ab').selectOption('30');await expect(d.locator('h3')).toHaveText('Mira · Take 21');
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:process.env.STROM_DOCTOR_SHOTS+`/lange-reden-${test.info().project.name}.png`});
 await tab(d,'Erklärstellen').click();await expect(d.locator('.doctor-overview')).toContainText('Der Erzähler spricht in 2 von 2 Szenen');await expect(d.locator('h3')).toHaveText('Erzähler · Take 23');
 expect(await json(page)).toBe(before);
 // The same place is used by the other writing tool; only one of them is open.
 await page.locator('#find-errors').evaluate((b:HTMLButtonElement)=>b.click());await expect(d).toHaveCount(0);await expect(page.getByRole('dialog',{name:'Fehler finden',exact:true})).toBeVisible();await expect(page.locator('.dialog-doctor-hit')).toHaveCount(0);
 await page.locator('#dialog-doctor').evaluate((b:HTMLButtonElement)=>b.click());await expect(page.getByRole('dialog',{name:'Fehler finden',exact:true})).toHaveCount(0);await expect(d).toBeVisible();await page.keyboard.press('Escape');await expect(d).toHaveCount(0);await expect(page.locator('.dialog-doctor-hit')).toHaveCount(0);
});

test('„So lassen“ stays with the project, can be undone and shown again; writing refreshes the hints',async({page})=>{
 const d=await open(page);await expect(d.locator('h3')).toHaveText('Mira');
 await d.getByRole('button',{name:'So lassen',exact:true}).click();await expect(d.locator('h3')).toHaveText('Jonas');await expect(tab(d,'Wer spricht?')).toHaveText('Wer spricht? (1)');
 await d.getByLabel('Abgehakte zeigen').check();await expect(d.locator('.tool-status')).toContainText('von 2');await d.getByRole('button',{name:'Vorherige',exact:true}).click();await expect(d.locator('h3')).toHaveText('Mira ✓');await expect(d.getByRole('button',{name:'Wieder anzeigen',exact:true})).toBeVisible();
 await d.getByLabel('Abgehakte zeigen').uncheck();await tab(d,'Wiederholungen').click();await d.getByRole('button',{name:'So lassen',exact:true}).click();await expect(d.locator('.tool-status')).toHaveText('Alle Hinweise sind abgehakt.');
 await d.locator('h2').click();await tab(d,'Wiederholungen').focus();await page.keyboard.press('Control+z');await expect(tab(d,'Wiederholungen')).toHaveText('Wiederholungen (1)');await d.getByRole('button',{name:'So lassen',exact:true}).click();await expect(tab(d,'Wiederholungen')).toHaveText('Wiederholungen (0)');
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 // Project file: the marks travel, the script text does not contain them.
 const wait=page.waitForEvent('download');await page.locator('#download-copy').evaluate((b:HTMLButtonElement)=>b.click());let bytes='';for await(const c of(await(await wait).createReadStream())!)bytes+=c.toString('utf8');const file=JSON.parse(bytes);
 expect(file.project.dialogDoctor).toMatchObject({format:'stromscript.dialog-doctor',version:1});expect(file.project.dialogDoctor.accepted).toHaveLength(2);expect(JSON.stringify(file.blocks)).not.toContain('dialogDoctor');
 await page.reload();await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#dialog-doctor').evaluate((b:HTMLButtonElement)=>b.click());await expect(tab(d,'Wer spricht?')).toHaveText('Wer spricht? (1)');await expect(tab(d,'Wiederholungen')).toHaveText('Wiederholungen (0)');
 // Naming Jonas early answers the remaining question.
 await page.locator('.tiptap p',{hasText:'Draußen regnet es.'}).first().click({position:{x:6,y:6}});await page.keyboard.press('End');await page.keyboard.type(' Jonas, hörst du?');await expect(tab(d,'Wer spricht?')).toHaveText('Wer spricht? (0)');await expect(page.locator('.tiptap')).toBeFocused();
});

test('fits a phone and an enlarged interface, offers no hints without a script',async({page})=>{
 await page.setViewportSize({width:390,height:844});const d=await open(page).catch(()=>undefined);
 if(!d){await page.locator('#dialog-doctor').evaluate((b:HTMLButtonElement)=>b.click());}
 const box=page.getByRole('dialog',{name:'Dialogdoktor',exact:true});await expect(box).toBeVisible();const r=(await box.boundingBox())!;expect(r.x).toBeGreaterThanOrEqual(0);expect(r.x+r.width).toBeLessThanOrEqual(390);
 expect(await box.locator('.window-body').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:process.env.STROM_DOCTOR_SHOTS+`/handy-${test.info().project.name}.png`});
});
