import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {Thesaurus,readTerm} from '../src/synonyms/lookup';
/** I50: only synthetic text. */
const id=(n:number)=>`50000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const packed=()=>readFileSync(new URL('../public/thesaurus/openthesaurus-de.txt.gz',import.meta.url));

test.describe('lookup without an editor',()=>{
 test('the shipped list is the documented one',()=>{
  const text=gunzipSync(packed());expect(createHash('sha256').update(text).digest('hex')).toBe('5ee521a82ca727461e7e2c115859ccf7d0403168d84c0e927d73d3a60f5bea97');
  expect(readFileSync(new URL('../public/thesaurus/LICENSES.txt',import.meta.url),'utf8')).toContain('GNU Lesser General Public License');
 });
 test('wording, placeholders and usage hints are kept apart',()=>{
  expect(readTerm('(sein) Bündel schnüren (fig.)')).toMatchObject({word:'sein Bündel schnüren',note:'fig.',core:'Bündel schnüren'});
  expect(readTerm('(jemandem etwas) zuflüstern')).toMatchObject({word:'zuflüstern',note:''});
  expect(readTerm('nicht (ganz) koscher')).toMatchObject({word:'nicht ganz koscher',note:''});
  expect(readTerm('latschen (ugs., salopp)')).toMatchObject({word:'latschen',note:'ugs., salopp'});
 });
 test('inflected words lead to a listed base form, never to the opposite',()=>{
  const words=new Thesaurus(gunzipSync(packed()).toString('utf8'));
  for(const [form,base] of Object.entries({flüsterte:'flüstern',geflüstert:'flüstern',ging:'gehen',sprach:'sprechen',anrief:'anrufen',aufgemacht:'aufmachen',dunklen:'dunkel',unheimlichen:'unheimlich',Ängste:'Angst',schrie:'schreien',teure:'teuer',hohen:'hoch',zitterte:'zittern',war:'sein'}))expect(words.find(form).base,form).toBe(base);
  const whispered=words.find('flüsterte').meanings.flatMap(m=>m.words.map(w=>w.word));expect(whispered).toContain('raunen');expect(whispered).not.toContain('flüstern');
  expect(words.find('Unheimlich').meanings[0].words.every(w=>/^\P{Ll}/u.test(w.word))).toBe(true);
  expect(words.find('dunkel').meanings.flatMap(m=>m.words.map(w=>w.word))).not.toContain('Dunkelheit');
  expect(words.find('Angst').meanings[0].words.find(w=>w.word==='Bammel')?.note).toBe('ugs.');
  expect(words.find('qwertz')).toEqual({word:'qwertz',also:[],meanings:[]});
 });
});

const doc=()=>({format:'stromscript',version:2,project:{roles:{[id(1)]:{name:'MIRA'}}},blocks:[[0,'INT. TURM - NACHT'],[2,'MIRA'],[3,'Es ist unheimlich hier, flüsterte der Wind.']].map(([kind,text],i)=>({id:id(100+i),kind,...(kind===2?{role:id(1)}:{}),runs:kind===3?[['Es ist ',false,false],['unheimlich',true,false],[' hier, flüsterte der Wind.',false,false]]:[[text,false,false]]}))});
async function open(page:Page){page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'WORT.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc()))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');}
const at=(page:Page,word:string)=>page.locator('.tiptap').evaluate((root,word)=>{const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n:Node|null;while(n=walk.nextNode()){const i=n.textContent!.indexOf(word);if(i<0)continue;const r=document.createRange();r.setStart(n,i+2);r.setEnd(n,i+3);const b=r.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};}throw Error(word);},word);
const dialog=(page:Page)=>page.getByRole('dialog',{name:'Synonyme',exact:true});
test('Rechtsklick, Bedeutungen, Klick ersetzt mit Auszeichnung, Rückgängig',async({page})=>{
 await open(page);const text=page.locator('.tiptap > p').nth(2),d=dialog(page);
 let p=await at(page,'unheimlich');await page.mouse.click(p.x,p.y,{button:'right'});await page.getByRole('menuitem',{name:'Synonyme …',exact:true}).click();
 await expect(d.getByRole('textbox')).toHaveValue('unheimlich');await expect(d.locator('.synonyms-meaning')).not.toHaveCount(0);
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:`${process.env.STROM_DOCTOR_SHOTS}/synonyme.png`});
 for(const size of await d.locator('button,p,span,label,input').evaluateAll(all=>all.filter(e=>e.textContent!.trim()||e.matches('input')).map(e=>getComputedStyle(e).fontSize)))expect(size).toBe('16px');
 await d.getByRole('button',{name:/^gespenstisch/}).first().click();await expect(d).toHaveCount(0);
 await expect(text).toContainText('Es ist gespenstisch hier');await expect(text.locator('strong')).toHaveText('gespenstisch');
 await page.keyboard.press('Control+z');await expect(text).toContainText('Es ist unheimlich hier');
 p=await at(page,'flüsterte');await page.mouse.click(p.x,p.y);await page.getByText('Bearbeiten',{exact:true}).click();await page.locator('#synonyms-open').click();
 await expect(d.getByRole('status')).toContainText('Grundform: flüstern');await d.getByRole('textbox').fill('gehen');await page.keyboard.press('Enter');await expect(d.getByRole('button',{name:/^latschen/}).first()).toBeVisible();
 await d.getByRole('textbox').fill('qwertz');await d.getByRole('button',{name:'Nachschlagen',exact:true}).click();await expect(d.getByRole('status')).toContainText('nichts verzeichnet');
 await page.keyboard.press('Escape');await expect(d).toHaveCount(0);await expect(text).toContainText('flüsterte');
 // Role names belong to the role list.
 p=await at(page,'MIRA');await page.mouse.click(p.x,p.y,{button:'right'});await expect(page.getByRole('menuitem',{name:'Kopieren',exact:true})).toBeVisible();await expect(page.getByRole('menuitem',{name:'Synonyme …'})).toHaveCount(0);
});
