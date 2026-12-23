import { registerAvailabilityHandler,activeEntry } from "./workspace";

/** Shell availability belongs to the UI, not the document serialization model.
 * Platform adapters may mark a command busy without re-enabling it on an empty
 * session when an asynchronous operation finishes. */
export function initializeDocumentControls() {
  document.body.dataset.workspace = "empty";
  const update=(available:boolean) => {
    const lab=document.body.classList.contains('idea-lab-active');
    document.body.dataset.workspace = available ? "document" : "empty";
    const ids = ["kind", "save", "save-as", "download-copy", "pdf", "preview", "print",
      "bold", "italic", "underline", "undo", "redo", "casting", "reports", "search",
      "cut", "copy", "paste", "paste-current", "cover-editor-open", "cover", "cover-toggle", "fountain-export",
      "page-overview-toggle", "page-settings", "profile", "view-mode", "zoom", "take-position", "cast-toggle", "cast-alignment",
      "locations", "format-colors", "spelling-learn", "spelling-next", "spelling-actions"];
    document.querySelectorAll<HTMLButtonElement | HTMLSelectElement>(
      ids.map(id => `#${id},#quick-${id}`).join(",") + ',[id^="quick-align-"]',
    ).forEach(control => { control.disabled = (lab?!['undo','redo'].includes(control.id):!available) || control.dataset.busy === "true" || control.id==='cover'&&!activeEntry()?.document.project?.cover?.enabled; });
  };
  registerAvailabilityHandler(update);
  window.addEventListener('strom-workspace-area',()=>update(!!activeEntry()));
}
