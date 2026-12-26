import {expect,test,type Page} from '@playwright/test';
import {blockPairs} from '../src/dual-dialogue/pairs';
import {keepPlan,keepPairs} from '../src/pagination-rules';
/** I11: only synthetic text. */
const id=(n:number)=>`11000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const names=['MIRA','JONAS','TEA'];
type Row=[number,string,number?,Record<string,unknown>?];
const talk=(role:number,text:string,dual?:number,pair=1):Row[]=>[[2,names[role],role,dual?{dual:{pair:id(9000+pair),column:dual}}:undefined],[3,text]];
const document=(rows:Row[],project:Record<string,unknown>={})=>({format:'stromscript',version:2,project:{...project,roles:Object.fromEntries(names.map((name,i)=>[id(i+1),{name}]))},
 blocks:rows.map(([kind,text,role,extra],i)=>({id:id(i+100),kind,...(role===undefined?{}:{role:id(role+1)}),...extra,runs:[[text,false,false]]}))});
const story:Row[]=[[0,'INT. LEUCHTTURM - NACHT'],[5,'Wind.'],...talk(0,'Wer hat das Licht ausgemacht?'),...talk(1,'Ich war es nicht, das schwöre ich dir!'),[4,'atemlos'],[3,'Wirklich nicht.'],...talk(2,'Still jetzt.')];
async function open(page:Page,rows=story,project={}){
 page.on('dialog',d=>d.accept());await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await load(page,rows,project);
}
async function load(page:Page,rows:Row[],project={}){
 await page.locator('#file').setInputFiles({name:'DUAL.stromscript',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document(rows,project)))});
 await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await ready(page);
}
const ready=(page:Page)=>expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
const at=(page:Page,n:number)=>page.locator('.tiptap > p').nth(n);
async function command(page:Page){await page.getByText('Bearbeiten',{exact:true}).click();await page.locator('#dual-dialogue').click();await page.waitForTimeout(250);await ready(page);}
const boxes=(page:Page,list:number[])=>page.locator('.tiptap').evaluate((root,list)=>{const p=[...root.querySelectorAll(':scope > p')];return list.map(i=>{const r=p[i].getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};});},list);

test.describe('the pair rule without an editor',()=>{
 const pairs=(rows:Row[])=>blockPairs(document(rows).blocks as never);
 test('two adjacent takes only; anything between them, a changed kind or a foreign mark separates',()=>{
  const both=[...talk(0,'a',1),...talk(1,'b',2)];
  expect(pairs(both)).toEqual([{start:0,second:2,end:4}]);
  expect(pairs([...both,...both])).toHaveLength(2);
  expect(pairs([...talk(0,'a',1),[6,'x'],...talk(1,'b',2)])).toEqual([]);
  expect(pairs([...talk(0,'a',1),...talk(2,'c'),...talk(1,'b',2)])).toEqual([]);
  expect(pairs([...talk(0,'a',1,1),...talk(1,'b',2,2)])).toEqual([]);
  expect(pairs([...talk(1,'b',2),...talk(0,'a',1)])).toEqual([]);
  expect(blockPairs([{kind:2,dual:'x'},{kind:3},{kind:2,dual:{pair:'',column:2}}])).toEqual([]);
 });
 test('a heading stays with its pair; a pair longer than a sheet begins together',()=>{
  const rows=[{kind:0,first:true,y:0,h:2},{kind:2,first:true,y:2,h:1,pair:0},{kind:3,first:true,y:3,h:9,pair:0},{kind:2,first:true,y:2,h:1,pair:0},{kind:3,first:true,y:3,h:4,pair:0}];
  const run=(room:number)=>{const groups=keepPlan(rows);return [[...keepPairs(rows,groups,i=>rows[i].y,i=>rows[i].y+rows[i].h,room)],[...groups]];};
  expect(run(12)).toEqual([[0],[2,2,2,2,2]]);
  expect(run(11)[0]).toEqual([]);
 });
});

test('Cursor in Rolle oder Dialog, nebeneinander, zurück, Rückgängig, Speichern',async({page})=>{
 await open(page);
 for(const start of [2,3]){
  await at(page,start).click();await command(page);
  const [role,talk1,role2,talk2,direction,rest,next]=await boxes(page,[2,3,4,5,6,7,8]);
  expect(Math.abs(role.y-role2.y)).toBeLessThan(1);expect(role2.x).toBeGreaterThan(role.right);
  expect(Math.abs(talk1.y-talk2.y)).toBeLessThan(1);expect(direction.y).toBeGreaterThanOrEqual(talk2.bottom-1);
  expect(next.y).toBeGreaterThan(Math.max(talk1.bottom,rest.bottom)+15);
  await expect(at(page,2)).toHaveAttribute('data-take','1');await expect(at(page,4)).toHaveAttribute('data-take','2');
  await page.getByText('Bearbeiten',{exact:true}).click();await expect(page.locator('#dual-dialogue')).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');
  await at(page,start===2?7:4).click();await command(page);
  const after=await boxes(page,[3,4]);expect(after[1].y).toBeGreaterThan(after[0].bottom);await expect(page.locator('.dual-pull')).toHaveCount(0);
 }
 await page.keyboard.press('Control+z');await expect(page.locator('.dual-pull')).toHaveCount(1);
 await page.keyboard.press('Control+z');await expect(page.locator('.dual-pull')).toHaveCount(0);
 await page.keyboard.press('Control+Shift+z');await expect(page.locator('.dual-pull')).toHaveCount(1);
 // Longer text on the left pushes the next take down at once.
 await at(page,3).click();await page.keyboard.press('End');await page.keyboard.type(' Es war doch eben noch hell, und jetzt sehe ich nicht einmal mehr die Hand vor meinen Augen.');await ready(page);
 const [left,right,next]=await boxes(page,[3,7,8]);expect(left.bottom).toBeGreaterThan(right.bottom);expect(next.y).toBeGreaterThan(left.bottom+15);
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:`${process.env.STROM_DOCTOR_SHOTS}/dual-classic.png`});
 await page.locator('#profile').evaluate((s:HTMLSelectElement)=>{s.value='compact';s.dispatchEvent(new Event('change',{bubbles:true}));});await page.waitForTimeout(400);await ready(page);
 const compact=await boxes(page,[2,4]);expect(Math.abs(compact[0].y-compact[1].y)).toBeLessThan(1);
 if(process.env.STROM_DOCTOR_SHOTS)await page.screenshot({path:`${process.env.STROM_DOCTOR_SHOTS}/dual-compact.png`});
 await expect(page.locator('#status')).toHaveText(/Lokal gesichert|Lokal gespeichert/);await page.waitForTimeout(700);
 await page.reload();await expect(page.locator('.dual-pull')).toHaveCount(1);
});
test('Hinweise statt falscher Paare; Geräusch dazwischen trennt nur die Anzeige',async({page})=>{
 await open(page);
 await at(page,1).click();await command(page);await expect(page.locator('#dual-notice')).toContainText('ersten der beiden Takes');
 await at(page,8).click();await command(page);await expect(page.locator('#dual-notice')).toContainText('kein weiterer');
 await expect.poll(()=>page.locator('#dual-notice').evaluate(n=>{const r=n.getBoundingClientRect();n.style.pointerEvents='auto';const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);n.style.pointerEvents='';return top===n;}),{message:'B56: der Hinweis liegt sichtbar über dem Skript'}).toBe(true);
 await at(page,2).click();await command(page);await expect(page.locator('#dual-notice')).toHaveCount(0);
 await at(page,3).click();await page.keyboard.press('End');await page.keyboard.press('Tab');await page.keyboard.type('Knall.');await expect(page.locator('.dual-pull')).toHaveCount(0);
 await page.keyboard.press('Control+z');await page.keyboard.press('Control+z');await expect(page.locator('.dual-pull')).toHaveCount(1);
});

/** Every visible text line with sheet, position in millimetres and text. */
async function screenLines(page:Page){return page.evaluate(()=>{
 const paper=document.querySelector<HTMLElement>('#paper')!,base=paper.getBoundingClientRect(),zoom=Number(getComputedStyle(document.documentElement).getPropertyValue('--view-zoom')),step=297*96/25.4+22,mm=25.4/96,out:string[]=[];
 for(const el of document.querySelectorAll<HTMLElement>('#paper .tiptap>p,#paper .page-more,#paper .continuation-role-line')){
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),lines=new Map<number,{x:number;y:number;text:string}>();let node:Node|null;
  while(node=walk.nextNode()){if(node.parentElement!.closest('.page-break,.direction-bracket'))continue;const text=node.textContent!;
   for(let i=0;i<text.length;i++){const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);const r=range.getClientRects()[0];if(!r)continue;
    const mid=(r.top+r.bottom)/2,key=Math.round(mid),line=lines.get(key)??{x:Infinity,y:mid,text:''};if(text[i].trim())line.x=Math.min(line.x,r.left);line.text+=text[i];lines.set(key,line);}}
  for(const line of lines.values())if(line.text.trim()){const y=(line.y-base.top)/zoom,sheet=Math.floor(y/step);out.push([sheet+1,((line.x-base.left)/zoom*mm).toFixed(0),((y-sheet*step)*mm).toFixed(0),line.text.trim()].join('|'));}
 }
 return out;
});}
async function pdfLines(page:Page,rows:Row[],profile:string,highlight?:string){return page.evaluate(async([d,profile,highlight])=>{
 const {output}=await import('/Stromscript/src/output.ts' as string),result=await output(d,profile,undefined,highlight,{cast:false}),mm=25.4/72,lines:{page:number;x:number;end:number;y:number;size:number;text:string}[]=[];
 for(const p of result.placements){const width=p.text.length*7.195*p.size/12,last=lines.at(-1);
  if(last&&last.page===p.page&&Math.abs(last.y-p.y)<.01&&Math.abs(last.end-p.x)<1){last.text+=p.text;last.end=p.x+width;}
  else lines.push({page:p.page,x:p.x+(p.text.length-p.text.trimStart().length)*7.195,end:p.x+width,y:p.y,size:p.size,text:p.text});}
 return {lines:lines.filter(l=>l.text.trim()&&!/^\d+\.?$/.test(l.text.trim())).map(l=>[l.page+1,(l.x*mm).toFixed(0),((l.y+6)*mm).toFixed(0),l.text.trim()].join('|')),pages:result.scriptPageCount??result.pageCount,marks:result.marks};
},[document(rows),profile,highlight] as const);}
/** Same lines; a millimetre of rounding is no difference. */
function compare(screen:string[],pdf:string[]){
 const parse=(line:string)=>{const [sheet,x,y,...text]=line.split('|');return {sheet:+sheet,x:+x,y:+y,text:text.join('|').replace(/^(Atmo|SFX|Musik): /,'').replace(/^\(|\)$/g,'')};};
 const rest=pdf.map(parse),missing:string[]=[];
 for(const line of screen){const a=parse(line),i=rest.findIndex(b=>b.sheet===a.sheet&&b.text===a.text&&Math.abs(b.x-a.x)<=(/^\(/.test(line.split('|')[3])||b.x!==a.x?18:1)&&Math.abs(b.y-a.y)<=1);if(i<0)missing.push(line);else rest.splice(i,1);}
 return {missing,rest:rest.map(r=>Object.values(r).join('|'))};
}
let seed=7;const random=(n:number)=>{seed=(seed*48271)%2147483647;return seed%n;};
const sentence=(words:number)=>Array.from({length:words},()=>['Der','alte','Turm','schweigt','seit','gestern','Nacht','und','niemand','weiß','warum','Leuchtfeuer'][random(12)]).join(' ')+'.';
function mixed(){const rows:Row[]=[];let pair=0;
 for(let scene=0;scene<14;scene++){rows.push([0,`INT. RAUM ${scene+1} - NACHT`]);if(random(2))rows.push([5,sentence(6)]);
  for(let n=0;n<7;n++){const r=random(10);
   if(r<5){pair++;rows.push(...talk(random(2),sentence(4+random(60)),1,pair),...(random(3)?[]:[[4,'leise'],[3,sentence(5)]] as Row[]),...talk(2,sentence(4+random(60)),2,pair));}
   else if(r<8)rows.push(...talk(random(3),sentence(5+random(50))));else rows.push([6,sentence(3+random(12))]);}}
 return rows;}
const tall=():Row[]=>[[0,'INT. TURM - NACHT'],[5,sentence(8)],...talk(0,sentence(330),1),...talk(1,sentence(520),2),...talk(2,'Danach.')];

test('Bildschirm und PDF zeigen dieselben Zeilen auf denselben Seiten, auch bei sehr langen Paaren',async({page})=>{
 test.skip(!!test.info().config.metadata?.scriptToolsBuilt,'Direkter Modulaufruf nur am Quellstand.');test.setTimeout(180000);
 for(const [name,rows] of [['gemischt',mixed()],['lang',tall()]] as const){
  if(name==='gemischt')await open(page,rows,{layout:{cast:false}});else await load(page,rows,{layout:{cast:false}});
  await expect(page.locator('.tiptap > p')).toHaveCount(rows.length);await page.waitForTimeout(600);await ready(page);
  for(const profile of ['classic','compact']){
   await page.locator('#profile').evaluate((s:HTMLSelectElement,v)=>{s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));},profile);await page.waitForTimeout(900);await ready(page);
   const screen=await screenLines(page),pdf=await pdfLines(page,rows,profile),difference=compare(screen,pdf.lines);
   expect(difference,`${name} ${profile}`).toEqual({missing:[],rest:[]});
   expect(Number(await page.locator('#paper').getAttribute('data-pages'))).toBe(pdf.pages);
   if(name==='lang'){expect(pdf.pages).toBeGreaterThan(1);expect(pdf.lines.filter(l=>l.includes('(FORTS.)')).length).toBeGreaterThan(1);}
   else expect(pdf.pages).toBeGreaterThan(10);
  }
 }
});
test('gelbe Markierung bleibt in der eigenen Spalte',async({page})=>{
 test.skip(!!test.info().config.metadata?.scriptToolsBuilt,'Direkter Modulaufruf nur am Quellstand.');
 await page.goto('./');await expect(page.locator('#status')).toHaveText(/Lokal/);const mm=72/25.4;
 const rows:Row[]=[[0,'INT. TURM - NACHT'],...talk(0,sentence(20),1),...talk(1,sentence(20),2),...talk(0,'Danach.')];
 for(const profile of ['classic','compact']){
  const one=(await pdfLines(page,rows,profile,id(1))).marks,two=(await pdfLines(page,rows,profile,id(2))).marks;
  expect(one).toHaveLength(2);expect(two).toHaveLength(1);
  expect(one[0].x+one[0].width).toBeLessThan((29.9+68.1+2)*mm);expect(two[0].x).toBeGreaterThan(one[0].x+one[0].width);expect(Math.abs(two[0].y-one[0].y)).toBeLessThan(.01);
  expect(one[1].width).toBeGreaterThan(one[0].width*1.5);
 }
});

test('Fountain und Final Draft behalten das Paar, Kopieren und Solo ebenso',async({page})=>{
 test.skip(!!test.info().config.metadata?.scriptToolsBuilt,'Direkter Modulaufruf nur am Quellstand.');
 const rows:Row[]=[[0,'INT. TURM - NACHT'],...talk(0,'Eins.',1),...talk(1,'Zwei.',2),[4,'leise'],[3,'Drei.'],...talk(2,'Vier.')];
 await open(page,rows);
 const out=await page.evaluate(async d=>{
  const f=await import('/Stromscript/src/fountain.ts' as string),i=await import('/Stromscript/src/import.ts' as string),p=await import('/Stromscript/src/dual-dialogue/pairs.ts' as string);
  const text=f.exportFountain(d),short=(doc:any)=>({pairs:p.blockPairs(doc.blocks),text:doc.blocks.map((b:any)=>b.kind+':'+b.runs.map((r:any)=>r[0]).join(''))});
  const fdx='<FinalDraft><Content><Paragraph Type="Scene Heading"><Text>INT. TURM</Text></Paragraph><Paragraph><DualDialogue><Paragraph Type="Character"><Text>MIRA</Text></Paragraph><Paragraph Type="Dialogue"><Text>Eins.</Text></Paragraph><Paragraph Type="Character"><Text>JONAS</Text></Paragraph><Paragraph Type="Dialogue"><Text>Zwei.</Text></Paragraph></DualDialogue></Paragraph></Content></FinalDraft>';
  return {text,back:short(f.parseFountain(text)),plain:short(f.parseFountain('MIRA\nEins.\n\nJONAS ^\nZwei.\n\nTür knallt.\n\nTEA ^\nVier.\n')),fdx:short(i.parseScriptXML(fdx,'fdx'))};
 },document(rows));
 expect(out.text).toContain('@JONAS ^\nZwei.');expect(out.text).toContain('@MIRA\nEins.');
 expect(out.back.pairs).toEqual([{start:1,second:3,end:7}]);expect(out.back.text.join('|')).not.toContain('^');
 expect(out.plain.pairs).toEqual([{start:0,second:2,end:4}]);expect(out.plain.text).toContain('2:TEA');
 expect(out.fdx).toEqual({pairs:[{start:1,second:3,end:5}],text:['0:INT. TURM','2:MIRA','3:Eins.','2:JONAS','3:Zwei.']});
 // Hiding one of the two gives the other its regular width again.
 await expect(page.locator('.dual-pull')).toHaveCount(1);await page.locator('.side-tabs button').filter({hasText:'Rollen'}).click();
 await page.locator('#roles-panel .solo-m').first().click();await expect(page.locator('.dual-pull')).toHaveCount(0);await page.locator('#roles-panel .solo-m').first().click();await expect(page.locator('.dual-pull')).toHaveCount(1);
 // A copied pair stays a pair of its own.
 await page.locator('.tiptap').evaluate((el:any)=>{const starts:number[]=[];el.editor.state.doc.forEach((_n:unknown,pos:number)=>starts.push(pos));el.editor.chain().focus().setTextSelection({from:starts[1]+1,to:starts[7]-1}).run();});
 await page.evaluate(()=>{const dom=document.querySelector('.tiptap')!,data=new DataTransfer();dom.dispatchEvent(new ClipboardEvent('copy',{clipboardData:data,bubbles:true,cancelable:true}));(window as any).copied=data;});
 await page.locator('.tiptap').evaluate((el:any)=>el.editor.commands.setTextSelection(el.editor.state.doc.content.size-1));await page.evaluate(()=>{const dom=document.querySelector('.tiptap')!;dom.dispatchEvent(new ClipboardEvent('paste',{clipboardData:(window as any).copied,bubbles:true,cancelable:true}));});
 await expect(page.locator('.dual-pull')).toHaveCount(2);
});
