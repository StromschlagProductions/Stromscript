import { expect, test, type Page } from '@playwright/test';
import { clean, correctNames, knownNames } from '../src/dictation/names';

/** I07 – synthetic text and a synthetic tone; the speech model is replaced. */
const id = (n: number) => '07000000-0000-4000-8000-' + String(n).padStart(12, '0');
const roles: Record<string, number> = { MIRA: 1, JONAS: 2, WIRTIN: 3 };
type Line = [number, string];
const base: Line[] = [[0, 'INT. LEUCHTTURM - NACHT'], [5, 'Wind.'], [2, 'MIRA'], [3, 'Hörst du das?'], [2, 'JONAS'], [3, 'Das ist nur der Wind.'],
  [0, 'EXT. BISPERODE - TAG'], [5, 'Vögel.']];
const doc = (lines: Line[] = base) => ({ format: 'stromscript', version: 2, project: { roles: Object.fromEntries(Object.entries(roles).map(([name, n]) => [id(n), { name }])), roleOrder: [id(1), id(2), id(3)] },
  blocks: lines.map(([kind, text], i) => ({ id: id(100 + i), kind, ...(kind === 2 && text ? { role: id(roles[text]) } : {}), runs: text ? [[text, false, false]] : [] })) });

async function setup(page: Page, { stored = true, gpu = true, delay = 40 } = {}) {
  await page.addInitScript(({ stored, gpu }) => {
    if (gpu) Object.defineProperty(navigator, 'gpu', { configurable: true, value: { requestAdapter: async () => ({ info: {}, features: new Set() }) } });
    (window as any).microphones = [];
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext(), tone = context.createOscillator(), out = context.createMediaStreamDestination(); tone.connect(out); tone.start(); await context.resume();
      (window as any).microphones.push(out.stream); return out.stream;
    };
    // Only its size counts here: a model of 564 MB is on this device.
    if (stored && !sessionStorage.getItem('prepared')) { sessionStorage.setItem('prepared', '1'); void caches.open('transformers-cache').then(cache => cache.put('/model', new Response('x', { headers: { 'content-length': '564000000' } }))); }
  }, { stored, gpu });
  await page.route('**/dictation/worker.js', route => route.fulfill({ contentType: 'text/javascript', body: `
    const say=['Der Wind klopft nicht, Jonas.','»Doch. Dreimal.«','Schritte auf der Treppe.','Wer ist da?','Niemand.','Noch einer.'];let n=0;
    onmessage=({data})=>{
      if(data.type==='load'){postMessage({type:'progress',loaded:2e8,total:5.64e8});setTimeout(()=>{postMessage({type:'starting'});postMessage({type:'ready'});},300);return;}
      const seconds=data.audio.length/16000;self.last??=0;
      // A preview grows, the final text belongs to the longest audio of the take.
      if(seconds<self.last)n++;self.last=seconds;const words=say[n%say.length];
      setTimeout(()=>postMessage({type:'text',id:data.id,text:words}),${delay});};` }));
  await page.goto('./'); await expect(page.locator('#status')).toHaveText('Lokal bereit');
}
async function load(page: Page, name = 'TURM', data: object = doc()) {
  await page.locator('#file').setInputFiles({ name: name + '.stromscript', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) });
  await expect(page.locator('#document-tabs [aria-selected=true]')).toContainText(name); await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
}
const at = (page: Page, n: number) => page.locator('.tiptap > p').nth(n);
const script = (page: Page) => page.evaluate(() => { const out: string[] = []; (document.querySelector('.tiptap') as any).editor.state.doc.forEach((n: any) => out.push(n.attrs.kind + ':' + n.textContent)); return out; });
const lines = (list: Line[]) => list.map(([kind, text]) => kind + ':' + text);
async function start(page: Page) { await page.keyboard.press('Alt+m'); await expect(page.locator('#dictation-status')).toContainText('Halte eine Taste gedrückt'); }
async function startEmpty(page: Page) { await page.keyboard.press('Alt+m'); await expect(page.locator('#dictation-status')).toContainText('Wähle rechts die Rollen'); }
async function speak(page: Page, key: string, ms = 1500) { const before = (await script(page)).join('|'); await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await expect.poll(async () => (await script(page)).join('|')).not.toBe(before); }

test('Namen und Anführungszeichen: nur unbekannte Wörter werden angeglichen', () => {
  const names = knownNames(['ELMAR', 'MARA', 'KELLNER', 'ALTE FRAU'], ['INT. KIRCHE COPPENBRÜGGE - NACHT', 'EXT. BISPERODE - TAG']);
  expect(names).toEqual(['Elmar', 'Mara', 'Kellner', 'Alte', 'Frau', 'Kirche', 'Coppenbrügge', 'Bisperode']);
  expect(correctNames('Elma, wir fahren nach Koppenbrücke.', names, new Set(['Elma', 'Koppenbrücke']))).toBe('Elmar, wir fahren nach Coppenbrügge.');
  expect(correctNames('Der Keller gehört Elmar. Elmars Mama wartet.', names, new Set(['Elmars', 'Elmar']))).toBe('Der Keller gehört Elmar. Elmars Mama wartet.');
  expect(clean(' »Nein, warte!« ')).toBe('Nein, warte!'); expect(clean('Untertitel der Amara.org-Community')).toBe(''); expect(clean('Er sagte „Nein“ und ging.')).toBe('Er sagte „Nein“ und ging.');
});

test.describe('mit Mikrofon', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'Der Prüfbrowser hat dort weder Mikrofon noch Grafikkarte; die Absage prüft der letzte Fall.');

  test('Takes landen an der Schreibstelle, je ein Rückgängig-Schritt, das Skript bleibt sonst gleich', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await setup(page); await load(page); const before = await script(page);
    await at(page, 3).click(); await start(page);
    // Behind the whole scene part the cursor stands in: after Mira's take.
    await expect(page.locator('#dictation-bar kbd').first()).toHaveText('1'); await expect(page.locator('[data-key="1"]')).toContainText('MIRA'); await expect(page.locator('[data-key="2"]')).toContainText('JONAS'); await expect(page.locator('[data-key="2"]')).toHaveClass(/next/);
    await page.keyboard.down('1'); await expect(page.locator('.dictation-take [data-kind="2"]')).toHaveText('MIRA');
    await expect(page.locator('.dictation-take [data-kind="3"]')).toHaveText('Der Wind klopft nicht, Jonas.'); expect(await script(page), 'gesprochene Vorschau ist noch kein Skripttext').toEqual(before);
    await page.keyboard.up('1'); await expect(page.locator('.dictation-take')).toHaveCount(0);
    await speak(page, '2'); await speak(page, 's');
    const added: Line[] = [[2, 'MIRA'], [3, 'Der Wind klopft nicht, Jonas.'], [2, 'JONAS'], [3, 'Doch. Dreimal.'], [6, 'Schritte auf der Treppe.']];
    const after = [...base.slice(0, 4), ...added, ...base.slice(4)]; expect(await script(page)).toEqual(lines(after));
    const ids = await page.evaluate(() => { const ids: string[] = [], roles: string[] = []; (document.querySelector('.tiptap') as any).editor.state.doc.forEach((n: any) => { ids.push(n.attrs.id); if (n.attrs.kind === 2) roles.push(n.attrs.role); }); return { unique: new Set(ids).size === ids.length, roles }; });
    expect(ids).toEqual({ unique: true, roles: [id(1), id(1), id(2), id(2)] });
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('#dictation-here')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).microphones.every((s: MediaStream) => s.getTracks().every(t => t.readyState === 'ended')))).toBe(true);
    // Writing continues directly behind the last take, and undo goes take by take.
    await page.keyboard.type(' Lauter.'); expect((await script(page))[8]).toBe('6:Schritte auf der Treppe. Lauter.');
    await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); await expect.poll(() => script(page)).toEqual(lines([...base.slice(0, 4), ...added.slice(0, 4), ...base.slice(4)]));
    await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); expect(await script(page)).toEqual(before);
    await page.keyboard.press('Control+y'); await page.keyboard.press('Control+y'); await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
    await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit'); expect(await script(page)).toEqual(lines([...base.slice(0, 4), ...added.slice(0, 4), ...base.slice(4)])); expect(errors).toEqual([]);
  });

  test('Rollen wählen, ordnen, neu anlegen; leere Szene; Ideenpool und Seitenleiste bleiben wie vorher', async ({ page }) => {
    await setup(page); await load(page); await page.locator('#side-tab-plan').click(); await at(page, 7).click(); await page.keyboard.press('Alt+m');
    await expect(page.locator('#dictation-status')).toContainText('Wähle rechts die Rollen'); const cast = page.locator('#dictation-cast');
    await page.keyboard.press('1'); await expect(page.locator('#dictation-status')).toContainText('Auf der 1 liegt noch niemand');
    await cast.getByRole('button', { name: '+ WIRTIN' }).click(); await cast.getByRole('button', { name: '+ MIRA' }).click();
    await cast.getByRole('button', { name: 'MIRA eine Taste nach vorn' }).click(); await expect(page.locator('#dictation-bar [data-key="1"]')).toContainText('MIRA'); await expect(page.locator('#dictation-bar [data-key="2"]')).toContainText('WIRTIN');
    // Letters and digits belong to the name while it is typed.
    await page.locator('#dictation-new-role').click(); await page.keyboard.type('Mann 1 am Mast'); await page.keyboard.press('Enter');
    await expect(page.locator('#dictation-bar [data-key="3"]')).toContainText('MANN 1 AM MAST'); expect(await script(page)).toEqual(lines(base));
    expect(await page.evaluate(() => Object.values((document.querySelector('.tiptap') as any).editor.state.doc.attrs.native.project.roles).map((r: any) => r.name))).toContain('MANN 1 AM MAST');
    await speak(page, '3'); expect((await script(page)).slice(8)).toEqual(['2:MANN 1 AM MAST', '3:Der Wind klopft nicht, Jonas.']);
    await cast.getByRole('button', { name: 'WIRTIN von der Taste nehmen' }).click(); await expect(page.locator('#dictation-bar [data-key="2"]')).toContainText('MANN 1 AM MAST');
    await page.locator('#side-tab-plan').click(); await expect(page.locator('#plan-panel')).toBeVisible(); await speak(page, 'a');
    await page.keyboard.press('Escape'); await expect(page.locator('#plan-panel')).toBeVisible(); await expect(page.locator('#side-tab-plan')).toHaveAttribute('aria-pressed', 'true');
    // The same scene remembers its keys; "as before" offers the previous one.
    await page.keyboard.press('Alt+m'); await expect(page.locator('#dictation-bar [data-key="1"]')).toContainText('MIRA'); await page.locator('#dictation-stop').click(); await expect(page.locator('#dictation-bar')).toBeHidden();
  });

  test('Wie in der Szene davor, Zurücknehmen, Verbessern mit Esc, kurzer Druck', async ({ page }) => {
    await setup(page); await load(page); await at(page, 7).click(); await startEmpty(page); await page.getByRole('button', { name: 'Wie in der Szene davor' }).click();
    await expect(page.locator('#dictation-bar [data-key="2"]')).toContainText('JONAS'); const n = (await script(page)).length;
    await page.keyboard.press('1'); await expect(page.locator('#dictation-status')).toContainText('solange du sprichst'); expect((await script(page)).length).toBe(n);
    await speak(page, '1'); await speak(page, '2'); await page.locator('#dictation-undo').click(); await expect.poll(async () => (await script(page)).length).toBe(n + 2);
    await at(page, n + 1).click(); await page.keyboard.press('End'); await page.keyboard.type(' 12 as M'); await expect(page.locator('#dictation-status')).toContainText('verbesserst'); expect((await script(page))[n + 1]).toBe('3:Der Wind klopft nicht, Jonas. 12 as M');
    await page.keyboard.press('Escape'); await expect(page.locator('#dictation-bar')).toBeVisible(); await expect(page.locator('#dictation-status')).toContainText('Halte eine Taste'); await page.keyboard.press('Control+z'); await expect.poll(async () => (await script(page)).length).toBe(n);
    // Two takes spoken faster than they are recognised keep their order.
    await page.keyboard.down('1'); await page.waitForTimeout(700); await page.keyboard.up('1'); await page.waitForTimeout(300); await page.keyboard.down('2'); await page.waitForTimeout(700); await page.keyboard.up('2'); await expect.poll(async () => (await script(page)).slice(n).filter(l => l.startsWith('2:'))).toEqual(['2:MIRA', '2:JONAS']);
  });

  test('Leere Zeile und Rolle ohne Text werden benutzt, Szenenfokus, Solo und Dokumentwechsel', async ({ page }) => {
    await setup(page); await load(page, 'LEER', doc([[0, 'INT. LEUCHTTURM - NACHT'], [2, 'MIRA'], [3, '']])); await at(page, 2).click(); await start(page); await speak(page, '1');
    expect(await script(page)).toEqual(['0:INT. LEUCHTTURM - NACHT', '2:MIRA', '3:Der Wind klopft nicht, Jonas.']); await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden();
    await load(page); await at(page, 5).click(); await page.locator('#side-tab-scenes').click(); await page.locator('#scene-panel').getByText('Szenenfokus').click(); await start(page); await speak(page, '1');
    expect((await script(page)).slice(6, 8).map(l => l[0])).toEqual(['2', '3']); expect((await script(page))[8]).toBe('0:EXT. BISPERODE - TAG'); await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden();
    await page.keyboard.press('Alt+m'); await expect(page.locator('#dictation-status')).toContainText('Halte eine Taste'); await page.getByRole('tab').filter({ hasText: 'LEER' }).click(); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('#dictation-notice')).toContainText('gewechselt'); expect((await script(page)).length).toBe(3);
  });

  test('Fokusmodus und geschlossene Seitenleiste kommen nach dem Diktieren zurück', async ({ page }) => {
    await setup(page); await load(page); await at(page, 3).click(); await page.keyboard.press('F11'); await expect(page.locator('body')).toHaveClass(/focus/); await start(page); await expect(page.locator('#dictation-cast')).toBeVisible();
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('body')).toHaveClass(/focus/); await page.keyboard.press('F11'); await expect(page.locator('#side-tab-scenes')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#navigator-toggle').click(); await expect(page.locator('#navigator-toggle')).toHaveAttribute('aria-expanded', 'false'); await at(page, 3).click(); await start(page); await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('#navigator-toggle')).toHaveAttribute('aria-expanded', 'false');
  });

  test('Schreibstelle bleibt auf einer Höhe, Leiste verdeckt nichts, 16 Pixel', async ({ page }) => {
    const long: Line[] = [base[0], ...Array.from({ length: 40 }, (_, i): Line[] => [[2, i % 2 ? 'JONAS' : 'MIRA'], [3, 'Satz ' + (i + 1) + '.']]).flat()];
    await setup(page); await load(page, 'LANG', doc(long)); await at(page, 60).click(); await start(page);
    const place = () => page.evaluate(() => { const m = document.querySelector('main')!.getBoundingClientRect(), h = document.querySelector('#dictation-here')!.getBoundingClientRect(), b = document.querySelector('#dictation-bar')!.getBoundingClientRect(); return { share: (h.bottom - m.top) / m.height, gap: Math.round(b.top - m.bottom), inside: b.right <= document.querySelector('aside')!.getBoundingClientRect().left + 1 }; });
    for (const key of ['1', '2', 'm']) { await expect.poll(async () => Math.abs((await place()).share - .62)).toBeLessThan(.02); await speak(page, key, 900); }
    await expect.poll(async () => Math.abs((await place()).share - .62)).toBeLessThan(.02); const { gap, inside } = await place(); expect(Math.abs(gap)).toBeLessThanOrEqual(1); expect(inside).toBe(true);
    expect(await page.evaluate(() => [...document.querySelectorAll('#dictation-bar *, #dictation-cast *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)).filter(size => size < 16))).toEqual([]);
  });

  test('Erster Start erklärt den Download, Entfernen löscht nur das Modell', async ({ page }) => {
    await setup(page, { stored: false }); await load(page); await page.evaluate(() => caches.open('stromscript-test').then(c => c.put('/keep', new Response('x')))); await at(page, 3).click();
    await page.getByText('Werkzeuge', { exact: true }).click(); await page.locator('#dictation').click(); const d = page.getByRole('dialog', { name: 'Diktieren' });
    await expect(d).toContainText('rund 560 MB'); await expect(d).toContainText('verlässt den Rechner nicht'); await d.locator('#dictation-load').click(); await expect(d).toContainText('200 von 564 MB'); await expect(d).toBeHidden(); await expect(page.locator('#dictation-status')).toContainText('Halte eine Taste');
    await page.keyboard.press('Space'); await page.evaluate(() => caches.open('transformers-cache').then(c => c.put('/model', new Response('x', { headers: { 'content-length': '564000000' } }))));
    await expect(page.locator('#dictation-bar')).toBeHidden(); await start(page); await expect(page.locator('.dictation-model')).toContainText('rund 564 MB'); await page.locator('#dictation-remove-model').click(); await expect(page.locator('#dictation-bar')).toBeHidden();
    expect(await page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining(['stromscript-test'])); expect(await page.evaluate(() => caches.has('transformers-cache'))).toBe(false); expect(await script(page)).toEqual(lines(base));
  });
});

test('Ohne passende Grafikkarte kommt eine klare Absage und kein Download', async ({ page }) => {
  await setup(page, { gpu: false, stored: false }); let asked = false; page.on('request', r => { asked ||= /dictation\/|huggingface/.test(r.url()); });
  await load(page); await at(page, 3).click(); await page.keyboard.press('Alt+m'); const d = page.getByRole('dialog', { name: 'Diktieren' });
  await expect(d).toContainText(/Grafikkarte|kann nicht diktieren/); await expect(d.locator('#dictation-load')).toHaveCount(0); await d.getByRole('button', { name: 'Schließen', exact: true }).click(); await expect(page.locator('#dictation-start')).toHaveCount(0); await page.keyboard.type('m1 '); expect((await script(page))[3]).toContain('m1 '); expect(asked).toBe(false);
});
