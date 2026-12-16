import { modal } from "./dialog";
import { registerDialogGuard } from "./dialog-guards";
import { activeEntry, workspace } from "./workspace";
import { holdDocumentEdit, pendingDocumentControl, committedDocumentControl, flushDocumentControls } from "./edit-leases";

/** UI lifetime bound to an Entry incarnation. It may author multiple revisions,
 * but cannot silently move to another project or apply a removed form's events. */
export function bindDocumentDialog(dialog: HTMLDialogElement, editing = true) {
  const owner = activeEntry();
  if (!owner) throw Error("Zuerst ein Dokument öffnen.");
  dialog.dataset.documentOwner = owner.id;
  let disposed = false;
  const current = () => activeEntry() === owner && workspace.documents[owner.id] === owner && workspace.order.includes(owner.id);
  const valid = () => !disposed && current() && dialog.isConnected && dialog.open;
  registerDialogGuard(dialog, valid);
  const release = editing ? holdDocumentEdit(owner, valid) : () => {};
  const guard = (event: Event) => {
    if (!valid()) { event.stopImmediatePropagation(); event.preventDefault(); return; }
    if (event.target instanceof Element) {
      if (event.type === "input") pendingDocumentControl(event.target);
      if (event.type === "change") committedDocumentControl(event.target);
    }
  };
  for (const type of ["click", "input", "change", "pointerdown", "pointerup", "keydown"]) dialog.addEventListener(type, guard, true);
  const changed = () => { if (!current()) { dialog.close(); dispose(); } };
  const replaced = (event: Event) => {
    if ((event as CustomEvent).detail?.id === owner.id) { dialog.close(); dispose(); }
  };
  const observer = new MutationObserver(() => { if (!dialog.isConnected) dispose(); });
  const dispose = () => {
    if (disposed) return;
    disposed = true; release(); observer.disconnect();
    window.removeEventListener("strom-document-changed", changed);
    window.removeEventListener("strom-document-replaced", replaced);
    dialog.removeEventListener("cancel", flushDocumentControls);
    // Keep the event guards on an old detached form: an already queued DOM
    // callback may still dispatch an event after removal.
    window.dispatchEvent(new CustomEvent("strom-edit-resumed", { detail: { id: owner.id } }));
  };
  observer.observe(document.body, { childList: true });
  window.addEventListener("strom-document-changed", changed);
  window.addEventListener("strom-document-replaced", replaced);
  dialog.addEventListener("cancel", flushDocumentControls);
  dialog.addEventListener("close", dispose, { once: true });
  queueMicrotask(() => { if (!dialog.isConnected) dispose(); });
  return { owner, valid, dispose };
}
export function documentModal(title: string, editing = true, host?: HTMLElement) {
  const dialog = modal(title, host);
  return { dialog, scope: bindDocumentDialog(dialog, editing) };
}
