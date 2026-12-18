// AUDIT 18.12.2026 (Claude): unabhängiger Abgleich Bildschirmzeilen ↔ tatsächlich exportierte PDF.
// Liest das PDF ausschließlich mit poppler (pdffonts/pdftotext), nicht mit Generatordaten.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
async function ready(page: Page) { page.on('dialog', d => d.accept()); await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLocaleUpperCase('de');
for (const zoom of ['125', '150']) for (const profile of ['classic', 'compact'])
test(`A3 Bildschirmzeilen = PDF-Zeilen und Seiten · ${profile} · ${zoom} %`, async ({ page }, info) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await ready(page);
  const fixture = readFileSync(resolve('../shared/fixtures/pages-061.json'), 'utf8');
  await page.locator('#file').setInputFiles({ name: 'SEITEN.stromscript', mimeType: 'application/octet-stream', buffer: Buffer.from(fixture) });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  // Profil über vorhandene Auswahl, falls angeboten; Zoom über Dropdown.
  await page.locator('#profile').selectOption(profile);
  await page.locator('#zoom').selectOption(zoom);
  await page.waitForFunction(() => document.querySelector<HTMLElement>('.tiptap')?.dataset.pagination === 'ready' || document.querySelector('#paper [data-pagination="ready"]') !== null, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const screen = await page.evaluate(() => {
    const breaks = [...document.querySelectorAll<HTMLElement>('.tiptap .page-break')].map(e => e.getBoundingClientRect().top + window.scrollY + document.querySelector('main')!.scrollTop);
    const out: { page: number; text: string; kind: number }[] = [];
    for (const p of document.querySelectorAll<HTMLElement>('.tiptap > p')) {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement?.closest('[contenteditable="false"], .scene-cast, .page-break') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const lines = new Map<number, string>();
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.textContent ?? '';
        for (let i = 0; i < t.length; i++) {
          const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
          const rect = [...r.getClientRects()].find(x => x.width > 0) ?? r.getBoundingClientRect();
          const y = Math.round(rect.top + rect.height / 2 + document.querySelector('main')!.scrollTop);
          const key = [...lines.keys()].find(k => Math.abs(k - y) < 4) ?? y;
          lines.set(key, (lines.get(key) ?? '') + t[i]);
        }
      }
      for (const [y, text] of [...lines].sort((a, b) => a[0] - b[0])) if (text.trim())
        out.push({ page: breaks.filter(b => b < y).length, text, kind: Number(p.dataset.kind) });
    }
    return { out, pages: breaks.length + 1, profile: document.body.dataset.profile, zoom: getComputedStyle(document.documentElement).getPropertyValue('--view-zoom') };
  });
  const dir = resolve('test-results/audit-pdf'); mkdirSync(dir, { recursive: true });
  const pdfPath = resolve(dir, `a3-${profile}-${zoom}.pdf`);
  const download = page.waitForEvent('download');
  await page.locator('#pdf').click();
  await (await download).saveAs(pdfPath);
  const fonts = execFileSync('pdffonts', [pdfPath], { encoding: 'utf8' });
  const pdfPages = execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8' }).split('\f').filter((_, i, a) => i < a.length - 1 || _.trim());
  const pdfLines = pdfPages.map(p => p.split('\n').map(norm).filter(Boolean));
  // Jede Bildschirmzeile muss auf derselben PDF-Seite als Zeilenbestandteil in gleicher Reihenfolge vorkommen.
  const problems: string[] = [];
  const cursor = pdfLines.map(() => 0);
  for (const line of screen.out) {
    const want = norm(line.text), pg = pdfLines[line.page];
    if (!pg) { problems.push(`Seite ${line.page + 1} fehlt im PDF: ${want}`); continue; }
    let found = -1;
    for (let i = cursor[line.page]; i < pg.length; i++) if (pg[i].includes(want)) { found = i; break; }
    if (found < 0) {
      const elsewhere = pdfLines.findIndex(l => l.some(x => x.includes(want)));
      problems.push(`S${line.page + 1} k${line.kind}: „${want}“ ${elsewhere < 0 ? 'nicht als Zeile im PDF' : 'im PDF auf Seite ' + (elsewhere + 1)}`);
    } else cursor[line.page] = found + 1;
  }
  const summary = { profile: screen.profile, zoom: screen.zoom, screenPages: screen.pages, pdfPages: pdfLines.length, screenLines: screen.out.length, problems: problems.length, first: problems.slice(0, 12) };
  console.log('A3', JSON.stringify(summary));
  console.log('A3_FONTS', fonts.split('\n').slice(2).filter(Boolean).map(l => l.replace(/\s+/g, ' ')).join(' | '));
  writeFileSync(resolve(dir, `a3-${profile}-${zoom}.json`), JSON.stringify({ summary, screen }, null, 1));
  expect(screen.pages).toBe(pdfLines.length);
  expect(problems).toEqual([]);
});
