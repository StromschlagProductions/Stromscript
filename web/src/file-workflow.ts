import { presentDialog } from "./window-frame";
import { openProjectPicker } from "./project-picker";
import { DriveError } from "./drive-client";
import { type Editor } from "@tiptap/core";
import {
  activeEntry,
  workspace,
  capture,
  persistWorkspace,
  registerSaveHandler,
  reopenEntry,
  recentEntries,
  clearProjectHistory,
  activate,
  hasUnsaved,
  type Entry,
} from "./workspace";
import {
  saveSharedProject,
  prepareSharedProject,
  sharedSaveDeferred,
  driveManager,
  connectDrive,
  isDriveConnected,
  projectLocation,
  openDriveProject,
} from "./drive-workspace";
import { refreshDocumentAvailability } from "./workspace";
import { fromEditor, newId } from "./model";
import { el, button } from "./dialog";
import { download } from "./download";
import { projectFilename } from "./sync-protocol";
import { isNative } from "./native-bridge";
import { initializeNativeFiles, nativeSave } from "./native-files";
import { flushDocumentControls } from "./edit-leases";
import { bindDocumentDialog } from "./document-dialog";
import { refreshFloatingMenus } from "./menus";
import { organizeFileMenu } from "./file-menu";
function modal(title: string) {
  const d = document.createElement("dialog");
  d.setAttribute("aria-label", title);
  el("h2", d, title);
  document.body.append(d);
  presentDialog(d);
  return d;
}
export function initializeFileWorkflow(editor: Editor) {
  let saving = false;
  async function save(entry = activeEntry(), as = false, preserveActive = false): Promise<boolean> {
    if (saving || !entry) return false;
    flushDocumentControls();
    const offerSharing = !as && !entry.drive && !entry.sharing && !!entry.target && localStorage.getItem("stromscript-shared-projects") === "true";
    if (isNative && !offerSharing && entry.sharing !== "shared" && !entry.drive && entry.target !== "drive" && (entry.file || entry.target)) return nativeSave(editor, entry, as, preserveActive);
    saving = true;
    document.querySelectorAll<HTMLButtonElement>("#save,#save-as,#quick-save,#quick-save-as").forEach(control => {
      control.disabled = true;
      control.dataset.busy = "true";
    });
    try {
      if (!preserveActive && entry.id !== workspace.active) activate(entry.id);
      capture();
      if (as || offerSharing || (!entry.target && !entry.drive)) {
        const choice = await new Promise<
          { name: string; target: string } | undefined
        >((resolve) => {
          const d = modal("Speichern unter");
          bindDocumentDialog(d);
          const name = el("input", el("label", d, "Projektname"));
          name.value = entry.name;
          name.setAttribute("aria-label", "Projektname");
          let target: HTMLSelectElement | undefined, shared: HTMLInputElement | undefined;
          if (as) {
            target = el("select", el("label", d, "Speicherziel"));
            target.setAttribute("aria-label", "Speicherziel");
            target.innerHTML = '<option value="drive">Gemeinsames Projekt (Google Drive)</option>' + (isNative ? '<option value="file">Separate lokale Datei</option>' : '<option value="local">Nur auf diesem Gerät</option>');
            target.value = entry.drive ? "drive" : entry.target === "file" && !isNative ? "local" : entry.target === "local" && isNative ? "file" : entry.target ?? "drive";
          } else {
            const label = el("label", d); shared = el("input", label); shared.type = "checkbox";
            shared.setAttribute("aria-label", "Geräteabgleich");
            shared.checked = localStorage.getItem("stromscript-shared-projects") === "true" || (localStorage.getItem("stromscript-save-target06") ?? "drive") === "drive";
            el("span", label, "Auf meinen Geräten abgleichen (Google Drive)");
          }
          const info = el(
            "p",
            d,
            "Speichern sichert das Projekt lokal. Ein eingeschalteter Geräteabgleich überträgt Änderungen automatisch, sobald Verbindung und Anmeldung verfügbar sind. Nur dieses Projekt wird einbezogen.",
          );
          info.className = "secondary";
          const accept = button(d, "Speichern", () => {
            if (name.value.trim()) d.close("save");
          });
          accept.dataset.action = "save";
          button(d, "Abbrechen", () => d.close());
          d.onclose = () => {
            resolve(
              d.returnValue === "save"
                ? { name: name.value.trim(), target: target?.value ?? (shared?.checked ? "drive" : isNative ? "file" : "local") }
                : undefined,
            );
            d.remove();
          };
          name.focus();
          name.select();
        });
        if (!choice) return false;
        if (entry.drive && choice.target !== "drive") {
          // Save As deliberately changes the active target; the old cloud project/history stays untouched.
          const { addDocument } = await import("./workspace");
          addDocument({ ...structuredClone(entry.document), documentId: newId() }, choice.name);
          entry = activeEntry();
        }
        entry.name = choice.name;
        entry.target = choice.target === "drive" && entry.file ? "file" : choice.target as "drive" | "local" | "file";
        entry.sharing = choice.target === "drive" ? "shared" : "local";
        if (entry.sharing === "shared") localStorage.setItem("stromscript-shared-projects", "true");
        localStorage.setItem("stromscript-save-target06", choice.target);
        entry.changed = true;
      }
      let ok = false;
      if (entry.drive || entry.sharing === "shared" || entry.target === "drive") {
        prepareSharedProject(entry);
        if (isNative && entry.file && !(await nativeSave(editor, entry, false, preserveActive))) return false;
        ok = await saveSharedProject(entry);
      }
      else if (isNative) ok = await nativeSave(editor, entry, as, preserveActive);
      else {
        capture();
        await persistWorkspace(false);
        // Recovery acknowledges its own dispatched snapshot. Do not mark a
        // newer mutable entry as saved or write the same workspace twice.
        ok = true;
      }
      window.dispatchEvent(new Event("strom-document-changed"));
      if (!ok && !entry.discarded && !sharedSaveDeferred(entry)) {
        const d = modal("Speichern nicht abgeschlossen");
        el(
          "p",
          d,
          "Der aktuelle Stand wurde noch nicht an allen gewählten Ablagen bestätigt. Lokale Sicherungen bleiben erhalten. Ausstehender Geräteabgleich wird nach wiederhergestellter Verbindung und Anmeldung automatisch fortgesetzt. Konflikte oder verweigerte Rechte müssen geprüft werden.",
        );
        button(d, "Schließen", () => d.close());
        d.onclose = () => d.remove();
      }
      return ok;
    } catch (e) {
      // Disconnecting/cancelling invalidates the old request deliberately.
      // Its stale completion must not put an error modal over the new action.
      if (e instanceof DriveError && e.kind === "superseded") return false;
      const d = modal("Speichern fehlgeschlagen");
      el("p", d, e instanceof Error ? e.message : String(e));
      button(d, "Schließen", () => d.close());
      d.onclose = () => d.remove();
      return false;
    } finally {
      saving = false;
      document.querySelectorAll<HTMLButtonElement>("#save,#save-as,#quick-save,#quick-save-as").forEach(control => { control.dataset.busy = "false"; });
      refreshDocumentAvailability();
      editor.view.focus();
    }
  }
  // Closing a background tab saves its own Entry without selecting it first.
  registerSaveHandler((entry) => save(entry, false, true));
  const menu = document.querySelector("nav > details .menu-items")!;
  const add = (id: string, label: string, fn: () => unknown) => {
    const b = button(menu, label, () => void fn());
    b.id = id;
    return b;
  };
  const saveButton = document.querySelector<HTMLButtonElement>("#save")!;
  saveButton.disabled = false;
  saveButton.textContent = "Speichern";
  saveButton.onclick = () => void save();
  const as = add("save-as", "Speichern unter …", () =>
    save(activeEntry(), true),
  );
  saveButton.after(as);
  const copy = add("download-copy", "Kopie herunterladen …", () => {
    capture();
    download(
      JSON.stringify(fromEditor(editor.getJSON())),
      projectFilename(activeEntry().name),
      "application/json",
    );
  });
  as.after(copy);
  const recent = document.createElement("details");
  recent.className = "submenu";
  const recentSummary = el("summary", recent, "Letzte Projekte");
  recentSummary.id = "recent-projects";
  const recentList = el("div", recent);
  recentList.className = "submenu-items recent-projects-list";
  recentList.setAttribute("role", "group");
  recentList.setAttribute("aria-label", "Letzte Projekte");
  const recentRows=el("div",recentList);
  const populateRecent = () => {
    recentRows.replaceChildren();
    const entries = recentEntries().reverse();
    if (!entries.length) {
      const empty = button(recentRows, "Keine letzten Projekte", () => {});
      empty.disabled = true;
    }
    for (const entry of entries) {
      // Capture the stable entry ID. A later tab or array order never chooses
      // the target; existing reopen/Drive paths retain their safety barriers.
      const id = entry.id, driveDocumentId = entry.drive?.documentId, discarded = !!entry.discarded;
      const item = button(recentRows, "", () => {
        if (!item.isConnected) return;
        if (driveDocumentId && discarded)
          void openDriveProject(driveDocumentId).catch(error => alert(String(error)));
        else void reopenEntry(id).then(() => {
          if (workspace.active === id) editor.view.focus();
        }).catch(error => alert(String(error)));
      });
      item.dataset.entryId = entry.id;
      item.title = projectLocation(entry);
      const name = el("span", item, entry.name);
      name.className = "recent-project-name";
      const location = el("span", item, entry.drive ? "Google Drive / Projekte" : entry.sharing === "shared" ? "Geräteabgleich vorgemerkt" : entry.file ? "Lokale Datei" : entry.target === "local" ? "Browserablage" : "Speicherziel offen");
      location.className = "recent-project-location";
      if (workspace.order.includes(entry.id)) {
        item.setAttribute("aria-current", entry.id === workspace.active ? "true" : "false");
        location.textContent += entry.id === workspace.active ? " · Aktiv" : " · Geöffnet";
      }
    }
    clear.disabled=!entries.length;
  };
  el("hr",recentList);
  const clear=button(recentList,"Liste leeren",()=>{
    try{clearProjectHistory();populateRecent();refreshFloatingMenus();}catch(error){alert(String(error));}
  });
  clear.id="clear-recent-projects";clear.disabled=!recentEntries().length;
  clear.style.cssText="position:sticky;bottom:0;background:var(--shell-panel,#202830);z-index:1";
  window.addEventListener("strom-project-lists",()=>{clear.disabled=!recentEntries().length;if(recent.open)populateRecent();});
  recent.addEventListener("strom-menu-opening", populateRecent);
  recent.addEventListener("toggle", () => { if (!recent.open) recentRows.replaceChildren(); });
  recentSummary.addEventListener("click", event => {
    // Hover already opens a desktop submenu; its ensuing click must not close
    // it again through the native details toggle.
    event.preventDefault(); recent.open = true; refreshFloatingMenus();
    if (event.detail === 0) recentList.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
  });
  const open = document.querySelector<HTMLButtonElement>("#open")!;
  open.after(recent);
  open.onclick = () => openProjectPicker(() => document.querySelector<HTMLInputElement>("#file")!.click());
  organizeFileMenu(menu);
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        void save(activeEntry(), true);
      }
    },
    true,
  );
  if (isNative) initializeNativeFiles(editor, entry => save(entry), async () => {
    if (!isDriveConnected() && !(await connectDrive())) return;
    await driveManager();
  });
  else
    window.addEventListener("beforeunload", (e) => {
      flushDocumentControls();
      capture();
      if (
        Object.values(workspace.documents).some(
          (entry) => workspace.order.includes(entry.id) && hasUnsaved(entry),
        )
      ) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
}
