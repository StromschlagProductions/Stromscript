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
test('A1: Tippfehler und Korrektur im zweiten gleichnamigen Rollenabsatz ändert dessen Rollen-UUID', async ({ page }) => {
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
test('A1b: Sprechzusatz entfernen verbindet Absatz mit der anderen gleichnamigen Rolle', async ({ page }) => {
  await ready(page); await load(page, 'KOLLISION2.stromscript', JSON.stringify(legacy()));
  const para = page.locator('.tiptap>p[data-kind="2"]').nth(1);
  await para.click(); await page.keyboard.press('End');
  for (let i = 0; i < ' (TELEFON)'.length; i++) await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');
  const after = await roles(page);
  console.log('A1b nachher', JSON.stringify(after));
  expect(after[1][1]).toBe(id(21));
});
