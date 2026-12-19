import { snapshotHash, rememberFileReceipt, fileUnconfirmed } from "./file-receipt";
import { signature } from "./sync-protocol";
import { openProjectPicker } from "./project-picker";
/// Echte Dateien im Windows-Prototyp: Öffnen, Speichern, Speichern unter,
/// Sicherungen, Anzeige des Speicherziels und Schutz beim Schließen.
/// Der Editor selbst bleibt unverändert; dieses Modul nutzt nur die vorhandene
/// Arbeitsbereichs-Schnittstelle (workspace.ts).
import { type Editor } from "@tiptap/core";
import { operationWork } from "./operation-work";
import { flushDocumentControls, closeDocumentDialogs, documentEditOpen } from "./edit-leases";
import {
  activate,
  activeEntry,
  addDocument,
  capture,
  confirmSaved,
  documentRevision,
  hasUnsaved,
  persistWorkspace,
  refreshDocumentAvailability,
  workspace,
  type Entry,
  entrySignature,
  markEntryDirty,
} from "./workspace";
import { validate } from "./model";
import { button, el, modal } from "./dialog";
import {
  currentWindow,
  nativeBackups,
  nativeChooseSave,
  nativeInfo,
  nativeOpen,
  nativeReadBackup,
  nativeWrite,
  shutdownOllama,
  type NativeTarget,
} from "./native-bridge";

const sameFile = (a: NonNullable<Entry["file"]>, b: NonNullable<Entry["file"]>) =>
  a.grant && b.grant ? a.grant === b.grant : a.path === b.path;
const baseName = (path: string) =>
  (path.split(/[\\/]/).at(-1) ?? path).replace(/\.stromscript$/i, "");
const clock = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleTimeString("de-DE", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "";
function message(title: string, text: string) {
  const d = modal(title);
  el("p", d, text);
}
const unsavedEntries = () =>
  workspace.order
    .map((id) => workspace.documents[id])
    .filter((entry) => entry && hasUnsaved(entry));

let saving = false;
/// Speichert in die zugeordnete Datei; ohne Datei oder bei „Speichern unter“
/// über den Windows-Dateidialog. Gibt nur bei bestätigter Schreibung true zurück.
export function nativeSave(
  editor: Editor,
  entry: Entry = activeEntry(),
  as = false,
  preserveActive = false,
): Promise<boolean> {
  if (saving || !entry) return Promise.resolve(false);
  return operationWork.track(entry, performNativeSave(editor, entry, as, preserveActive));
}
async function performNativeSave(
  editor: Editor,
  entry: Entry,
  as: boolean,
  preserveActive: boolean,
): Promise<boolean> {
  if (saving || !entry) return false;
  saving = true;
  const saveButton = document.querySelector<HTMLButtonElement>("#save");
  if (saveButton) { saveButton.disabled = true; saveButton.dataset.busy = "true"; }
  try {
    if (!preserveActive && entry.id !== workspace.active) activate(entry.id);
    capture(true);
    const writtenDocument = structuredClone(entry.document);
    let target: NativeTarget | undefined = !as && entry.file?.grant && entry.file.version ? { ...entry.file, grant: entry.file.grant, version: entry.file.version } : undefined;
    if (!target) {
      const chosen = await nativeChooseSave(
        `${entry.name || "Unbenannt"}.stromscript`,
        "project",
      );
      if (!chosen) return false;
      target = chosen;
    }
    const commit = crypto.randomUUID();
    const result = await nativeWrite(target, JSON.stringify(writtenDocument), commit);
    if (result.commit !== commit || !/^sha256:[a-f0-9]{64}$/.test(result.version)) throw Error("Ungültige Speicherbestätigung.");
    const path = result.path;
    if (workspace.active === entry.id) capture();
    // Erst nach bestätigter Schreibung wechselt das Ziel.
    if (entry.file?.path !== path || as) {
      entry.target = "file";
      entry.name = baseName(path);
    }
    const writtenName = entry.name, writtenSignature = signature(writtenDocument, writtenName);
    const receiptHash = await snapshotHash(writtenSignature);
    if (workspace.active === entry.id) capture();
    entry.file = { path, grant: target.grant, version: result.version, snapshotHash: receiptHash };
    rememberFileReceipt(entry, receiptHash, writtenSignature, entrySignature(entry));
    for (const other of Object.values(workspace.documents)) {
      if (other !== entry && other.file && sameFile(other.file, { path, grant: target.grant }) && other.file.version !== result.version)
        other.file = { ...other.file, outdated: true };
    }
    confirmSaved(entry, writtenDocument, writtenName);
    try { await persistWorkspace(false); }
    catch {
      message("Datei gespeichert, Wiederherstellung ausstehend",
        "Die Datei wurde geschrieben. Die zusätzliche lokale Wiederherstellung konnte nicht bestätigt werden. Die Datei bleibt erhalten.");
    }
    window.dispatchEvent(new Event("strom-storage-changed"));
    if (target.warning || result.warning) message("Datei gespeichert · zusätzlicher Hinweis", [target.warning, result.warning].filter(Boolean).join("\n"));
    return entrySignature(entry) === writtenSignature;
  } catch (e) {
    message(
      "Speichern fehlgeschlagen",
      `${e instanceof Error ? e.message : String(e)} Die Änderungen sind weiterhin nicht in der Datei gesichert; es gibt nur die Wiederherstellungskopie im Programm.`,
    );
    return false;
  } finally {
    saving = false;
    if (saveButton) saveButton.dataset.busy = "false";
    refreshDocumentAvailability();
    editor.view.focus();
  }
}

async function openProject(editor: Editor) {
  try {
    const opened = await nativeOpen();
    if (!opened) return;
    const existing = workspace.order
      .map((id) => workspace.documents[id])
      .find((e) => e.file && sameFile(e.file, opened));
    if (existing) {
      existing.file = { ...existing.file!, path: opened.path, grant: opened.grant, outdated: existing.file?.version !== opened.version };
      activate(existing.id);
      window.dispatchEvent(new Event("strom-storage-changed"));
      void persistWorkspace(false).catch(() => {});
      return;
    }
    openText(editor, opened.text, opened, baseName(opened.path));
    if (opened.warning) message("Datei geöffnet · zusätzlicher Hinweis", opened.warning);
  } catch (e) {
    message(
      "Öffnen fehlgeschlagen",
      e instanceof Error ? e.message : String(e),
    );
  }
}

/// Lädt Projekttext in einen neuen Tab. `path` ist die Datei, in die später
/// gespeichert wird (bei Wiederherstellung die Originaldatei, dann mit Änderung).
function openText(
  editor: Editor,
  text: string,
  target: NativeTarget,
  name: string,
  unsaved = false,
) {
  let document: ReturnType<typeof validate>;
  try {
    document = validate(JSON.parse(text));
  } catch (e) {
    throw Error(
      "Die Datei ist kein gültiges STROMSCRIPT-Projekt" +
        (e instanceof Error ? ` (${e.message})` : "") +
        ".",
    );
  }
  addDocument(document, name);
  const entry = activeEntry();
  entry.file = { path: target.path, grant: target.grant, version: target.version };
  entry.target = "file";
  // Loading may have applied the undoable import correction. Only the bytes
  // actually read from disk are confirmed; that correction is still unsaved.
  confirmSaved(entry, document, entry.name);
  if (unsaved) {
    entry.changed = true;
    entry.savedSignature = undefined;
  }
  void persistWorkspace(false);
  window.dispatchEvent(new Event("strom-document-changed"));
  editor.view.focus();
}

async function backupsDialog(editor: Editor) {
  const entry = activeEntry();
  if (!entry?.file) {
    message(
      "Sicherungen",
      "Dieses Dokument ist noch keiner Datei zugeordnet. Zuerst „Speichern unter …“ wählen.",
    );
    return;
  }
  const path = entry.file.path;
  const target = { ...entry.file };
  try {
    if (!target.grant || !target.version) throw Error("Dateiziel bitte zuerst erneut über den Dateidialog öffnen oder speichern.");
    const selectedTarget: NativeTarget = { ...target, grant: target.grant, version: target.version };
    const all = await nativeBackups(selectedTarget.grant);
    const d = modal("Sicherungen dieser Datei");
    el("p", d, `Datei: ${path}`);
    if (!all.length)
      el(
        "p",
        d,
        "Noch keine vorherigen Fassungen. Sie entstehen, sobald eine bestehende Datei überschrieben wird.",
      );
    for (const b of all) {
      const when = new Date(b.atMs).toLocaleString("de-DE");
      button(
        d,
        `${when} · ${Math.round(b.bytes / 1024)} KB wiederherstellen`,
        () => {
          d.close();
          void (async () => {
            try {
              openText(
                editor,
                await nativeReadBackup(selectedTarget.grant, b.id),
                selectedTarget,
                `${baseName(path)} (Sicherung ${when})`,
                true,
              );
              message(
                "Sicherung geöffnet",
                "Die Sicherung ist in einem neuen Tab geöffnet und noch nicht gespeichert. Mit „Speichern“ ersetzt sie die Datei; die bisherige Fassung bleibt dabei als neueste Sicherung erhalten.",
              );
            } catch (e) {
              message(
                "Wiederherstellung fehlgeschlagen",
                e instanceof Error ? e.message : String(e),
              );
            }
          })();
        },
      );
    }
  } catch (e) {
    message("Sicherungen", e instanceof Error ? e.message : String(e));
  }
}

function askBeforeClose(names: string[], shared = false) {
  return new Promise<"save" | "discard" | "cancel" | "defer">((resolve) => {
    const d = modal("Ungesicherte Änderungen");
    d.querySelector<HTMLButtonElement>(":scope > button")!.hidden = true;
    el(
      "p",
      d,
      `Diese Projekte haben noch ausstehende Speicher- oder Gerätebestätigungen: ${names.join(", ")}.`,
    );
    const done = (value: "save" | "discard" | "cancel" | "defer") => {
      d.dataset.answer = value;
      d.close();
    };
    button(d, "Speichern und beenden", () => done("save")).dataset.action =
      "close-save";
    if (shared) button(d, "Lokal sichern und beenden · Geräteabgleich später", () => done("defer")).dataset.action = "close-defer";
    button(d, "Verwerfen und beenden", () => done("discard")).dataset.action =
      "close-discard";
    button(d, "Abbrechen", () => done("cancel")).dataset.action =
      "close-cancel";
    d.addEventListener("close", () =>
      resolve((d.dataset.answer as "save" | "discard" | "cancel" | "defer") ?? "cancel"),
    );
  });
}

function initializeIndicator() {
  // Das Fußfeld wird später von writing-workspace.ts in den Navigator verlegt.
  const target = el("span", document.body);
  target.id = "native-target";
  target.setAttribute("role", "status");
  const render = () => {
    const entry = activeEntry();
    target.hidden = !entry || (!!entry.drive && !entry.file);
    if (!entry || (entry.drive && !entry.file)) { target.textContent = ""; return; }
    const unsaved = entry.file ? fileUnconfirmed(entry, () => entrySignature(entry)) : hasUnsaved(entry);
    const place = entry.file
      ? `Datei: ${entry.file.path}`
      : "Noch keiner Datei zugeordnet";
    target.dataset.state = !entry.file
      ? "no-file"
      : unsaved
        ? "unsaved"
        : entry.file.outdated ? "file-changed" : "saved";
    const text = !entry.file
      ? `● Nicht in einer Datei · ${place} · Strg+S wählt das Speicherziel`
      : entry.file.outdated
        ? `⚠ Dateikonflikt · Datei inzwischen geändert; diese Fassung bleibt erhalten · ${place}`
      : unsaved
        ? `● Ungesichert · ${place}`
        : `✓ In Datei gesichert${entry.savedAt ? " um " + clock(entry.savedAt) : ""} · ${place}`;
    if (target.textContent !== text) target.textContent = text;
    document
      .querySelector("#status")
      ?.setAttribute(
        "title",
        "Wiederherstellungskopie im Programm – keine Datei. Maßgeblich ist die Anzeige „Datei“.",
      );
  };
  window.addEventListener("strom-document-changed", render);
  window.addEventListener("strom-saved", render);
  window.addEventListener("strom-unsaved", render);
  window.addEventListener("strom-storage-changed", render);
  render();
}

export function initializeNativeFiles(editor: Editor, save: (entry: Entry) => Promise<boolean> = entry => nativeSave(editor, entry), openDrive: () => Promise<void> = async () => {}) {
  document.body.classList.add("native-shell");
  const notice = document.querySelector(".notice");
  if (notice)
    notice.textContent =
      "Tauri-Testversion · Gemeinsamer Editor, lokale Dateien und Google Drive. Anmeldung und Ordnerauswahl im Systembrowser. Lokale Zusatzprogramme (GEORGE/STEVEN) sind noch nicht angebunden.";
  // Migrate only the intermediate comparison build's unbounded receipt field.
  for (const entry of Object.values(workspace.documents)) {
    const file = entry.file;
    if (typeof file?.savedSignature !== "string") continue;
    void snapshotHash(file.savedSignature).then(hash => {
      if (workspace.documents[entry.id] !== entry || entry.file !== file) return;
      const { savedSignature: legacy, ...target } = file;
      entry.file = { ...target, snapshotHash: hash }; markEntryDirty(entry);
      void persistWorkspace(false).catch(() => {});
    }).catch(() => {});
  }
  initializeIndicator();
  const menu = document.querySelector("nav > details .menu-items")!;
  const open = document.querySelector<HTMLButtonElement>("#open")!;
  open.onclick = () => openProjectPicker(() => void openProject(editor), () => {
    const input = document.querySelector<HTMLInputElement>("#file")!;
    input.accept = ".stromscript,.fadein,.fountain,.fdx,.txt"; input.click();
  });
  const backups = button(
    menu,
    "Sicherungen dieser Datei …",
    () => void backupsDialog(editor),
  );
  backups.id = "native-backups";
  document.querySelector("#save-as")?.after(backups);
  let windowClosing = false;
  void currentWindow().onCloseRequested(async (event: any) => {
    event.preventDefault();
    if (windowClosing) return;
    windowClosing = true;
    flushDocumentControls();
    const paused = new Map(workspace.order.map(id => {
      const entry = workspace.documents[id], previous = entry.closing;
      entry.closing = true; return [entry, previous] as const;
    }));
    closeDocumentDialogs();
    try {
      operationWork.cancelAll();
      await operationWork.waitAll();
      flushDocumentControls();
      closeDocumentDialogs();
      capture();
      const open = unsavedEntries();
      if (open.length) {
        const answer = await askBeforeClose(open.map((e) => e.name), open.every(e => e.sharing === "shared" || !!e.drive));
        if (answer === "cancel") return;
        if (answer === "save") for (const entry of open) {
          entry.closing = false;
          try { if (!(await save(entry)) || hasUnsaved(entry)) return; }
          finally { entry.closing = true; }
        }
      }
      capture();
      const order = [...workspace.order];
      const expected = order.map(id => {
        const entry = workspace.documents[id];
        return { entry, document: entry.document, revision: documentRevision(entry), name: entry.name, view: entry.view, file: entry.file, target: entry.target };
      });
      try { await persistWorkspace(false); }
      catch {
        const dialog = modal("Beenden · Wiederherstellung nicht gesichert");
        el("p", dialog, "Die lokale Wiederherstellung konnte nicht bestätigt werden. Bereits bestätigt gespeicherte Dateien bleiben erhalten. Noch ungesicherte Änderungen können beim Beenden verloren gehen.");
        button(dialog, "Zurück", () => dialog.close());
        button(dialog, "Ohne Wiederherstellung beenden", () => { dialog.close(); void shutdownOllama().catch(console.error).finally(() => currentWindow().destroy()); });
        return;
      }
      flushDocumentControls();
      capture();
      if (workspace.order.length !== order.length || workspace.order.some((id, index) => id !== order[index]) ||
          expected.some(value => documentEditOpen(value.entry) || workspace.documents[value.entry.id] !== value.entry || value.entry.document !== value.document ||
            documentRevision(value.entry) !== value.revision || value.entry.name !== value.name || value.entry.view !== value.view ||
            value.entry.file !== value.file || value.entry.target !== value.target)) {
        message("Beenden abgebrochen", "Während der letzten Sicherung wurden weitere Änderungen vorgenommen. Sie bleiben geöffnet; bitte erneut speichern beziehungsweise beenden.");
        return;
      }
      try { await shutdownOllama(); } catch (error) { console.error("Ollama-Aufräumen fehlgeschlagen", error); }
      await currentWindow().destroy();
    } finally {
      for (const [entry, previous] of paused) if (workspace.documents[entry.id] === entry) entry.closing = previous;
      windowClosing = false;
      window.dispatchEvent(new Event("strom-close-resumed"));
    }
  });
  void nativeInfo().then((info) =>
    document.body.setAttribute("data-native", info.version),
  );
}
