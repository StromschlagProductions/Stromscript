import type { EditorState, Transaction } from '@tiptap/pm/state';
import { PluginKey } from '@tiptap/pm/state';
import type { DecorationSet } from '@tiptap/pm/view';

/** Session state of this EditorState, never an attribute of the saved script. */
export interface SceneFocusRange {
  id: string;
  from: number;
  to: number;
  start: number;
  end: number;
  first: number;
  after: number;
  number: number;
  title: string;
}
export interface SceneFocusState {
  range: SceneFocusRange | null;
  decorations: DecorationSet;
  reason: string;
}
export interface SceneFocusIntent {
  sceneId?: string | null;
  allowDocument?: boolean;
  action?: string;
  reason?: string;
}
export const sceneFocusKey = new PluginKey<SceneFocusState>('sceneFocus');
export const focusedScene = (state: EditorState) => sceneFocusKey.getState(state)?.range ?? null;
export function setSceneFocus(tr: Transaction, sceneId: string | null, reason = '') {
  return tr.setMeta(sceneFocusKey, { ...tr.getMeta(sceneFocusKey), sceneId, reason } satisfies SceneFocusIntent);
}
/** Only explicit whole-document actions, not ordinary typing/cut/paste. */
export function allowSceneDocumentEdit(tr: Transaction, action: string) {
  return tr.setMeta(sceneFocusKey, { ...tr.getMeta(sceneFocusKey), allowDocument: true, action } satisfies SceneFocusIntent);
}
/** A deliberate global finding must become visible in the same transaction. */
export function revealSceneTarget(state: EditorState, tr: Transaction, from: number, to = from) {
  const range = focusedScene(state);
  if (!range || from >= range.start && to <= range.end) return false;
  setSceneFocus(tr, null, 'Szenenfokus aufgehoben; Ziel im vollständigen Skript angezeigt.');
  return true;
}
/** Notes exactly before a heading belong to the preceding scene, as before. */
export function noteInScene(state: EditorState, position: number) {
  const range = focusedScene(state);
  return !range || position > range.from && position <= range.to;
}
export const sceneFocusChanged = (before: EditorState, after: EditorState) =>
  focusedScene(before)?.id !== focusedScene(after)?.id;
