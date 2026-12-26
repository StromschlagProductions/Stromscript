import { test, expect, type Page } from '@playwright/test';

const id = (n: number) => '7f320000-0000-4000-8000-' + String(n).padStart(12, '0');
async function open(page: Page, n = 1) {
  if (n === 1) {
    await page.goto('./');
    if (process.env.STROM_EXPECTED_COMMIT)
      expect((await (await page.request.get('./build-info.json')).json()).sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
    await expect(page.locator('#status')).toHaveText('Lokal bereit');
  }
  const fixture = {
    format: 'stromscript', version: 2, documentId: id(90 + n),
    project: {
      roles: { [id(21)]: { name: 'MIRA', description: 'Karte [A]' } },
      ideas: [{ id: id(31), text: 'Karte [A] Notiz' }, { id: id(32), text: 'Karte [A] Gedanke' }],
      scriptNotes: { format: 'stromscript.script-notes', version: 1, items: [{ ideaId: id(31), position: 0 }] },
    },
    blocks: [{ id: id(1), kind: 0, runs: [['INT. LABOR',false,false]] },
      { id: id(2), kind: 1, runs: [['Karte ',false,false],['[A] ' + n,false,true]] },
      { id: id(3), kind: 1, runs: [['Rückkehr',false,false]] }],
  };
  await page.locator('#file').setInputFiles({ name: 'TEST' + n + '.stromscript',
    mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
async function search(page: Page) {
  await page.locator('#find-replace').evaluate((b: HTMLButtonElement) => b.click());
  await page.getByRole('button', { name: 'Projektsuche …' }).click();
  const d = page.locator('#project-search');
  await d.getByRole('searchbox').fill('karte [A]');
  await expect(d.locator('.search-results button')).toHaveCount(4);
  const first = d.locator('.search-results button').first();
  await expect(first).toBeInViewport({ratio:0.9});
  return d;
}
test('I52 · last edit survives reading, text selection and switching scripts', async ({page}) => {
  await open(page);
  const mark = page.locator('#writing-position');
  await expect(mark).toBeDisabled();
  await page.locator('.tiptap > p').filter({ hasText: 'Rückkehr' }).first().click();
  await page.keyboard.press('End');
  await page.keyboard.type('Test');
  await expect(mark).toBeEnabled();
  await page.locator('.tiptap > p').filter({ hasText: 'Karte' }).first().click();
  await page.keyboard.press('Alt+z');
  await page.keyboard.type('!');
  await expect(page.locator('.tiptap > p').filter({ hasText: 'Rückkehr' }).first()).toContainText('Test!');
  await open(page, 2);
  await expect(mark).toBeDisabled();
});
test('I53 · local copy and offline package have separate receipts', async ({page}) => {
  await open(page);
  await page.getByText('Datei',{exact:true}).first().click();
  await page.locator('#local-backups').focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#offline-check')).toBeFocused();
  await page.keyboard.press('Enter');
  const d = page.locator('#offline-readiness');
  await expect(d.locator('.local')).toContainText('gespeichert und lesbar', {timeout: 20000});
  await expect(d.locator('.remote')).toContainText('Drive');
  if (!test.info().config.metadata.scriptToolsBuilt && !await page.evaluate(() => !!navigator.serviceWorker?.controller))
    await expect(d.locator('strong')).toContainText('nicht bestätigt');
  await page.keyboard.press('Escape');
  await expect(d).toHaveCount(0);
  if (test.info().config.metadata.scriptToolsBuilt) {
    await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
    await page.context().setOffline(true);
    await page.reload();
    await expect(page.locator('.tiptap > p').filter({hasText:'Rückkehr'}).first()).toBeVisible();
    await page.locator('#offline-check').evaluate((b: HTMLButtonElement) => b.click());
    await expect(d.locator('strong')).toHaveText('Offline schreiben möglich', {timeout: 20000});
    // Isolated browser profile, no requests or mutations on the server.
    await page.evaluate(async () => {
      for (const key of await caches.keys()) if (key.startsWith('stromscript-v2-'))
        await (await caches.open(key)).delete('/Stromscript/index.html');
    });
    await d.getByText('Erneut prüfen').click();
    await expect(d.locator('strong')).toContainText('nicht bestätigt', {timeout: 20000});
    await expect(d.locator('.local')).toContainText('lesbar');
  }
});
test('I54 · automatic width reacts to the available viewport and leaves numeric zoom independent', async ({page}) => {
  await page.setViewportSize({width:1400,height:850});
  await open(page);
  const scale = () => page.evaluate(() => Number(document.documentElement.style.getPropertyValue('--view-zoom')));
  await page.locator('#zoom').selectOption('fit');
  const wide = await scale();
  await page.setViewportSize({width:770,height:850});
  await expect.poll(scale).toBeLessThan(wide);
  await expect(page.locator('#zoom')).toHaveValue('fit');
  await page.reload();
  await expect(page.locator('#zoom')).toHaveValue('fit');
  await page.locator('#zoom').selectOption('125');
  await page.setViewportSize({width:1400,height:850});
  await expect.poll(scale).toBe(1.25);
});
test('I55 · literal project search deduplicates notes, filters and navigates to another script', async ({page}) => {
  await open(page);
  await open(page, 2);
  const d = await search(page);
  const rows = d.locator('.search-results button');
  await d.locator('select').selectOption({index:1});
  await expect(rows).toHaveCount(8);
  for (const name of ['Ideen und Gedanken','Rollen','Skripttext']) await d.getByLabel(name,{exact:true}).uncheck();
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('Notiz');
  await d.getByLabel('Skripttext').check();
  await rows.filter({hasText:'TEST1'}).filter({hasText:'Skripttext'}).click();
  await expect.poll(() => page.evaluate(() => getSelection()?.toString())).toBe('Karte [A]');
  await expect(page.locator('.tiptap > p').filter({hasText:'Karte [A] 1'}).first()).toBeVisible();
});
test('I55 · roles and thoughts open in their existing views', async ({page}) => {
  await open(page);
  const d = await search(page);
  await d.locator('.search-results button').filter({hasText:'Rollen'}).click();
  await expect(page.locator('.role-detail textarea').first()).toHaveValue('Karte [A]');
  await page.evaluate(() => window.dispatchEvent(new Event('strom-open-script')));
  const again = await search(page);
  await again.locator('.search-results button').filter({hasText:'Gedanke'}).click();
  await expect(page.locator('.idea').filter({hasText:'Gedanke'}).first()).toBeVisible();
});
