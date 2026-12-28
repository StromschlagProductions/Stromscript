import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {selectLayoutProfile} from './helpers/menus';
import {zipSync,strToU8} from 'fflate';
// A rendered line proof, not merely a computed CSS assertion. No private font.
test('B72 continuous rendered underline in Compact/Custom1/Custom2/Classic, fresh/imported, zoom and actual PDF',async({page},info)=>{
 await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');await page.locator('#font-import').evaluate((b:HTMLButtonElement)=>b.click());await page.locator('#font-file').setInputFiles('tests/fixtures/synthetic-bohemian-a.ttf');await expect(page.locator('body')).toHaveAttribute('data-bohemian','ready');await page.getByRole('dialog',{name:'Bohemian Typewriter einrichten',exact:true}).locator('.window-close').click();
 const names=['INT. RED DUST PUB – ABEND','INT. UNI-FLUR VOR DEM HÖRSAAL – TAG','INT. SYNTHE­TISCHER LANGER FLUR MIT EINER WIRKLICH LANGEN BESCHREIBUNG UND WEITEREM KONTEXT – TAG'];
 const body=names.map(t=>`<para><style basestyle="Scene Heading"/><text>${t}</text></para><para><style basestyle="Dialogue"/><text>Nur synthetischer Text.</text></para>`).join('');const xml=`<document type="Open Screenplay Format document" version="41"><styles><style name="Scene Heading" builtin_index="1"/><style name="Dialogue" builtin_index="5"/></styles><paragraphs>${body}</paragraphs></document>`;
 await page.locator('#file').setInputFiles({name:'SYNTHETISCHE SZENEN.fadein',mimeType:'application/zip',buffer:Buffer.from(zipSync({'document.xml':strToU8(xml)}))});await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
 if(await page.locator('#workshop-toggle').getAttribute('aria-expanded')==='true')await page.locator('#workshop-toggle').click();if(await page.locator('#navigator-toggle').getAttribute('aria-expanded')==='true')await page.locator('#navigator-toggle').click();
 // A newly typed heading, independent from the imported title runs.
 await page.locator('.tiptap>p').last().click();await page.keyboard.press('End');await page.keyboard.press('Enter');await page.locator('#kind').selectOption('0');await page.keyboard.type('INT. NEU GESCHRIEBENER PRUEFRAUM - TAG');await expect(page.locator('.scene-heading-text').last()).toContainText('NEU GESCHRIEBENER');
 const evidence=process.env.STROM_EXTENSIONS_SHOTS||info.outputPath('rendered');mkdirSync(evidence,{recursive:true});
 for(const profile of ['compact','custom1','custom2','classic']){
  await selectLayoutProfile(page,profile);
  if(profile==='custom1'||profile==='custom2'){await page.getByText('Ansicht',{exact:true}).click();await page.locator('#profile').selectOption('edit');const d=page.getByRole('dialog',{name:'Layout bearbeiten',exact:true});await d.locator('#layout-title').selectOption('bohemian');await d.getByRole('button',{name:'Schließen',exact:true}).click();}
  for(const zoom of ['100','125','150']){
   await page.locator('#zoom').selectOption(zoom);await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
   for(const [titleIndex,title]of (await page.locator('.tiptap p[data-kind="0"]').all()).entries()){await title.scrollIntoViewIfNeeded();
   await expect(title.locator('.scene-heading-text').first()).toHaveCSS('text-decoration-skip-ink','none');
   const range=await title.evaluate(el=>{const spans=el.querySelectorAll('.scene-heading-text'),r=document.createRange();r.setStart(spans[0],0);r.setEnd(spans[spans.length-1],spans[spans.length-1].childNodes.length);const rects=[...r.getClientRects()].filter(r=>r.width>0&&r.height>0),height=Math.min(...rects.map(r=>r.height));const lines:{x:number;y:number;width:number;height:number}[]=[];for(const rect of rects.filter(r=>r.height<height*1.3)){let line=lines.find(l=>Math.abs(l.y-rect.y)<2);if(!line){lines.push({x:rect.x,y:rect.y,width:rect.width,height:rect.height});continue;}const right=Math.max(line.x+line.width,rect.right);line.x=Math.min(line.x,rect.x);line.width=right-line.x;line.height=Math.max(line.height,rect.height);}return lines;});
   const path=evidence+'/'+info.project.name+'-'+profile+'-'+zoom+'-'+titleIndex+'.png';await page.screenshot({path});
   const result=JSON.parse(execFileSync('python',['-c',`import fitz
import sys,json
im=fitz.Pixmap(sys.argv[1]);lines=json.loads(sys.argv[2]);results=[]
for r in lines:
 x0=max(0,int(r['x'])+2);x1=min(im.width,int(r['x']+r['width'])-2);y0=max(0,int(r['y']+r['height']*.65));y1=min(im.height,int(r['y']+r['height'])+8)
 if x1<=x0: continue
 scores=[sum(max(im.pixel(x,y)[:3])<160 for x in range(x0,x1))/(x1-x0) for y in range(y0,y1)]
 results.append(max(scores,default=0))
print(json.dumps(results))`,path,JSON.stringify(range)],{encoding:'utf8'}));expect(result.length,JSON.stringify({profile,zoom,titleIndex,range,text:await title.textContent()})).toBeGreaterThan(0);expect(Math.min(...result),JSON.stringify({profile,zoom,titleIndex,range,result})).toBeGreaterThan(.97);
   }
  }
  const wait=page.waitForEvent('download');await page.locator('#pdf').evaluate((b:HTMLButtonElement)=>b.click());const pdf=await(await wait).path();const result=JSON.parse(execFileSync('python',['-c',`import fitz,sys,json
D=fitz.open(sys.argv[1]);out=[]
for p in D:
 lines=[i[1] for d in p.get_drawings() for i in d['items'] if i[0]=='l' and abs(i[1].y-i[2].y)<.2 and abs(i[1].x-i[2].x)>20]
 rendered=p.get_pixmap(matrix=fitz.Matrix(2,2));rendered.save(sys.argv[2]+'-'+str(p.number)+'.png')
 spans=[s for b in p.get_text('dict')['blocks'] for l in b.get('lines',[]) for s in l['spans'] if 'INT.' in s['text']]
 for s in spans: out.append(dict(size=s['size'],underline=any(abs(a.y-s['bbox'][3])<10 for a in lines)))
print(json.dumps(out))`,pdf,evidence+'/'+info.project.name+'-'+profile+'-pdf'],{encoding:'utf8'}));expect(result.length).toBeGreaterThan(0);expect(result.every((r:any)=>r.underline)).toBe(true);if(profile!=='classic')expect(result.every((r:any)=>Math.abs(r.size-14)<.1)).toBe(true);
 }
 // The actual authoring path uses the same scene span as the imported headings.
 await page.locator('.tiptap p[data-kind="0"]').first().click();await page.keyboard.press('Home');await page.keyboard.type('NEU ');await expect(page.locator('.scene-heading-text').first()).toContainText('NEU ');
});
