/** Short-lived author forms are edits in progress, even before a text control
 * commits on change. Never serialize these leases into project/recovery data. */
const leases = new WeakMap<object, Set<() => boolean>>();
export function holdDocumentEdit(owner: object, active: () => boolean) {
  let owned = leases.get(owner);
  if (!owned) leases.set(owner, owned = new Set());
  owned.add(active);
  return () => { owned.delete(active); if (!owned.size) leases.delete(owner); };
}
export const documentEditOpen = (owner: object) => [...leases.get(owner) ?? []].some(active => active());
export class DocumentInUse extends Error {
  constructor() { super("Die Dokumentverwaltung ist noch geöffnet. Die lokale Fassung bleibt erhalten; externe Übernahme wartet."); }
}
const pending = new WeakSet<Element>();
export const pendingDocumentControl = (control: Element) => pending.add(control);
export const committedDocumentControl = (control: Element) => pending.delete(control);
/** Flush visible form drafts at an explicit save/switch/close boundary, without
 * blurring the author's current text control or on automatic recovery. */
export function flushDocumentControls() {
  for (const control of document.querySelectorAll("dialog[data-document-owner][open] input, dialog[data-document-owner][open] textarea, dialog[data-document-owner][open] [contenteditable='true']")) {
    if (pending.has(control) && !(control instanceof HTMLInputElement && control.type === "file")) {
      pending.delete(control);
      control.dispatchEvent(new Event(control.getAttribute("contenteditable") === "true" ? "strom-flush" : "change", { bubbles: true }));
    }
  }
}
export function closeDocumentDialogs(ownerId?: string) {
  for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog[data-document-owner][open]"))
    if (!ownerId || dialog.dataset.documentOwner === ownerId) dialog.close();
}
