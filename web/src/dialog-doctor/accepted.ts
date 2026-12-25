import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { draftMetadata, type Document } from "../model";
import { markWorkspaceChanged, persistWorkspace } from "../workspace";

/** „Gewollt“ travels with the project (I48). Unknown newer data stays untouched. */
type Stored = { format: "stromscript.dialog-doctor"; version: 1; accepted: string[]; [field: string]: unknown };
const stored = (native: Document | null | undefined): Stored | undefined => {
  const value = native?.project && (native.project as Record<string, unknown>).dialogDoctor as Stored | undefined;
  return value && typeof value === "object" && value.format === "stromscript.dialog-doctor" && value.version === 1 && Array.isArray(value.accepted) ? value : undefined;
};
export const acceptedHints = (editor: Editor) => new Set(stored(editor.state.doc.attrs.native)?.accepted.filter(key => typeof key === "string"));
export function acceptHint(editor: Editor, key: string, accept: boolean) {
  const native = draftMetadata(editor.state.doc.attrs.native), project = native.project = { ...native.project } as Record<string, unknown>;
  const known = stored(native);
  if (!known && project.dialogDoctor !== undefined) return false;
  const accepted = new Set(known?.accepted); if (accept) accepted.add(key); else accepted.delete(key);
  project.dialogDoctor = { ...known, format: "stromscript.dialog-doctor", version: 1, accepted: [...accepted] };
  editor.view.dispatch(closeHistory(editor.state.tr).setDocAttribute("native", native));
  editor.view.dispatch(closeHistory(editor.state.tr));
  markWorkspaceChanged();
  void persistWorkspace(false).catch(() => {});
  return true;
}
