import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
/** I51: only synthetic text. */
const id=(n:number)=>`51000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const rows:[number,string,number?,object?][]=[[0,'INT. LEUCHTTURM - NACHT'],[5,'Wind.'],[2,'MIRA',1,{dual:{pair:id(900),column:1}}],[3,'Wer war das?'],[2,'JONAS',2,{dual:{pair:id(900),column:2}}],[3,'Niemand.'],[2,'MIRA',1],[3,'Dann los.']];
const sizes=rows.map(([,text])=>text.length+2),boundary=(n:number)=>sizes.slice(0,n).reduce((a,b)=>a+b,0);
const notes=[{text:'Hier fehlt noch der Donner.',at:2},{text:'Erledigte Sache.',at:6,done:true},{text:'Zwischen den Spalten.',at:4},{text:'Ganz am Ende.\nZweite Zeile.',at:8},{text:'Nicht platziert.',at:null}];
const project=()=>({format:'stromscript',version:2,project:{roles:{[id(1)]:{name:'MIRA'},[id(2)]:{name:'JONAS'}},ideas:notes.map((n,i)=>({id:id(500+i),text:n.text})),
 scriptNotes:{format:'stromscript.script-notes',version:1,items:notes.map((n,i)=>({ideaId:id(500+i),position:n.at===null?null:boundary(n.at),...(n.done?{done:true}:{})}))}},
 blocks:rows.map(([kind,text,role,extra],i)=>({id:id(100+i),kind,...(role?{role:id(role)}:{}),...extra,runs:[[text,false,false]]}))});
async function open(page:Page,doc:unknown=project()){
 page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
 await page.locator('#file').setInputFiles({name:'NOTIZEN.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
async function words(path:string){
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs'),pdf=await pdfjs.getDocument({data:new Uint8Array(readFileSync(path))}).promise;let text='';
 for(let n=1;n<=pdf.numPages;n++)text+=(await(await pdf.getPage(n)).getTextContent()).items.map((i:any)=>i.str+(i.hasEOL?' ':'')).join('')+' ';
 return text.replace(/\s+/g,' ');
}
const choice=(page:Page)=>page.getByRole('dialog',{name:'PDF exportieren',exact:true});
async function save(page:Page,act:()=>Promise<unknown>){const wait=page.waitForEvent('download');await act();const file=await wait;return {name:file.suggestedFilename(),text:await words(await file.path()),path:await file.path()};}

test('Notizen im PDF nur auf Wunsch, nur offene, an ihrer Stelle',async({page})=>{
 await open(page);const dialog=choice(page);
 await page.locator('#pdf').click();await expect(dialog.getByRole('checkbox')).not.toBeChecked();await expect(dialog).toContainText('Skriptnotizen mitdrucken (3 offene Notizen)');
 const plain=await save(page,()=>dialog.getByRole('button',{name:'PDF erstellen',exact:true}).click());
 expect(plain.name).not.toContain('Notizen');for(const n of notes)expect(plain.text).not.toContain(n.text.split('\n')[0]);
 await page.locator('#pdf').click();await dialog.getByRole('checkbox').check();
 const full=await save(page,()=>dialog.getByRole('button',{name:'PDF erstellen',exact:true}).click());
 expect(full.name).toContain('mit Notizen');expect(full.text).toContain('NOTIZ: Hier fehlt noch der Donner.');expect(full.text).toContain('NOTIZ: Zwischen den Spalten.');expect(full.text).toContain('Ganz am Ende. Zweite Zeile.');
 expect(full.text).not.toContain('Erledigte Sache');expect(full.text).not.toContain('Nicht platziert');
 expect(full.text.indexOf('Donner')).toBeGreaterThan(full.text.indexOf('Wind.'));expect(full.text.indexOf('Donner')).toBeLessThan(full.text.indexOf('MIRA',full.text.indexOf('Wind.')));
 expect(full.text.indexOf('Zwischen')).toBeLessThan(full.text.indexOf('Wer war'));
 if(process.env.STROM_DOCTOR_SHOTS){const {copyFileSync}=await import('node:fs');copyFileSync(full.path!,`${process.env.STROM_DOCTOR_SHOTS}/notizen.pdf`);}
 // The next export asks again and starts without notes; the print command offers the same choice.
 await page.getByText('Datei',{exact:true}).click();await page.locator('#print').click();await expect(dialog.getByRole('checkbox')).not.toBeChecked();
 await dialog.getByRole('button',{name:'Abbrechen',exact:true}).click();await expect(dialog).toHaveCount(0);
});
test('mit Filter bleibt die Auswahl Komplett oder Auszug; ohne offene Notizen erscheint keine Frage',async({page})=>{
 await open(page);const dialog=choice(page);
 await page.locator('.side-tabs button').filter({hasText:'Rollen'}).click();await page.locator('#roles-panel .solo-s').first().click();
 await page.locator('#pdf').click();await expect(dialog).toContainText('Filter aktiv');await dialog.getByRole('checkbox').check();
 const part=await save(page,()=>dialog.getByRole('button',{name:'Nur die gefilterte Ansicht',exact:true}).click());expect(part.name).toContain('Auszug');expect(part.text).not.toContain('NOTIZ');
 const quiet=project();quiet.project.scriptNotes.items=quiet.project.scriptNotes.items.filter(n=>(n as {done?:boolean}).done);
 await page.locator('#roles-panel .solo-s').first().click();
 await page.locator('#file').setInputFiles({name:'RUHE.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(quiet))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 const direct=await save(page,()=>page.locator('#pdf').click());expect(direct.name).toContain('RUHE');await expect(dialog).toHaveCount(0);
});
