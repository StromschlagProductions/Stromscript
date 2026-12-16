import { type Editor } from "@tiptap/core";
import {
  activeEntry,
  workspace,
  capture,
  persistWorkspace,
  registerSaveHandler,
  reopenEntry,
  recentEntries,
  activate,
  hasUnsaved,
  type Entry,
} from "./workspace";
import {
  saveToDrive,
  driveManager,
  connectDrive,
  isDriveConnected,
  projectLocation,
  openDriveProject,
} from "./drive-workspace";
import { refreshDocumentAvailability } from "./workspace";
import { fromEditor } from "./model";
import { el, button } from "./dialog";
import { download } from "./refinement";
import { projectFilename } from "./sync-protocol";
import { isNative } from "./native-bridge";
import { initializeNativeFiles, nativeSave } from "./native-files";
import { flushDocumentControls } from "./edit-leases";
import { bindDocumentDialog } from "./document-dialog";
import { refreshFloatingMenus } from "./menus";
function modal(title: string) {
  const d = document.createElement("dialog");
  d.setAttribute("aria-label", title);
  el("h2", d, title);
  document.body.append(d);
  d.showModal();
  return d;
}
export function initializeFileWorkflow(editor: Editor) {
  let saving = false;
  async function save(entry = activeEntry(), as = false): Promise<boolean> {
    if (saving || !entry) return false;
    flushDocumentControls();
    if (isNative && !entry.drive && entry.target !== "drive" && (entry.file || entry.target)) return nativeSave(editor, entry, as);
    saving = true;
    document.querySelector<HTMLButtonElement>("#save")!.disabled = true;
    document.querySelector<HTMLButtonElement>("#save")!.dataset.busy = "true";
    try {
      if (entry.id !== workspace.active) activate(entry.id);
      capture();
      if (as || (!entry.target && !entry.drive)) {
        const choice = await new Promise<
          { name: string; target: string } | undefined
        >((resolve) => {
          const d = modal("Speichern unter");
          bindDocumentDialog(d);
          const name = el("input", el("label", d, "Projektname"));
          name.value = entry.name;
          name.setAttribute("aria-label", "Projektname");
          const target = el("select", el("label", d, "Speicherziel"));
          target.setAttribute("aria-label", "Speicherziel");
          target.innerHTML =
            '<option value="drive">Google Drive</option>' + (isNative ? '<option value="file">Lokale Datei</option>' : '<option value="local">Lokal in diesem Browser</option>');
          const preferred = entry.drive
            ? "drive"
            : (entry.target ??
              localStorage.getItem("stromscript-save-target06") ??
              "drive");
          target.value = isNative && preferred === "local" ? "file" : !isNative && preferred === "file" ? "local" : preferred;
          const info = el(
            "p",
            d,
            "Lokale Wiederherstellung bleibt immer aktiv. Eine Downloadkopie ändert die Zuordnung nicht.",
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
                ? { name: name.value.trim(), target: target.value }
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
          addDocument(structuredClone(entry.document), choice.name);
          entry = activeEntry();
        }
        entry.name = choice.name;
        entry.target = choice.target as "drive" | "local" | "file";
        localStorage.setItem("stromscript-save-target06", choice.target);
        entry.changed = true;
      }
      let ok = false;
      if (entry.drive || entry.target === "drive")
        ok = await saveToDrive(entry);
      else if (isNative) ok = await nativeSave(editor, entry, as);
      else {
        capture();
        await persistWorkspace(false);
        // Recovery acknowledges its own dispatched snapshot. Do not mark a
        // newer mutable entry as saved or write the same workspace twice.
        ok = true;
      }
      window.dispatchEvent(new Event("strom-document-changed"));
      if (!ok && !entry.discarded) {
        const d = modal("Speichern nicht abgeschlossen");
        el(
          "p",
          d,
          "Der aktuelle Stand wurde am gewählten Speicherziel noch nicht bestätigt. Lokale Wiederherstellung bleibt erhalten. Bei Offlinebetrieb oder abgelaufener Anmeldung erneut verbinden und speichern.",
        );
        button(d, "Schließen", () => d.close());
        d.onclose = () => d.remove();
      }
      return ok;
    } catch (e) {
      const d = modal("Speichern fehlgeschlagen");
      el("p", d, e instanceof Error ? e.message : String(e));
      button(d, "Schließen", () => d.close());
      d.onclose = () => d.remove();
      return false;
    } finally {
      saving = false;
      document.querySelector<HTMLButtonElement>("#save")!.dataset.busy = "false";
      refreshDocumentAvailability();
      editor.view.focus();
    }
  }
  registerSaveHandler((entry) => save(entry));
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
  const populateRecent = () => {
    recentList.replaceChildren();
    const entries = recentEntries().reverse();
    if (!entries.length) {
      const empty = button(recentList, "Keine letzten Projekte", () => {});
      empty.disabled = true;
    }
    for (const entry of entries) {
      // Capture the stable entry ID. A later tab or array order never chooses
      // the target; existing reopen/Drive paths retain their safety barriers.
      const id = entry.id, driveDocumentId = entry.drive?.documentId, discarded = !!entry.discarded;
      const item = button(recentList, "", () => {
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
      const location = el("span", item, entry.drive ? "Google Drive / Projekte" : entry.file ? "Lokale Datei" : entry.target === "local" ? "Browserablage" : "Speicherziel offen");
      location.className = "recent-project-location";
      if (workspace.order.includes(entry.id)) {
        item.setAttribute("aria-current", entry.id === workspace.active ? "true" : "false");
        location.textContent += entry.id === workspace.active ? " · Aktiv" : " · Geöffnet";
      }
    }
  };
  recent.addEventListener("strom-menu-opening", populateRecent);
  recent.addEventListener("toggle", () => { if (!recent.open) recentList.replaceChildren(); });
  recentSummary.addEventListener("click", event => {
    // Hover already opens a desktop submenu; its ensuing click must not close
    // it again through the native details toggle.
    event.preventDefault(); recent.open = true; refreshFloatingMenus();
    if (event.detail === 0) recentList.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
  });
  const open = document.querySelector<HTMLButtonElement>("#open")!;
  open.after(recent);
  open.onclick = () => {
    const d = modal("Öffnen");
    button(d, "Google-Drive-Projekt öffnen", () => {
      d.close();
      void (async () => {
        if (!isDriveConnected() && !(await connectDrive())) return;
        await driveManager();
      })();
    });
    button(d, "Lokale Datei öffnen / importieren", () => {
      d.close();
      document.querySelector<HTMLInputElement>("#file")!.click();
    });
    button(d, "Abbrechen", () => d.close());
    d.onclose = () => d.remove();
  };
  const exports = document.createElement("details");
  exports.className = "submenu";
  exports.innerHTML =
    '<summary>Exportieren …</summary><div class="submenu-items"></div>';
  button(exports.lastElementChild!, "PDF exportieren", () =>
    document.querySelector<HTMLButtonElement>("#pdf")!.click(),
  );
  button(exports.lastElementChild!, "Fountain exportieren", () =>
    document.querySelector<HTMLButtonElement>("#fountain-export")!.click(),
  );
  menu.append(exports);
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
