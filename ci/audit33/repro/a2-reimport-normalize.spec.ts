// AUDIT 18.12.2026 (Claude): Reproduktion, nur synthetische Daten.
import { test, expect, type Page } from '@playwright/test';
const id = (n: number) => `a2000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
async function ready(page: Page) { page.on('dialog', d => d.accept()); await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
const texts = (page: Page) => page.evaluate(async () => {
  const { editor } = await import('/Stromscript/src/main.ts' as string);
  const out: string[] = []; editor.state.doc.forEach((n: any) => out.push(n.attrs.kind + ':' + n.textContent)); return out;
});
const entry = (page: Page) => page.evaluate(async () => { const w = await import('/Stromscript/src/workspace.ts' as string); const e = w.activeEntry(); return { changed: e.changed, upperV1: JSON.stringify(e.document.sourceImport?.stromscriptUppercaseV1 ?? null).length }; });
test('A2: nach Import neu geschriebene Szene/Rolle wird beim nächsten Öffnen umgeschrieben und als Änderung markiert', async ({ page }) => {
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
  console.log('A2 vor Neuladen', JSON.stringify(await texts(page)), JSON.stringify(await entry(page)));
  await page.reload(); await expect(page.locator('#status')).toHaveText(/Lokal/);
  await page.waitForTimeout(1500);
  const t = await texts(page);
  console.log('A2 nach Neuladen', JSON.stringify(t), JSON.stringify(await entry(page)));
  expect(t.some(x => x.includes('INT. Küche - Abend')), 'vom Autor geschriebener Text bleibt beim bloßen Öffnen unverändert').toBe(true);
});
