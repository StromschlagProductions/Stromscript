import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { draftMetadata, type Document } from "../model";
import { markWorkspaceChanged, persistWorkspace } from "../workspace";

/** „So lassen“ (I48) and the author's line per role (I49) travel with the
 * project. Unknown newer data stays untouched. */
type Stored = { format: "stromscript.dialog-doctor"; version: 1; accepted: string[]; notes?: Record<string, string>; [field: string]: unknown };
const stored = (native: Document | null | undefined): Stored | undefined => {
  const value = native?.project && (native.project as Record<string, unknown>).dialogDoctor as Stored | undefined;
  return value && typeof value === "object" && value.format === "stromscript.dialog-doctor" && value.version === 1 && Array.isArray(value.accepted) ? value : undefined;
};
export const acceptedHints = (editor: Editor) => new Set(stored(editor.state.doc.attrs.native)?.accepted.filter(key => typeof key === "string"));
export function voiceNote(editor: Editor, role: string) {
  const notes = stored(editor.state.doc.attrs.native)?.notes;
  return notes && typeof notes === "object" && Object.hasOwn(notes, role) && typeof notes[role] === "string" ? notes[role] : "";
}
function change(editor: Editor, edit: (known: Stored) => Stored) {
  const native = draftMetadata(editor.state.doc.attrs.native), project = native.project = { ...native.project } as Record<string, unknown>;
  const known = stored(native);
  if (!known && project.dialogDoctor !== undefined) return false;
  project.dialogDoctor = edit(known ?? { format: "stromscript.dialog-doctor", version: 1, accepted: [] });
  editor.view.dispatch(closeHistory(editor.state.tr).setDocAttribute("native", native));
  editor.view.dispatch(closeHistory(editor.state.tr));
  markWorkspaceChanged();
  void persistWorkspace(false).catch(() => {});
  return true;
}
export const acceptHint = (editor: Editor, key: string, accept: boolean) => change(editor, known => {
  // A rewritten take has a new key; its former answer is no longer needed.
  const take = /^voice:[^:]+:/u.exec(key)?.[0], accepted = new Set(take ? known.accepted.filter(old => !String(old).startsWith(take)) : known.accepted);
  if (accept) accepted.add(key); else accepted.delete(key);
  return { ...known, accepted: [...accepted] };
});
export function setVoiceNote(editor: Editor, role: string, text: string) {
  const note = text.trim(); if (note === voiceNote(editor, role)) return true;
  return change(editor, known => { const notes = { ...known.notes }; if (note) notes[role] = note; else delete notes[role]; return { ...known, notes }; });
}
