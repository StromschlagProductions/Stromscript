import {recentProjectIds,rememberProject,clearRecentProjects} from "./project-lists";
import { arrange } from "./pointer-hold";
import { presentDialog } from "./window-frame";
import { zoomRevision, zoomAnchorActive, rememberZoomViewport } from "./zoom-anchor";
import { fileUnconfirmed } from "./file-receipt";
import { normalizeInstalledImport } from "./import-normalization";
import { completeNameCase, normalizeInstalledNameCase } from "./name-case-installed";
import type { BackupHeader } from "./backup-records";
import { operationWork } from "./operation-work";
import { readWorkspace, readEntry } from "./workspace-commit";
import { sessions, type DocumentIntent } from "./session";
import { claimWorkspace, requestWorkspace, yieldWorkspace } from "./window-owner";
import { deviceView, restoreLegacyView, viewProjection } from "./view-state";
import { closeHistory } from "@tiptap/pm/history";
import { documentEditOpen, DocumentInUse, flushDocumentControls, closeDocumentDialogs } from "./edit-leases";
import { get, keys, set, update } from "idb-keyval";
import { writeWorkspace, backupOperation, type RetainedField } from "./workspace-store";
import {
  canonical,
  signature,
  type Binding,
  type Revision,
} from "./sync-protocol";
import { EditorState } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";
import {
  fromEditor,
  bindMetadata,
  draftMetadata,
  registerIdentityWriter,
  toEditor,
  newId,
  repairParagraphIds,
  validate,
  type Document,
  project,
} from "./model";
export interface Entry {
  id: string;
  name: string;
  document: Document;
  view: Record<string, any>;
  selection?: { anchor: number; head: number };
  scroll?: number;
  changed?: boolean;
  discarded?: boolean;
  closing?: boolean;
  localPending?: boolean;
  target?: "drive" | "local" | "file";
  sharing?: "shared" | "local";
  sharingAccount?: string;
  /// Windows-Prototyp: echte Projektdatei (nur wenn target === "file").
  file?: { path: string; grant?: string; version?: string; outdated?: boolean; snapshotHash?: string; savedSignature?: string };
  savedSignature?: string;
  savedDocument?: Document;
  savedName?: string;
  savedAt?: string;
  drive?: Binding & { archived?: boolean };
}
export type EntryHeader = Pick<Entry, "id" | "name" | "view" | "target" | "sharing" | "sharingAccount" | "file" | "changed" | "discarded" | "savedAt"> & {
  drive?: Pick<Binding, "documentId" | "accountId">;
};
interface Workspace {
  version: 4;
  commit?: string;
  active: string;
  order: string[];
  documents: Record<string, Entry>;
  closed?: Record<string, EntryHeader>;
  split?: boolean;
}
let key =
  localStorage.getItem("stromscript-workspace-key") ||
  "stromscript-workspace-04";
export let workspace: Workspace;
let lastCommit: string | undefined;
/** B42: this window shows no script while another one is writing. */
export type GuestReason = "other-window" | "rescued";
let guest: GuestReason | undefined;
export const workspaceGuest = () => guest;
const guestError = () => Error("Dein Skript ist in einem anderen Fenster geöffnet. Wähle dort weiterzuarbeiten oder hier „Hier weiterarbeiten“.");
let saveFailed = false;
/** The latest local save of this window was rejected. */
export const localSaveFailed = () => saveFailed;
let persistenceAsked = false;
/** Ask once, after real author data was saved, that the browser keeps it. */
function askForPersistence() {
  if (persistenceAsked || !navigator.storage?.persist) return;
  persistenceAsked = true;
  void navigator.storage.persisted().then(kept => kept || navigator.storage.persist()).catch(() => false);
}
let mutation = 0;
export function markWorkspaceChanged(fileChanged = true) {
  if (!workspace || !activeEntry()) return;
  mutation++;
  if (editor) sessions.observe(workspace.active, editor.state.doc);
  if (status) status.textContent = "Ungesicherte Änderungen";
  if (fileChanged) {
    activeEntry().changed = true;
    activeEntry().localPending = true;
  }
  window.dispatchEvent(new Event("strom-unsaved"));
}
let editor: Editor,
  status: Element,
  switching = false;
const states = new Map<string, EditorState>();
export const activeEntry = () => workspace?.documents[workspace.active];
/** Metadata is committed as a transaction, never while projecting snapshots. */
export function commitMetadata() {
  if (!editor || !activeEntry() || switching) return;
  const native = editor.state.doc.attrs.native as Document | null;
  if (!native) return;
  const draft = draftMetadata(native);
  if (canonical(native.project ?? {}) !== canonical(draft.project ?? {}) ||
      canonical(native.speakers ?? {}) !== canonical(draft.speakers ?? {}))
    editor.view.dispatch(editor.state.tr.setDocAttribute("native", draft));
}
export function operationIntent(): DocumentIntent | undefined {
  const entry = activeEntry();
  return entry ? sessions.intent(entry.id, editor) : undefined;
}
export function acceptsIntent(intent: DocumentIntent | undefined, selection = true) {
  return !!intent && sessions.accepts(intent, activeEntry()?.id, editor, selection);
}
export function documentRevision(entry = activeEntry()) {
  if (!entry) return -1;
  if (entry.id === workspace.active) sessions.observe(entry.id, editor.state.doc);
  return sessions.revision(entry.id);
}
export function saveView(value: Record<string, any>) {
  if (workspace && activeEntry() && !switching) {
    const next={...value};
    if('narrativeLibraryId' in next){
      delete next.narrativeLibraryId;
      // A projected author model must not overwrite the old device fallback:
      // Undo of its first project commit still returns to that original view.
      if('narrativeTimeline' in activeEntry().view)next.narrativeTimeline=activeEntry().view.narrativeTimeline;
      else delete next.narrativeTimeline;
    }
    activeEntry().view = structuredClone(deviceView(next));
    markWorkspaceChanged(false);
    void persistWorkspace(false).catch(() => {});
  }
}
export function currentView(entry = activeEntry()) {
  if (!entry) return {};
  return viewProjection(entry.id === workspace.active ? editor.state.doc.attrs.native : entry.document, entry.view);
}
/** An author layout change is one ordinary document/history transaction. */
export function updateAuthorLayout(patch: Record<string, unknown>) {
  if (!activeEntry() || switching) return;
  const native = editor.state.doc.attrs.native as Document;
  const layout = { ...native.project?.layout, ...structuredClone(patch) };
  if (canonical(layout) === canonical(native.project?.layout ?? {})) return;
  const next = { ...native, project: { ...native.project, layout } };
  editor.view.dispatch(closeHistory(editor.state.tr).setDocAttribute("native", next));
  editor.view.dispatch(closeHistory(editor.state.tr));
}
function prepareView(entry: Entry) {
  const restored = restoreLegacyView(entry.document, entry.view);
  if (restored.document !== entry.document) {
    entry.document = restored.document;
    if (entry.savedSignature) entry.changed = true;
    markEntryDirty(entry);
  }
  entry.view = restored.view;
}
const captures = new WeakMap<
  Entry,
  { doc: EditorState["doc"]; mutation: number }
>();
const signatures = new WeakMap<
  Entry,
  { document: Document; name: string; identity: unknown; value: string }
>();
/** Only workspace-owned snapshots are cached; model/project edits invalidate capture. */
export function entrySignature(entry: Entry) {
  const old = signatures.get(entry);
  if (
    old &&
    old.document === entry.document &&
    old.name === entry.name &&
    old.identity === entry.document.documentId
  )
    return old.value;
  const value = signature(entry.document, entry.name);
  signatures.set(entry, {
    document: entry.document,
    name: entry.name,
    identity: entry.document.documentId,
    value,
  });
  return value;
}
/** Secondary editors that commit into the native document attribute (the
 * Story Forge idea list) flush before every snapshot and keep "saved" honest. */
let secondary: { flush(): void; pending(id: string): boolean } | undefined;
export function registerSecondaryEditor(hook: typeof secondary) { secondary = hook; }
export function capture(force = false) {
  if (force) flushDocumentControls();
  if (!workspace || switching || !activeEntry()) return;
  secondary?.flush();
  if (force) commitMetadata();
  const entry = activeEntry(),
    old = captures.get(entry);
  if (
    force ||
    !old ||
    old.doc !== editor.state.doc
  ) {
    entry.document = fromEditor(editor.getJSON());
    captures.set(entry, { doc: editor.state.doc, mutation });
    if (entry.savedSignature)
      entry.changed = entrySignature(entry) !== entry.savedSignature;
  }
  entry.selection = {
    anchor: editor.state.selection.anchor,
    head: editor.state.selection.head,
  };
  entry.scroll = document.querySelector("main")!.scrollTop;
  states.set(entry.id, editor.state);
}
// Read back the committed document. A successful write in the past is insufficient.
export async function localDocumentReady(entry: Entry) {
  if (!entry || guest || saveFailed || switching || entry.closing || entry !== activeEntry()) return false;
  capture();
  const commit = lastCommit;
  const manifest = await get(key);
  if (!commit || manifest?.version !== 5 || manifest.commit !== commit || !manifest.order?.includes(entry.id)) return false;
  const stored = await readEntry(key, entry.id) as Entry | undefined;
  return (await get(key))?.commit === commit && !!stored && stored.id === entry.id && stored.name === entry.name &&
    commit === lastCommit && !guest && !saveFailed && !entry.localPending && !secondary?.pending(entry.id) &&
    activeEntry() === entry && canonical(stored.document) === canonical(entry.document);
}
const storedEntries = new Map<string, { document: Document; saved: Document | undefined; stamp: string;
  fields?: { savedSignature?: string; acknowledged?: string; pendingDocument?: Document } }>();
const explicitlyDirty = new Set<string>();
export function markEntryDirty(entry: Entry) { explicitlyDirty.add(entry.id); }
function entryHeader(entry: Entry): EntryHeader {
  return { id: entry.id, name: entry.name, view: entry.view, target: entry.target,
    file: entry.file, sharing: entry.sharing, sharingAccount: entry.sharingAccount, changed: entry.changed, discarded: entry.discarded, savedAt: entry.savedAt,
    ...(entry.drive ? { drive: { documentId: entry.drive.documentId, accountId: entry.drive.accountId } } : {}) };
}
function recordStamp(entry: Entry) {
  return canonical({ ...entry, document: undefined, savedDocument: undefined, savedSignature: undefined,
    documentId: entry.document.documentId,
    drive: entry.drive ? { ...entry.drive, acknowledged: undefined,
      pending: entry.drive.pending ? { ...entry.drive.pending,
        revision: { revisionId: entry.drive.pending.revision.revisionId } } : undefined } : undefined });
}
interface StoreJob { run: () => Promise<void>; resolve: (() => void)[]; reject: ((e: unknown) => void)[]; automatic: boolean }
const storeJobs: StoreJob[] = [];
let storeRunning = false;
async function drainStore() {
  if (storeRunning) return;
  storeRunning = true;
  try {
    while (storeJobs.length) {
      const job = storeJobs.shift()!;
      try { await job.run(); job.resolve.forEach(resolve => resolve()); }
      catch (error) { job.reject.forEach(reject => reject(error)); }
    }
  } finally { storeRunning = false; }
}
function prepareCommit() {
  // A late queued job must never write the empty guest state over real data.
  if (guest) return async () => {};
  capture();
  const records: Record<string, Entry> = {}, checks = new Map<string, { document: Document; saved: Document | undefined; stamp: string; revision: number }>();
  const payloads: Record<string, object> = {}, retainedFields: Record<string, RetainedField[]> = {};
  for (const entry of Object.values(workspace.documents)) {
    const stamp = recordStamp(entry), prior = storedEntries.get(entry.id);
    if (!explicitlyDirty.has(entry.id) && prior?.document === entry.document && prior.saved === entry.savedDocument && prior.stamp === stamp) continue;
    // Author snapshots and revision documents are workspace-owned values:
    // subsequent edits REPLACE them. Freeze only the mutable entry envelope
    // here; postMessage already clones the large immutable documents once.
    // Keeping this envelope isolated also makes a lost-ACK retry identical.
    const pending = entry.drive?.pending;
    const record = structuredClone({ ...entry, document: undefined, savedDocument: undefined, savedSignature: undefined,
      drive: entry.drive ? { ...entry.drive, acknowledged: undefined, pending: pending ? { ...pending, revision: undefined } : undefined } : undefined }) as unknown as Entry;
    record.document = entry.document;
    record.savedDocument = entry.savedDocument;
    record.savedSignature = entry.savedSignature;
    if (record.drive) record.drive.acknowledged = entry.drive!.acknowledged;
    if (pending) record.drive!.pending!.revision = {
      ...structuredClone({ ...pending.revision, document: undefined }),
      document: pending.revision.document,
    };
    delete record.closing;
    record.localPending = false;
    if (record.target === "local" && !record.drive && !entry.closing) {
      record.savedSignature = entrySignature(entry);
      record.savedDocument = record.document;
      record.savedName = record.name; record.savedAt = new Date().toISOString(); record.changed = false;
    }
    records[entry.id] = record;
    const payload = { ...record }, fields: RetainedField[] = [];
    if (prior?.fields) {
      if (record.savedDocument && prior.saved === record.savedDocument) { delete payload.savedDocument; fields.push("savedDocument"); }
      if (typeof record.savedSignature === "string" && prior.fields.savedSignature === record.savedSignature) { delete payload.savedSignature; fields.push("savedSignature"); }
      if (record.drive) {
        payload.drive = { ...record.drive };
        if (typeof record.drive.acknowledged === "string" && prior.fields.acknowledged === record.drive.acknowledged) { delete (payload.drive as Partial<typeof record.drive>).acknowledged; fields.push("driveAcknowledged"); }
        if (record.drive.pending && prior.fields.pendingDocument === record.drive.pending.revision.document) {
          payload.drive.pending = { ...record.drive.pending, revision: { ...record.drive.pending.revision } };
          delete (payload.drive.pending.revision as Partial<typeof record.drive.pending.revision>).document;
          fields.push("pendingDocument");
        }
      }
    }
    payloads[entry.id] = payload;
    if (fields.length) retainedFields[entry.id] = fields;
    checks.set(entry.id, { document: entry.document, saved: entry.savedDocument, stamp, revision: documentRevision(entry) });
  }
  const headers: Record<string, EntryHeader> = { ...workspace.closed };
  for (const entry of Object.values(workspace.documents)) headers[entry.id] = entryHeader(records[entry.id] ?? entry);
  const { documents: _documents, closed: _closed, split: _split, ...metadata } = workspace;
  const manifest = structuredClone({ ...metadata, documents: headers, version: 5 });
  return async () => {
    const commit = newId();
    try {
      await writeWorkspace(key, manifest, lastCommit, commit, payloads, retainedFields);
      lastCommit = commit;
      saveFailed = false;
      if (Object.keys(records).length) askForPersistence();
      workspace.split = true;
      for (const [id, check] of checks) {
        const entry = workspace.documents[id], saved = records[id];
        if (!entry) continue;
        if (entry.document === check.document && entry.savedDocument === check.saved && recordStamp(entry) === check.stamp && documentRevision(entry) === check.revision && !secondary?.pending(id)) {
          entry.localPending = false;
          if (saved.target === "local" && !saved.drive && !entry.closing)
            confirmSaved(entry, saved.document, saved.name, saved.savedAt);
          explicitlyDirty.delete(id);
        }
        // Transport reuse is based on the actual confirmed frozen record,
        // even if the author typed again while it was being written.
        storedEntries.set(id, { document: saved.document, saved: saved.savedDocument, stamp: recordStamp(saved),
          fields: { savedSignature: saved.savedSignature, acknowledged: saved.drive?.acknowledged,
            pendingDocument: saved.drive?.pending?.revision.document } });
      }
      // Entries outside order are retained on disk, not as active object graphs.
      for (const id of Object.keys(workspace.documents)) if (!workspace.order.includes(id)) releaseClosed(id);
      status.textContent = activeEntry()?.localPending ? "Ungesicherte Änderungen" : "Lokal gespeichert";
      status.setAttribute("title",activeEntry()?.localPending ? "Lokale Sicherung läuft" :
        activeEntry() && hasUnsaved() ? "Im Browser gesichert. Das Speicherziel oder der Abgleich ist noch offen." : "Der aktuelle Stand ist lokal gesichert.");
      window.dispatchEvent(new CustomEvent("strom-saved", { detail: { pending: Object.values(workspace.documents).some(entry => entry.localPending) } }));
      drawTabs();
    } catch (error) {
      if (/anderen Browserfenster/.test(String(error)) && await rescueFromConflict()) return;
      saveFailed = true;
      status.textContent = "Speichern fehlgeschlagen – bitte exportieren!";
      status.setAttribute("title", String(error));
      throw error;
    }
  };
}
export function persistWorkspace(changed = true, automatic = false): Promise<void> {
  if (guest) return Promise.resolve();
  if (changed) commitMetadata();
  capture();
  if (changed && activeEntry()) markWorkspaceChanged();
  return new Promise<void>((resolve, reject) => {
    const pending = automatic ? storeJobs.find(job => job.automatic) : undefined;
    if (pending) { pending.resolve.push(resolve); pending.reject.push(reject); return; }
    // Recovery is materialized at dispatch for ALL barriers. A queued automatic
    // latest-state write must never be followed by an older explicit recovery.
    // File/Drive commands freeze their own snapshots independently of this queue.
    const run = () => prepareCommit()();
    storeJobs.push({ run, resolve: [resolve], reject: [reject], automatic });
    void drainStore();
  });
}
function releaseClosed(id: string) {
  const entry = workspace.documents[id];
  if (!entry) return;
  if (operationWork.has(entry)) return;
  workspace.closed ??= {};
  workspace.closed[id] = entryHeader(entry);
  delete workspace.documents[id];
  storedEntries.delete(id); explicitlyDirty.delete(id);
  captures.delete(entry); signatures.delete(entry);
  states.delete(id); sessions.release(id);
}
export function allProjectEntries(): (Entry | EntryHeader)[] {
  return [...Object.values(workspace.closed ?? {}), ...Object.values(workspace.documents)];
}
export function recentEntries(): (Entry | EntryHeader)[] {
  const all=allProjectEntries(),ids=recentProjectIds(all.map(e=>e.id));
  return all.filter(e=>ids.has(e.id));
}
export function clearProjectHistory(){clearRecentProjects(allProjectEntries().map(e=>e.id));}
function remember(id:string){try{rememberProject(id,allProjectEntries().map(e=>e.id));}catch{window.dispatchEvent(new CustomEvent('strom-list-error',{detail:'Projekt geöffnet. Der Verlauf konnte nicht gespeichert werden.'}));}}
/** Read-only source access: does not open tabs, remember projects or bind an editor. */
export async function inspectEntry(id:string){if(!allProjectEntries().some(e=>e.id===id))return;const entry=workspace.documents[id]??await readEntry(key,id) as Entry|undefined;if(!entry||entry.id!==id)return;return {id:entry.id,name:entry.name,document:validate(structuredClone(entry.document))};}
export async function loadEntry(id: string, wanted: () => void = () => {}): Promise<Entry | undefined> {
  if (guest) throw guestError();
  const loaded = workspace.documents[id] ?? await readEntry(key, id) as Entry | undefined;
  wanted();
  if (!loaded || loaded.id !== id) throw Error("Lokales Dokument ist nicht verfügbar.");
  repairEntry(loaded);
  validate(loaded.document);
  workspace.documents[id] = loaded;
  remember(id);
  // Both callers are explicit open operations. Register the lifetime before
  // yielding back: a concurrent recovery must not release this newly loaded tab.
  if (!workspace.order.includes(id)) workspace.order.push(id);
  delete workspace.closed?.[id];
  return loaded;
}
let availabilityHandler: (available: boolean) => void = () => {};
export function registerAvailabilityHandler(handler: typeof availabilityHandler) { availabilityHandler = handler; }
export function refreshDocumentAvailability() {
  const available = !!activeEntry();
  availabilityHandler(available);
  editor.setEditable(available && document.body.dataset.fontMissing !== "true", false);
}
function deactivate() {
  switching = true;
  workspace.active = "";
  sessions.activate(undefined);
  bindMetadata(undefined);
  editor.view.updateState(EditorState.create({ schema: editor.schema,
    plugins: editor.state.plugins,
    doc: editor.schema.nodeFromJSON({ type: "doc", content: [{ type: "paragraph", attrs: { id: newId(), kind: 1 } }] }),
  }));
  refreshDocumentAvailability();
  switching = false;
  document.querySelector("main")!.scrollTop = 0;
  window.dispatchEvent(new Event("strom-document-changed"));
  drawTabs();
}
function installDocument(document: Document) {
  editor.view.updateState(EditorState.create({
    schema: editor.schema,
    plugins: editor.state.plugins,
    doc: editor.schema.nodeFromJSON(toEditor(document)),
  }));
}
export function activate(id: string, persist = true) {
  if (id === workspace.active) return;
  if (!workspace.documents[id] || !workspace.order.includes(id)) return;
  flushDocumentControls();
  rememberZoomViewport(editor.view.dom);
  capture();
  switching = true;
  workspace.active = id;
  refreshDocumentAvailability();
  const entry = activeEntry();
  prepareView(entry);
  sessions.activate(id);
  const old = states.get(id);
  editor.view.updateState(
    old ??
      EditorState.create({
        schema: editor.schema,
        plugins: editor.state.plugins,
        doc: editor.schema.nodeFromJSON(toEditor(entry.document)),
      }),
  );
  if (!old && entry.selection)
    editor.commands.setTextSelection({
      from: entry.selection.anchor,
      to: entry.selection.head,
    });
  if (!old) { normalizeInstalledImport(editor); normalizeInstalledNameCase(editor); }
  bindMetadata(editor.state.doc.attrs.native);
  sessions.observe(id, editor.state.doc);
  switching = false;
  document.querySelector("main")!.scrollTop = entry.scroll ?? 0;
  window.dispatchEvent(new Event("strom-document-changed"));
  drawTabs();
  editor.view.focus();
  const intent = sessions.intent(id, editor);
  const restoredScroll = document.querySelector("main")!.scrollTop;
  const restoredZoom = zoomRevision(editor.view.dom);
  requestAnimationFrame(() => {
    const main = document.querySelector("main")!;
    if (!zoomAnchorActive(editor.view.dom) && sessions.accepts(intent, workspace.active, editor) && zoomRevision(editor.view.dom) === restoredZoom && main.scrollTop === restoredScroll)
      main.scrollTop = entry.scroll ?? 0;
  });
  if (persist) void persistWorkspace(false).catch(() => {});
}
export function addDocument(doc?: Document, name = "Unbenannt") {
  if (guest) throw guestError();
  flushDocumentControls();
  capture();
  const id = newId();
  workspace.documents[id] = {
    id,
    name,
    document: doc ?? {
      format: "stromscript",
      version: 1,
      stromscriptNameCase: completeNameCase(),
      blocks: [{ id: newId(), kind: 0, runs: [] }],
    },
    view: {},
    changed: !!doc,
  };
  workspace.order.push(id);
  remember(id);
  activate(id);
}
let saveHandler: (entry: Entry) => Promise<boolean> = async () => false;
export function registerSaveHandler(handler: typeof saveHandler) {
  saveHandler = handler;
}
export function hasUnsaved(entry = activeEntry()) {
  return (
    !!entry &&
    (!!entry.changed ||
      (entry.sharing === "shared" && !entry.drive) ||
      fileUnconfirmed(entry, () => entrySignature(entry)) ||
      !!entry.drive?.pending ||
      !!entry.drive?.conflict?.length ||
      (!!entry.drive && entrySignature(entry) !== entry.drive.acknowledged))
  );
}
export function confirmSaved(
  entry: Entry,
  document: Document,
  name: string,
  at = new Date().toISOString(),
) {
  entry.savedSignature = document === entry.document && name === entry.name
    ? entrySignature(entry) : signature(document, name);
  entry.savedDocument = document;
  entry.savedName = name;
  entry.savedAt = at;
  entry.changed = entrySignature(entry) !== entry.savedSignature;
  drawTabs();
}
const closeRequests = new WeakSet<Entry>();
class CloseCanceled extends Error {}
export async function closeDocument(id: string) {
  const entry = workspace.documents[id];
  if (!entry || !workspace.order.includes(id) || closeRequests.has(entry)) return false;
  closeRequests.add(entry);
  try {
    flushDocumentControls();
    operationWork.cancel(entry);
    if (operationWork.has(entry)) await operationWork.wait(entry);
    if (workspace.documents[id] !== entry || !workspace.order.includes(id)) return false;
    return await performCloseDocument(id, entry);
  } catch (error) {
    if (error instanceof CloseCanceled) {
      status.textContent = "Schließen abgebrochen – neuere Änderungen bleiben erhalten";
      return false;
    }
    status.textContent = "Dokument nicht geschlossen – Ablage nicht bestätigt";
    status.setAttribute("title", String(error));
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Dokument nicht geschlossen");
    const title = document.createElement("h2"); title.textContent = "Dokument nicht geschlossen";
    const info = document.createElement("p"); info.textContent = String(error) + " Das Dokument bleibt geöffnet.";
    const back = document.createElement("button"); back.textContent = "Zurück"; back.onclick = () => dialog.close();
    dialog.append(title, info, back); dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog); presentDialog(dialog);
    window.dispatchEvent(new Event("strom-document-changed"));
    return false;
  } finally {
    entry.closing = false;
    closeRequests.delete(entry);
    if (workspace.documents[id] === entry && workspace.order.includes(id)) window.dispatchEvent(new Event("strom-close-resumed"));
  }
}
async function performCloseDocument(id: string, entry: Entry) {
  flushDocumentControls();
  entry.closing = true;
  closeDocumentDialogs(id);
  capture();
  if (hasUnsaved(entry)) {
    entry.closing = true;
    const answer = await new Promise<string>((resolve) => {
      const d = document.createElement("dialog");
      d.setAttribute("aria-label", "Änderungen speichern");
      const title = document.createElement("h2");
      title.textContent = "Änderungen speichern?";
      const info = document.createElement("p");
      info.textContent =
        entry.name +
        (entry.drive
          ? " · Lokal gesicherte Änderungen sind noch nicht vollständig auf Drive bestätigt. Bereits übertragene Fassungen bleiben erhalten."
          : " · Noch nicht am gewählten Speicherziel gesichert.");
      d.append(title, info);
      for (const [value, text] of [
        ["save", "Speichern"],
        ["discard", "Verwerfen"],
        ["cancel", "Abbrechen"],
      ]) {
        const b = document.createElement("button");
        b.textContent = text;
        b.onclick = () => d.close(value);
        d.append(b);
      }
      d.onclose = () => {
        resolve(d.returnValue || "cancel");
        d.remove();
        if (workspace.active === id) editor.view.focus();
      };
      document.body.append(d);
      presentDialog(d);
    });
    if (answer === "cancel") {
      entry.closing = false;
      void persistWorkspace(false).catch(() => {});
      return false;
    }
    if (answer === "save") {
      entry.closing = false;
      if (!(await saveHandler(entry)) || hasUnsaved(entry)) return false;
    }
    if (answer === "discard") {
      capture();
      const expected = { document: entry.document, revision: documentRevision(entry), name: entry.name, saved: entry.savedDocument };
      await backupEntry(entry, "Vor bewusstem Verwerfen", true);
      if (workspace.active === id) capture();
      if (workspace.documents[id] !== entry || !workspace.order.includes(id) ||
          entry.document !== expected.document || documentRevision(entry) !== expected.revision ||
          entry.name !== expected.name || entry.savedDocument !== expected.saved || operationWork.has(entry)) {
        status.textContent = "Schließen abgebrochen – neuere Änderungen bleiben erhalten";
        return false;
      }
      if (entry.drive) entry.discarded = true;
      if (entry.savedDocument) {
        entry.document = entry.savedDocument;
        entry.name = entry.savedName ?? entry.name;
        states.delete(id);
        if (workspace.active === id) {
          switching = true;
          try {
            installDocument(entry.document);
            bindMetadata(editor.state.doc.attrs.native);
            sessions.observe(id, editor.state.doc);
          } finally { switching = false; }
        }
      }
      entry.changed = false;
      entry.closing = false;
    }
  }
  capture();
  const expected = { revision: documentRevision(entry), name: entry.name, document: entry.document };
  // Stage the close INSIDE the serialized recovery job. Rollback happens
  // before the next queued write can capture an uncommitted tab removal.
  await new Promise<void>((resolve, reject) => {
    const run = async () => {
      if (workspace.documents[id] !== entry || !workspace.order.includes(id) ||
          documentRevision(entry) !== expected.revision || entry.name !== expected.name ||
          entry.document !== expected.document || operationWork.has(entry)) throw new CloseCanceled();
      const index = workspace.order.indexOf(id);
      workspace.order = workspace.order.filter(value => value !== id);
      try {
        if (workspace.active === id) {
          if (workspace.order.length) activate(workspace.order[0], false);
          else deactivate();
        }
        drawTabs();
        await prepareCommit()();
      } catch (error) {
        if (!workspace.order.includes(id)) workspace.order.splice(Math.min(index, workspace.order.length), 0, id);
        workspace.documents[id] = entry;
        if (!workspace.active) activate(id, false);
        drawTabs();
        throw error;
      }
    };
    storeJobs.push({ run, resolve: [resolve], reject: [reject], automatic: false });
    void drainStore();
  });
  return true;
}
export async function reopenEntry(id: string, wanted: () => void = () => {}) {
  wanted();
  const entry = await loadEntry(id, wanted);
  wanted();
  if (!entry) return;
  delete workspace.closed?.[id];
  if (!workspace.order.includes(id)) workspace.order.push(id);
  activate(id);
  drawTabs();
}
function drawTabs() {
  const bar = document.querySelector("#document-tabs")!;
  // Every save reports here. Tabs keep their elements, so a click or the
  // keyboard focus is never lost to a redraw (B47).
  const known = new Map([...bar.children].map(tab => [(tab as HTMLElement).dataset.documentTab!, tab as HTMLElement]));
  arrange(bar, workspace.order.map(id => {
    const tab = known.get(id) ?? documentTab(id), entry = workspace.documents[id];
    const [open, close] = tab.querySelectorAll("button"), text = entry.name + (entry.changed ? " •" : ""), selected = String(id === workspace.active);
    if (open.textContent !== text) open.textContent = text;
    if (open.getAttribute("aria-selected") !== selected) open.setAttribute("aria-selected", selected);
    const title = `${entry.name} schließen`;
    if (close.title !== title) { close.title = title; close.setAttribute("aria-label", title); }
    return tab;
  }));
}
function documentTab(id: string) {
    const tab = document.createElement("div");
    tab.dataset.documentTab = id;
    tab.className = "document-tab";
    tab.draggable = true;
    const b = document.createElement("button");
    b.role = "tab";
    b.onclick = () => activate(id);
    tab.append(b);
    const close = document.createElement("button");
    close.textContent = "×";
    close.onclick = () => void closeDocument(id);

    tab.append(close);
    tab.ondragstart = (e) =>
      e.dataTransfer?.setData("text/stromscript-tab", id);
    tab.ondragover = (e) => e.preventDefault();
    tab.ondrop = (e) => {
      e.preventDefault();
      const source = e.dataTransfer?.getData("text/stromscript-tab");
      if (!source || !workspace.order.includes(source)) return;
      workspace.order = workspace.order.filter((v) => v !== source);
      workspace.order.splice(workspace.order.indexOf(id), 0, source);
      drawTabs();
      void persistWorkspace(false).catch(() => {});
    };
    return tab;
}
export async function initializeWorkspace(
  instance: Editor,
  indicator: Element,
) {
  editor = instance;
  status = indicator;
  registerIdentityWriter(id => {
    if (!activeEntry()) return;
    const native = editor.state.doc.attrs.native as Document;
    editor.view.dispatch(editor.state.tr.setDocAttribute("native", { ...native, documentId: id }));
  });
  editor.on("transaction", () => {
    if (!switching && activeEntry()) {
      bindMetadata(editor.state.doc.attrs.native);
      sessions.observe(workspace.active, editor.state.doc);
    }
  });
  const bar = document.createElement("div");
  bar.id = "document-tabs";
  bar.role = "tablist";
  document.querySelector(".refinement")!.after(bar);
  const writes = await claimWorkspace({
    idle: () => !guest && !!workspace && !workspace.order.length,
    handover: releaseWorkspace,
    granted: () => { taking = takeStoredWorkspace(); },
    lost: () => void rescueFromConflict(),
  });
  const reload = readReloadDraft();
  if (writes) await loadStoredWorkspace(reload);
  else enterGuest("other-window");
  if(reload)clearReloadDraft(reload);
  window.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || !workspace.order.length) return;
    if (
      e.ctrlKey &&
      (e.key === "Tab" || (e.altKey && e.key.toLowerCase() === "arrowright"))
    ) {
      e.preventDefault();
      capture();
      const i = workspace.order.indexOf(workspace.active);
      activate(
        workspace.order[
          (i + (e.shiftKey ? -1 : 1) + workspace.order.length) %
            workspace.order.length
        ],
      );
    }
  });
  return workspace;
}
const mainKey = "stromscript-workspace-04", recoveryPrefix = "stromscript-recovery-";
/** What the author should know about the last start, shown once by the shell. */
let startNotice: { title: string; text: string[] } | undefined;
export function takeStartNotice() { const notice = startNotice; startNotice = undefined; return notice; }
/** Every copy inside one record is repaired alike, see repairParagraphIds. */
function repairEntry(entry: Entry) {
  const document = repairParagraphIds(entry.document);
  if (document !== entry.document) { entry.document = document; entry.changed = true; }
  if (entry.savedDocument) entry.savedDocument = repairParagraphIds(entry.savedDocument);
  const revision = entry.drive?.pending?.revision;
  if (revision?.document) revision.document = repairParagraphIds(revision.document);
}
/** One damaged script must not lock all others (B52). It leaves the open tabs,
 * but its record stays untouched in the local storage. */
function checkEntries(saved: any): string[] {
  if (
    saved.version !== 4 ||
    !Array.isArray(saved.order) ||
    new Set(saved.order).size !== saved.order.length ||
    (saved.order.length ? !saved.order.includes(saved.active) : saved.active !== "")
  )
    throw Error("Lokale Dokumentablage ist beschädigt.");
  const unreadable: string[] = [];
  for (const id of Object.keys(saved.documents)) {
    const entry = saved.documents[id] as Entry | undefined;
    if (!entry || entry.id !== id) throw Error("Dokumentreferenz ist beschädigt.");
    try { repairEntry(entry); validate(entry.document); }
    catch (error) {
      if (!saved.split) throw error;
      saved.closed ??= {};
      saved.closed[id] = entryHeader(entry);
      delete saved.documents[id];
      saved.order = saved.order.filter((other: string) => other !== id);
      if (saved.active === id) saved.active = saved.order[0] ?? "";
      unreadable.push(entry.name);
    }
  }
  return unreadable;
}
/** Way back from an emergency start: as soon as the usual storage is readable
 * again it is used, and everything written meanwhile comes along as own tabs. */
async function leaveRecovery(saved: any): Promise<string[]> {
  const known = new Set(Object.values(saved.documents as Record<string, Entry>).map(entry => entry.document.documentId).filter(Boolean));
  const brought: string[] = [];
  const areas = (await keys()).filter((k): k is string => typeof k === "string" && k.startsWith(recoveryPrefix) && !k.includes(":entry:"));
  for (const area of areas) {
    const stored = await readWorkspace(area);
    if (!stored) continue;
    for (const id of [...stored.order, ...Object.keys(stored.closed ?? {})]) {
      const entry = (stored.documents[id] ?? await readEntry(area, id)) as Entry | undefined;
      if (!entry || saved.documents[id] || saved.closed?.[id]) continue;
      try { repairEntry(entry); validate(entry.document); } catch { continue; }
      if (!entry.document.project && !entry.document.blocks.some(b => b.runs.some(run => run[0].trim()))) continue;
      if (entry.document.documentId && known.has(entry.document.documentId)) {
        // The same project is open here already; keep this version beside it.
        for (const field of ["drive", "file", "target", "sharing", "sharingAccount", "savedDocument", "savedSignature", "savedName", "savedAt"] as const) delete entry[field];
        entry.document = { ...entry.document, documentId: undefined };
        delete entry.document.documentId;
        entry.name += " (Wiederherstellung)";
        entry.changed = true;
      }
      saved.documents[id] = entry;
      saved.order.push(id);
      if (!saved.active) saved.active = id;
      brought.push(entry.name);
    }
  }
  return brought;
}
// Last chance during a reload. Never use a tab draft as a Drive/file receipt,
// across workspaces, after a handover, or over a newer durable commit.
const reloadKey="stromscript-tab-reload-v1";
export function stageReloadDraft() {
  const entry=activeEntry();
  if(guest||switching||!entry?.localPending||entry.closing||entry.discarded||!lastCommit)return;
  try {
    capture();
    const value=JSON.stringify({key,commit:lastCommit,id:entry.id,doc:entry.document,selection:entry.selection,at:Date.now()});
    if(value.length>4_000_000)return;
    sessionStorage.setItem(reloadKey,value);
    // If navigation was cancelled, expire the temporary copy in this tab.
    setTimeout(()=>clearReloadDraft(value),120000);
  } catch { /* Storage restrictions: the existing leave warning still applies. */ }
}
function clearReloadDraft(value:string) {
  try { if(sessionStorage.getItem(reloadKey)===value)sessionStorage.removeItem(reloadKey); } catch {}
}
function readReloadDraft():string|undefined {
  try {
    const raw=sessionStorage.getItem(reloadKey);
    const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
    if(raw&&navigation?.type==='reload')return raw;
    if(raw)clearReloadDraft(raw);
  }catch { /* The regular recovery store remains authoritative. */ }
}
function restoreDraft(raw:string):boolean {
  try {
    const d=JSON.parse(raw),entry=activeEntry(),age=Date.now()-d.at;
    if(!entry||!lastCommit||d.key!==key||d.id!==entry.id||d.commit!==lastCommit||
       !Number.isFinite(age)||age<0||age>120000||entry.discarded||entry.closing)return false;
    const doc=validate(d.doc);
    if(entry.document.documentId!==doc.documentId)return false;
    entry.document=doc;
    entry.changed=true;
    entry.localPending=true;
    const sel=d.selection;
    entry.selection=Number.isSafeInteger(sel?.anchor)&&Number.isSafeInteger(sel?.head)&&sel.anchor>0&&sel.head>0
      ? {anchor:sel.anchor,head:sel.head}:undefined;
    explicitlyDirty.add(entry.id);
    return true;
  }catch{return false;}
}
async function loadStoredWorkspace(reload?:string) {
  key = localStorage.getItem("stromscript-workspace-key") || mainKey;
  let saved: any, unreadable: string[] = [], brought: string[] | undefined;
  if (key.startsWith(recoveryPrefix)) {
    try {
      const usual: any = await readWorkspace(mainKey);
      if (usual?.split) {
        const names = checkEntries(usual);
        brought = await leaveRecovery(usual);
        saved = usual; unreadable = names; key = mainKey;
      }
    } catch { brought = undefined; /* still unreadable: stay in the recovery area */ }
  }
  saved ??= await readWorkspace(key);
  if (saved) {
    if (!brought) unreadable = checkEntries(saved);
    if (!saved.split && !(await get("stromscript-workspace-before-05")))
      await set("stromscript-workspace-before-05", structuredClone(saved));
    workspace = saved;
    guest = undefined;
    lastCommit = saved.commit;
  } else {
    const legacy = await get("stromscript-document"),
      id = newId();
    workspace = {
      version: 4,
      commit: newId(),
      active: legacy ? id : "",
      order: legacy ? [id] : [],
      documents: legacy ? { [id]: {
        id, name: "Wiederhergestelltes Skript", document: validate(legacy),
        view: (await get("stromscript-view-02")) ?? {},
      } } : {},
    };
    let resolved = workspace;
    await update(key, (stored) => {
      resolved = stored ?? workspace;
      return structuredClone(resolved);
    });
    workspace = resolved;
    guest = undefined;
    lastCommit = workspace.commit;
  }
  if (!workspace.split && !(await get(`stromscript-workspace-before-i21:${key}`)))
    await set(`stromscript-workspace-before-i21:${key}`, structuredClone(workspace));
  const restored=!!(reload&&!brought&&restoreDraft(reload));
  if (activeEntry()) {
    prepareView(activeEntry());
    refreshDocumentAvailability();
    installDocument(activeEntry().document);
    bindMetadata(editor.state.doc.attrs.native);
    sessions.activate(workspace.active);
    sessions.observe(workspace.active, editor.state.doc);
    if (activeEntry().selection)
      editor.commands.setTextSelection({
        from: activeEntry().selection!.anchor,
        to: activeEntry().selection!.head,
      });
    normalizeInstalledImport(editor);
    normalizeInstalledNameCase(editor);
    document.querySelector("main")!.scrollTop = activeEntry().scroll ?? 0;
  } else deactivate();
  drawTabs();
  window.dispatchEvent(new Event("strom-document-changed"));
  if (!workspace.split || restored) await persistWorkspace(false);
  else for (const entry of Object.values(workspace.documents))
    storedEntries.set(entry.id, { document: entry.document, saved: entry.savedDocument, stamp: recordStamp(entry) });
  if (brought) {
    // Only a confirmed common record ends the emergency start.
    for (const entry of Object.values(workspace.documents)) storedEntries.delete(entry.id);
    await persistWorkspace(false);
    localStorage.setItem("stromscript-workspace-key", key);
  }
  const text: string[] = [];
  if (brought) text.push("Deine bisherigen Skripte sind wieder geöffnet.");
  if (brought?.length) text.push("Aus dem Wiederherstellungsbereich übernommen: " + brought.join(", ") + ".");
  if (unreadable.length) text.push("Nicht lesbar und deshalb nicht geöffnet: " + unreadable.join(", ") + ". Der gespeicherte Stand bleibt auf diesem Gerät erhalten. Unter Datei → Lokale Sicherungen … findest du frühere Fassungen.");
  if (text.length) startNotice = { title: brought ? "Skripte wiederhergestellt" : "Ein Skript konnte nicht geöffnet werden", text };
}

/** Leave the script to another window; its data stays in the local storage. */
function enterGuest(reason: GuestReason) {
  guest = reason;
  saveFailed = false;
  states.clear(); storedEntries.clear(); explicitlyDirty.clear();
  workspace = { version: 4, active: "", order: [], documents: {} };
  deactivate();
  drawTabs();
  status.removeAttribute("title");
  status.textContent = "Lokal bereit";
  window.dispatchEvent(new CustomEvent("strom-saved", { detail: { pending: false } }));
  window.dispatchEvent(new Event("strom-workspace-guest"));
}
/** Asked by another window: save everything, then become its guest. */
async function releaseWorkspace(): Promise<string | undefined> {
  await taking;
  if (guest) return;
  flushDocumentControls();
  const entries = Object.values(workspace.documents);
  if (entries.some(entry => entry.closing || documentEditOpen(entry)))
    return "Im anderen Fenster ist noch eine Eingabe offen. Bitte schließe sie dort zuerst ab.";
  for (const entry of entries) operationWork.cancel(entry);
  const settled = await Promise.race([
    Promise.all(entries.map(entry => operationWork.wait(entry))).then(() => true),
    new Promise<boolean>(done => setTimeout(() => done(false), 8000)),
  ]);
  if (!settled) return "Im anderen Fenster wird gerade noch gespeichert. Bitte versuche es gleich noch einmal.";
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      capture(true);
      await persistWorkspace(false);
      if (guest) return;
      if (!Object.values(workspace.documents).some(entry => entry.localPending || storedEntries.get(entry.id)?.document !== entry.document)) break;
      if (attempt === 2) return "Im anderen Fenster wird gerade geschrieben. Bitte versuche es gleich noch einmal.";
    }
  } catch {
    return "Im anderen Fenster ließen sich die letzten Änderungen nicht sichern. Bitte exportiere sie dort zuerst.";
  }
  closeDocumentDialogs();
  enterGuest("other-window");
}
let taking: Promise<void> | undefined;
async function takeStoredWorkspace() {
  if (!guest) return;
  try {
    states.clear(); storedEntries.clear(); explicitlyDirty.clear();
    await loadStoredWorkspace();
    status.textContent = "Lokal bereit";
  } catch (error) {
    enterGuest("other-window");
    yieldWorkspace(false); // Retrying is the author's choice, not a loop.
    alert(String(error));
  }
}
export const continueHere = () => requestWorkspace();
/** Another window has already written. Keep this window's own version as a
 * pinned local backup instead of blocking every further save. */
let rescuing: Promise<boolean> | undefined;
function rescueFromConflict() {
  return rescuing ??= (async () => {
    if (guest) return true;
    try {
      capture(true);
      let kept = 0;
      for (const entry of Object.values(workspace.documents)) {
        const stored = storedEntries.get(entry.id)?.document;
        if (stored && (stored === entry.document || signature(stored, entry.name) === signature(entry.document, entry.name))) continue;
        await backupEntry(entry, "Aus gleichzeitig geöffnetem Fenster", true);
        kept++;
      }
      closeDocumentDialogs();
      enterGuest(kept ? "rescued" : "other-window");
      yieldWorkspace();
      return true;
    } catch { return false; }
  })().finally(() => { rescuing = undefined; });
}

export async function recoveryWorkspace() {
  guest = undefined;
  const id = newId();
  key = "stromscript-recovery-" + id;
  workspace = {
    version: 4,
    commit: newId(),
    active: id,
    order: [id],
    documents: {
      [id]: {
        id,
        name: "Wiederherstellungsbereich",
        document: {
          format: "stromscript",
          version: 1,
          stromscriptNameCase: completeNameCase(),
          blocks: [{ id: newId(), kind: 0, runs: [] }],
        },
        view: {},
      },
    },
  };
  await set(key, structuredClone(workspace));
  lastCommit = workspace.commit;
  localStorage.setItem("stromscript-workspace-key", key);
  refreshDocumentAvailability();
  installDocument(activeEntry().document);
  bindMetadata(editor.state.doc.attrs.native);
  sessions.activate(workspace.active);
  sessions.observe(workspace.active, editor.state.doc);
  drawTabs();
}

export interface LocalBackup {
  id: string;
  entryId: string;
  name: string;
  at: string;
  reason: string;
  document: Document;
  pinned: boolean;
}
export async function backupEntry(
  entry: Entry,
  reason: string,
  pinned = false,
) {
  const backup: LocalBackup = {
    id: newId(),
    entryId: entry.id,
    name: entry.name,
    at: new Date().toISOString(),
    reason,
    document: entry.document,
    pinned,
  };
  await backupOperation("backup-add", backup);
  return backup;
}
export async function localBackups(): Promise<BackupHeader[]> {
  return backupOperation<BackupHeader[]>("backup-list");
}
export async function loadLocalBackup(id: string): Promise<LocalBackup> {
  return backupOperation<LocalBackup>("backup-read", undefined, id);
}
export async function replaceEntryDocument(entry: Entry, revision: Revision, options: { reopenDiscarded?: boolean; check?: () => void } = {}) {
  if (documentEditOpen(entry)) throw new DocumentInUse();
  capture();
  const expectedDiscarded = !!entry.discarded;
  const expectedRevision = documentRevision(entry);
  const expectedDocument = entry.document;
  await backupEntry(entry, "Vor Übernahme einer Drive-Fassung", true);
  options.check?.();
  if (documentEditOpen(entry)) throw new DocumentInUse();
  if (entry.id === workspace.active) capture();
  if (workspace.documents[entry.id] !== entry || !workspace.order.includes(entry.id) ||
      documentRevision(entry) !== expectedRevision || entry.document !== expectedDocument ||
      entry.closing || !!entry.discarded !== expectedDiscarded || (expectedDiscarded && !options.reopenDiscarded))
    throw Error("Dokument während der Sicherung geändert. Die lokale Fassung bleibt erhalten; Übernahme abgebrochen.");
  window.dispatchEvent(new CustomEvent("strom-document-replaced", { detail: { id: entry.id } }));
  entry.document = structuredClone(revision.document);
  entry.name = revision.name;
  confirmSaved(entry, revision.document, revision.name);
  entry.view = deviceView(entry.view);
  states.delete(entry.id);
  if (entry.id === workspace.active) {
    const content = toEditor(entry.document);
    editor.view.updateState(
      EditorState.create({
        schema: editor.schema,
        plugins: editor.state.plugins,
        doc: editor.schema.nodeFromJSON(content),
      }),
    );
    normalizeInstalledImport(editor);
    normalizeInstalledNameCase(editor);
    bindMetadata(editor.state.doc.attrs.native);
    sessions.observe(entry.id, editor.state.doc);
    if (revision.selection) {
      editor.state.doc.forEach((node, pos) => {
        if (node.attrs.id === revision.selection!.blockId)
          editor.commands.setTextSelection(
            pos + 1 + Math.min(node.content.size, revision.selection!.offset),
          );
      });
    }
    window.dispatchEvent(new Event("strom-document-changed"));
  }
  drawTabs();
  await persistWorkspace(false);
}
export function selectRecoveredDocument(document: Document, name: string) {
  const copy = structuredClone(document);
  copy.documentId = newId();
  addDocument(copy, name);
}
export async function nameEntry(entry: Entry, name: string) {
  entry.name = name;
  drawTabs();
  await persistWorkspace(false);
}
