import {coreEnabled} from '../extensions/core';
import type { Editor } from '@tiptap/core';
import type { Ideas } from '../ideas';
import { presentDialog } from '../window-frame';
import { literalSearch } from './scan';
import { activate, activeEntry, capture, type Entry, workspace } from '../workspace';
import { knownNotes } from '../script-notes/data';
import {currentNotes,changeNotes} from '../script-notes/positions';
import { alignSceneViewport } from '../zoom-anchor';
import { revealPassage } from './reveal';

type Source = 'Skripttext' | 'Skriptnotizen' | 'Ideen und Gedanken' | 'Rollen';
type Item = { owner: Entry; source: Source; id: string; text: string };
const allSources: Source[] = ['Skripttext', 'Skriptnotizen', 'Ideen und Gedanken', 'Rollen'];

function* items(owner: Entry, include: Set<Source>): Generator<Item> {
  const { blocks, project } = owner.document;
  if (include.has('Skripttext')) for (const { id, runs } of blocks)
    yield { owner, id, source: 'Skripttext', text: runs.map(run => run[0]).join('') };
  if (include.has('Skriptnotizen') || include.has('Ideen und Gedanken')) {
    const notes = new Set(knownNotes(project?.scriptNotes)?.items.map(note => note.ideaId));
    for (const { id, text } of project?.ideas ?? []) {
      const note = notes.has(id) && include.has('Skriptnotizen');
      if (note || include.has('Ideen und Gedanken'))
        yield { owner, id, text, source: note ? 'Skriptnotizen' : 'Ideen und Gedanken' };
    }
  }
  if (include.has('Rollen')) for (const [id, role] of Object.entries(project?.roles ?? {}))
    yield { owner, id, source: 'Rollen', text: [role.name, role.description].filter(Boolean).join(' · ') };
}

function visit(editor: Editor, ideas: Ideas, item: Item, offset: number, length: number) {
  const { owner, source, id } = item;
  activate(owner.id);
  if (activeEntry() !== owner) return;
  if (document.body.classList.contains('page-overview')) document.getElementById('page-overview-toggle')?.click();
  if (source === 'Skripttext') {
    editor.state.doc.forEach((node, at) => {
      if (node.attrs.id !== id || node.content.size < offset + length) return;
      const from = at + 1 + offset;
      revealPassage(editor, from, from + length);
      alignSceneViewport(editor.view.dom, from);
    });
  } else if (source === 'Rollen') {
    window.dispatchEvent(new Event('strom-open-casting'));
    document.getElementById('management-tab-1')?.click();
    const row = document.querySelector<HTMLElement>('#casting-overview tr[data-role-id="' + CSS.escape(id) + '"]');
    row?.click();
    row?.scrollIntoView({ block: 'nearest' });
  } else {
    // A hidden or completed note is still the very same thought in Story Forge.
    const note = document.querySelector<HTMLTextAreaElement>('.script-note[data-idea-id="' + CSS.escape(id) + '"] .script-note-text');
    if (source === 'Skriptnotizen' && note?.getClientRects().length && !note.disabled) {
      note.focus();
      note.setSelectionRange(offset, offset + length);
      note.scrollIntoView({ block: 'center' });
    } else {
      // Placed notes remain a host feature even when both thought-list UIs are off.
      const placed=source==='Skriptnotizen'?currentNotes(editor.state.doc)?.items.find(n=>n.ideaId===id&&n.position!==null):undefined;
      if(placed&&!coreEnabled('forge')&&!coreEnabled('ideas')){
        changeNotes(editor,s=>({...s,view:'combined',visible:true,showDone:true}));
        const at=Math.max(1,Math.min(editor.state.doc.content.size-1,placed.position!));revealPassage(editor,at,at);
        requestAnimationFrame(()=>{if(activeEntry()!==owner)return;const field=document.querySelector<HTMLTextAreaElement>('.script-note[data-idea-id="'+CSS.escape(id)+'"] .script-note-text');if(field){field.focus();field.setSelectionRange(offset,offset+length);field.scrollIntoView({block:'center'});}});return;
      }
      if(coreEnabled('forge'))window.dispatchEvent(new Event('strom-open-forge-ideas'));else if(coreEnabled('ideas')){window.dispatchEvent(new Event('strom-open-script'));document.getElementById('side-tab-plan')?.click();}else return;
      requestAnimationFrame(() => { if (activeEntry() === owner) ideas.reveal(id); });
    }
  }
}

export function projectSearch(editor: Editor, ideas: Ideas, initial = '') {
  if (!activeEntry()) return;
  capture(true);
  const d = document.createElement('dialog');
  d.id = 'project-search';
  d.className = 'drive-dialog';
  d.innerHTML = `<h2>Projektsuche</h2><div class="search-scope">
    <input autofocus type="search" aria-label="Projekt durchsuchen" placeholder="Suchbegriff">
    <select aria-label="Suchbereich"><option>Aktuelles Skript</option><option>Alle geöffneten Skripte</option></select></div>
    <div class="search-filters"></div><p role="status"></p><div class="search-results"></div><button hidden>Weitere Treffer</button>`;
  const input = d.querySelector('input')!, scope = d.querySelector('select')!;
  const status = d.querySelector('p')!, list = d.querySelector<HTMLElement>('.search-results')!;
  const more = d.querySelector('button')!;
  const sources=allSources.filter(s=>s!=="Ideen und Gedanken"||coreEnabled("ideas")||coreEnabled("forge"));
  const include = new Set(sources);
  for (const source of sources) {
    const label = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = true;
    box.onchange = () => { if (box.checked) include.add(source); else include.delete(source); refresh(); };
    label.append(box, source);
    d.querySelector('.search-filters')!.append(label);
  }
  const lifetime = new AbortController();
  let timer = 0, version = 0, openFirst = false;
  function refresh() {
    clearTimeout(timer);
    const current = ++version;
    list.replaceChildren();
    openFirst = false;
    more.hidden = true;
    more.onclick = null;
    const value = input.value.trim();
    if (!value || !include.size) {
      status.textContent = !value ? 'Suchbegriff eingeben.' : 'Bitte mindestens einen Bereich auswählen.';
      return;
    }
    status.textContent = 'Suche läuft …';
    const find = literalSearch(value);
    const ids = scope.selectedIndex ? [...workspace.order] : [workspace.active];
    function* results() {
      for (const id of ids) {
        const owner = workspace.documents[id];
        if (owner && !owner.closing) yield* items(owner, include);
      }
    }
    const rows = results();
    let count = 0;
    function next() {
      more.hidden = true;
      if (!d.open || current !== version) return;
      for (let i = 0; i < 400; i++) {
        const row = rows.next();
        if (row.done) {
          status.textContent = count ? count + ' Treffer' : 'Keine Treffer.';
          return;
        }
        const item = row.value, match = find(item.text);
        if (!match) continue;
        const {from: at, to: end} = match;
        const b = document.createElement('button'), title = document.createElement('small'), mark = document.createElement('mark');
        title.textContent = item.owner.name + ' · ' + item.source;
        mark.textContent = item.text.slice(at, end);
        b.append(title, (at > 42 ? '…' : '') + item.text.slice(Math.max(0, at - 42), at), mark,
          item.text.slice(end, end + 68) + (item.text.length > end + 68 ? '…' : ''));
        b.onclick = () => {
          if (current !== version || item.owner !== workspace.documents[item.owner.id]) return;
          d.close();
          visit(editor, ideas, item, at, end - at);
        };
        list.append(b);
        if (openFirst) { b.click(); return; }
        if (++count % 50 === 0) {
          more.hidden = false;
          status.textContent = count + ' Treffer angezeigt';
          return;
        }
      }
      timer = window.setTimeout(next);
    }
    more.onclick = next;
    timer = window.setTimeout(next, 100);
  }
  input.value = initial;
  input.oninput = refresh;
  input.onkeydown = e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    // The jump focuses the script. Without this the same key press would go on
    // to replace the found text there with a new paragraph (B51).
    e.preventDefault();
    if (e.repeat) return;
    const first = list.querySelector('button');
    if (first) first.click(); else openFirst = true;
  };
  scope.onchange = refresh;
  for (const type of ['strom-document-changed','strom-document-replaced','strom-unsaved'])
    window.addEventListener(type, () => d.close(), { signal: lifetime.signal });
  d.onclose = () => { lifetime.abort(); clearTimeout(timer); d.remove(); };
  document.body.append(d);
  presentDialog(d);
  input.select();
  refresh();
}
