import { expect, test, type Page } from '@playwright/test';
import { clean, correctNames, direction, heading, knownNames } from '../src/dictation/names';

/** I07 – synthetic text and a synthetic tone; the speech model is replaced. */
const id = (n: number) => '07000000-0000-4000-8000-' + String(n).padStart(12, '0');
const roles: Record<string, number> = { MIRA: 1, JONAS: 2, WIRTIN: 3 };
type Line = [number, string];
const base: Line[] = [[0, 'INT. LEUCHTTURM - NACHT'], [5, 'Wind.'], [2, 'MIRA'], [3, 'Hörst du das?'], [2, 'JONAS'], [3, 'Das ist nur der Wind.'],
  [0, 'EXT. BISPERODE - TAG'], [5, 'Vögel.']];
const doc = (lines: Line[] = base) => ({ format: 'stromscript', version: 2, project: { roles: Object.fromEntries(Object.entries(roles).map(([name, n]) => [id(n), { name }])), roleOrder: [id(1), id(2), id(3)] },
  blocks: lines.map(([kind, text], i) => ({ id: id(100 + i), kind, ...(kind === 2 && text ? { role: id(roles[text]) } : {}), runs: text ? [[text, false, false]] : [] })) });

async function setup(page: Page, { stored = true, gpu = true, delay = 40, say = ['Der Wind klopft nicht, Jonas.', '»Doch. Dreimal.«', 'Schritte auf der Treppe.', 'Wer ist da?', 'Niemand.', 'Noch einer.'] } = {}) {
  await page.addInitScript(({ stored, gpu }) => {
    if (gpu) Object.defineProperty(navigator, 'gpu', { configurable: true, value: { requestAdapter: async () => ({ info: {}, features: new Set() }) } });
    (window as any).microphones = [];
    navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'audioinput', deviceId: 'studio', groupId: '', label: 'Mikrofon (Studio USB Audio Interface mit langem Namen)' }] as any;
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext(), tone = context.createOscillator(), out = context.createMediaStreamDestination(); tone.connect(out); tone.start(); await context.resume();
      (window as any).microphones.push(out.stream); return out.stream;
    };
    // Only its size counts here: a model of 564 MB is on this device.
    if (stored && !sessionStorage.getItem('prepared')) { sessionStorage.setItem('prepared', '1'); void caches.open('transformers-cache').then(cache => cache.put('/model', new Response('x', { headers: { 'content-length': '564000000' } }))); }
  }, { stored, gpu });
  await page.route('**/dictation/worker.js', route => route.fulfill({ contentType: 'text/javascript', body: `
    const say=${JSON.stringify(say)};let n=0;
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

test('Szenenüberschrift und Spielanweisung aus gesprochenem Text', () => {
  const all = (list: [string, string][]) => { for (const [said, written] of list) expect(heading('INT.', said), said).toBe(written); };
  all([['Leuchtturm, Treppenhaus, Nacht.', 'INT. LEUCHTTURM, TREPPENHAUS - NACHT'], ['Leuchtturm. Treppenhaus. Nacht.', 'INT. LEUCHTTURM, TREPPENHAUS - NACHT'], ['Innen, Küche, früher Morgen', 'INT. KÜCHE - FRÜHER MORGEN'], ['Küche in der Nacht.', 'INT. KÜCHE - NACHT'],
    ['Museum Coppenbrügge', 'INT. MUSEUM COPPENBRÜGGE'], ['Kirche St. Nicolai, am nächsten Morgen', 'INT. KIRCHE ST. NICOLAI - AM NÄCHSTEN MORGEN'], ['Nacht.', 'INT. NACHT'], ['Innenhof, Tag', 'INT. INNENHOF - TAG'], ['Extrazimmer – später', 'INT. EXTRAZIMMER - SPÄTER'], ['', '']]);
  expect(direction('Flüsternd.', [], new Set())).toBe('flüsternd'); expect(direction('(Lacht)', [], new Set())).toBe('lacht'); expect(direction('Stimme aus dem Telefon', [], new Set(['stimme']))).toBe('Stimme aus dem Telefon'); expect(direction('Mara zugewandt.', ['Mara'], new Set())).toBe('Mara zugewandt'); expect(direction('OFF', [], new Set())).toBe('OFF');
});

test.describe('mit Mikrofon', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'Der Prüfbrowser hat dort weder Mikrofon noch Grafikkarte; die Absage prüft der letzte Fall.');

  for (const first of ['i', 'e']) test('B73 · Rollentasten vor dem ersten Take über neue Szenen erhalten, zuerst ' + first.toUpperCase(), async ({page}) => {
    test.setTimeout(60000);
    const data=doc([[1,'']]);data.project.roles={};data.project.roleOrder=[];
    await setup(page,{delay:350,say:['Aufnahmestudio, abends.']});await load(page,'B73',data);await startEmpty(page);
    for(const name of ['Darius','Elmar']){await page.getByLabel('Neue Rolle anlegen',{exact:true}).fill(name);await page.getByLabel('Neue Rolle anlegen',{exact:true}).press('Enter');}
    const keys=page.locator('#dictation-roles button > span');await expect(keys).toHaveText(['DARIUS','ELMAR']);
    expect((await script(page)).some(row=>row.startsWith('2:'))).toBe(false);
    const roleIds=await page.locator('.tiptap').evaluate((el:any)=>Object.fromEntries(Object.entries(el.editor.state.doc.attrs.native.project.roles).map(([id,r]:any)=>[r.name,id])));
    for(const [scene,key,name] of [[first,'1','DARIUS'],[first==='i'?'e':'i','2','ELMAR'],[first,'1','DARIUS']]){
      await speak(page,scene,850);await expect(keys).toHaveText(['DARIUS','ELMAR']);
      const before=await script(page);expect(before.filter(row=>row.startsWith('2:'))).toHaveLength(before.filter(row=>row.startsWith('0:')).length-1);
      await speak(page,key,850);
      const rows=await page.locator('.tiptap').evaluate((el:any)=>el.editor.state.doc.content.toJSON());
      const at=rows.findLastIndex((row:any)=>row.attrs.kind===0),tail=rows.slice(at+1);
      expect(tail.filter((row:any)=>row.attrs.kind===2).map((row:any)=>row.attrs.role)).toEqual([roleIds[name]]);
      expect(tail.filter((row:any)=>row.attrs.kind===3)).toHaveLength(1);
    }
    // Taking an assigned role off a key stays an explicit choice in later scenes.
    await page.getByRole('button',{name:'DARIUS von der Taste nehmen',exact:true}).click();await page.keyboard.press('Escape');
    await expect(keys).toHaveText(['ELMAR']);await speak(page,'e',850);await expect(keys).toHaveText(['ELMAR']);
    await page.keyboard.press('Space');await expect(page.locator('#dictation-bar')).toBeHidden();
    // Starting again in an individually assigned earlier scene restores its keys.
    await at(page,0).click();await start(page);await expect(keys).toHaveText(['DARIUS','ELMAR']);
    await page.keyboard.press('Space');await expect(page.locator('#dictation-bar')).toBeHidden();
    await load(page,'UNABHÄNGIG',doc([[0,'INT. ANDERES PROJEKT - TAG'],[5,'']]));await at(page,1).click();await startEmpty(page);await expect(keys).toHaveCount(0);
  });

  test('B73 · nächste Rollentaste während noch erkannter neuer Szene bleibt eindeutig',async({page})=>{
    test.setTimeout(45000);
    const data=doc([[1,'']]);data.project.roles={};data.project.roleOrder=[];
    await setup(page,{delay:700,say:['Eine synthetische Aufnahme.']});await load(page,'NACHLAUF',data);await startEmpty(page);
    for(const name of ['Darius','Elmar']){await page.getByLabel('Neue Rolle anlegen',{exact:true}).fill(name);await page.getByLabel('Neue Rolle anlegen',{exact:true}).press('Enter');}
    for(const [scene,key,name] of [['i','1','DARIUS'],['e','2','ELMAR']]){
      await page.keyboard.down(scene);await page.waitForTimeout(750);await page.keyboard.up(scene);await page.waitForTimeout(50);await page.keyboard.down(key);
      await expect(page.locator(`#dictation-roles [data-key="${key}"]`)).toHaveClass(/\bon\b/);
      await page.waitForTimeout(750);await page.keyboard.up(key);
      await expect.poll(async()=>{const rows=await script(page);return rows.slice(rows.findLastIndex(row=>row.startsWith('0:'))+1).filter(row=>row.startsWith('2:'));}).toEqual(['2:'+name]);
      await expect(page.locator('#dictation-roles button > span')).toHaveText(['DARIUS','ELMAR']);
    }
    const assigned=await page.locator('#dictation-roles button > span').allTextContents();
    for(const key of ['a','s','m']){await speak(page,key,800);await expect(page.locator('#dictation-roles button > span')).toHaveText(assigned);}
    await page.keyboard.down('n');await page.waitForTimeout(800);await page.keyboard.up('n');await expect(page.locator('.script-note')).toHaveCount(1);
    await expect(page.locator('#dictation-roles button > span')).toHaveText(assigned);
    await page.keyboard.press('-');await expect(page.locator('.script-note')).toHaveCount(0);await expect(page.locator('#dictation-roles button > span')).toHaveText(assigned);
  });

  test('B59 · Minus schützt angefügten Alttext auch nach Speichern und Neustart', async ({page}) => {
    await setup(page);
    await load(page, 'GRENZE', doc([base[0], base[1], [5, 'Vorhandener Wind.'], base[2], base[3]]));
    await at(page, 1).click(); await start(page); await speak(page, 'a', 850);
    await at(page, 2).click(); await page.keyboard.press('End'); await page.keyboard.press('Delete');
    const joined = await script(page);
    expect(joined[2]).toContain('Jonas.Vorhandener Wind.');
    await page.keyboard.press('Escape'); await page.keyboard.press('-');
    await expect(page.locator('#dictation-status')).toContainText('nichts gelöscht');
    await page.keyboard.press('Control+z'); expect(await script(page)).toEqual(joined);
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden();
    await expect(page.locator('#status')).toHaveText('Lokal gespeichert');
    await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit');
    expect(await script(page)).toEqual(joined);
  });

  test('B59 · vorbereitete Rolle, Leerzeile und Notizpositionen bleiben beim Zurücknehmen erhalten', async ({page}) => {
    const data = doc([base[0], base[2], [3, '']]);
    const pos = base[0][1].length + 2;
    Object.assign(data.project, {
      ideas: [{ id: id(88), text: 'Vor der Rolle' }, { id: id(89), text: 'Nach der Rolle' }],
      scriptNotes: { format: 'stromscript.script-notes', version: 1,
        items: [{ideaId: id(88), position: pos}, {ideaId: id(89), position: pos + 6}] }
    });
    await setup(page); await load(page, 'VORBEREITET', data);
    const snapshot = () => page.locator('.tiptap').evaluate((el:any) => {
      const node = el.editor.state.doc;
      return [node.content.toJSON(), node.attrs.native.project.scriptNotes];
    });
    const before = await snapshot();
    await at(page, 2).click(); await start(page);
    for (const key of ['-', 'Control+z']) {
      await speak(page, '1', 850); expect(await script(page)).toHaveLength(3);
      await page.keyboard.press(key); expect(await snapshot()).toEqual(before);
    }
  });

  for (const delay of [50, 150, 240]) test('B60 · sofortiger Rollenwechsel nach ' + delay + ' ms', async ({page}) => {
    await setup(page, {delay: 450}); await load(page); await at(page, 3).click(); await start(page);
    await page.keyboard.down('1'); await page.waitForTimeout(720); await page.keyboard.up('1');
    await page.waitForTimeout(delay); await page.keyboard.down('2');
    await expect(page.locator('#dictation-roles [data-key="2"]')).toHaveClass(/\bon\b/);
    await page.waitForTimeout(750); await page.keyboard.up('2'); await page.keyboard.press('Space');
    await expect(page.locator('#dictation-bar')).toBeHidden();
    const rows = await script(page);
    expect(rows.slice(4,8).map(s => s.startsWith('2:') ? s : s.slice(0,2))).toEqual(['2:MIRA','3:','2:JONAS','3:']);
    expect([...rows.slice(0,4), ...rows.slice(8)]).toEqual(lines(base));
  });

  for (const mode of ['Abbruch', 'Skriptwechsel', 'Gerätewechsel', 'Neustart']) test('B61 · späte Mikrofonfreigabe nach ' + mode, async ({page}) => {
    await setup(page, {stored: mode !== 'Abbruch'}); await load(page, 'ALT'); await load(page, 'NEU');
    if (mode === 'Gerätewechsel') await start(page);
    await page.evaluate(() => {
      const media = navigator.mediaDevices, get = media.getUserMedia.bind(media);
      media.getUserMedia = async constraints => {
        media.getUserMedia = get;
        await new Promise(resolve => (window as any).grant = resolve);
        return get(constraints);
      };
    });
    if (mode === 'Gerätewechsel') await page.locator('#dictation-microphone').dispatchEvent('change');
    else await page.keyboard.press('Alt+m');
    if (mode === 'Abbruch') await page.locator('#dictation-load').click();
    await page.waitForFunction(() => !!(window as any).grant);
    if (mode === 'Skriptwechsel') await page.getByRole('tab').filter({hasText:'ALT'}).click();
    else if (mode === 'Abbruch') await page.locator('#dictation-start .window-close').click();
    else await page.locator('#dictation-stop').click();
    await expect(page.locator('#dictation-bar')).toBeHidden();
    await expect(page.locator('#dictation-start')).toHaveCount(0);
    if (mode === 'Neustart') await start(page);
    await page.evaluate(() => (window as any).grant());
    const states = () => page.evaluate(() => (window as any).microphones.map((s:MediaStream) => s.getTracks()[0].readyState));
    await expect.poll(states).toEqual(mode === 'Neustart' ? ['live','ended'] : mode === 'Gerätewechsel' ? ['ended','ended'] : ['ended']);
    if (mode === 'Neustart') {
      await page.locator('#dictation-stop').click(); await expect.poll(states).toEqual(['ended','ended']);
    }
  });

  test('B62 · Vorschau bei fehlender Enderkennung sichtbar kennzeichnen', async ({page}) => {
    await setup(page); await load(page);
    await page.route('**/dictation/worker.js', route => route.fulfill({ contentType:'text/javascript', body:`
      let first = true;
      onmessage = ({data}) => {
        if (data.type === 'load') return postMessage({type:'ready'});
        postMessage({type:'text', id:data.id, ...(first ? {text:'Der Wind ist'} : {})});
        first = false;
      };` }));
    await at(page,3).click(); await start(page); await page.keyboard.down('1');
    await expect(page.locator('#dictation-here')).toContainText('Der Wind ist');
    await page.keyboard.up('1'); await page.keyboard.press('Space');
    await expect(page.locator('#dictation-bar')).toBeHidden();
    await expect(page.locator('#dictation-notice')).toContainText('Erkennung unvollständig');
    expect((await script(page))[5]).toBe('3:Der Wind ist');
  });

  test('Takes landen an der Schreibstelle, je ein Rückgängig-Schritt, das Skript bleibt sonst gleich', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await setup(page); await load(page); const before = await script(page);
    await at(page, 3).click(); await start(page);
    // Behind the whole scene part the cursor stands in: after Mira's take.
    await expect(page.locator('#dictation-bar kbd')).toHaveText(['1', '2', 'I', 'E', '+', 'A', 'S', 'M', 'N']); await expect(page.locator('[data-key="1"]')).toContainText('MIRA'); await expect(page.locator('[data-key="2"]')).toContainText('JONAS'); await expect(page.locator('[data-key="2"]')).toHaveClass(/next/); await expect(page.locator('[data-key="2"]')).not.toHaveCSS('box-shadow', 'none');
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

  test('Ein Skript von vorn: Szene, Spielanweisung vor und im Take, Zurücknehmen Schritt für Schritt', async ({ page }) => {
    await setup(page, { say: ['Leuchtturm, Treppenhaus, Nacht.', 'Flüsternd.', 'Hörst du das?', 'Lauter.', 'Da ist doch jemand!', 'Zögernd.', 'Nur der Wind.', 'Strand, Morgendämmerung.', 'Möwen.'] });
    await load(page, 'NEU', doc([[0, '']])); await at(page, 0).click(); await startEmpty(page); await speak(page, 'i');
    expect(await script(page)).toEqual(['0:INT. LEUCHTTURM, TREPPENHAUS - NACHT']);
    for (const name of ['MIRA', 'JONAS']) await page.locator('#dictation-cast').getByRole('button', { name: '+ ' + name }).click();
    const plus = async (text: string) => { const before = await script(page); await page.keyboard.down('NumpadAdd'); await page.waitForTimeout(1300); await page.keyboard.up('NumpadAdd'); await expect(page.locator('#dictation-status')).toContainText('Die Spielanweisung wartet'); await expect(page.locator('#dictation-here [data-kind="4"]').last()).toHaveText(text); expect(await script(page), 'wartet außerhalb des Skripts').toEqual(before); };
    await plus('flüsternd'); await page.keyboard.down('1'); await expect.poll(() => page.locator('#dictation-here p').evaluateAll(list => list.map(p => (p as HTMLElement).dataset.kind))).toEqual(['2', '4', '3']); await page.waitForTimeout(1300); await page.keyboard.up('1');
    const first = ['0:INT. LEUCHTTURM, TREPPENHAUS - NACHT', '2:MIRA', '4:flüsternd', '3:Hörst du das?']; await expect.poll(() => script(page)).toEqual(first);
    // The same role goes on inside its take, another one starts its own.
    await plus('lauter'); await speak(page, '1'); const second = [...first, '4:lauter', '3:Da ist doch jemand!']; expect(await script(page)).toEqual(second);
    await plus('zögernd'); await speak(page, '2'); expect(await script(page)).toEqual([...second, '2:JONAS', '4:zögernd', '3:Nur der Wind.']);
    // One step at a time: first the words, then the direction, then the take before.
    await page.keyboard.press('-'); await expect.poll(() => script(page)).toEqual(second); await expect(page.locator('#dictation-status')).toContainText('wartet');
    await page.keyboard.press('NumpadSubtract'); await expect(page.locator('#dictation-here [data-kind="4"]')).toHaveCount(0); expect(await script(page)).toEqual(second);
    await page.keyboard.press('-'); await expect.poll(() => script(page)).toEqual(first); await page.keyboard.press('-'); await expect(page.locator('#dictation-undo')).toBeEnabled();
    await speak(page, 'e'); expect((await script(page)).slice(-1)).toEqual(['0:EXT. STRAND - MORGENDÄMMERUNG']); await expect(page.locator('#dictation-roles button > span')).toHaveText(['MIRA','JONAS']); await speak(page, 'a');
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); expect(await script(page)).toEqual([...first, '0:EXT. STRAND - MORGENDÄMMERUNG', '5:Möwen.']);
    await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); expect(await script(page)).toEqual(first);
  });

  test('Spielanweisung am Ende: hängt am letzten Take, ohne Take geht nichts still verloren', async ({ page }) => {
    await setup(page, { say: ['Seufzt.', 'Lacht.'] }); await load(page); const before = await script(page); await at(page, 5).click(); await start(page);
    const plus = async () => { await page.keyboard.down('+'); await page.waitForTimeout(1300); await page.keyboard.up('+'); await expect(page.locator('#dictation-status')).toContainText('wartet'); };
    await plus(); await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); const after = [...before.slice(0, 6), '4:seufzt', ...before.slice(6)]; expect(await script(page)).toEqual(after);
    await at(page, 8).click(); await startEmpty(page); await plus(); await page.keyboard.press('Space'); await expect(page.locator('#dictation-notice')).toContainText('„lacht“'); expect(await script(page)).toEqual(after);
  });

  test('N legt eine Skriptnotiz an der Stelle an, die Reihenfolge bleibt, Minus nimmt sie zurück', async ({ page }) => {
    await setup(page, { say: ['Hörst du das?', 'Mira braucht den Schlüssel schon in Szene zwei.', 'Ja.', 'Noch eine Notiz.'] }); await load(page); await at(page, 3).click(); await start(page); await speak(page, '1');
    const before = await script(page), notes = page.locator('.tiptap > .script-note textarea'), pool = page.locator('#plan-panel');
    await page.keyboard.down('n'); await expect(page.locator('.dictation-note')).toHaveText('Mira braucht den Schlüssel schon in Szene zwei.'); await page.waitForTimeout(900); await page.keyboard.up('n'); await expect(notes).toHaveCount(1); await expect(notes).toHaveValue('Mira braucht den Schlüssel schon in Szene zwei.'); expect(await script(page)).toEqual(before);
    await speak(page, '2'); const order = () => page.evaluate(() => [...document.querySelectorAll('.tiptap > p, .tiptap > .script-note')].map(e => e.querySelector('textarea')?.value ?? e.textContent)); const line = (await order()).indexOf('Mira braucht den Schlüssel schon in Szene zwei.');
    expect((await order()).slice(line - 1, line + 3)).toEqual(['Hörst du das?', 'Mira braucht den Schlüssel schon in Szene zwei.', 'JONAS', 'Ja.']);
    await page.keyboard.down('n'); await page.waitForTimeout(1300); await page.keyboard.up('n'); await expect(notes).toHaveCount(2); await page.keyboard.press('-'); await expect(notes).toHaveCount(1); await page.locator('#side-tab-plan').click(); await expect(pool).toContainText('Mira braucht den Schlüssel'); await expect(pool).not.toContainText('Noch eine Notiz');
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('#status')).toHaveText('Lokal gespeichert'); await page.reload(); await expect(page.locator('#status')).toHaveText('Lokal bereit'); await expect(notes).toHaveValue('Mira braucht den Schlüssel schon in Szene zwei.'); expect((await order()).indexOf('Mira braucht den Schlüssel schon in Szene zwei.')).toBe(line);
  });

  test('Fokusmodus und geschlossene Seitenleiste kommen nach dem Diktieren zurück', async ({ page }) => {
    await setup(page); await load(page); await at(page, 3).click(); await page.keyboard.press('F11'); await expect(page.locator('body')).toHaveClass(/focus/); await start(page); await expect(page.locator('#dictation-cast')).toBeVisible();
    await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('body')).toHaveClass(/focus/); await page.keyboard.press('F11'); await expect(page.locator('#side-tab-scenes')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#navigator-toggle').click(); await expect(page.locator('#navigator-toggle')).toHaveAttribute('aria-expanded', 'false'); await at(page, 3).click(); await start(page); await page.keyboard.press('Space'); await expect(page.locator('#dictation-bar')).toBeHidden(); await expect(page.locator('#navigator-toggle')).toHaveAttribute('aria-expanded', 'false');
  });

  test('Schreibstelle bleibt auf einer Höhe, Leiste verdeckt nichts, Schriftgrößen', async ({ page }) => {
    const long: Line[] = [base[0], ...Array.from({ length: 40 }, (_, i): Line[] => [[2, i % 2 ? 'JONAS' : 'MIRA'], [3, 'Satz ' + (i + 1) + '.']]).flat()];
    await setup(page); await load(page, 'LANG', doc(long)); await at(page, 60).click(); await start(page);
    const place = () => page.evaluate(() => { const m = document.querySelector('main')!.getBoundingClientRect(), h = document.querySelector('#dictation-here')!.getBoundingClientRect(), b = document.querySelector('#dictation-bar')!.getBoundingClientRect(); return { share: (h.bottom - m.top) / m.height, gap: Math.round(b.top - m.bottom), inside: b.right <= document.querySelector('aside')!.getBoundingClientRect().left + 1 }; });
    for (const key of ['1', '2', 'm']) { await expect.poll(async () => Math.abs((await place()).share - .62)).toBeLessThan(.02); await speak(page, key, 900); }
    await expect.poll(async () => Math.abs((await place()).share - .62)).toBeLessThan(.02); const { gap, inside } = await place(); expect(Math.abs(gap)).toBeLessThanOrEqual(1); expect(inside).toBe(true);
    expect(await page.evaluate(() => [...document.querySelectorAll('#dictation-bar *, #dictation-cast *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)).filter(size => size < 13))).toEqual([]);
    const size = (selector: string) => page.locator(selector).first().evaluate(e => parseFloat(getComputedStyle(e).fontSize));
    expect(await Promise.all(['#dictation-status', '#dictation-bar button', '#dictation-cast h3', '.dictation-role span', '#dictation-microphone', '.dictation-source', '.dictation-model', '#dictation-remove-model'].map(size))).toEqual([16, 16, 14, 14, 14, 13, 13, 14]);
    // Two rows at any number of roles: who speaks first, the fixed keys below.
    for (const name of ['KAPITÄN BRANDT', 'DER ALTE MATROSE', 'FUNKERIN', 'STIMME AUS DEM RADIO', 'KIND', 'ZWEITER MATROSE', 'LEUCHTTURMWÄRTER']) { await page.locator('#dictation-new-role').fill(name); await page.keyboard.press('Enter'); }
    const rows = await page.evaluate(() => ['#dictation-roles', '#dictation-commands'].map(row => { const list = [...document.querySelectorAll(row + ' button')].map(b => b.getBoundingClientRect()), box = document.querySelector('#dictation-bar')!.getBoundingClientRect(); return { count: list.length, tops: new Set(list.map(r => Math.round(r.top))).size, inside: list.every(r => r.right <= box.right && r.left >= box.left && r.width >= 60), top: list[0].top }; }));
    expect(rows.map(({ count, tops, inside }) => ({ count, tops, inside }))).toEqual([{ count: 9, tops: 1, inside: true }, { count: 7, tops: 1, inside: true }]); expect(rows[0].top).toBeLessThan(rows[1].top);
    expect(await page.locator('#dictation-bar select').count()).toBe(0); await expect(page.locator('#dictation-cast #dictation-microphone')).toBeVisible();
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
