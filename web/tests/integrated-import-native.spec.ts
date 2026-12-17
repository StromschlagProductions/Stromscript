import {test,expect} from './helpers/platform-test';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const id=(n:number)=>`c1000000-0000-4000-8000-${String(n).padStart(12,'0')}`;

test('real portable native open retains imported bytes until explicit save and preserves role identities',async({page,nativeApp},info)=>{
  test.skip(!nativeApp,'Actual extracted Windows product and file grants');
  const raw={format:'stromscript',version:2,documentId:id(90),futureRoot:{keep:17},
    sourceImport:{format:'fadein',xml:'<document><future keep="true"/></document>'},
    project:{roles:{[id(20)]:{name:'Groß',aliases:['Groß']},[id(21)]:{name:'Gross'}},
      people:{[id(30)]:{alias:'Synthetische Stimme'}},final:{[id(20)]:id(30)},
      coordination:{[id(20)]:{confirmed:true}},futureProject:{keep:19}},
    blocks:[{id:id(1),kind:0,runs:[['INT. Prüfraum – Am frühen Morgen',false,false]]},
      {id:id(2),kind:2,role:id(20),runs:[['Groß',false,false]]},
      {id:id(3),kind:3,runs:[['Gemischter Dialog über die Straße.',false,true]]},
      {id:id(4),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]},
      {id:id(5),kind:3,runs:[['Die Identitäten bleiben getrennt.',false,false]]}]};
  const path=info.outputPath('NATIVER-ALTBESTAND.stromscript');writeFileSync(path,JSON.stringify(raw));
  const hash=()=>createHash('sha256').update(readFileSync(path)).digest('hex'),before=hash();
  await page.goto('./');await expect(page.locator('#status')).toHaveText('Lokal bereit');
  nativeApp!.dialogs([path]);await page.locator('#quick-open').click();await page.locator('[data-action=native-open]').click();
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  await expect(page.locator('.tiptap>p[data-kind="0"]').first()).toHaveText('INT. PRÜFRAUM – AM FRÜHEN MORGEN');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  expect(hash(),'Opening and local recovery must not silently rewrite the native source').toBe(before);
  await page.locator('.tiptap').focus();await page.keyboard.press('Control+z');
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('Groß');
  await page.keyboard.press('Control+Shift+z');await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  await page.keyboard.press('Control+s');
  const disk=()=>JSON.parse(readFileSync(path,'utf8'));
  await expect.poll(()=>disk().blocks[1].runs[0][0]).toBe('GROSS');
  const saved=disk();
  expect(saved.documentId).toBe(raw.documentId);expect(saved.blocks.map((b:any)=>[b.id,b.role])).toEqual(raw.blocks.map(b=>[b.id,'role' in b?b.role:undefined]));
  expect(saved.blocks[2]).toEqual(raw.blocks[2]);expect(saved.project.final).toEqual(raw.project.final);
  expect(saved.project.roles[id(20)].aliases).toEqual(['Groß']);expect(saved.project.roles[id(21)].name).toBe('GROSS');
  expect(saved.futureRoot).toEqual(raw.futureRoot);expect(saved.project.futureProject).toEqual(raw.project.futureProject);
  expect(saved.sourceImport.xml).toBe(raw.sourceImport.xml);
  expect(await page.locator('.tiptap').evaluate(el=>getComputedStyle(el).fontSize)).toBe('16px');
  await expect(page.locator('#b17-gdi-surface')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('actual-native-import.png')});
});
