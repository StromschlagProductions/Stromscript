// AUDIT 18.12.2026 (Claude): Zoomanker gegen programmatische Sprünge (Suchen über Werkzeugleiste).
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
async function ready(page: Page) { await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
for (const viaZoom of [true, false])
test(`A4: Suchtreffer bleibt sichtbar ${viaZoom ? 'nach Zoomwechsel' : 'ohne Zoomwechsel (Kontrolle)'}`, async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await ready(page);
  const doc = JSON.parse(readFileSync(resolve('../shared/fixtures/pages-061.json'), 'utf8'));
  // Eindeutiges Suchwort weit hinten einfügen (synthetisch).
  const last = doc.blocks.filter((b: any) => b.kind === 3).at(-1); last.runs[0][0] += ' ZIELWORTQ';
  await page.locator('#file').setInputFiles({ name: 'ANKER.stromscript', mimeType: 'application/octet-stream', buffer: Buffer.from(JSON.stringify(doc)) });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await page.locator('#zoom').selectOption('150');
  // Am Anfang bleiben; Cursor in den ersten Absatz.
  await page.locator('.tiptap > p').first().click();
  if (viaZoom) { await page.locator('#zoom').selectOption('125'); await page.waitForTimeout(800); }
  page.once('dialog', d => d.accept('ZIELWORTQ'));
  await page.locator('#quick-search').click();
  await page.waitForTimeout(1500);
  const result = await page.evaluate(async () => {
    const { editor } = await import('/Stromscript/src/main.ts' as string);
    const sel = editor.state.selection; const text = editor.state.doc.textBetween(sel.from, sel.to);
    const c = editor.view.coordsAtPos(sel.from), m = document.querySelector('main')!.getBoundingClientRect();
    return { text, visible: c.top >= m.top && c.bottom <= m.bottom, caretTop: Math.round(c.top), mainTop: Math.round(m.top), mainBottom: Math.round(m.bottom), scrollTop: document.querySelector('main')!.scrollTop };
  });
  console.log('A4', viaZoom, JSON.stringify(result));
  expect(result.text).toBe('ZIELWORTQ');
  expect(result.visible, 'gefundene Stelle muss im Skriptbereich sichtbar sein').toBe(true);
});
