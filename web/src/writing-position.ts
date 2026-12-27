import type { Editor } from '@tiptap/core';
import { activeEntry, type Entry } from './workspace';
import { revealPassage } from './script-tools/reveal';
import { contextViewport } from './zoom-anchor';
import { centersWriting } from './writing-view';
import { dictatedMeta } from './dictation/meta';

/** One session bookmark per open script. Reading and cursor moves never overwrite it. */
export function initializeWritingPosition(editor: Editor) {
  const marks = new WeakMap<Entry, { id: string; offset: number }>();
  const button = document.createElement('button');
  button.id = 'writing-position';
  button.textContent = 'Zur letzten Schreibstelle · Alt+Z';
  document.querySelector('#find-replace')!.after(button);
  const refresh = () => { button.disabled = !marks.has(activeEntry()); };
  refresh();
  editor.on('transaction', ({ transaction }) => {
    const owner = activeEntry();
    if (!owner || !transaction.docChanged || !editor.view.hasFocus() && !transaction.getMeta(dictatedMeta) ||
        transaction.before.content === editor.state.doc.content) return;
    const pos = editor.state.selection.$head;
    if (!pos.parent.attrs.id) return;
    marks.set(owner, { id: pos.parent.attrs.id, offset: pos.parentOffset });
    if (button.disabled) refresh();
  });
  const reset = (event: Event) => {
    if ((event as CustomEvent).detail?.id === activeEntry()?.id && activeEntry()) marks.delete(activeEntry());
    refresh();
  };
  window.addEventListener('strom-document-changed', refresh);
  window.addEventListener('strom-document-replaced', reset);
  button.onclick = () => {
    button.closest('details')!.open = false;
    const owner = activeEntry(), mark = marks.get(owner);
    if (!mark) return;
    let target: number | undefined;
    editor.state.doc.forEach((node, at) => {
      if (node.attrs.id === mark.id) target = at + 1 + Math.min(mark.offset, node.content.size);
    });
    if (target === undefined) { marks.delete(owner); refresh(); return; }
    if (document.body.classList.contains('page-overview')) document.getElementById('page-overview-toggle')?.click();
    revealPassage(editor, target, target);
    // What was written just before belongs to it, so never at the very top (B55).
    contextViewport(editor.view.dom, target, centersWriting() ? .48 : 1 / 3);
  };
  const key = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.isComposing || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        e.key.toLowerCase() !== 'z' || button.disabled || document.querySelector('dialog:modal') ||
        (e.target as Element)?.closest?.('input,textarea,select,[contenteditable=true]:not(.tiptap)')) return;
    e.preventDefault();
    button.click();
  };
  document.addEventListener('keydown', key);
  editor.on('destroy', () => {
    document.removeEventListener('keydown', key);
    window.removeEventListener('strom-document-changed', refresh);
    window.removeEventListener('strom-document-replaced', reset);
  });
}
