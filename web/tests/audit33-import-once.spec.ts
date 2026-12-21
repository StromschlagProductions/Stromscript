// AUDIT 18.12.2026 (Claude): Reproduktion, nur synthetische Daten.
import { test, expect, type Page } from '@playwright/test';
const id = (n: number) => `a2000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
async function ready(page: Page) { page.on('dialog', d => d.accept()); await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
const texts = (page: Page) => page.evaluate(async () => {
  const { editor } = await import('/Stromscript/src/main.ts' as string);
  const out: string[] = []; editor.state.doc.forEach((n: any) => out.push(n.attrs.kind + ':' + n.textContent)); return out;
});
const entry = (page: Page) => page.evaluate(async () => { const w = await import('/Stromscript/src/workspace.ts' as string); const e = w.activeEntry(); return { changed: e.changed, upperV1: JSON.stringify(e.document.sourceImport?.stromscriptUppercaseV1 ?? null).length }; });
test('A2: nach Import selbst geschriebene Szene bleibt beim Wiederöffnen unverändert', async ({ page }) => {
  await ready(page);
  const doc = {format:'stromscript',version:1,documentId:id(1),sourceImport:{format:'fountain',text:'x'},
    blocks:[{id:id(2),kind:0,runs:[['INT. HALLE - TAG',false,false]]},{id:id(3),kind:2,role:id(9),runs:[['MIRA',false,false]]},{id:id(4),kind:3,runs:[['Hallo.',false,false]]}]};
  page.on('console', m => console.log('CONSOLE', m.text())); await page.locator('#file').setInputFiles({ name:'IMPORTIERT.stromscript', mimeType:'application/octet-stream', buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  // Autor schreibt danach eine neue Szene in gemischter Schreibweise.
  await page.locator('.tiptap>p').last().click(); await page.keyboard.press('End');
  await page.keyboard.press('Enter'); await page.keyboard.press('Control+1');
  await page.keyboard.type('INT. Küche - Abend');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert', { timeout: 10000 });
  const authored=await texts(page);expect(authored.some(x=>x.includes('INT. KÜCHE - ABEND'))).toBe(true);
  console.log('A2 vor Neuladen', JSON.stringify(authored), JSON.stringify(await entry(page)));
  await page.reload(); await expect(page.locator('#status')).toHaveText(/Lokal/);
  await page.waitForTimeout(1500);
  const t = await texts(page);
  console.log('A2 nach Neuladen', JSON.stringify(t), JSON.stringify(await entry(page)));
  expect(t, 'bereits beim Schreiben nach B33 gespeicherter Text bleibt beim bloßen Öffnen unverändert').toEqual(authored);
});

const scene = 'INT. Küche – Später Nachmittag';
const role = 'Große neue Rolle (Telefon)';
function legacy() {
  return {format:'stromscript',version:2,documentId:id(80),futureRoot:{keep:['unbekannt']},
    sourceImport:{format:'fadein',xml:'<document><future keep="true"/></document>',futureSource:{keep:17}},
    speakers:{[id(20)]:'Stimme A',[id(21)]:'Stimme B'},project:{futureProject:{keep:true},
      roles:{[id(20)]:{name:'Groß'},[id(21)]:{name:'Gross'}},roleOrder:[id(21),id(20)]},
    blocks:[{id:id(2),kind:0,futureBlock:{keep:3},runs:[['INT. Prüfzimmer – Früher Morgen',false,true,true]]},
      {id:id(3),kind:2,role:id(20),runs:[['Groß',false,false]]},{id:id(4),kind:3,runs:[['Gemischter Dialog bleibt Straße!',true,true]]},
      {id:id(5),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]},{id:id(6),kind:3,runs:[['Zweiter Dialog.',false,false]]}]};
}
async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import('/Stromscript/src/main.ts' as string);
    const { fromEditor } = await import('/Stromscript/src/model.ts' as string);
    return fromEditor(editor.getJSON());
  });
}
async function load(page: Page, raw: unknown, name='ALT.stromscript') {
  await page.locator('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))});
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
async function save(page: Page) {
  // Exercise the common receipt/persistence boundary with the current snapshot.
  // No network access or file permission is claimed by this helper.
  await page.evaluate(async()=>{
    const w=await import('/Stromscript/src/workspace.ts' as string);
    w.capture(true); const e=w.activeEntry(); w.confirmSaved(e,structuredClone(e.document),e.name);
    await w.persistWorkspace(false);
  });
}
async function append(page: Page) {
  await page.locator('.tiptap>p').last().click(); await page.keyboard.press('End');
  await page.keyboard.press('Enter'); await page.keyboard.press('Control+1'); await page.keyboard.type(scene); await page.keyboard.press('Escape');
  await page.keyboard.press('Enter'); await page.keyboard.press('Control+6'); await page.keyboard.type(role); await page.keyboard.press('Escape');
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
test('K3: legacy conversion is undoable once; its completion survives undo, restart, tabs and two saves',async({page})=>{
  await ready(page);const raw=legacy();await load(page,raw);
  const normalized=await snapshot(page);
  expect(normalized.blocks[0].runs[0][0]).toBe('INT. PRÜFZIMMER – FRÜHER MORGEN');
  expect(normalized.sourceImport.stromscriptImportUppercase.state).toBe('complete');
  await page.locator('.tiptap').click();await page.keyboard.press('Control+z');
  expect((await snapshot(page)).blocks[0].runs[0][0]).toBe(raw.blocks[0].runs[0][0]);
  expect((await snapshot(page)).stromscriptNameCase).toMatchObject({schema:'stromscript/name-case',version:1,state:'complete'});
  await page.keyboard.press('Control+Shift+z'); expect((await snapshot(page)).blocks[0].runs[0][0]).toBe(normalized.blocks[0].runs[0][0]);
  await page.keyboard.press('Control+z'); await save(page); await page.reload();
  await expect(page.locator('.tiptap>p').first()).toHaveText(raw.blocks[0].runs[0][0]);
  expect((await entry(page)).changed).toBe(false);
  await append(page);
  const authored=await snapshot(page);expect(authored.blocks.at(-2).kind).toBe(0);expect(authored.blocks.at(-2).runs[0][0]).toBe(scene.toLocaleUpperCase('de'));expect(authored.blocks.at(-1).kind).toBe(2);expect(authored.blocks.at(-1).runs[0][0]).toBe(role.toLocaleUpperCase('de'));
  await page.locator('#quick-new').click();await page.getByRole('tab',{name:/ALT/}).click();
  expect(await snapshot(page)).toEqual(authored);
  for(let i=0;i<2;i++){
    await save(page);await page.reload();await expect(page.locator('#status')).toHaveText(/Lokal/);
    expect(await snapshot(page)).toEqual(authored);expect((await entry(page)).changed).toBe(false);
    await page.locator('.tiptap').click();await page.keyboard.press('Control+z');expect(await snapshot(page)).toEqual(authored);
  }
  expect(authored.speakers).toEqual(raw.speakers);expect(authored.futureRoot).toEqual(raw.futureRoot);
  expect(authored.sourceImport.xml).toEqual(raw.sourceImport.xml);expect(authored.sourceImport.futureSource).toEqual(raw.sourceImport.futureSource);
  expect(authored.blocks.slice(0,raw.blocks.length).map((b:any)=>[b.id,b.role])).toEqual(raw.blocks.map(b=>[b.id,(b as any).role]));
});
test('K3: genuine old receipt protects later authored text, foreign same-name fields are preserved but not trusted',async({page})=>{
  await ready(page);const raw=legacy();await load(page,raw);const done=await snapshot(page);
  // Simulate the previous producer, which had originals but no completion flag.
  delete done.sourceImport.stromscriptImportUppercase;
  done.blocks.push({id:id(61),kind:0,runs:[[scene,false,false]]},{id:id(62),kind:2,role:id(21),runs:[[role,false,false]]});
  await load(page,done,'FORTGESCHRIEBEN.stromscript');const upgraded=await snapshot(page);
  expect(upgraded.blocks).toEqual(done.blocks);expect(upgraded.sourceImport.stromscriptImportUppercase.basis).toBe('legacy-receipt');
  expect(upgraded.sourceImport.stromscriptUppercaseV1).toEqual(done.sourceImport.stromscriptUppercaseV1);
  const unknown=legacy() as any;
  unknown.sourceImport.stromscriptUppercaseV1={foreign:true};
  unknown.sourceImport.stromscriptImportUppercase={schema:'stromscript/import-uppercase',version:99,state:'complete',format:'fadein',basis:'legacy'};
  await load(page,unknown,'FREMD.stromscript');const fixed=await snapshot(page);
  expect(fixed.blocks[0].runs[0][0]).toBe('INT. PRÜFZIMMER – FRÜHER MORGEN');
  expect(fixed.sourceImport.stromscriptUppercaseV1).toEqual({foreign:true});
  expect(fixed.sourceImport.stromscriptImportUppercase).toEqual(unknown.sourceImport.stromscriptImportUppercase);
  expect(fixed.sourceImport['stromscriptImportUppercase$1'].version).toBe(1);
  await append(page);const authored=await snapshot(page);await save(page);await page.reload();
  await expect(page.locator('#status')).toHaveText(/Lokal/);expect(await snapshot(page)).toEqual(authored);expect((await entry(page)).changed).toBe(false);
});
test('K3: already uppercase and fresh imports complete even with zero changed characters; each new import is independent',async({page})=>{
  await ready(page);
  const input='.INT. HALLE - TAG\n\n@MIRA\nHallo.\n';
  const documents=[];
  for(let i=0;i<2;i++){
    await page.locator('#file').setInputFiles({name:`NEU${i}.fountain`,mimeType:'text/plain',buffer:Buffer.from(input)});
    await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
    const initial=await snapshot(page);expect(initial.sourceImport.stromscriptImportUppercase.basis).toBe('import');
    await append(page);const authored=await snapshot(page);documents.push(authored);
    await save(page);await page.reload();await expect(page.locator('#status')).toHaveText(/Lokal/);
    expect(await snapshot(page)).toEqual(authored);expect((await entry(page)).changed).toBe(false);
  }
  expect(documents[0].blocks[0].id).not.toBe(documents[1].blocks[0].id);
});
