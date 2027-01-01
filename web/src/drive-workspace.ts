import {libraryConnection} from './plugin-library/bridge';
import { relabel } from "./pointer-hold";
import {initializeBohemianDrive} from './bohemian-drive';
import { presentDialog } from "./window-frame";
import { labService } from './idea-lab/service';
import { initializeDictionaryDrive } from "./spelling-drive";
import { markEntryDirty, recentEntries, loadEntry, workspaceGuest, localSaveFailed } from "./workspace";
import { entrySignature } from "./workspace";
import { configureDriveStorage, type StorageLocation } from "./drive-storage";
import type { Editor } from "@tiptap/core";
import { get, set } from "idb-keyval";
import {
  GoogleSession,
  DriveApi,
  DriveError,
  type DriveAccount,
  superseded,
} from "./drive-client";
import { DriveOperation } from "./drive-operation";
import { isNative } from "./native-bridge";
import { NativeAuthorization } from "./native-authorization";
import { operationWork } from "./operation-work";
import { documentEditOpen, DocumentInUse } from "./edit-leases";
import {
  heads,
  decide,
  signature,
  canonical,
  makeRevision,
  type RevisionInfo,
  type Revision,
  type Binding,
} from "./sync-protocol";
import {
  workspace,
  activeEntry,
  persistWorkspace,
  capture,
  addDocument,
  activate,
  backupEntry,
  localBackups,
  loadLocalBackup,
  replaceEntryDocument,
  selectRecoveredDocument,
  type Entry,
  confirmSaved,
} from "./workspace";
import { newId, setDocumentIdentity } from "./model";
import { el, button } from "./dialog";
const session = new GoogleSession(isNative ? new NativeAuthorization() : undefined);
let account: DriveAccount | undefined,
  storage: StorageLocation | undefined,
  busy = false,
  syncingEntry: string | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
const retryAt = new Map<string, number>(),
  blocked = new Set<string>();
const verified = new Set<string>(),
  messages = new Map<string, string>();
const deferred = new Set<string>();
let instance: Editor;
let hadSession = false;
export const accountStatus = () =>
  session.warning
    ? "⚠ Drive-Anmeldung · " + session.warning
    : session.token()
    ? "✓ Drive verbunden"
    : hadSession
      ? "◷ Drive-Anmeldung abgelaufen"
      : "○ Drive nicht verbunden";
export const isDriveConnected = () => !!session.token();
// Presentation only: a connection is not a storage receipt. The existing
// save/conflict conditions select both wording and its confirmed-state color.
function drivePresentation(): { text: string; confirmed: boolean } {
  const entry = activeEntry();
  const pending = (text: string) => ({ text, confirmed: false });
  const confirmed = (text: string) => ({ text, confirmed: true });
  if (!entry) return pending("");
  if (localSaveFailed()) return pending(""); // The local status names the failure.
  const saving = "○ Wird lokal gesichert …";
  if (entry?.sharing === "shared" && !entry.drive) {
    if (entry.sharingAccount && account && entry.sharingAccount !== account.permissionId)
      return pending("◷ Lokal gesichert · Geräteabgleich gehört zu einem anderen Google-Konto");
    if (messages.has(entry.id)) return pending("⚠ Geräteabgleich ausstehend · " + messages.get(entry.id));
    return pending(entry.localPending ? "○ Lokale Sicherung ausstehend" : "◷ Lokal gesichert · Geräteabgleich ausstehend");
  }
  if (isNative && !entry?.drive && entry?.target !== "drive") return pending("");
  if (!entry?.drive)
    return entry?.target === "local" && !entry.localPending
      ? entry.changed ? pending(saving) : confirmed("✓ Lokal gesichert")
      : pending(entry.localPending ? saving : "◷ Nur lokal gesichert");
  if (entry.drive.conflict?.length) return pending("⚠ Konflikt");
  if (entry.drive.archived) return pending("Auf Drive archiviert – lokale Fassung erhalten");
  if (session.token() && account && entry.drive.accountId !== account.permissionId)
    return pending("◷ Lokal gesichert · dieses Projekt gehört zu einem anderen Google-Konto");
  if (deferred.has(entry.id)) return pending("◷ Drive-Aktualisierung wartet auf die Dokumentverwaltung");
  if (messages.has(entry.id)) return pending("⚠ Speichern fehlgeschlagen · " + messages.get(entry.id)!);
  if (entry.localPending) return pending(saving);
  if (!navigator.onLine || !session.token()) return pending("◷ Lokal gesichert · Drive ausstehend");
  if (busy && syncingEntry === entry.id) return pending("↑ Wird auf Drive gespeichert …");
  if (entry.drive.pending || entry.changed || dirty(entry))
    return pending(busy ? "↑ Wird auf Drive gespeichert …" : "◷ Lokal gesichert · Drive ausstehend");
  return verified.has(entry.id)
    ? confirmed("✓ Auf Drive gespeichert · " + new Date(entry.drive.savedAt ?? entry.savedAt ?? Date.now()).toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit" }))
    : pending("◷ Drive-Stand wird geprüft");
}
export const driveStatus = () => drivePresentation().text;

function dirty(entry: Entry) {
  return !!entry.drive && entrySignature(entry) !== entry.drive.acknowledged;
}
let displayedConnection=false;
function state() {
  displayedConnection=!!session.token();
  const open = new Set(workspace?.order ?? []);
  for (const map of [retryAt, messages]) for (const id of map.keys()) if (!open.has(id)) map.delete(id);
  for (const set of [blocked, verified, deferred]) for (const id of set) if (!open.has(id)) set.delete(id);
  window.dispatchEvent(
    new CustomEvent("strom-drive-status", { detail: driveStatus() }),
  );
}
function frozenApi() {
  const token = session.token();
  if (!token) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
  return new DriveApi(() => token, fetch, session.signal);
}
function requireGeneration(g: number) {
  if (session.generation !== g)
    throw superseded();
}
type EntryOperation = DriveOperation & { entry: Entry; binding: NonNullable<Entry["drive"]> };
async function withEntry<T>(entry: Entry, run: (job: EntryOperation) => Promise<T>, reopenDiscarded = false) {
  const binding = entry.drive!, g = session.generation, identity = entry.document.documentId;
  const job = new DriveOperation(entry, session.token(), session.signal, () =>
    session.generation === g && workspace.documents[entry.id] === entry && workspace.order.includes(entry.id) &&
    entry.drive === binding && entry.document.documentId === identity && !entry.closing && (!entry.discarded || reopenDiscarded));
  try { job.check(); return await run(Object.assign(job, { entry, binding })); }
  finally { job.dispose(); }
}
const automaticSync = () =>
  localStorage.getItem("stromscript-drive-auto-sync") !== "false";
function schedule() {
  if (
    !automaticSync() ||
    !session.token() ||
    !workspace ||
    !Object.values(workspace.documents).some(
      (e) =>
        (e.drive || e.sharing === "shared") &&
        !e.discarded &&
        !e.closing &&
        !e.drive?.archived &&
        !e.drive?.conflict?.length &&
        !blocked.has(e.id) &&
        (!e.drive || dirty(e)),
    )
  ) {
    state();
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(() => void syncAll(), 8000);
  state();
}
async function record(entry: Entry) {
  markEntryDirty(entry);
  await persistWorkspace(false);
  state();
}
function selection(entry: Entry) {
  if (entry.id !== workspace.active) return;
  const s = instance.state.selection.$from;
  return { blockId: s.parent.attrs.id, offset: s.parentOffset };
}
async function stage(
  job: EntryOperation,
  parents: string[],
  deleted = false,
  document = job.entry.document,
  name = job.entry.name,
) {
  const { entry, binding } = job;
  job.check();
  const position = selection(entry);
  await job.wait(backupEntry(entry, deleted ? "Vor Archivierung auf Drive" : "Vor Drive-Synchronisation"));
  binding.pending = { revision: makeRevision(binding.documentId, document, name, parents, deleted, position) };
  await job.wait(record(entry));
}
async function completePending(job: EntryOperation) {
  const { entry, binding, api } = job, pending = binding.pending;
  job.check();
  if (!pending) return;
  if (!pending.fileId) {
    pending.fileId = await job.wait(api.generateId());
    await job.wait(record(entry));
  }
  if (!pending.folderId) {
    if (!binding.folderId) {
      if (binding.base) binding.folderId = await job.wait(api.revisionFolder(binding.documentId, binding.base));
      else {
        if (!binding.folderPlan) {
          const location = await job.wait(api.storage());
          if (!location) throw new DriveError("invalid", "Bitte den Google-Drive-Speicherort einrichten. Lokale Änderungen bleiben erhalten.");
          const ids = [await job.wait(api.generateId()), await job.wait(api.generateId()), await job.wait(api.generateId())];
          storage = location;
          binding.folderPlan = { root: location.id, ids };
          await job.wait(record(entry));
        }
        binding.folderId = await job.wait(api.projectFolder(binding.folderPlan.root, binding.documentId, binding.folderPlan.ids));
      }
    }
    pending.folderId = binding.folderId;
    await job.wait(record(entry));
  }
  messages.delete(entry.id);
  state();
  const confirmed = await job.wait(api.putNew(pending.fileId, pending.folderId, pending.revision));
  binding.base = confirmed.revisionId;
  binding.acknowledged = signature(confirmed.document, confirmed.name);
  binding.archived = confirmed.deleted;
  delete binding.pending;
  delete binding.conflict;
  verified.delete(entry.id);
  await job.wait(record(entry));
}
async function publish(job: EntryOperation, revision: Revision) {
  const { entry, binding, api } = job;
  job.check();
  if (revision.deleted) return;
  if (!binding.layout06) {
    const ids = [await job.wait(api.generateId()), await job.wait(api.generateId()), await job.wait(api.generateId())];
    binding.layout06 = { ids };
    await job.wait(record(entry));
  }
  const folder = binding.folderId ?? await job.wait(api.revisionFolder(binding.documentId, revision.revisionId));
  const result = await job.wait(api.publishCurrent(revision, folder, binding.layout06.ids));
  binding.folderId = result.folderId;
  Object.assign(binding.layout06, result);
  binding.savedAt = new Date().toISOString();
  confirmSaved(entry, revision.document, revision.name, binding.savedAt);
  messages.delete(entry.id);
  verified.add(entry.id);
  await job.wait(record(entry));
}
async function synchronizeEntry(job: EntryOperation) {
  const { entry, binding, api } = job;
  job.check();
  capture();
  if (binding.archived) return;
  if (binding.accountId !== account?.permissionId)
    throw new DriveError("permission", "Dieses Dokument gehört zu einem anderen Google-Konto. Keine automatische Übertragung.");
  // Pending bodies/file IDs are durable before the first upload byte; retry is idempotent.
  if (binding.pending) await completePending(job);
  job.check();
  const remote = heads(await job.wait(api.revisions(binding.documentId)), binding.documentId);
  capture();
  const decision = decide(binding.base, dirty(entry), remote);
  if (decision === "missing")
    throw new DriveError("invalid", "Die zugehörige Drive-Historie fehlt. Lokale Daten bleiben erhalten; keine automatische Neuerstellung.");
  if (decision === "conflict") {
    await job.wait(backupEntry(entry, "Synchronisationskonflikt", true));
    binding.conflict = remote;
    messages.delete(entry.id);
    await job.wait(record(entry));
    return;
  }
  if (decision === "download") {
    if (documentEditOpen(entry)) { deferred.add(entry.id); verified.delete(entry.id); state(); return; }
    const revision = await job.wait(api.download(remote[0]));
    capture();
    if (dirty(entry)) {
      await job.wait(backupEntry(entry, "Änderung während Drive-Download", true));
      binding.conflict = remote;
      await job.wait(record(entry));
      return;
    }
    if (revision.deleted) {
      binding.archived = true;
      binding.base = revision.revisionId;
      await job.wait(record(entry));
      return;
    }
    await job.wait(replaceEntryDocument(entry, revision, { check: job.check }));
    binding.base = revision.revisionId;
    binding.acknowledged = signature(revision.document, revision.name);
    delete binding.conflict;
    messages.delete(entry.id);
    await publish(job, revision);
    return;
  }
  if (decision === "create" || decision === "upload") {
    if (binding.conflict?.length) return;
    await stage(job, remote.map(r => r.revisionId));
    await completePending(job);
    const after = heads(await job.wait(api.revisions(binding.documentId)), binding.documentId);
    if (after.length !== 1 || after[0].revisionId !== binding.base) {
      await job.wait(backupEntry(entry, "Gleichzeitige Drive-Änderung", true));
      binding.conflict = after;
      await job.wait(record(entry));
    } else await publish(job, await job.wait(api.download(after[0])));
  } else {
    delete binding.conflict;
    await publish(job, await job.wait(api.download(remote[0])));
  }
}
/** A durable sharing intent belongs to one project and one chosen account.
 * Account connection alone never opts any older local project into upload. */
// New author input can still await its own local recovery acknowledgement when
// an earlier manual save finishes. That pending work is not a storage error;
// actual failures/conflicts below still block deferral. No save receipt changes.
export const sharedSaveDeferred = (entry: Entry) => entry.sharing === "shared" &&
  !entry.drive?.conflict?.length && !messages.has(entry.id) && (!entry.drive || entry.drive.accountId === account?.permissionId);
function adoptSharedIntent(entry: Entry) {
  if (workspace.documents[entry.id] !== entry || !workspace.order.includes(entry.id)) return;
  if (entry.drive || entry.sharing !== "shared" || !account || entry.closing || entry.discarded) return;
  if (entry.sharingAccount && entry.sharingAccount !== account.permissionId) {
    messages.set(entry.id, "Der vorgemerkte Geräteabgleich gehört zu einem anderen Google-Konto."); return;
  }
  const identity = entry.document.documentId;
  if (typeof identity !== "string") throw Error("Projektidentität für den Geräteabgleich fehlt.");
  entry.sharingAccount = account.permissionId;
  entry.drive = { accountId: account.permissionId, documentId: identity, base: null, acknowledged: "" };
  if (!entry.file) entry.target = "drive";
  markEntryDirty(entry);
}
export function prepareSharedProject(entry: Entry) {
  capture(); entry.sharing = "shared";
  if (typeof entry.document.documentId !== "string") {
    const identity = newId();
    if (entry === activeEntry()) { setDocumentIdentity(identity); capture(); }
    else entry.document = { ...entry.document, documentId: identity };
  }
  if (!entry.sharingAccount) entry.sharingAccount = entry.drive?.accountId ?? account?.permissionId;
}
export async function saveSharedProject(entry = activeEntry()) {
  if (!entry || workspace.documents[entry.id] !== entry || !workspace.order.includes(entry.id)) return false;
  prepareSharedProject(entry);
  if (!entry.drive) await backupEntry(entry, "Vor Geräteabgleich", true);
  adoptSharedIntent(entry);
  await persistWorkspace(false); // The intent and latest author snapshot precede every network request.
  if (!navigator.onLine) { state(); return false; }
  if (!session.token() && !(await connectDrive())) { state(); return false; }
  if (workspace.documents[entry.id] !== entry || !workspace.order.includes(entry.id) || entry.closing || entry.discarded) return false;
  adoptSharedIntent(entry);
  await persistWorkspace(false);
  if (!entry.drive || entry.drive.accountId !== account?.permissionId) { state(); return false; }
  return saveToDrive(entry);
}
export async function syncAll(manual = false, only?: readonly string[]) {
  if (manual) {
    blocked.clear();
    retryAt.clear();
  }
  if (
    (!manual && !only?.length && !automaticSync()) ||
    busy ||
    !account ||
    !session.token() ||
    !navigator.onLine ||
    !workspace ||
    workspaceGuest()
  ) {
    state();
    return;
  }
  busy = true;
  const g = session.generation;
  try {
    for (const id of workspace.order) {
      const entry = workspace.documents[id];
      if ((!only || only.includes(id)) && entry.sharing === "shared" && !entry.drive && !entry.closing && !entry.discarded && (!entry.sharingAccount || entry.sharingAccount === account.permissionId)) {
        await backupEntry(entry, "Vor Geräteabgleich", true); requireGeneration(g);
        adoptSharedIntent(entry);
      }
    }
    await persistWorkspace(false);
    requireGeneration(g);
    // Keep identifiers across network waits, not all closed document graphs.
    for (const id of [...workspace.order]) {
      if (only && !only.includes(id)) continue;
      const entry = workspace.documents[id];
      if (
        !entry?.drive ||
        entry.discarded ||
        entry.closing ||
        entry.drive.archived ||
        blocked.has(entry.id) ||
        Date.now() < (retryAt.get(entry.id) ?? 0)
      )
        continue;
      try {
        requireGeneration(g);
        syncingEntry = entry.id;
        deferred.delete(entry.id);
        messages.delete(entry.id);
        await withEntry(entry, synchronizeEntry);
      } catch (e) {
        if (session.generation !== g) break;
        if (e instanceof DriveError && e.kind === "superseded") continue;
        if (e instanceof DocumentInUse) { deferred.add(entry.id); verified.delete(entry.id); continue; }
        messages.set(
          entry.id,
          e instanceof Error
            ? e.message
            : "Synchronisation fehlgeschlagen – lokal gespeichert",
        );
        state();
        if (e instanceof DriveError) {
          if (e.kind === "auth") {
            session.disconnect(g);
            break;
          }
          if (e.kind === "permission" || e.kind === "invalid")
            blocked.add(entry.id);
          else
            retryAt.set(
              entry.id,
              Date.now() + Math.max(30000, e.retryAfter * 1000),
            );
        } else blocked.add(entry.id);
      }
      if (session.generation !== g) break;
    }
  } catch (e) {
    if (session.generation !== g || e instanceof DriveError && e.kind === "superseded") return;
    for (const entry of Object.values(workspace.documents))
      if (entry.drive)
        messages.set(
          entry.id,
          "Lokales Speichern fehlgeschlagen – Drive wartet. Bitte zuerst eine Datei sichern.",
        );
  } finally {
    busy = false;
    syncingEntry = undefined;
    state();
    resumeDeferred();
    if (
      session.token() &&
      Object.values(workspace.documents).some(
        (e) =>
          e.drive &&
          !e.discarded &&
          !e.closing &&
          !e.drive?.archived &&
          !e.drive?.conflict?.length &&
          dirty(e),
      )
    )
      schedule();
  }
}
function resumeDeferred() {
  if (!session.token() || !navigator.onLine) return;
  const ready = [...deferred].filter(id => {
    const entry = workspace.documents[id];
    return entry && entry.drive?.accountId === account?.permissionId && workspace.order.includes(id) && !entry.discarded && !entry.closing && !entry.drive?.archived &&
      !blocked.has(id) && Date.now() >= (retryAt.get(id) ?? 0) && !documentEditOpen(entry);
  });
  if (ready.length && !busy) queueMicrotask(() => void syncAll(false, ready));
}
async function bindActive(entry = activeEntry()) {
  if (!entry) throw Error("Zuerst ein Dokument öffnen oder neu anlegen.");
  if (!account || !session.token())
    throw new DriveError("auth", "Bitte zuerst mit Google Drive verbinden.");
  if (entry.drive) return;
  const generation = session.generation;
  await operationWork.wait(entry);
  requireGeneration(generation);
  if (entry.drive) return;
  capture();
  const g = session.generation, a = account;
  await withEntry(entry, async job => {
    await job.wait(backupEntry(entry, "Vor Übernahme nach Google Drive", true));
  const documentId =
    typeof entry.document.documentId === "string"
      ? entry.document.documentId
      : newId();
  entry.document = { ...entry.document, documentId };
  if (entry.id === workspace.active) {
    setDocumentIdentity(documentId);
    capture();
  }
  entry.drive = {
    accountId: a.permissionId,
    documentId,
    base: null,
    acknowledged: "",
  };
  entry.target = "drive";
  delete entry.file;
  await record(entry);
  });
  requireGeneration(g);
  if (workspace.documents[entry.id] !== entry || !workspace.order.includes(entry.id) || entry.closing || entry.discarded) throw superseded();
  if (busy)
    await new Promise<void>((resolve) => {
      const check = () => {
        if (!busy) {
          window.removeEventListener("strom-drive-status", check);
          resolve();
        }
      };
      window.addEventListener("strom-drive-status", check);
      check();
    });
  await syncAll(true);
}
function dialog(title: string) {
  const d = document.createElement("dialog");
  d.className = "drive-dialog";
  d.setAttribute("aria-label", title);
  el("h2", d, title);
  const close = button(d, "Schließen", () => d.close());
  close.className = "dialog-close";
  d.onclose = () => d.remove();
  document.body.append(d);
  presentDialog(d);
  return d;
}
function showError(parent: Element, e: unknown) {
  let p = parent.querySelector<HTMLElement>(".drive-error");
  if (!p) {
    p = el("p", parent);
    p.className = "drive-error";
    p.role = "alert";
  }
  p.textContent =
    e instanceof Error
      ? e.message
      : "Google Drive ist momentan nicht verfügbar.";
}
function disconnectDrive() {
  session.disconnect();
  hadSession = false;
  verified.clear();
  messages.clear();
  storage = undefined;
  state();
}
function connectionText() {
  const active = !!session.token();
  const identity = account
    ? `${account.displayName}${account.emailAddress ? " · " + account.emailAddress : ""}`
    : "";
  const text = active
    ? `✓ Mit Google Drive verbunden${identity ? " · " + identity : ""}`
    : hadSession
      ? "Anmeldung abgelaufen"
      : "Nicht mit Google Drive verbunden";
  return text + (session.warning ? " · " + session.warning : "");
}
function connectionSummary(parent: Element) {
  const line = el("p", parent);
  line.className = "drive-connection-state";
  const history = el("p", parent);
  const update = () => {
    relabel(line, connectionText());
    line.classList.toggle("connected", !!session.token());
    line.classList.toggle("warning", !!session.warning);
    history.textContent =
      !session.token() && account
        ? `Zuletzt verwendetes Konto (keine aktive Verbindung): ${account.displayName}${account.emailAddress ? " · " + account.emailAddress : ""}`
        : "";
    history.hidden = !history.textContent;
  };
  window.addEventListener("strom-drive-status", update);
  parent.addEventListener(
    "close",
    () => window.removeEventListener("strom-drive-status", update),
    { once: true },
  );
  update();
}
let interactiveConnections = 0, nativeRestoring = false, nativeRetryAt = 0;
export async function connectDrive() {
  interactiveConnections++; nativeRetryAt = 0;
  if (nativeRestoring) session.disconnect(session.generation, false);
  try { return await connectDriveDialog(); }
  finally { interactiveConnections--; }
}
async function restoreNativeSession() {
  if (!isNative || !account || !workspace || session.token() || nativeRestoring || interactiveConnections || !navigator.onLine || Date.now() < nativeRetryAt) return;
  nativeRestoring = true; hadSession = true;
  const expected = account.permissionId, before = session.generation;
  try {
    await session.prepare(); requireGeneration(before);
    const pending = session.authorize(false, false, expected), generation = session.generation;
    const restored = await pending; requireGeneration(generation); account = restored;
    await set("stromscript-drive-account-05", restored); requireGeneration(generation);
    storage = await frozenApi().storage(); requireGeneration(generation);
    state(); if (storage) void syncAll();
  } catch { nativeRetryAt = Date.now() + 30000; state(); }
  finally { nativeRestoring = false; }
}
async function connectDriveDialog() {
  const d = dialog("Google Drive verbinden");
  const setupLifetime = new AbortController();
  let accepting = false,
    preparing = false;
  let attempt: number | undefined;
  let done!: (ok: boolean) => void;
  const result = new Promise<boolean>((resolve) => {
    done = resolve;
  });
  d.addEventListener("close", () => {
    setupLifetime.abort();
    if (!accepting) {
      if (attempt !== undefined) session.disconnect(attempt);
      state();
      done(false);
    }
  });
  connectionSummary(d);
  el(
    "p",
    d,
    "STROMSCRIPT erhält Zugriff auf seine eigenen Drive-Dateien. Lokales Schreiben funktioniert auch ohne Anmeldung. Eine Anmeldung bestätigt keine Speicherung des aktuellen Skripts.",
  );
  const sign = button(d, "Google-Anmeldung wird geladen …", () => {});
  const change = button(d, "Konto wechseln", () => {
    disconnectDrive();
    void authorize(true);
  });
  const disconnect = button(d, "Verbindung trennen", disconnectDrive);
  const setup = button(d, "Desktop-Konfiguration ändern …", () => void configure());
  const setupInfo = el("p", d);
  setupInfo.className = "desktop-oauth-setup";
  const update = () => {
    const active = !!session.token();
    sign.hidden = active;
    sign.disabled = preparing;
    setup.hidden = !session.setupAvailable || session.configurationRequired || active;
    setup.disabled = change.disabled = disconnect.disabled = preparing;
    setupInfo.hidden = !session.setupAvailable || !session.configurationRequired;
    setupInfo.textContent = `Einmalige lokale Einrichtung: Die von Google heruntergeladene JSON-Datei des bestehenden OAuth-Clients vom Typ „Desktop-App“ auswählen. Die Datei bleibt lokal. Benötigte Client-ID: ${session.clientId ?? "wird geladen …"}. Keine Web- oder Dienstkonto-Datei verwenden.`;
    change.hidden = disconnect.hidden = !active;
  };
  window.addEventListener("strom-drive-status", update);
  d.addEventListener(
    "close",
    () => window.removeEventListener("strom-drive-status", update),
    { once: true },
  );
  async function prepare() {
    preparing = true;
    update();
    try {
      await session.prepare();
      if (!d.isConnected) return;
      sign.textContent = session.configurationRequired ? "Desktop-Anmeldung einrichten …" : "Mit Google anmelden";
      state();
    } catch (e) {
      if (!d.isConnected) return;
      showError(d, e);
      sign.textContent = "Erneut versuchen";
    } finally {
      preparing = false;
      update();
    }
  }
  async function configure() {
    preparing = true; update();
    try {
      const configured = await session.configure(setupLifetime.signal);
      if (!d.isConnected || setupLifetime.signal.aborted) return;
      sign.textContent = session.configurationRequired ? "Desktop-Anmeldung einrichten …" : "Mit Google anmelden";
      if (configured) {
        d.querySelector(".drive-error")?.remove();
        if (session.warning) showError(d, new Error(session.warning));
      }
      state();
    } catch (error) {
      if (d.isConnected && !setupLifetime.signal.aborted) showError(d, error);
    } finally { preparing = false; update(); }
  }
  async function authorize(selectAccount = false) {
    preparing = true;
    update();
    try {
      const authorization = session.authorize(selectAccount);
      const g = attempt = session.generation;
      state();
      const a = await authorization;
      requireGeneration(g);
      if (!d.isConnected) throw superseded();
      await set("stromscript-drive-account-05", a);
      requireGeneration(g);
      if (!d.isConnected) throw superseded();
      hadSession = true;
      account = a;
      storage = undefined;
      messages.clear();
      verified.clear();
      accepting = true;
      d.close();
      state();
      const api = frozenApi();
      let location = await api.storage();
      requireGeneration(g);
      if (!location) location = await configureDriveStorage(api, session.token(), a);
      requireGeneration(g);
      storage = location;
      if (storage) localStorage.setItem("stromscript-shared-projects", "true");
      state();
      done(!!storage);
      void syncAll();
    } catch (e) {
      if (e instanceof DriveError && e.kind === "superseded") { done(false); return; }
      if (attempt !== session.generation && !d.isConnected) { done(false); return; }
      if (d.isConnected) showError(d, e);
      else
        alert(
          e instanceof Error ? e.message : "Drive-Einrichtung fehlgeschlagen.",
        );
      done(false);
    } finally {
      preparing = false;
      update();
    }
  }
  sign.onclick = () => {
    if (sign.textContent === "Erneut versuchen") void prepare();
    else if (session.configurationRequired) void configure();
    else void authorize();
  };
  update();
  if (!session.token()) await prepare();
  else {
    sign.textContent = "Mit Google anmelden";
  }
  return result;
}

async function openRemote(info: RevisionInfo, remoteHeads?: RevisionInfo[], wanted: () => void = () => {}) {
  wanted();
  if (!account) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
  const g = session.generation, a = account, api = frozenApi();
  const known = recentEntries().find(e => e.drive?.documentId === info.documentId && e.drive.accountId === a.permissionId);
  const existing = known ? await loadEntry(known.id, wanted) : undefined;
  requireGeneration(g); wanted();
  if (existing) {
    if (existing.discarded) {
      if (busy) await new Promise<void>(resolve => {
        const check = () => {
          if (!busy || session.generation !== g) { window.removeEventListener("strom-drive-status", check); resolve(); }
        };
        window.addEventListener("strom-drive-status", check); check();
      });
      requireGeneration(g); wanted();
      await withEntry(existing, async job => {
        const fresh = heads(await job.wait(job.api.revisions(info.documentId)), info.documentId);
        if (!fresh.length || fresh[0].deleted) throw Error("Das Projekt ist nicht mehr aktiv auf Drive. Gesicherte Fassungen können als Kopie geöffnet werden.");
        const revision = await job.wait(job.api.download(fresh[0]));
        await job.wait(replaceEntryDocument(existing, revision, { reopenDiscarded: true, check: () => { job.check(); wanted(); } }));
        existing.drive!.base = revision.revisionId;
        existing.drive!.acknowledged = signature(revision.document, revision.name);
        delete existing.drive!.pending;
        existing.drive!.conflict = fresh.length > 1 ? fresh : undefined;
        existing.discarded = false;
        await job.wait(record(existing));
      }, true);
    }
    requireGeneration(g); wanted();
    if (workspace.documents[existing.id] !== existing || !workspace.order.includes(existing.id) || existing.closing) throw superseded();
    activate(existing.id);
    await syncAll();
    return;
  }
  const revision = await api.download(info);
  requireGeneration(g); wanted();
  if (revision.deleted) throw Error("Diese Fassung ist archiviert. Sie kann als lokale Kopie wiederhergestellt werden.");
  // Recheck after the download: two opening commands may have raced.
  const opened = recentEntries().find(e => e.drive?.documentId === revision.documentId && e.drive.accountId === a.permissionId);
  if (opened) { await openRemote(info, remoteHeads, wanted); return; }
  addDocument(revision.document, revision.name);
  const entry = activeEntry();
  entry.drive = {
    accountId: a.permissionId, documentId: revision.documentId,
    base: revision.revisionId, acknowledged: signature(revision.document, revision.name),
    ...(remoteHeads && remoteHeads.length > 1 ? { conflict: remoteHeads } : {}),
  };
  if (revision.selection) instance.state.doc.forEach((node, pos) => {
    if (node.attrs.id === revision.selection!.blockId)
      instance.commands.setTextSelection(pos + 1 + Math.min(node.content.size, revision.selection!.offset));
  });
  entry.target = "drive";
  confirmSaved(entry, revision.document, revision.name);
  await record(entry);
  requireGeneration(g); wanted();
  await syncAll(true);
}
async function resolveConflict(entry: Entry, chosen?: RevisionInfo) {
  if (busy) throw Error("Bitte den laufenden Datenaustausch abwarten.");
  busy = true;
  try {
    await withEntry(entry, async job => {
      const { api, binding } = job;
      await job.wait(persistWorkspace(false));
      const remote = heads(await job.wait(api.revisions(binding.documentId)), binding.documentId);
      capture();
      let source = entry.document, name = entry.name;
      if (chosen) {
        const r = await job.wait(api.download(chosen));
        source = r.document; name = r.name;
      }
      capture();
      const accepted = { document: entry.document, name: entry.name };
      if (!confirm(`„${name}“ als gemeinsamen Stand übernehmen? Alle bisherigen Fassungen bleiben als Revisionen und lokale Sicherung erhalten.`)) return;
      await job.wait(backupEntry(entry, "Vor bewusster Konfliktauflösung", true));
      if (chosen) {
        capture();
        if (entry.document !== accepted.document || entry.name !== accepted.name)
          throw Error("Neuere Eingabe bleibt erhalten. Bitte die Konfliktfassung erneut bewusst auswählen.");
        const r = makeRevision(binding.documentId, source, name, remote.map(v => v.revisionId));
        await job.wait(replaceEntryDocument(entry, r, { check: job.check }));
      }
      await stage(job, remote.map(v => v.revisionId), false, source, name);
      await completePending(job);
      const remaining = heads(await job.wait(api.revisions(binding.documentId)), binding.documentId);
      if (remaining.length !== 1 || remaining[0].revisionId !== binding.base) binding.conflict = remaining;
      else await publish(job, await job.wait(api.download(remaining[0])));
      await job.wait(record(entry));
    });
  } finally { busy = false; syncingEntry = undefined; state(); }
}
async function conflicts(entry: Entry) {
  const g = session.generation;
  const d = dialog("Synchronisationskonflikt – Fassungen bleiben erhalten");
  el(
    "p",
    d,
    `Dokument: ${entry.name}. Keine Fassung wurde automatisch überschrieben.`,
  );
  button(
    d,
    "Lokale Fassung als gemeinsamer Stand",
    () =>
      void resolveConflict(entry)
        .then(() => d.close())
        .catch((e) => showError(d, e)),
  );
  button(d, "Lokale Fassung als separates Dokument öffnen", () => {
    capture();
    selectRecoveredDocument(
      entry.document,
      entry.name + " – lokale Konfliktkopie",
    );
    d.close();
  });
  for (const info of entry.drive?.conflict ?? []) {
    const row = el("section", d);
    el("h3", row, info.name);
    el(
      "p",
      row,
      `${new Date(info.createdAt).toLocaleString("de")} · ${info.revisionId}`,
    );
    button(
      row,
      "Diese Fassung als lokale Kopie ansehen",
      () =>
        void frozenApi()
          .download(info)
          .then((r) => {
            requireGeneration(g);
            if (!d.isConnected) return;
            selectRecoveredDocument(r.document, r.name + " – Drive-Kopie");
            d.close();
          })
          .catch((e) => showError(d, e)),
    );
    button(
      row,
      "Diese Fassung als gemeinsamer Stand",
      () =>
        void resolveConflict(entry, info)
          .then(() => d.close())
          .catch((e) => showError(d, e)),
    );
  }
}
async function archiveActive() {
  const entry = activeEntry();
  if (!entry?.drive || busy) return;
  if (!confirm(`„${entry.name}“ auf Drive archivieren? Die lokale Fassung und alle bisherigen Drive-Revisionen bleiben erhalten.`)) return;
  busy = true;
  try {
    await withEntry(entry, async job => {
      const { api, binding } = job;
      await job.wait(persistWorkspace(false));
      const remote = heads(await job.wait(api.revisions(binding.documentId)), binding.documentId);
      if (remote.length !== 1 || remote[0].revisionId !== binding.base) {
        binding.conflict = remote;
        await job.wait(record(entry));
        throw Error("Drive wurde inzwischen geändert. Bitte zuerst die Fassungen prüfen.");
      }
      await stage(job, remote.map(r => r.revisionId), true);
      await completePending(job);
    });
  } finally { busy = false; syncingEntry = undefined; state(); }
}
export async function driveManager() {
  const d = dialog("Google Drive – gemeinsame Dokumente");
  connectionSummary(d);
  const actions = el("div", d);
  const automaticLabel = document.createElement("label"),
    automatic = document.createElement("input");
  automatic.type = "checkbox";
  automatic.checked = automaticSync();
  automatic.onchange = () => {
    localStorage.setItem(
      "stromscript-drive-auto-sync",
      String(automatic.checked),
    );
    clearTimeout(timer);
    if (automatic.checked) schedule();
  };
  automaticLabel.append(
    automatic,
    "Automatisch nach lokalem Speichern synchronisieren",
  );
  d.append(automaticLabel);
  actions.className = "drive-actions";
  button(
    actions,
    session.token() ? "Google-Konto verwalten" : "Mit Google Drive verbinden",
    () => {
      d.close();
      void connectDrive();
    },
  );
  button(actions, "Offline-Bereitschaft prüfen …", () => {
    d.close();
    document.getElementById("offline-check")?.click();
  });
  button(actions, "Speicherort einrichten / ändern …", () => {
    if (!account || !session.token()) {
      showError(
        d,
        new DriveError("auth", "Bitte zuerst mit Google verbinden."),
      );
      return;
    }
    d.close();
    const g = session.generation,
      a = account,
      api = frozenApi();
    void api
      .storage()
      .catch(() => ({
        id: "",
        name: "Bisheriger Speicherort nicht erreichbar – bitte neu auswählen",
      }))
      .then((current) => {
        requireGeneration(g);
        return configureDriveStorage(api, session.token(), a, current);
      })
      .then((value) => {
        requireGeneration(g);
        if (value) storage = value;
        void driveManager();
      })
      .catch((e) =>
        alert(
          e instanceof Error
            ? e.message
            : "Speicherort konnte nicht geändert werden.",
        ),
      );
  });
  button(
    actions,
    "Jetzt synchronisieren",
    () =>
      void syncAll(true).then(() => {
        d.close();
        void driveManager();
      }),
  );
  button(
    actions,
    "Aktuelles lokales Dokument nach Drive übernehmen",
    () =>
      void bindActive()
        .then(() => {
          d.close();
          void driveManager();
        })
        .catch((e) => showError(d, e)),
  );
  button(actions, "Neues Drive-Dokument", () => {
    addDocument();
    void bindActive()
      .then(() => {
        d.close();
        void driveManager();
      })
      .catch((e) => showError(d, e));
  });
  if (activeEntry()?.drive) {
    button(actions, "Aktuelles Dokument umbenennen", () => {
      const name = prompt("Neuer Dokumentname", activeEntry().name)?.trim();
      if (name) {
        activeEntry().name = name;
        void record(activeEntry())
          .then(() => syncAll())
          .then(() => {
            d.close();
            void driveManager();
          })
          .catch((e) => showError(d, e));
      }
    });
    button(
      actions,
      "Aktuelles Dokument auf Drive archivieren",
      () =>
        void archiveActive()
          .then(() => {
            d.close();
            void driveManager();
          })
          .catch((e) => showError(d, e)),
    );
    if (activeEntry().drive?.conflict?.length)
      button(actions, "Konfliktfassungen prüfen", () => {
        const e = activeEntry();
        d.close();
        void conflicts(e);
      });
  }
  // Same command as in the Google Drive menu, including its verified state.
  const fontCommand = document.querySelector<HTMLButtonElement>("#font-import");
  if (fontCommand) {
    const font = button(actions, fontCommand.textContent!, () => { d.close(); fontCommand.click(); });
    font.id = "drive-font"; font.title = fontCommand.title;
    font.classList.toggle("bohemian-confirmed", fontCommand.classList.contains("bohemian-confirmed"));
  }
  button(actions, "Verbindung auf diesem Gerät trennen", () => {
    disconnectDrive();
    d.close();
    alert(
      "Google Drive wurde auf diesem Gerät getrennt. Lokale Projekte bleiben erhalten.",
    );
  });
  el(
    "p",
    d,
    "Verbindung trennen entfernt das Zugriffstoken aus dem Arbeitsspeicher. Lokale Projekte und Warteschlangen bleiben erhalten. Die Google-Berechtigung kannst du zusätzlich in deinem Google-Konto widerrufen.",
  );
  const list = el("div", d);
  list.className = "drive-documents";
  if (!session.token()) {
    el("p", list, "Zum Abrufen der gemeinsamen Dokumentliste bitte anmelden.");
    return;
  }
  try {
    const api = frozenApi(),
      g = session.generation,
      revisions = await api.revisions();
    requireGeneration(g);
    if (!d.isConnected) return;
    const docs = new Set(revisions.map((r) => r.documentId));
    for (const id of docs) {
      const tips = heads(revisions, id),
        info = tips[0];
      if (!info) continue;
      const row = el("section", list);
      row.className = "drive-document";
      el("h3", row, info.name);
      el(
        "p",
        row,
        `${tips.length > 1 ? "Konflikt – mehrere Fassungen" : info.deleted ? "Archiviert" : "Google Drive / Projekte"}`,
      );
      if (tips.length === 1 && !info.deleted)
        button(
          row,
          "Öffnen",
          () =>
            void openRemote(info)
              .then(() => d.close())
              .catch((e) => showError(d, e)),
        );
      if (tips.length > 1)
        button(
          row,
          "Konfliktfassungen prüfen",
          () =>
            void openRemote(info, tips)
              .then(() => {
                d.close();
                void conflicts(activeEntry());
              })
              .catch((e) => showError(d, e)),
        );
      for (const tip of tips) {
        if (tips.length > 1 || info.deleted)
          button(
            row,
            `${tip.deleted ? "Archivierte" : "Konflikt-"}Fassung als lokale Kopie öffnen`,
            () =>
              void api
                .download(tip)
                .then((r) => {
                  requireGeneration(g);
                  if (!d.isConnected) return;
                  selectRecoveredDocument(
                    r.document,
                    r.name + " – Wiederherstellung",
                  );
                  d.close();
                })
                .catch((e) => showError(d, e)),
          );
      }
      const history = el("details", row);
      el("summary", history, "Gesicherte Versionen");
      for (const rev of revisions
        .filter((v) => v.documentId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
        button(
          history,
          `${new Date(rev.createdAt).toLocaleString("de")} · ${rev.revisionId}`,
          () =>
            void api
              .download(rev)
              .then((r) => {
                requireGeneration(g);
                if (!d.isConnected) return;
                selectRecoveredDocument(
                  r.document,
                  r.name + " – gesicherte Version",
                );
                d.close();
              })
              .catch((e) => showError(d, e)),
        );
      }
    }
    if (!docs.size)
      el(
        "p",
        list,
        "Noch keine STROMSCRIPT-Dokumente auf diesem Google-Konto.",
      );
  } catch (e) {
    showError(d, e);
  }
}
export async function backupsDialog() {
  const d = dialog("Lokale Sicherungen");
  try {
    const items = await localBackups();
    if (!items.length)
      el("p", d, "Noch keine unabhängigen Sicherungsstände vorhanden.");
    for (const item of [...items].reverse())
      button(
        d,
        `${item.name} · ${new Date(item.at).toLocaleString("de")} · ${item.reason}`,
        () => {
          void loadLocalBackup(item.id).then(backup => {
            if (!d.isConnected || !d.open) return;
            selectRecoveredDocument(backup.document, backup.name + " – lokale Sicherung");
            d.close();
          }).catch(error => showError(d, error));
        },
      );
  } catch (e) {
    showError(d, e);
  }
}
/** Metadata-only catalogue for the common project opener. The callbacks retain
 * the account generation that produced the list, never a later signed-in user. */
export const driveCatalogueKey = () => `${session.generation}:${account?.permissionId ?? ""}:${!!session.token()}`;
export async function driveProjectChoices() {
  if (!session.token() || !account) return [];
  const g = session.generation, accountId = account.permissionId;
  const revisions = await frozenApi().revisions(); requireGeneration(g);
  return [...new Set(revisions.map(r => r.documentId))].flatMap(documentId => {
    const tips = heads(revisions, documentId), info = tips[0];
    if (!info || (tips.length === 1 && info.deleted)) return [];
    return [{ key: `${accountId}:${documentId}`, name: info.name, at: info.createdAt,
      place: tips.length > 1 ? "Drive · Konflikt prüfen" : "Google Drive",
      open: async (wanted: () => void) => { requireGeneration(g); wanted(); await openRemote(info, tips.length > 1 ? tips : undefined, wanted); } }];
  });
}

export async function openDriveProject(documentId: string, wanted: () => void = () => {}) {
  wanted();
  if (!session.token() && !(await connectDrive())) return;
  const g = session.generation;
  const tips = heads(await frozenApi().revisions(documentId), documentId);
  requireGeneration(g);
  if (!tips.length)
    throw Error(
      "Das Drive-Projekt ist nicht erreichbar. Lokale Sicherungen bleiben erhalten.",
    );
  wanted();
  await openRemote(tips[0], tips.length > 1 ? tips : undefined, wanted);
}
export async function saveToDrive(entry = activeEntry()) {
  if (!entry) return false;
  capture();
  const originalBinding = entry.drive;
  const isCurrent = () => workspace.documents[entry.id] === entry && workspace.order.includes(entry.id) && !entry.closing && !entry.discarded;
  if (!session.token() && !(await connectDrive())) return false;
  if (!isCurrent() || entry.drive !== originalBinding) return false;
  const g = session.generation;
  await withEntry(entry, async job => {
    if (!storage) {
      let location = await job.wait(job.api.storage());
      if (!location && account) location = await job.wait(configureDriveStorage(job.api, session.token(), account));
      storage = location;
    }
  });
  if (!storage) return false;
  let boundHere = false;
  if (!entry.drive) {
    await withEntry(entry, async job => {
      const original = entry.document.documentId;
      if (typeof original === "string" && (await job.wait(job.api.revisions(original))).length) {
        const id = newId();
        entry.document = { ...entry.document, documentId: id };
        if (entry.id === workspace.active) setDocumentIdentity(id);
      }
    });
    requireGeneration(g);
    if (!isCurrent()) return false;
    await bindActive(entry);
    boundHere = true;
  }
  if (busy) await new Promise<void>(resolve => {
    const check = () => {
      if (!busy || session.generation !== g || !isCurrent()) {
        window.removeEventListener("strom-drive-status", check); resolve();
      }
    };
    window.addEventListener("strom-drive-status", check); check();
  });
  requireGeneration(g);
  if (!isCurrent()) return false;
  if (!boundHere) await syncAll(true);
  capture();
  for (let attempt = 0; attempt < 2 && isCurrent() && session.generation === g && dirty(entry) &&
      !entry.drive?.conflict?.length && !messages.has(entry.id) && session.token(); attempt++) {
    await syncAll(true);
    capture();
  }
  requireGeneration(g);
  state();
  return isCurrent() && !!entry.drive && verified.has(entry.id) && !entry.drive.pending &&
    !entry.drive.conflict?.length && !dirty(entry) && !messages.has(entry.id);
}
export function projectLocation(entry: { name: string; target?: string; sharing?: "shared" | "local"; file?: { path: string }; drive?: { documentId: string } } | undefined = activeEntry()) {
  return entry
    ? entry.name +
        " · " +
        (entry.drive
          ? entry.file ? "Gemeinsames Projekt · Datei " + entry.file.path + " · Google Drive" : "Gemeinsames Projekt · Google Drive"
          : entry.sharing === "shared"
            ? "Geräteabgleich vorgemerkt"
          : entry.file
            ? "Datei " + entry.file.path
            : entry.target === "local"
              ? "Lokal in diesem Browser"
              : "Speicherziel noch nicht gewählt")
    : "";
}
export async function initializeDrive(editor: Editor) {
  instance = editor;
  libraryConnection.connect(()=>{if(!session.token()||!account||!storage)return;const generation=session.generation,root=storage.id,accountId=account.permissionId,api=frozenApi();return {root,accountId,key:`${generation}:${accountId}:${root}`,label:account.displayName+' · '+storage.name,wire:api.pluginLibraryWire(),generateId:()=>api.generateId(),check:()=>{requireGeneration(generation);if(storage?.id!==root||account?.permissionId!==accountId)throw superseded();}};});
  labService.connect(() => {
    if (!session.token() || !account || !storage) return;
    const generation=session.generation,root=storage.id,accountId=account.permissionId,base=frozenApi(),api=labService.signal?base.withSignal(labService.signal):base;
    return {root,accountId,key:`${generation}:${accountId}:${root}`,label:account.displayName+' · '+storage.name,
      drive:api.ideaLab(root,accountId,()=>labService.checkIdle()),generateId:()=>api.generateId(),check:()=>{
        requireGeneration(generation);if(storage?.id!==root||account?.permissionId!==accountId)throw superseded();
      }};
  });
  initializeBohemianDrive(() => {
    if (!session.token() || !account || !storage) return;
    const generation=session.generation,root=storage.id,accountId=account.permissionId;
    return {api:frozenApi(),root,accountId,accountLabel:account.displayName,rootLabel:storage.name,
      key:`${generation}:${accountId}:${root}`,check:()=>{
        requireGeneration(generation);
        if(storage?.id!==root||account?.permissionId!==accountId)throw superseded();
      }};
  },connectDrive);
  initializeDictionaryDrive(() => {
    if (!session.token() || !account || !storage) return;
    const generation = session.generation, root = storage.id, accountId = account.permissionId;
    return {api:frozenApi(),root,accountId,check:() => {
      requireGeneration(generation);
      if (storage?.id !== root || account?.permissionId !== accountId) throw superseded();
    }};
  });
  account = await get("stromscript-drive-account-05");
  const file = document.querySelector("nav > details .menu-items")!;
  const add = (id: string, label: string, fn: () => unknown) => {
    const b = button(file, label, () => {
      try {
        void Promise.resolve(fn()).catch((e) => {
          const d = dialog("Google Drive");
          showError(d, e);
        });
      } catch (e) {
        const d = dialog("Google Drive");
        showError(d, e);
      }
    });
    b.id = id;
  };
  add("drive-connect", "Verbinden …", connectDrive);
  add(
    "drive-documents",
    "Dokumente und Einstellungen …",
    driveManager,
  );
  add("drive-sync", "Jetzt synchronisieren", () => syncAll(true));
  add("local-backups", "Lokale Sicherungen …", backupsDialog);
  const accountIndicator = el("span", document.querySelector("footer")!);
  accountIndicator.id = "drive-account-status";
  const locationIndicator = el("span", document.querySelector("footer")!);
  locationIndicator.id = "project-location";
  const indicator = el("button", document.querySelector("footer")!);
  indicator.id = "sync-status";
  indicator.onclick = () => void driveManager();
  indicator.setAttribute("aria-label", "Google-Drive-Synchronisationsstatus");
  window.addEventListener("strom-drive-status", () => {
    const presentation = drivePresentation();
    relabel(indicator, presentation.text);
    indicator.classList.toggle("confirmed", presentation.confirmed);
    relabel(accountIndicator, accountStatus());
    accountIndicator.classList.toggle("connected", !!session.token());
    accountIndicator.classList.toggle("warning", !!session.warning);
    relabel(document.querySelector("#drive-connect")!, session.token()
      ? "Konto verwalten …"
      : hadSession
        ? "Erneut verbinden …"
        : "Verbinden …");
    const current=activeEntry();
    const choose=current&&!current.target&&!current.drive&&!current.file&&current.sharing!=="shared"&&current.changed&&!current.localPending;
    relabel(locationIndicator,projectLocation()+(choose?" · Strg+S zum Festlegen":""));
    indicator.hidden = !indicator.textContent;
    indicator.classList.toggle(
      "critical",
      !!activeEntry()?.drive?.conflict?.length ||
        /fehl|verweigert|unvollständig|andere/i.test(
          indicator.textContent ?? "",
        ),
    );
  });
  window.addEventListener("strom-saved", schedule);
  window.addEventListener("strom-close-resumed", () => { resumeDeferred(); void syncAll(); });
  window.addEventListener("strom-edit-resumed", resumeDeferred);
  window.addEventListener("strom-unsaved", state);
  window.addEventListener("strom-document-changed", state);
  const resumeVisible = () => { if (!document.hidden) void restoreNativeSession().then(() => syncAll()); };
  window.addEventListener("focus", resumeVisible);
  document.addEventListener("visibilitychange", resumeVisible);
  window.addEventListener("online", () => { nativeRetryAt = 0; void restoreNativeSession().then(() => syncAll()); });
  window.addEventListener("offline", state);
  // The protected native grant may resume after offline startup without a popup.
  void restoreNativeSession();
  setInterval(() => {
    // Events handle edits, login and sync. Token expiry alone has no event.
    if (!document.hidden && displayedConnection!==!!session.token()) state();
  }, 1000);
  setInterval(() => {
    if (!document.hidden) void restoreNativeSession().then(() => syncAll());
  }, 30000);
  state();
}
