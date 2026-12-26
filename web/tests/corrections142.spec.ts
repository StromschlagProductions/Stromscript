import { expect, test, type Page } from '@playwright/test';

/** B51–B55, synthetic text only. */
const id = (n: number) => '51000000-0000-4000-8000-' + String(n).padStart(12, '0');
const lines = [[0, 'INT. LEUCHTTURM - NACHT'], ...Array.from({ length: 60 }, (_, i) =>
  [[2, i % 2 ? 'JONAS' : 'MIRA'], [3, i === 40 ? 'Das Nebelhorn schweigt.' : `Satz Nummer ${i + 1}.`]]).flat(), [0, 'EXT. KLIPPE - TAG'], [1, 'Möwen.']] as [number, string][];
const doc = (base = 100) => ({ format: 'stromscript', version: 2, project: { roles: { [id(1)]: { name: 'MIRA' }, [id(2)]: { name: 'JONAS' } } },
  blocks: lines.map(([kind, text], i) => ({ id: id(base + i), kind, ...(kind === 2 ? { role: id(text === 'MIRA' ? 1 : 2) } : {}), runs: [[text, false, false]] })) });
async function start(page: Page) { await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit'); }
async function load(page: Page, name: string, data: object) {
  await page.locator('#file').setInputFiles({ name: name + '.stromscript', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
  await expect(page.locator('#document-tabs [aria-selected=true]')).toContainText(name);
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
const paragraphs = (page: Page) => page.evaluate(() => {
  const ids: string[] = [], texts: string[] = [];
  (document.querySelector('.tiptap') as any).editor.state.doc.forEach((n: any) => { ids.push(n.attrs.id); texts.push(n.textContent); });
  return { ids, texts, unique: new Set(ids).size === ids.length };
});
const stored = (page: Page, change: string, name = '') => page.evaluate(([change, name]) => new Promise<void>((done, fail) => {
  const open = indexedDB.open('keyval-store');
  open.onerror = () => fail(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('keyval', 'readwrite'), store = tx.objectStore('keyval');
    tx.oncomplete = () => { open.result.close(); done(); }; tx.onerror = () => fail(tx.error);
    store.openCursor().onsuccess = event => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result; if (!cursor) return;
      const key = String(cursor.key), value = cursor.value;
      if (key === 'stromscript-workspace-04' && change === 'break-manifest') cursor.update({ ...value, wasActive: value.active, active: 'missing' });
      if (key === 'stromscript-workspace-04' && change === 'mend-manifest') cursor.update({ ...value, active: value.wasActive });
      if (key.startsWith('stromscript-workspace-04:entry:') && value.name === name) {
        if (change === 'double-id') value.document.blocks[5].id = value.document.blocks[4].id;
        if (change === 'break-text') value.document.blocks[5].runs = 'x';
        if (change === 'double-id' || change === 'break-text') cursor.update(value);
      }
      cursor.continue();
    };
  };
}), [change, name]);

async function projectSearch(page: Page) {
  await page.locator('#find-replace').evaluate((b: HTMLButtonElement) => b.click());
  await page.getByRole('button', { name: 'Projektsuche …' }).click();
  return page.locator('#project-search');
}
test('B51 · Eingabetaste in der Projektsuche springt nur und ändert das Skript nicht', async ({ page }) => {
  await start(page); await load(page, 'TURM', doc()); const before = await paragraphs(page);
  let d = await projectSearch(page);
  await d.getByRole('searchbox').fill('Nebelhorn'); await expect(d.locator('.search-results button')).toHaveCount(1);
  await page.keyboard.press('Enter'); await expect(d).toHaveCount(0); await page.waitForTimeout(300);
  expect(await paragraphs(page)).toEqual(before);
  expect(await page.evaluate(() => getSelection()!.toString())).toBe('Nebelhorn');
  // Typed and confirmed before the first hit is listed.
  d = await projectSearch(page); await d.getByRole('searchbox').fill('Möwen'); await page.keyboard.press('Enter');
  await expect(d).toHaveCount(0); await expect.poll(() => page.evaluate(() => getSelection()!.toString())).toBe('Möwen');
  expect(await paragraphs(page)).toEqual(before);
});
test('B51 · vom Browser geteilte Absätze behalten eindeutige Kennungen', async ({ page }) => {
  await start(page); await load(page, 'TURM', doc());
  const result = await page.evaluate(() => {
    const e = (document.querySelector('.tiptap') as any).editor, n = e.state.doc.child(0), s = e.state.schema;
    // The same change as a DOM read after a native split: both parts carry the old id.
    e.view.dispatch(e.state.tr.replaceWith(0, n.nodeSize, [s.nodes.paragraph.create(n.attrs, s.text('INT.')), s.nodes.paragraph.create(n.attrs, s.text('TURM'))]));
    const ids: string[] = []; e.state.doc.forEach((p: any) => ids.push(p.attrs.id)); return { first: ids[0] === n.attrs.id, unique: new Set(ids).size === ids.length };
  });
  expect(result).toEqual({ first: true, unique: true });
});
test('B52 · doppelte Kennungen werden beim Start und beim Öffnen einer Datei repariert', async ({ page }) => {
  const alerts: string[] = []; page.on('dialog', d => { if (d.message()) alerts.push(d.message()); void d.accept(); });
  await start(page); await load(page, 'TURM', doc()); await load(page, 'KLIPPE', doc(500)); const before = await paragraphs(page);
  await stored(page, 'double-id', 'KLIPPE'); await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await expect(page.getByRole('tab')).toHaveCount(2); const after = await paragraphs(page);
  expect(after.unique).toBe(true); expect(after.texts).toEqual(before.texts); expect(alerts).toEqual([]);
  await page.locator('.tiptap > p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' X'); await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const broken = doc(900); broken.blocks[5].id = broken.blocks[4].id; await load(page, 'DATEI', broken);
  const file = await paragraphs(page); expect(file.unique).toBe(true); expect(file.texts).toEqual(lines.map(l => l[1])); expect(file.ids[4]).toBe(id(904));
});
test('B52 · ein unlesbares Skript sperrt die übrigen nicht und bleibt gespeichert', async ({ page }) => {
  const alerts: string[] = []; page.on('dialog', d => { if (d.message()) alerts.push(d.message()); void d.accept(); });
  await start(page); await load(page, 'TURM', doc()); await load(page, 'KLIPPE', doc(500));
  await stored(page, 'break-text', 'KLIPPE'); await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await expect(page.getByRole('tab')).toHaveCount(1); await expect(page.getByRole('tab')).toContainText('TURM');
  const d = page.getByRole('dialog', { name: 'Ein Skript konnte nicht geöffnet werden' }); await expect(d).toContainText('KLIPPE'); await d.getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.locator('.tiptap > p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' X'); await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  const kept = await page.evaluate(() => new Promise<string[]>(done => { const o = indexedDB.open('keyval-store'); o.onsuccess = () => { const names: string[] = []; o.result.transaction('keyval').objectStore('keyval').openCursor().onsuccess = e => { const c = (e.target as IDBRequest<IDBCursorWithValue>).result; if (!c) { o.result.close(); done(names.sort()); return; } if (String(c.key).startsWith('stromscript-workspace-04:entry:')) names.push(c.value.name + ':' + c.value.document.blocks.length); c.continue(); }; }; }));
  expect(kept).toEqual(['KLIPPE:' + lines.length, 'TURM:' + lines.length]); expect(alerts).toEqual([]);
  await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit'); await expect(page.getByRole('tab')).toHaveCount(1); await expect(page.locator('dialog[open]')).toHaveCount(0);
});
test('B52 · aus dem Wiederherstellungsbereich zurück zu allen Skripten, Zwischenzeitliches bleibt', async ({ page }) => {
  page.on('dialog', d => void d.accept());
  await start(page); await load(page, 'TURM', doc()); await load(page, 'KLIPPE', doc(500));
  await stored(page, 'break-manifest'); await page.reload();
  await expect(page.locator('#status')).toContainText('Wiederherstellungsbereich'); await expect(page.getByRole('tab')).toHaveCount(1);
  await page.locator('.tiptap').click(); await page.keyboard.type('INT. NOTLAGER'); await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
  await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit'); await expect(page.getByRole('tab')).toHaveCount(1);
  await stored(page, 'mend-manifest'); await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit');
  await expect(page.getByRole('tab')).toHaveCount(3);
  await page.getByRole('dialog', { name: 'Skripte wiederhergestellt' }).getByRole('button', { name: 'Schließen', exact: true }).click();
  await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit'); await expect(page.getByRole('tab')).toHaveCount(3); await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('tab').filter({ hasText: 'Wiederherstellungsbereich' }).click(); await expect(page.locator('.tiptap')).toContainText('INT. NOTLAGER');
  await page.getByRole('tab').filter({ hasText: 'TURM' }).click(); expect((await paragraphs(page)).texts).toEqual(lines.map(l => l[1]));
});
test('B53 · „Springen“ in Unterlagen & Berichte zeigt die Stelle im Skript', async ({ page }) => {
  await start(page); await load(page, 'TURM', doc());
  await page.locator('#workshop-section-5').click(); await page.getByRole('button', { name: 'Springen' }).nth(1).click();
  await expect(page.locator('#workshop-content')).toBeHidden();
  await expect(page.locator('.tiptap > p').filter({ hasText: 'EXT. KLIPPE - TAG' }).first()).toBeInViewport();
});
test('B54 · bei geschlossener rechter Seitenleiste endet das Skript am Fensterrand', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 900 }); await start(page); await load(page, 'TURM', doc());
  if (!await page.locator('body').evaluate(b => b.classList.contains('workshop-open'))) await page.locator('#workshop-toggle').click();
  if (await page.locator('#navigator-toggle').getAttribute('aria-expanded') === 'true') await page.locator('#navigator-toggle').click();
  await expect.poll(() => page.locator('main').evaluate(m => Math.round(m.getBoundingClientRect().right))).toBe(1500);
  expect(await page.locator('main').evaluate(m => m.getBoundingClientRect().left)).toBeGreaterThan(100);
  await page.locator('#workshop-toggle').click(); await expect.poll(() => page.locator('main').evaluate(m => [Math.round(m.getBoundingClientRect().left), Math.round(m.getBoundingClientRect().right)])).toEqual([0, 1500]);
});
test('B55 · Alt+Z zeigt die Schreibstelle mit Text davor, auf Wunsch in der Mitte', async ({ page }) => {
  await start(page); await load(page, 'TURM', doc());
  const share = () => page.evaluate(() => { const v = (document.querySelector('.tiptap') as any).editor.view, m = document.querySelector('main')!.getBoundingClientRect(), c = v.coordsAtPos(v.state.selection.head); return ((c.top + c.bottom) / 2 - m.top) / m.height; });
  const away = async () => { await page.locator('main').hover(); await page.mouse.wheel(0, -20000); await expect.poll(() => page.locator('main').evaluate(m => m.scrollTop)).toBe(0); await page.locator('.tiptap > p').first().click(); };
  await page.locator('.tiptap > p').nth(82).click(); await page.keyboard.press('End'); await page.keyboard.type(' Neu.'); await away();
  await page.keyboard.press('Alt+z'); await expect.poll(share).toBeGreaterThan(.25); expect(await share()).toBeLessThan(.45);
  await page.getByText('Ansicht', { exact: true }).click(); await page.locator('#writing-center').click(); await away();
  await page.keyboard.press('Alt+z'); await page.waitForTimeout(500); expect(Math.abs(await share() - .5)).toBeLessThan(.05);
});
