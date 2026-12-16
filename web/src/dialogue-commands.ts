import type { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import { newId } from "./model";

/** A structural edit, not a role transition: keep the original head identity,
 * all marks on both text halves, and one derived take from the existing role. */
export function insertParenthetical(editor: Editor): boolean {
  if (!editor.isEditable || editor.view.composing) return false;
  const { $from, $to } = editor.state.selection;
  if ($from.parent.attrs.kind !== 3 || !$from.sameParent($to)) return false;
  const node = $from.parent, start = $from.before();
  const head = node.content.cut(0, $from.parentOffset), tail = node.content.cut($to.parentOffset);
  const guide = node.type.create({ ...node.attrs, kind: 4, role: null, roleKey: null,
    id: head.size ? newId() : node.attrs.id, extra: head.size ? null : node.attrs.extra });
  const blocks = [
    ...(head.size ? [node.copy(head)] : []), guide,
    ...(tail.size ? [node.type.create({ kind: 3, id: newId(), role: null, roleKey: null, extra: null }, tail)] : []),
  ];
  const tr = closeHistory(editor.state.tr).replaceWith(start, start + node.nodeSize, blocks);
  const cursor = start + (head.size ? blocks[0].nodeSize : 0) + 1;
  tr.setSelection(TextSelection.create(tr.doc, cursor)).setStoredMarks([]).scrollIntoView();
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.focus();
  return true;
}

/** Enter at the end of a direction can resume an already following dialog.
 * No additional empty dialog is inserted ahead of the preserved tail. */
export function continueParenthetical(editor: Editor): boolean {
  if (!editor.isEditable || editor.view.composing) return false;
  const { $from, empty } = editor.state.selection;
  if (!empty || $from.parent.attrs.kind !== 4 || $from.parentOffset !== $from.parent.content.size) return false;
  const next = $from.after(), tail = editor.state.doc.nodeAt(next);
  if (!tail || tail.type.name !== "paragraph" || tail.attrs.kind !== 3) return false;
  const tr = closeHistory(editor.state.tr);
  let cursor = next + 1;
  if (!$from.parent.content.size) {
    tr.setNodeMarkup($from.before(), undefined, { ...$from.parent.attrs, kind: 3, role: null, roleKey: null });
    tr.join(next);
    cursor = $from.before() + 1;
  }
  tr.setSelection(TextSelection.create(tr.doc, cursor)).setStoredMarks(null).scrollIntoView();
  // Selection-only continuation is not an invisible undo step. Joining an empty
  // guide is an actual structural edit and remains in history.
  if (!tr.docChanged) tr.setMeta("addToHistory", false);
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  return true;
}
