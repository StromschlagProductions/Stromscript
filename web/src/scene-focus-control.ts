import type { Editor } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import { activeEntry } from './workspace';
import { focusedScene, sceneFocusKey, setSceneFocus } from './scene-focus-state';
import { sceneAtCursor, sceneRange } from './scene-focus';
import { alignSceneViewport, releaseZoomViewport } from './zoom-anchor';
import './scene-focus.css';

/** One compact view control; the whole scene list remains available below it. */
export function mountSceneFocus(editor: Editor, scenes: HTMLElement, scriptAction: () => void) {
  const row = document.createElement('div'); row.id = 'scene-focus-controls'; row.className = 'scene-focus-controls';
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.id = 'scene-focus-toggle';
  toggle.className = 'scene-focus-toggle'; toggle.setAttribute('aria-controls', 'paper');
  toggle.innerHTML = '<span class="switch" aria-hidden="true"></span><span>Szenenfokus</span>';
  const status = document.createElement('span'); status.id = 'scene-focus-status'; status.className = 'scene-focus-status'; status.role = 'status';
  toggle.setAttribute('aria-describedby', status.id);
  row.append(toggle, status); scenes.before(row);
  let doc = editor.state.doc, head = -1, focus = focusedScene(editor.state), owner: string | undefined;
  let lastReason = '';
  const render = () => {
    const state = editor.state, range = focusedScene(state), entry = activeEntry()?.id;
    if (doc === state.doc && head === state.selection.head && focus === range && owner === entry) return;
    doc = state.doc; head = state.selection.head; focus = range; owner = entry;
    document.body.classList.toggle('scene-focused', !!range);
    const scene = range ?? (entry ? sceneAtCursor(state) : null);
    const disabled = !entry || !scene;
    if (toggle.disabled !== disabled) toggle.disabled = disabled;
    const pressed = String(!!range);
    if (toggle.getAttribute('aria-pressed') !== pressed) toggle.setAttribute('aria-pressed', pressed);
    const title = range ? 'Zum vollständigen Skript an der aktuellen Textstelle zurückkehren.'
      : scene ? 'Nur die Szene am Schreibcursor anzeigen und bearbeiten.' : 'Erst eine Szene anlegen oder den Schreibcursor in eine vorhandene Szene setzen.';
    if (toggle.title !== title) toggle.title = title;
    const reason = sceneFocusKey.getState(state)?.reason ?? '';
    const message = range ? `Szenenfokus: Szene ${range.number} · ${range.title || 'Neue Szene'}`
      : !entry ? 'Szenenfokus ist ohne geöffnetes Dokument nicht verfügbar.'
      : !scene ? 'Szenenfokus ist im leeren Skript und vor der ersten Szenenüberschrift nicht verfügbar.' : reason;
    if (message !== lastReason) { status.textContent = message; lastReason = message; }
  };
  toggle.onpointerdown = event => { if (event.button === 0) event.preventDefault(); };
  toggle.onclick = () => {
    if (!activeEntry()) return;
    const state = editor.state, current = focusedScene(state), scene = sceneAtCursor(state);
    if (!current && !scene) return;
    const tr = setSceneFocus(state.tr, current ? null : scene!.id).setMeta('addToHistory', false);
    if (!current) {
      const range = sceneRange(state.doc, scene!.id)!;
      if (state.selection.from < range.start || state.selection.to > range.end) {
        const head = Math.max(range.start, Math.min(range.end, state.selection.head));
        tr.setSelection(TextSelection.create(tr.doc, head));
      }
    }
    releaseZoomViewport(editor.view.dom);
    scriptAction(); editor.view.dispatch(tr); editor.view.focus();
    alignSceneViewport(editor.view.dom, editor.state.selection.head);
    render();
  };
  editor.on('transaction', render);
  window.addEventListener('strom-document-changed', render);
  const destroy = () => { editor.off('transaction', render); window.removeEventListener('strom-document-changed', render); document.body.classList.remove('scene-focused'); row.remove(); };
  editor.on('destroy', destroy);
  render();
  return { row, render };
}
