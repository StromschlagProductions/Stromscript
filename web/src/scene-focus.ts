import { Extension } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { Plugin, TextSelection, NodeSelection, type EditorState, type Transaction } from '@tiptap/pm/state';
import { isHistoryTransaction } from '@tiptap/pm/history';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { scriptIndex } from './script-index';
import { focusedScene, sceneFocusKey, type SceneFocusIntent, type SceneFocusRange, type SceneFocusState } from './scene-focus-state';

export function sceneRange(doc: PMNode, id: string): SceneFocusRange | null {
  if (doc.childCount === 1 && doc.firstChild?.content.size === 0) return null;
  const index = scriptIndex(doc), at = index.scenes.findIndex(scene => scene.id === id);
  if (at < 0) return null;
  const scene = index.scenes[at], next = index.scenes[at + 1];
  const after = next?.index ?? index.blocks.length, last = index.blocks[after - 1];
  if (!last) return null;
  return { id, from: scene.pos, to: next?.pos ?? doc.content.size,
    start: scene.pos + 1, end: last.pos + 1 + last.node.content.size,
    first: scene.index, after, number: scene.number, title: scene.title };
}
export function sceneAtCursor(state: EditorState) {
  if (state.doc.childCount === 1 && state.doc.firstChild?.content.size === 0) return null;
  const index = scriptIndex(state.doc), number = index.sceneNumber[state.selection.$head.index(0)] ?? 0;
  return index.scenes[number - 1] ?? null;
}
function decorate(doc: PMNode, range: SceneFocusRange) {
  const result: Decoration[] = [];
  doc.forEach((node, pos, i) => {
    if (i < range.first || i >= range.after)
      result.push(Decoration.node(pos, pos + node.nodeSize, { class: 'scene-focus-hidden' }));
    else if (i === range.first)
      result.push(Decoration.node(pos, pos + node.nodeSize, { class: 'scene-focus-first' }));
  });
  return DecorationSet.create(doc, result);
}
function scenesChanged(before: PMNode, after: PMNode) {
  const a = scriptIndex(before).scenes, b = scriptIndex(after).scenes;
  return a.length !== b.length || a.some((scene, i) => scene.id !== b[i].id);
}
/** Check each step in its own coordinate system, including empty mark maps. */
function editsOutside(tr: Transaction, range: SceneFocusRange) {
  let from = range.from, to = range.to;
  for (const [i, step] of tr.steps.entries()) {
    const before = tr.docs[i], after = tr.docs[i + 1] ?? tr.doc;
    if (before.content === after.content) continue; // root metadata, same text
    const map = step.getMap(); let mapped = false, outside = false;
    map.forEach((start, end) => { mapped = true; if (start < from || end > to) outside = true; });
    if (!mapped) {
      const bounded = step as unknown as { from?: number; to?: number; pos?: number };
      if (typeof bounded.from === 'number' && typeof bounded.to === 'number')
        outside = bounded.from < from || bounded.to > to;
      else if (typeof bounded.pos === 'number') outside = bounded.pos < from || bounded.pos >= to;
      else outside = true; // do not guess the reach of an unknown text step
    }
    if (outside) return true;
    from = map.map(from, -1); to = map.map(to, 1);
  }
  return false;
}
function selectionInside(state: EditorState, range: SceneFocusRange) {
  const selection = state.selection;
  return selection instanceof NodeSelection
    ? selection.from >= range.from && selection.to <= range.to
    : selection instanceof TextSelection && selection.from >= range.start && selection.to <= range.end;
}
function boundary(state: EditorState, direction: 'backward' | 'forward') {
  const range = focusedScene(state);
  return !!range && state.selection.empty && state.selection.head === (direction === 'backward' ? range.start : range.end);
}

export const sceneFocus = Extension.create({
  name: 'sceneFocus',
  priority: 1000,
  addKeyboardShortcuts() {
    return {
      'Mod-a': () => {
        const range = focusedScene(this.editor.state);
        if (!range) return false;
        this.editor.view.dispatch(this.editor.state.tr.setSelection(TextSelection.create(this.editor.state.doc, range.start, range.end)));
        return true;
      },
      Backspace: () => boundary(this.editor.state, 'backward'),
      Delete: () => boundary(this.editor.state, 'forward'),
    };
  },
  addProseMirrorPlugins() {
    return [new Plugin<SceneFocusState>({
      key: sceneFocusKey,
      state: {
        init: () => ({ range: null, decorations: DecorationSet.empty, reason: '' }),
        apply(tr, old, previous, state) {
          const intent = tr.getMeta(sceneFocusKey) as SceneFocusIntent | undefined;
          if (!tr.docChanged && !intent) return old;
          let id = intent && 'sceneId' in intent ? intent.sceneId : old.range?.id;
          let reason = intent?.reason ?? '';
          if (!id) return old.range || intent ? { range: null, decorations: DecorationSet.empty, reason } : old;
          let range = sceneRange(state.doc, id);
          if (!range) reason = 'Die bisherige Szenenüberschrift ist nicht mehr vorhanden; vollständiges Skript angezeigt.';
          else if (old.range && tr.docChanged) {
            if (isHistoryTransaction(tr)) {
              if (editsOutside(tr, old.range) || !selectionInside(state, range)) {
                range = null; reason = 'Rückgängig/Wiederholen betrifft das vollständige Skript; Szenenfokus aufgehoben.';
              }
            } else if (intent?.action !== 'reorder' && scenesChanged(previous.doc, state.doc)) {
              range = null; reason = 'Die Szenenstruktur wurde geändert; vollständiges Skript angezeigt.';
            }
          }
          return { range, decorations: range ? decorate(state.doc, range) : DecorationSet.empty, reason };
        },
      },
      props: {
        decorations: state => sceneFocusKey.getState(state)?.decorations,
        handleDOMEvents: { beforeinput(view, event) {
          const input = event as InputEvent;
          const backwards = /^delete.*Backward$/.test(input.inputType);
          const forwards = /^delete.*Forward$/.test(input.inputType);
          if ((backwards && boundary(view.state, 'backward')) || (forwards && boundary(view.state, 'forward'))) {
            event.preventDefault(); return true;
          }
          return false;
        } },
      },
      filterTransaction(tr, state) {
        const range = focusedScene(state), intent = tr.getMeta(sceneFocusKey) as SceneFocusIntent | undefined;
        if (!range || !tr.docChanged || intent?.sceneId === null || intent?.allowDocument || isHistoryTransaction(tr)) return true;
        return !editsOutside(tr, range);
      },
      appendTransaction(_transactions, _before, state) {
        const range = focusedScene(state);
        if (!range || selectionInside(state, range)) return null;
        const clamp = (pos: number) => Math.max(range.start, Math.min(range.end, pos));
        return state.tr.setSelection(TextSelection.create(state.doc, clamp(state.selection.anchor), clamp(state.selection.head))).setMeta('addToHistory', false);
      },
    })];
  },
});
