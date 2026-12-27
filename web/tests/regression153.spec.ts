/** B64–B70 · Zusammenspiel von Editor, Filtern und Ausgabe. Nur synthetische Daten. */
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.use({ viewport: { width: 1600, height: 1000 } });
test.setTimeout(60_000);

const id = (n: number) => '28120000-0000-4000-8000-' + String(n).padStart(12, '0');
const paragraph = (p: Page, n: number) => p.locator('.tiptap > p').nth(n);
const saved = (p: Page) => expect(p.locator('#status')).toHaveText('Lokal gespeichert', { timeout: 15000 });
const ready = (p: Page) => expect(p.locator('#paper')).toHaveAttribute('data-pagination', 'ready');

async function openScript(p: Page, first = 'Satz A eins.') {
  await p.addInitScript(() => {
    localStorage.setItem('stromscript-show-intro', 'false');
    localStorage.setItem('stromscript-zoom', '100');
    localStorage.setItem('stromscript-side-view', 'scenes');
  });
  await p.goto('./');
  await expect(p.locator('#status')).toHaveText('Lokal bereit');
  const rows: [number, string, number?][] = [];
  for (const [letter, name] of [['A','ALPHA'], ['B','BETA'], ['C','GAMMA']]) {
    rows.push([0, 'INT. ' + name + ' - TAG'], [5, 'Wind ' + letter + '.'],
      [2, 'MIRA', 1], [3, letter === 'A' ? first : 'Satz ' + letter + ' eins.'],
      [2, 'JONAS', 2], [3, 'Satz ' + letter + ' zwei.'], [6, 'Klang ' + letter + '.']);
  }
  const doc = {
    format: 'stromscript', version: 2, documentId: id(500),
    project: { roles: { [id(1)]: { name: 'MIRA' }, [id(2)]: { name: 'JONAS' } }, roleOrder: [id(1), id(2)] },
    blocks: rows.map(([kind, text, role], i) => ({
      id: id(100+i), kind, runs: [[text, false, false]], ...(role ? { role: id(role) } : {})
    }))
  };
  await p.locator('#file').setInputFiles({
    name: 'PROBE.stromscript', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(doc))
  });
  await saved(p);
  await ready(p);
}

async function download(p: Page, selector: string) {
  const wait = p.waitForEvent('download');
  await p.locator(selector).evaluate((b: HTMLButtonElement) => b.click());
  return readFileSync(await (await wait).path());
}

async function native(p: Page) {
  return JSON.parse((await download(p, '#download-copy')).toString('utf8'));
}

async function reopen(p: Page) {
  await saved(p);
  await p.reload();
  await expect(p.locator('#status')).toHaveText('Lokal bereit');
  await ready(p);
}

async function addNote(p: Page, n: number, text: string) {
  const b = (await paragraph(p, n).boundingBox())!;
  await p.mouse.click(b.x+3, b.y+Math.min(10,b.height/2), {button:'right'});
  await p.getByRole('menuitem',{name:'Skriptnotiz hinzufügen …',exact:true}).click();
  const field = p.locator('.tiptap .script-note-text').first();
  await expect(field).toBeFocused();
  await field.fill(text);
  await field.press('Tab');
  await saved(p);
  await ready(p);
}

test('Szenenliste · Notiz bleibt nach Verschieben und Neustart innerhalb von BETA', async ({page:p}) => {
  await openScript(p);
  await addNote(p, 9, 'Prüfnotiz für BETA');
  const index = async () => p.locator('.tiptap').evaluate(el =>
    [...el.querySelectorAll(':scope > p, :scope > .script-note')].findIndex(x => x.matches('.script-note')));
  expect(await index()).toBe(9);
  await p.locator('#side-tab-scenes').click();
  const buttons = p.locator('#scenes button[data-drag-id]');
  const a = (await buttons.nth(1).boundingBox())!, b = (await buttons.first().boundingBox())!;
  await p.mouse.move(a.x+45, a.y+a.height/2);
  await p.mouse.down();
  await p.mouse.move(a.x+45, a.y+a.height/2+12, {steps:3});
  await expect(p.locator('.drop-line')).toBeVisible();
  await p.mouse.move(b.x+45, b.y+2, {steps:8});
  await p.mouse.up();
  await expect(paragraph(p,0)).toContainText('BETA');
  await p.locator('#quick-undo').click();
  await expect(paragraph(p,0)).toContainText("ALPHA");
  await expect(p.locator(".tiptap .script-note-text")).toHaveValue("Prüfnotiz für BETA");
  expect(await index()).toBe(9);
  await p.locator('#quick-redo').click();
  await reopen(p);
  await expect(paragraph(p,0)).toContainText('BETA');
  await expect(p.locator('.tiptap .script-note-text')).toHaveValue('Prüfnotiz für BETA');
  expect(await index()).toBe(2);
});

for (const kind of ['Dialog','SFX']) {
  test('Übernehmen als '+kind+' · der ursprüngliche Satz gehört weiterhin MIRA', async ({page:p}) => {
    await openScript(p);
    await addNote(p,3,'Zusätzliche Zeile.');
    await p.locator('.script-note').first().getByRole('button',{name:'Skriptnotiz-Aktionen'}).click();
    await p.getByText('Übernehmen als',{exact:true}).click();
    await p.getByRole('menuitem',{name:kind,exact:true}).click();
    if (kind==='Dialog') {
      await p.getByLabel('Sprechende Rolle').selectOption({label:'JONAS'});
      await p.getByRole('button',{name:'Als Dialog übernehmen'}).click();
    }
    await reopen(p);
    const {blocks} = await native(p);
    const inserted = blocks.findIndex((b:any) => b.runs[0]?.[0]==='Zusätzliche Zeile.');
    expect(inserted).toBeGreaterThan(0);
    expect(blocks[inserted].kind).toBe(kind==='Dialog'?3:6);
    if(kind==='Dialog') expect(blocks[inserted-1].role).toBe(id(2));
    const line = blocks.findIndex((b:any) => b.id===id(103));
    expect(line).toBeGreaterThan(0);
    expect(blocks[line].runs[0][0]).toBe('Satz A eins.');
    let start = line-1;
    while (start>=0 && [3,4].includes(blocks[start].kind)) start--;
    expect(blocks[start]).toMatchObject({kind:2,role:id(1)});
  });
}

async function selectAcrossHiddenTake(p: Page, filter: string) {
  await openScript(p);
  await p.locator('#side-tab-roles').click();
  await p.getByRole('button',{name:filter,exact:true}).click();
  await ready(p);
  await expect(paragraph(p,5)).toBeHidden();
  await paragraph(p,3).click();
  await p.keyboard.press('Home');
  const b = (await paragraph(p,10).boundingBox())!;
  await p.keyboard.down('Shift');
  await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await p.keyboard.up('Shift');
}

for (const filter of ['Solo MIRA','Mute JONAS']) {
  test(filter+' · Zwischenablage ohne verborgenen Dialog', async ({page:p}) => {
    await selectAcrossHiddenTake(p,filter);
    await p.keyboard.press('Control+c');
    // Ein leeres Textfeld als lokales Ziel der echten Zwischenablage.
    await p.evaluate(() => {
      const field=document.createElement('textarea');
      field.id='probe-clipboard';
      document.body.append(field);
      field.focus();
    });
    await p.keyboard.press('Control+v');
    const text=await p.locator('#probe-clipboard').inputValue();
    expect(text).toContain('Satz A eins.');
    expect(text).toContain('Satz B eins.');
    expect(text).not.toContain('Satz A zwei.');
  });

  test(filter+' · Fett verändert keinen ausgeblendeten Text', async ({page:p}) => {
    await selectAcrossHiddenTake(p,filter);
    await p.keyboard.press('Control+b');
    const {blocks}=await native(p);
    expect(blocks[3].runs).toEqual([['Satz A eins.',true,false]]);
    expect(blocks[5].runs).toEqual([['Satz A zwei.',false,false]]);
    expect(blocks[10].runs).toEqual([['Satz B eins.',true,false]]);
    await p.keyboard.press('Control+z');
    expect((await native(p)).blocks[3].runs).toEqual([['Satz A eins.',false,false]]);
  });
}

for (const text of ['Musik: Beethoven.', 'Musik ist toll.', 'SFX: Tür.', 'Atmo: Wald.', 'Regie: Anna.', 'Geräusch: Platsch!']) {
  test('Fountain · gesprochener Text bleibt Dialog – '+text, async ({page:p}) => {
    await openScript(p,text);
    const buffer=await download(p,'#fountain-export');
    expect(buffer.toString()).toContain(text);
    await p.locator('#file').setInputFiles({name:'RUECKWEG.fountain',mimeType:'application/octet-stream',buffer});
    await expect(p.locator('#document-tabs [aria-selected=true]')).toContainText('RUECKWEG');
    await saved(p);
    const {blocks}=await native(p);
    expect(blocks[3]).toMatchObject({kind:3,runs:[[text,false,false]]});
  });
}

for (const key of ['Enter','Backspace','t']) {
  test('Leere Soloansicht · '+key+' darf keine verborgene Auswahl ändern', async ({page:p}) => {
    await openScript(p);
    await paragraph(p,3).click();
    await p.keyboard.press('End');
    await p.keyboard.press('Shift+Home');
    await p.locator('#side-tab-roles').click();
    const solo = p.getByRole('button',{name:'Solo MUSIK',exact:true});
    await expect(solo).toBeEnabled();
    await solo.click();
    await ready(p);
    await expect(p.locator('.tiptap > p:visible')).toHaveCount(0);
    await p.waitForTimeout(1500);
    await p.keyboard.press(key);
    await p.waitForTimeout(950);
    const copy=await native(p);
    await reopen(p);
    expect.soft(copy.blocks[3].runs).toEqual([['Satz A eins.',false,false]]);
    await expect(paragraph(p,3)).toHaveText('Satz A eins.');
  });
}

test.describe('Diktieren mit simuliertem Mikrofon und festem Erkennungstext', () => {
  test.use({serviceWorkers:'block'});
  test('Leere Spielanweisung in einem bestehenden Take · der alte Satz bleibt bei MIRA', async ({page:p,browserName}) => {
    test.skip(browserName!=='chromium', 'Der simulierte Diktiermodus verwendet Chromium.');
    await p.addInitScript(() => {
      Object.defineProperty(navigator,'gpu',{configurable:true,value:{
        requestAdapter:async()=>({info:{},features:new Set()})
      }});
      navigator.mediaDevices.enumerateDevices=async()=>[{
        kind:'audioinput',deviceId:'studio',groupId:'',label:'Testgerät'
      } as MediaDeviceInfo];
      navigator.mediaDevices.getUserMedia=async()=>{
        const ctx=new AudioContext(), tone=ctx.createOscillator(), dest=ctx.createMediaStreamDestination();
        tone.connect(dest);
        tone.start();
        await ctx.resume();
        return dest.stream;
      };
      void caches.open('transformers-cache').then(cache=>
        cache.put('/model',new Response('x',{headers:{'content-length':'564000000'}})));
    });
    await p.route('**/dictation/worker.js',route=>route.fulfill({
      contentType:'text/javascript',
      body:`onmessage=({data})=>{
        if(data.type==='load'){postMessage({type:'ready'});return;}
        postMessage({type:'text',id:data.id,text:'Jonas antwortet.'});
      }`
    }));
    await openScript(p);
    await paragraph(p,3).click();
    await p.keyboard.press('Home');
    await p.keyboard.press('Control+Enter');
    await expect(p.locator('#kind')).toHaveValue('4');
    await p.keyboard.press('Alt+m');
    await expect(p.locator('#dictation-status')).toContainText('Halte eine Taste gedrückt');
    await p.keyboard.down('2');
    await p.waitForTimeout(1200);
    await p.keyboard.up('2');
    await expect(p.locator('.tiptap > p').filter({hasText:'Jonas antwortet.'})).toHaveCount(1);
    await p.keyboard.press('Space');
    await expect(p.locator('#dictation-bar')).toBeHidden();
    await reopen(p);
    const {blocks}=await native(p);
    const owner=(text:string)=>{
      let i=blocks.findIndex((b:any)=>b.runs.some((run:any)=>run[0]===text));
      expect(i).toBeGreaterThan(0);
      while (i>=0 && [3,4].includes(blocks[i].kind)) i--;
      return blocks[i]?.role;
    };
    expect(owner('Jonas antwortet.')).toBe(id(2));
    expect(owner('Satz A eins.')).toBe(id(1));
  });
});

for (const fresh of [false,true]) {
  test('Ganze Dialogzeile · ein Enter, ein Rückgängig-Schritt · frische Eingabe '+fresh,async({page:p})=>{
    await openScript(p);
    const line=paragraph(p,3);
    await line.click();
    await p.keyboard.press('End');
    if(fresh) await p.keyboard.type(' Jetzt aber schnell!',{delay:30});
    await p.keyboard.press('Shift+Home');
    await p.keyboard.press('Enter');
    await expect(line).toHaveAttribute('data-kind','2');
    await p.keyboard.press('Control+z');
    await expect(line).toHaveAttribute('data-kind','3');
    expect(await line.textContent()).toBe('Satz A eins.'+(fresh?' Jetzt aber schnell!':''));
  });
}

test('Enter bei markiertem Text und aktivem Solo ändert weder Absatz noch Auswahl',async({page:p})=>{
  await openScript(p);
  await p.locator('#side-tab-roles').click();
  await p.getByRole('button',{name:'Solo MIRA',exact:true}).click();
  await paragraph(p,3).click();
  await p.keyboard.press('End');
  await p.keyboard.press('Shift+Home');
  await p.keyboard.press('Enter');
  expect(await paragraph(p,3).textContent()).toBe('Satz A eins.');
  expect(await p.evaluate(()=>getSelection()?.toString())).toBe('Satz A eins.');
});

test('Skriptweite Ersetzung bleibt mit Solo möglich und ist als Ganzes rückgängig',async({page:p})=>{
  await openScript(p);
  await p.locator('#side-tab-roles').click();
  await p.getByRole('button',{name:'Solo MIRA',exact:true}).click();
  await paragraph(p,3).click();
  await p.keyboard.press('Control+h');
  const dialog=p.getByRole('dialog',{name:'Suchen und Ersetzen',exact:true});
  await dialog.getByLabel('Suchen nach',{exact:true}).fill('Satz');
  await expect(dialog.locator('.tool-status')).toContainText('von 6');
  await dialog.getByLabel('Ersetzen durch').fill('Neuer Text');
  await dialog.getByRole('button',{name:'Alle ersetzen',exact:true}).click();
  await expect(dialog.locator('.tool-notice')).toContainText('6 Stellen ersetzt');
  expect((await native(p)).blocks[5].runs[0][0]).toBe('Neuer Text A zwei.');
  await p.locator('#quick-undo').click();
  expect((await native(p)).blocks[5].runs[0][0]).toBe('Satz A zwei.');
});
