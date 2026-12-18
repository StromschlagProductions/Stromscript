// AUDIT 18.12.2026 (Claude): Dauer des Dokumentwechsels zwischen zwei langen Skripten (224 S.).
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
async function ready(page: Page) { await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
test('A5: Tabwechsel lange Dokumente – Zeit bis Pagination bereit und längste Blockade', async ({ page }) => {
  test.setTimeout(300000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await ready(page);
  const long = readFileSync('/tmp/long063.json', 'utf8');
  for (const name of ['LANG-A.stromscript', 'LANG-B.stromscript']) {
    await page.locator('#file').setInputFiles({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(long) });
    await expect(page.locator('#status')).toHaveText(/Lokal/, { timeout: 60000 });
    await page.waitForTimeout(3000);
  }
  await page.evaluate(() => { (window as any).__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) (window as any).__lt.push(e.duration); }).observe({ type: 'longtask', buffered: false }); });
  const results: any[] = [];
  for (let i = 0; i < 6; i++) {
    const target = i % 2 ? 'LANG-B' : 'LANG-A';
    await page.evaluate(() => { (window as any).__lt = []; });
    const t0 = await page.evaluate(() => performance.now());
    await page.getByRole('tab', { name: new RegExp(target) }).click();
    await page.waitForFunction(() => document.querySelector<HTMLElement>('#paper .tiptap, .tiptap')?.closest('#paper')?.querySelector('[data-pagination]') ? true : true);
    const r = await page.evaluate(async (t0) => {
      const p = () => document.querySelector<HTMLElement>('#paper')!;
      const start = performance.now();
      while (p().dataset.pagination !== 'ready' && performance.now() - start < 30000) await new Promise(r => requestAnimationFrame(() => r(null)));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
      const lt = (window as any).__lt as number[];
      return { ms: Math.round(performance.now() - t0), pagination: p().dataset.pagination, longest: Math.round(Math.max(0, ...lt)), count: lt.length };
    }, t0);
    results.push({ target, ...r });
  }
  console.log('A5', JSON.stringify(results));
  // Erstaktivierung nach Neuladen: aktiver Tab wird wiederhergestellt, der andere ist kalt.
  await page.reload(); await expect(page.locator('#status')).toHaveText(/Lokal/, { timeout: 60000 });
  await page.evaluate(() => { (window as any).__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) (window as any).__lt.push(e.duration); }).observe({ type: 'longtask', buffered: true }); });
  await page.waitForTimeout(3000);
  const cold: any[] = [];
  for (const target of ['LANG-A', 'LANG-B']) {
    await page.evaluate(() => { (window as any).__lt = []; });
    const t0 = await page.evaluate(() => performance.now());
    await page.getByRole('tab', { name: new RegExp(target) }).click();
    cold.push({ target, ...(await page.evaluate(async (t0) => {
      const p = () => document.querySelector<HTMLElement>('#paper')!; const start = performance.now();
      while (p().dataset.pagination !== 'ready' && performance.now() - start < 30000) await new Promise(r => requestAnimationFrame(() => r(null)));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
      const lt = (window as any).__lt as number[];
      return { ms: Math.round(performance.now() - t0), pagination: p().dataset.pagination, longest: Math.round(Math.max(0, ...lt)), count: lt.length };
    }, t0)) });
  }
  console.log('A5_KALT', JSON.stringify(cold));
});
