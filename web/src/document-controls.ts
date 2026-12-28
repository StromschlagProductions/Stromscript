import { registerAvailabilityHandler,activeEntry,workspaceGuest } from "./workspace";

/** Shell availability belongs to the UI, not the document serialization model.
 * Platform adapters may mark a command busy without re-enabling it on an empty
 * session when an asynchronous operation finishes. */
export function initializeDocumentControls() {
  document.body.dataset.workspace = "empty";
  const update=(available:boolean) => {
    const lab=document.body.classList.contains('idea-lab-active')||document.body.classList.contains('plugin-library-active');
    document.body.dataset.workspace = available ? "document" : "empty";
    // These act on the script itself. Elsewhere they would silently
    // change a passage the author cannot see (B43).
    const scriptOnly = ["kind", "bold", "italic", "underline", "cover", "page-overview-toggle"];
    const hiddenScript = document.body.dataset.area === "production";
    const ids = ["kind", "save", "save-as", "download-copy", "pdf", "preview", "print",
      "bold", "italic", "underline", "undo", "redo", "casting", "reports", "search",
      "cut", "copy", "paste", "paste-current", "cover-editor-open", "cover", "cover-toggle", "fountain-export",
      "page-overview-toggle", "page-settings", "profile", "view-mode", "zoom", "take-position", "cast-position",
      "format-colors", "spelling-learn", "spelling-next", "spelling-actions"];
    document.querySelectorAll<HTMLButtonElement | HTMLSelectElement>(
      ids.map(id => `#${id},#quick-${id}`).join(",") + ',[id^="quick-align-"]',
    ).forEach(control => { control.disabled = (document.body.classList.contains('plugin-library-active')?true:lab?!['undo','redo'].includes(control.id):!available) || control.dataset.busy === "true" || control.id==='cover'&&!activeEntry()?.document.project?.cover?.enabled ||
      hiddenScript && (control.id.startsWith("quick-align-") || scriptOnly.includes(control.id.replace(/^quick-/, ""))); });
    // While another window writes, nothing can be opened or created here.
    document.querySelectorAll<HTMLButtonElement>("#new,#quick-new,#open,#quick-open,#local-backups,#drive-documents,.import-command")
      .forEach(control => { control.disabled = !!workspaceGuest(); });
  };
  registerAvailabilityHandler(update);
  window.addEventListener('strom-workspace-guest',()=>update(!!activeEntry()));
  window.addEventListener('strom-workspace-area',()=>update(!!activeEntry()));
}
