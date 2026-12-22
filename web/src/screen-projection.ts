import type { EditorState } from '@tiptap/pm/state';
import type { Fragment } from '@tiptap/pm/model';
import { modes as roleModes, filterKey, type Mode } from './role-solo';
import { focusedScene } from './scene-focus-state';

const cache = new WeakMap<Fragment, { key: string; modes: Mode[] }>();
/** SCREEN only. Output continues to use the independent explicit role filter. */
export function screenProjectionKey(state: EditorState) {
  return filterKey() + '|scene:' + (focusedScene(state)?.id ?? '');
}
export function screenModes(state: EditorState): Mode[] | null {
  const range = focusedScene(state), roles = roleModes(state.doc);
  if (!range) return roles;
  const key = screenProjectionKey(state), old = cache.get(state.doc.content);
  if (old?.key === key) return old.modes;
  const modes: Mode[] = Array.from({ length: state.doc.childCount }, (_, i) =>
    i < range.first || i >= range.after ? 'hide' : roles?.[i] ?? 'show');
  cache.set(state.doc.content, { key, modes });
  return modes;
}
