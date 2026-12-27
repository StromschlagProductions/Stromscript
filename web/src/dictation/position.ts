/* I07 – the dictation place inside the script and the finished takes there. */
import { Extension, type Editor } from "@tiptap/core";
import type { Fragment } from "@tiptap/pm/model";
import { Plugin, PluginKey, TextSelection, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { closeHistory } from "@tiptap/pm/history";
import { newId, normalize } from "../model";
import { allowSceneDocumentEdit, focusedScene, setSceneFocus } from "../scene-focus-state";
import { NotesStep, currentNotes, noteBoundary, rawNotes } from "../script-notes/positions";
import { documentPairs } from "../dual-dialogue/view";
import { takeEnd } from "../dual-dialogue/pairs";
import { dictatedMeta } from "./meta";

export type DictatedRole = { id: string; name: string };
type Place = { pos: number; empty?: string };
const placeKey = new PluginKey<Place | null>("dictation");
/** Everything still being spoken lives here, outside the document: no undo
 * step, no saving and no page break depends on unfinished words. */
export const liveHost = document.createElement("div");
liveHost.id = "dictation-here"; liveHost.contentEditable = "false";

export const dictationPlace = Extension.create({
  name: "dictationPlace",
  addProseMirrorPlugins() {
    return [new Plugin<Place | null>({
      key: placeKey,
      state: {
        init: () => null,
        apply(tr, place, _before, state) {
          const meta = tr.getMeta(placeKey) as Place | null | undefined;
          if (meta !== undefined) return meta;
          if (!place || !tr.docChanged) return place;
          let pos = Math.min(tr.mapping.map(place.pos, -1), state.doc.content.size);
          // Joined paragraphs: the place moves behind them, never into a text.
          const at = state.doc.resolve(pos);
          if (at.depth) pos = at.after(1);
          return { ...place, pos };
        },
      },
      props: {
        decorations(state) {
          const place = placeKey.getState(state);
          return place ? DecorationSet.create(state.doc, [Decoration.widget(place.pos, liveHost, { side: 1, key: "dictation-here", ignoreSelection: true, stopEvent: () => true })]) : null;
        },
      },
    })];
  },
});
export const placeOf = (state: EditorState) => placeKey.getState(state)?.pos;
const kindOf = (state: EditorState, index: number) => index >= 0 && index < state.doc.childCount ? state.doc.child(index).attrs.kind as number : undefined;

/** Behind the take, sound or heading the cursor stands in. An empty line there
 * is only a placeholder; the first take replaces it. */
export function openPlace(editor: Editor) {
  const { state } = editor, head = state.selection.$head;
  let index = Math.min(head.index(0), state.doc.childCount - 1);
  const current = state.doc.child(index), empty = !current.textContent.trim();
  // An empty direction or dialogue inside a take is not a free placeholder.
  // Leave the entire existing speech (and any simultaneous partner) intact.
  const cursor = index;
  if ([2, 3, 4].includes(current.attrs.kind)) {
    const pair = documentPairs(state.doc).find(p => index >= p.start && index < p.end);
    index = (pair?.end ?? takeEnd(i => kindOf(state, i), index)) - 1;
  }
  let pos = 0;
  for (let i = 0; i <= index; i++) pos += state.doc.child(i).nodeSize;
  editor.view.dispatch(state.tr.setMeta(placeKey, { pos, ...(empty && cursor === index ? { empty: current.attrs.id } : {}) }).setMeta("addToHistory", false));
}
export function closePlace(editor: Editor) {
  if (!editor.isDestroyed && placeKey.getState(editor.state)) editor.view.dispatch(editor.state.tr.setMeta(placeKey, null).setMeta("addToHistory", false));
}
/** The role whose take ends exactly at this position. */
function takeEndingAt(state: EditorState, pos: number) {
  let node = state.doc.resolve(pos).nodeBefore;
  if (!node || ![3, 4].includes(node.attrs.kind) || !node.textContent.trim()) return;
  while (node && [3, 4].includes(node.attrs.kind)) { pos -= node.nodeSize; node = state.doc.resolve(pos).nodeBefore; }
  return node?.attrs.kind === 2 ? node.attrs.role as string | null : undefined;
}
export const roleBeforePlace = (state: EditorState) => { const pos = placeOf(state); return pos === undefined ? undefined : takeEndingAt(state, pos); };

export interface TakeEdit {
  ids: string[];
  left: string | null;
  right: string | null;
  replaced: Fragment;
  anchors: Map<string, number>;
}
/** One finished take is exactly one undo step. With
 * a direction, the same role continues its take instead of starting a new one. */
export function insertTake(editor: Editor, speaker: DictatedRole | number, text: string, direction?: string, spokenNotes?: ReadonlySet<string>): TakeEdit | undefined {
  const { state } = editor, place = placeKey.getState(state);
  if (!place || !editor.isEditable) return;
  const { paragraph } = state.schema.nodes, base = { role: null, roleKey: null, extra: null };
  const nodes = typeof speaker === "number"
    ? [paragraph.create({ ...base, kind: speaker, id: newId() }, state.schema.text(text))]
    : [paragraph.create({ ...base, kind: 2, id: newId(), role: speaker.id, roleKey: normalize(speaker.name) }, state.schema.text(speaker.name)),
      ...direction ? [paragraph.create({ ...base, kind: 4, id: newId() }, state.schema.text(direction))] : [],
      paragraph.create({ ...base, kind: 3, id: newId() }, state.schema.text(text))];
  let from = place.pos;
  const before = state.doc.resolve(place.pos).nodeBefore;
  if (before && place.empty && before.attrs.id === place.empty && !before.textContent.trim()) {
    from -= before.nodeSize;
    // "DARIUS" with an empty line below, and then Darius speaks: one heading.
    const role = state.doc.resolve(from).nodeBefore;
    if (before.attrs.kind === 3 && typeof speaker !== "number" && role?.attrs.kind === 2 && role.attrs.role === speaker.id) from -= role.nodeSize;
  }
  if (direction && typeof speaker !== "number" && takeEndingAt(state, from) === speaker.id) nodes.shift();
  const size = nodes.reduce((sum, node) => sum + node.nodeSize, 0);
  editor.view.dispatch(closeHistory(editor.state.tr));
  const tr = editor.state.tr.replaceWith(from, place.pos, nodes);
  // Notes dictated before this take stay before it; others keep their usual way.
  const notes = currentNotes(state.doc);
  if (notes?.items.some(note => note.position === place.pos && spokenNotes?.has(note.ideaId))) {
    const items = notes.items.map(note => note.position === null ? note : { ...note, position: note.position === place.pos && spokenNotes!.has(note.ideaId) ? from : noteBoundary(tr.doc, tr.mapping.map(note.position, 1)) });
    tr.step(new NotesStep(rawNotes(state.doc), { ...notes, items }));
  }
  tr.setSelection(TextSelection.create(tr.doc, from + size - 1));
  tr.setMeta(placeKey, { pos: from + size }).setMeta(dictatedMeta, true);
  allowSceneDocumentEdit(tr, "dictation");
  // A new scene lies outside the one in focus; it must stay visible.
  if (speaker === 0 && focusedScene(state)) setSceneFocus(tr, null, "Szenenfokus aufgehoben; du diktierst eine neue Szene.");
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  const ids = nodes.map(node => node.attrs.id as string);
  let found = false; editor.state.doc.forEach(node => { if (node.attrs.id === ids[0]) found = true; });
  if (!found) return;
  // Retain only the placeholder(s) we replaced, never a project snapshot.
  const replaced = state.doc.content.cut(from, place.pos);
  const anchors = new Map<string, number>();
  for (const item of notes?.items ?? []) {
    if (item.position !== null && item.position >= from && item.position <= place.pos)
      anchors.set(item.ideaId, item.position - from);
  }
  return { ids, replaced, anchors, left: state.doc.resolve(from).nodeBefore?.attrs.id ?? null,
    right: state.doc.resolve(place.pos).nodeAfter?.attrs.id ?? null };
}

export function removeTake(editor: Editor, edit: TakeEdit): boolean {
  const { state } = editor, { doc } = state;
  if (!editor.isEditable) return false;
  const { ids, left, right, replaced, anchors } = edit;
  let from = -1;
  doc.forEach((node, pos) => { if (node.attrs.id === ids[0]) from = pos; });
  if (from < 0 || (doc.resolve(from).nodeBefore?.attrs.id ?? null) !== left) return false;
  // Joining paragraphs can keep the dictated ID but absorb unrelated text.
  // Allow corrections inside the take only while both boundaries stay intact.
  let to = from;
  for (const id of ids) {
    const node = doc.nodeAt(to);
    if (!node || node.attrs.id !== id) return false;
    to += node.nodeSize;
  }
  if ((doc.resolve(to).nodeAfter?.attrs.id ?? null) !== right) return false;
  const tr = closeHistory(state.tr).replaceWith(from, to, replaced);
  const pos = from + replaced.size;
  if (replaced.size) {
    tr.setSelection(TextSelection.create(tr.doc, pos - 1));
    const notes = currentNotes(doc);
    if (notes && anchors.size) {
      const items = notes.items.map(item => {
        if (item.position === null) return item;
        const offset = anchors.get(item.ideaId);
        const target = offset !== undefined && (item.position === from || item.position === to)
          ? from + offset : tr.mapping.map(item.position, 1);
        return { ...item, position: noteBoundary(tr.doc, target) };
      });
      tr.step(new NotesStep(rawNotes(doc), { ...notes, items }));
    }
  }
  tr.setMeta(placeKey, { pos, empty: replaced.lastChild?.attrs.id }).setMeta(dictatedMeta, true);
  allowSceneDocumentEdit(tr, "dictation");
  editor.view.dispatch(tr);
  if (editor.state.doc === doc) return false;
  editor.view.dispatch(closeHistory(editor.state.tr));
  return true;
}
