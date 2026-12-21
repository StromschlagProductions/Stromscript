// AUDIT 18.12.2026 (Claude): Reproduktion, nur synthetische Daten. Keine Produktänderung.
import { test, expect, type Page } from '@playwright/test';
const id = (n: number) => `a1000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
async function ready(page: Page) {
  page.on('dialog', d => d.accept());
  await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit');
}
async function load(page: Page, name: string, value: string) {
  await page.locator('#file').setInputFiles({ name, mimeType:'application/octet-stream', buffer: Buffer.from(value) });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
const roles = (page: Page) => page.evaluate(async () => {
  const { editor } = await import('/Stromscript/src/main.ts' as string);
  const out: [string, string|null][] = [];
  editor.state.doc.forEach((n: any) => { if (n.attrs.kind === 2) out.push([n.textContent, n.attrs.role]); });
  return out;
});
function legacy() {
  // Zwei getrennte Altrollen „Groß“ und „Gross“ mit eigener Sprecherzuordnung (wie im vorhandenen Test).
  return {format:'stromscript',version:2,documentId:id(80),
    sourceImport:{format:'fadein',xml:'<document/>'},
    speakers:{[id(20)]:'Stimme A',[id(21)]:'Stimme B'},
    project:{roles:{[id(20)]:{name:'Groß'},[id(21)]:{name:'Gross'}},roleOrder:[id(21),id(20)]},
    blocks:[{id:id(1),kind:0,runs:[['INT. Prüfraum – Tag',false,false]]},
      {id:id(2),kind:2,role:id(20),runs:[['Groß',false,false]]},{id:id(3),kind:3,runs:[['Erster Dialog.',false,false]]},
      {id:id(4),kind:2,role:id(21),runs:[['Gross (Telefon)',false,false]]},{id:id(5),kind:3,runs:[['Zweiter Dialog.',false,false]]}]};
}
test('A1: Tippfehler und Korrektur erhalten die zweite gleichnamige Rollen-UUID', async ({ page }) => {
  await ready(page); await load(page, 'KOLLISION.stromscript', JSON.stringify(legacy()));
  const before = await roles(page);
  console.log('A1 vorher', JSON.stringify(before));
  expect(before[1][1]).toBe(id(21));
  // Cursor ans Ende des zweiten Rollenabsatzes, ein Zeichen tippen und wieder löschen.
  const para = page.locator('.tiptap>p[data-kind="2"]').nth(1);
  await para.click(); await page.keyboard.press('End');
  await page.keyboard.type('X'); await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');
  const after = await roles(page);
  console.log('A1 nachher', JSON.stringify(after));
  expect.soft(after[1][0]).toBe(before[1][0]);
  expect(after[1][1], 'Rolle des zweiten Absatzes nach Tippen+Löschen').toBe(id(21));
});
test('A1b: Sprechzusatz entfernen erhält die zweite gleichnamige Rolle', async ({ page }) => {
  await ready(page); await load(page, 'KOLLISION2.stromscript', JSON.stringify(legacy()));
  const para = page.locator('.tiptap>p[data-kind="2"]').nth(1);
  await para.click(); await page.keyboard.press('End');
  for (let i = 0; i < ' (TELEFON)'.length; i++) await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');
  const after = await roles(page);
  console.log('A1b nachher', JSON.stringify(after));
  expect(after[1][1]).toBe(id(21));
});

async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import('/Stromscript/src/main.ts' as string);
    const { fromEditor } = await import('/Stromscript/src/model.ts' as string);
    return fromEditor(editor.getJSON());
  });
}
async function replaceRole(page: Page, text: string) {
  await page.locator('.tiptap>p[data-kind="2"]').nth(1).click();
  await page.keyboard.press('Home'); await page.keyboard.press('Shift+End');
  if(text) await page.keyboard.type(text); else await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');
}
test('K2: exact equal labels, undo/redo, save/restart, edits spanning restart and unchanged casting', async ({page}) => {
  const raw = legacy();
  Object.assign(raw.project, { people: {[id(30)]:{alias:'Person B'}},final:{[id(21)]:id(30)},
    applications:[{id:id(40),role:id(21),person:id(30),notes:'Synthetische Bewerbung'}],
    coordination:{[id(21)]:{confirmed:true,notes:'Synthetisch'}} });
  raw.blocks[3].runs = [['Gross',false,false]];
  (raw.blocks[3] as any).future = { untouched: true };
  (raw.blocks[3] as any).stromscriptRoleEditV1 = { foreign: true };
  await ready(page); await load(page,'IDENTISCH.stromscript',JSON.stringify(raw));
  const normalized = await snapshot(page);
  await replaceRole(page,'GROSSX');
  expect((await roles(page))[1][1]).not.toBe(id(20));
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await page.reload(); await expect(page.locator('.tiptap>p[data-kind="2"]').nth(1)).toHaveText('GROSSX');
  await page.locator('.tiptap>p[data-kind="2"]').nth(1).click(); await page.keyboard.press('End'); await page.keyboard.press('Backspace'); await page.keyboard.press('Escape');
  expect((await roles(page))[1][1]).toBe(id(21));
  await page.keyboard.press('Control+z'); expect((await roles(page))[1][0]).toBe('GROSSX');
  await page.keyboard.press('Control+y'); expect((await roles(page))[1]).toEqual(['GROSS',id(21)]);
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await page.reload(); await expect(page.locator('.tiptap>p[data-kind="2"]').nth(1)).toHaveText('GROSS');
  const actual = await snapshot(page);
  expect(actual.speakers).toEqual(normalized.speakers);
  expect(actual.project).toEqual(normalized.project);
  expect(actual.blocks.map((b:any)=>[b.id,b.role])).toEqual(normalized.blocks.map((b:any)=>[b.id,b.role]));
  expect(actual.blocks[3].future).toEqual({untouched:true});
  expect(actual.blocks[3].stromscriptRoleEditV1).toEqual({foreign:true});
});
test('K2: deliberate unique role switch, new role and ambiguous copied paragraph never select by order', async ({page}) => {
  const raw=legacy(); (raw.project.roles as any)[id(22)]={name:'NORA'};
  await ready(page); await load(page,'WECHSEL.stromscript',JSON.stringify(raw));
  await replaceRole(page,'NORA'); expect((await roles(page))[1][1]).toBe(id(22));
  await replaceRole(page,'NEUE FIGUR'); const fresh=(await roles(page))[1][1];
  expect(fresh).toBeTruthy(); expect([id(20),id(21),id(22)]).not.toContain(fresh);
  // A native paragraph copy retains a known authoritative role UUID, while
  // starting a new paragraph identity. Its label must not select the other cast.
  await page.locator('.tiptap>p').last().click(); await page.keyboard.press('End');
  await page.evaluate(()=> {
    const data=new DataTransfer(); data.setData('application/x-stromscript-v1',JSON.stringify({format:'stromscript',version:2,blocks:[{id:'a1000000-0000-4000-8000-000000000004',kind:2,role:'a1000000-0000-4000-8000-000000000021',runs:[['GROSS',false,false]]}]}));
    document.querySelector('.tiptap')!.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
  });
  const actual=await snapshot(page), copied=actual.blocks.filter((b:any)=>b.kind===2).at(-1);
  expect(copied.id).not.toBe(id(4)); expect(copied.role).toBe(id(21));
  expect(actual.speakers).toEqual(raw.speakers);
});
test('K2: a stored suspicious binding is preserved, never guessed back from its label',async({page})=>{
  const raw=legacy(); raw.blocks[3].role=id(20);
  await ready(page); await load(page,'KEINE_HEILUNG.stromscript',JSON.stringify(raw));
  expect((await roles(page))[1][1]).toBe(id(20));
  const p=page.locator('.tiptap>p[data-kind="2"]').nth(1); await p.click(); await page.keyboard.press('End'); await page.keyboard.type('X'); await page.keyboard.press('Backspace'); await page.keyboard.press('Escape');
  expect((await roles(page))[1][1]).toBe(id(20));
});
test('K2: suffix replacement and complete deletion/retyping retain the observed identity through undo/redo',async({page})=>{
  await ready(page);await load(page,'ZUSATZ.stromscript',JSON.stringify(legacy()));
  await replaceRole(page,'GROSS (V.O.)');expect((await roles(page))[1]).toEqual(['GROSS (V.O.)',id(21)]);
  await replaceRole(page,'');expect((await roles(page))[1][1]).toBeNull();
  await page.keyboard.type('GROSS (FUNK)');await page.keyboard.press('Escape');
  expect((await roles(page))[1]).toEqual(['GROSS (FUNK)',id(21)]);
  await page.keyboard.press('Control+z');await page.keyboard.press('Control+Shift+z');
  expect((await roles(page))[1]).toEqual(['GROSS (FUNK)',id(21)]);
});

test('K2: equal labels and suffix-only aliases resolve ambiguous candidates independently of insertion order',async()=>{
  const {addRole,assignRole}=await import('../src/roles');
  for(const order of [[20,21],[21,20]]){
    const exact=new Map<string,Set<string>>();for(const n of order)addRole(exact,(n===20?'Groß':'Gross').toLocaleUpperCase('de'),id(n));
    expect(assignRole(exact,'GROSS',()=>id(99))).toBe(id(99));
    const variants=new Map<string,Set<string>>();for(const n of order)addRole(variants,n===20?'IDA (TELEFON)':'IDA (FUNK)',id(n));
    expect(assignRole(variants,'IDA',()=>id(99))).toBe(id(99));
  }
  const known=new Map<string,Set<string>>();addRole(known,'MIRA',id(22));
  expect(assignRole(known,'MIRA (TELEFON)',()=>id(99))).toBe(id(22));
});

test('K2: native ß/ss labels retain text and UUID when the author types the same visible spelling',async({page})=>{
  const raw=legacy();delete (raw as any).sourceImport;
  await ready(page);await load(page,'NATIV.stromscript',JSON.stringify(raw));
  const p=page.locator('.tiptap>p[data-kind="2"]').first();await p.click();await page.keyboard.press('Home');await page.keyboard.press('Shift+End');await page.keyboard.type('Gross');await page.keyboard.press('Escape');
  expect((await roles(page))[0]).toEqual(['GROSS',id(20)]);
  await page.keyboard.type('X');await page.keyboard.press('Backspace');await page.keyboard.press('Escape');
  expect((await roles(page))[0]).toEqual(['GROSS',id(20)]);
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');await page.reload();
  await expect(page.locator('.tiptap>p[data-kind="2"]').first()).toHaveText('GROSS');
  expect((await roles(page))[0][1]).toBe(id(20));expect((await snapshot(page)).speakers).toEqual(raw.speakers);
});

test('K2: explicit global rename clears stale edit affinity in the same undoable operation',async({page})=>{
  await ready(page);await load(page,'UMBENENNEN.stromscript',JSON.stringify(legacy()));
  const p=page.locator('.tiptap>p[data-kind="2"]').nth(1);await p.click();await page.keyboard.press('End');await page.keyboard.type('X');await page.keyboard.press('Escape');
  const affinity=(d:any)=>Object.values(d.blocks[3]).some((v:any)=>v?.schema==='stromscript/role-edit');
  expect(affinity(await snapshot(page))).toBe(true);
  await page.evaluate(async(id)=>{const {editor}=await import('/Stromscript/src/main.ts' as string);const {renameRole}=await import('/Stromscript/src/session.ts' as string);renameRole(editor,id,'NORA');},id(21));
  expect(affinity(await snapshot(page))).toBe(false);
  await page.keyboard.press('Control+z');expect(affinity(await snapshot(page))).toBe(true);
  await page.keyboard.press('Backspace');await page.keyboard.press('Escape');expect((await roles(page))[1][1]).toBe(id(21));
});
