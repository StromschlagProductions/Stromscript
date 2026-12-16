import { markEntryDirty, recentEntries, loadEntry } from "./workspace";
import { entrySignature } from "./workspace";
import { configureDriveStorage, type StorageLocation } from "./drive-storage";
import type { Editor } from "@tiptap/core";
import { get, set } from "idb-keyval";
import {
  GoogleSession,
  DriveApi,
  DriveError,
  type DriveAccount,
} from "./drive-client";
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
const session = new GoogleSession();
let account: DriveAccount | undefined,
  storage: StorageLocation | undefined,
  busy = false,
  syncingEntry: string | undefined,
  timer: ReturnType<typeof setTimeout> | undefined;
const retryAt = new Map<string, number>(),
  blocked = new Set<string>();
const verified = new Set<string>(),
  messages = new Map<string, string>();
let instance: Editor;
let hadSession = false;
export const accountStatus = () =>
  session.token()
    ? "✓ Drive verbunden"
    : hadSession
      ? "◷ Anmeldung abgelaufen"
      : "○ Nicht verbunden";
export const isDriveConnected = () => !!session.token();
export const driveStatus = () => {
  const entry = activeEntry();
  if (!entry?.drive)
    return entry?.target === "local" && !entry.localPending
      ? entry.changed
        ? "● Noch nicht gespeichert"
        : "✓ Lokal gesichert"
      : "○ Noch nicht gespeichert";
  if (entry.drive.conflict?.length) return "⚠ Konflikt";
  if (entry.drive.archived)
    return "Auf Drive archiviert – lokale Fassung erhalten";
  if (messages.has(entry.id))
    return "⚠ Speichern fehlgeschlagen · " + messages.get(entry.id)!;
  if (entry.localPending) return "○ Noch nicht gespeichert";
  if (!navigator.onLine || !session.token())
    return "◷ Lokal gesichert · Drive ausstehend";
  if (busy && syncingEntry === entry.id)
    return "↑ Wird auf Drive gespeichert …";
  if (entry.drive.pending || entry.changed || dirty(entry))
    return busy
      ? "↑ Wird auf Drive gespeichert …"
      : "◷ Lokal gesichert · Drive ausstehend";
  return verified.has(entry.id)
    ? "✓ Auf Drive gespeichert · " +
        new Date(
          entry.drive.savedAt ?? entry.savedAt ?? Date.now(),
        ).toLocaleTimeString("de", { hour: "2-digit", minute: "2-digit" })
    : "◷ Drive-Stand wird geprüft";
};

function dirty(entry: Entry) {
  return !!entry.drive && entrySignature(entry) !== entry.drive.acknowledged;
}
function state() {
  window.dispatchEvent(
    new CustomEvent("strom-drive-status", { detail: driveStatus() }),
  );
}
function frozenApi() {
  const token = session.token();
  if (!token) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
  return new DriveApi(() => token);
}
function requireGeneration(g: number) {
  if (session.generation !== g)
    throw new DriveError(
      "auth",
      "Google-Verbindung wurde geändert. Die lokale Fassung bleibt erhalten.",
    );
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
        e.drive &&
        !e.discarded &&
        !e.closing &&
        !e.drive.archived &&
        !e.drive.conflict?.length &&
        !blocked.has(e.id) &&
        dirty(e),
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
  entry: Entry,
  parents: string[],
  deleted = false,
  document = entry.document,
  name = entry.name,
) {
  await backupEntry(
    entry,
    deleted ? "Vor Archivierung auf Drive" : "Vor Drive-Synchronisation",
  );
  entry.drive!.pending = {
    revision: makeRevision(
      entry.drive!.documentId,
      document,
      name,
      parents,
      deleted,
      selection(entry),
    ),
  };
  await record(entry);
}
async function completePending(entry: Entry, api: DriveApi, g: number) {
  const binding = entry.drive!,
    pending = binding.pending;
  if (!pending) return;
  if (!pending.fileId) {
    pending.fileId = await api.generateId();
    requireGeneration(g);
    await record(entry);
  }
  if (!pending.folderId) {
    if (!binding.folderId) {
      if (binding.base)
        binding.folderId = await api.revisionFolder(
          binding.documentId,
          binding.base,
        );
      else {
        if (!binding.folderPlan) {
          storage = await api.storage();
          requireGeneration(g);
          if (!storage)
            throw new DriveError(
              "invalid",
              "Bitte den Google-Drive-Speicherort einrichten. Lokale Änderungen bleiben erhalten.",
            );
          binding.folderPlan = {
            root: storage.id,
            ids: [
              await api.generateId(),
              await api.generateId(),
              await api.generateId(),
            ],
          };
          requireGeneration(g);
          await record(entry);
        }
        binding.folderId = await api.projectFolder(
          binding.folderPlan.root,
          binding.documentId,
          binding.folderPlan.ids,
        );
      }
    }
    requireGeneration(g);
    pending.folderId = binding.folderId;
    await record(entry);
  }
  messages.delete(entry.id);
  state();
  const confirmed = await api.putNew(
    pending.fileId,
    pending.folderId,
    pending.revision,
  );
  requireGeneration(g);
  binding.base = confirmed.revisionId;
  binding.acknowledged = signature(confirmed.document, confirmed.name);
  binding.archived = confirmed.deleted;
  delete binding.pending;
  delete binding.conflict;
  verified.delete(entry.id);
  await record(entry);
}
async function publish(
  entry: Entry,
  revision: Revision,
  api: DriveApi,
  g: number,
) {
  const binding = entry.drive!;
  if (revision.deleted || entry.discarded || entry.closing) return;
  if (!binding.layout06) {
    binding.layout06 = {
      ids: [
        await api.generateId(),
        await api.generateId(),
        await api.generateId(),
      ],
    };
    requireGeneration(g);
    await record(entry);
  }
  const folder =
    binding.folderId ??
    (await api.revisionFolder(binding.documentId, revision.revisionId));
  const result = await api.publishCurrent(
    revision,
    folder,
    binding.layout06.ids,
  );
  requireGeneration(g);
  if (entry.closing || entry.discarded) {
    await record(entry);
    return;
  }
  binding.folderId = result.folderId;
  Object.assign(binding.layout06, result);
  binding.savedAt = new Date().toISOString();
  confirmSaved(entry, revision.document, revision.name, binding.savedAt);
  messages.delete(entry.id);
  verified.add(entry.id);
  await record(entry);
}
async function synchronizeEntry(entry: Entry, api: DriveApi, g: number) {
  capture();
  const binding = entry.drive;
  if (!binding || binding.archived || entry.discarded || entry.closing) return;
  if (binding.accountId !== account?.permissionId)
    throw new DriveError(
      "permission",
      "Dieses Dokument gehört zu einem anderen Google-Konto. Keine automatische Übertragung.",
    );
  // Pending bodies/file IDs are durable before the first upload byte; retry is idempotent.
  if (binding.pending) await completePending(entry, api, g);
  if (entry.discarded || entry.closing) return;
  const remote = heads(
    await api.revisions(binding.documentId),
    binding.documentId,
  );
  requireGeneration(g);
  capture();
  const decision = decide(binding.base, dirty(entry), remote);
  if (decision === "missing")
    throw new DriveError(
      "invalid",
      "Die zugehörige Drive-Historie fehlt. Lokale Daten bleiben erhalten; keine automatische Neuerstellung.",
    );
  if (decision === "conflict") {
    await backupEntry(entry, "Synchronisationskonflikt", true);
    binding.conflict = remote;
    messages.delete(entry.id);
    await record(entry);
    return;
  }
  if (decision === "download") {
    const revision = await api.download(remote[0]);
    requireGeneration(g);
    capture();
    // Typing can continue while the download is in flight. Never replace newly changed text.
    if (dirty(entry)) {
      binding.conflict = remote;
      await backupEntry(entry, "Änderung während Drive-Download", true);
      await record(entry);
      return;
    }
    if (revision.deleted) {
      binding.archived = true;
      binding.base = revision.revisionId;
      await record(entry);
      return;
    }
    await replaceEntryDocument(entry, revision);
    binding.base = revision.revisionId;
    binding.acknowledged = signature(revision.document, revision.name);
    delete binding.conflict;
    messages.delete(entry.id);
    await publish(entry, revision, api, g);
    return;
  }
  if (decision === "create" || decision === "upload") {
    if (binding.conflict?.length || entry.discarded || entry.closing) return;
    await stage(
      entry,
      remote.map((r) => r.revisionId),
    );
    await completePending(entry, api, g);
    const after = heads(
      await api.revisions(binding.documentId),
      binding.documentId,
    );
    requireGeneration(g);
    if (after.length !== 1 || after[0].revisionId !== binding.base) {
      binding.conflict = after;
      await backupEntry(entry, "Gleichzeitige Drive-Änderung", true);
      await record(entry);
    } else await publish(entry, await api.download(after[0]), api, g);
  } else {
    delete binding.conflict;
    await publish(entry, await api.download(remote[0]), api, g);
  }
}
export async function syncAll(manual = false) {
  if (manual) {
    blocked.clear();
    retryAt.clear();
  }
  if (
    (!manual && !automaticSync()) ||
    busy ||
    !account ||
    !session.token() ||
    !navigator.onLine ||
    !workspace
  ) {
    state();
    return;
  }
  busy = true;
  const g = session.generation,
    api = frozenApi();
  try {
    await persistWorkspace(false);
    for (const entry of Object.values(workspace.documents)) {
      if (
        !entry.drive ||
        entry.discarded ||
        entry.closing ||
        entry.drive.archived ||
        blocked.has(entry.id) ||
        Date.now() < (retryAt.get(entry.id) ?? 0)
      )
        continue;
      try {
        syncingEntry = entry.id;
        messages.delete(entry.id);
        await synchronizeEntry(entry, api, g);
      } catch (e) {
        messages.set(
          entry.id,
          e instanceof Error
            ? e.message
            : "Synchronisation fehlgeschlagen – lokal gespeichert",
        );
        state();
        if (e instanceof DriveError) {
          if (e.kind === "auth") {
            session.disconnect();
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
    if (
      session.token() &&
      Object.values(workspace.documents).some(
        (e) =>
          e.drive &&
          !e.discarded &&
          !e.closing &&
          !e.drive.archived &&
          !e.drive.conflict?.length &&
          dirty(e),
      )
    )
      schedule();
  }
}
async function bindActive(entry = activeEntry()) {
  if (!entry) throw Error("Zuerst ein Dokument öffnen oder neu anlegen.");
  if (!account || !session.token())
    throw new DriveError("auth", "Bitte zuerst mit Google Drive verbinden.");
  if (entry.drive) return;
  capture();
  await backupEntry(entry, "Vor Übernahme nach Google Drive", true);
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
    accountId: account.permissionId,
    documentId,
    base: null,
    acknowledged: "",
  };
  await record(entry);
  entry.target = "drive";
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
  d.showModal();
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
  return active
    ? `✓ Mit Google Drive verbunden${identity ? " · " + identity : ""}`
    : hadSession
      ? "Anmeldung abgelaufen"
      : "Nicht mit Google Drive verbunden";
}
function connectionSummary(parent: Element) {
  const line = el("p", parent);
  line.className = "drive-connection-state";
  const history = el("p", parent);
  const update = () => {
    line.textContent = connectionText();
    line.classList.toggle("connected", !!session.token());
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
export async function connectDrive() {
  const d = dialog("Google Drive verbinden");
  let accepting = false,
    preparing = false;
  let done!: (ok: boolean) => void;
  const result = new Promise<boolean>((resolve) => {
    done = resolve;
  });
  d.addEventListener("close", () => {
    if (!accepting) done(false);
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
  const update = () => {
    const active = !!session.token();
    sign.hidden = active;
    sign.disabled = preparing;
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
      sign.textContent = "Mit Google anmelden";
    } catch (e) {
      showError(d, e);
      sign.textContent = "Erneut versuchen";
    } finally {
      preparing = false;
      update();
    }
  }
  async function authorize(selectAccount = false) {
    preparing = true;
    update();
    try {
      const a = await session.authorize(selectAccount);
      accepting = true;
      hadSession = true;
      account = a;
      storage = undefined;
      messages.clear();
      verified.clear();
      await set("stromscript-drive-account-05", a);
      d.close();
      state();
      const api = frozenApi();
      storage = await api.storage();
      if (!storage)
        storage = await configureDriveStorage(api, session.token(), a);
      state();
      done(!!storage);
      void syncAll();
    } catch (e) {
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
    else void authorize();
  };
  update();
  if (!session.token()) await prepare();
  else {
    sign.textContent = "Mit Google anmelden";
  }
  return result;
}

async function openRemote(info: RevisionInfo, remoteHeads?: RevisionInfo[]) {
  if (!account) throw new DriveError("auth", "Google-Anmeldung erforderlich.");
  const known = recentEntries().find(
    (e) =>
      e.drive?.documentId === info.documentId &&
      e.drive.accountId === account!.permissionId,
  );
  const existing = known ? await loadEntry(known.id) : undefined;
  if (existing) {
    if (existing.discarded) {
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
      const g = session.generation;
      const fresh = heads(
        await frozenApi().revisions(info.documentId),
        info.documentId,
      );
      if (!fresh.length || fresh[0].deleted)
        throw Error(
          "Das Projekt ist nicht mehr aktiv auf Drive. Gesicherte Fassungen können als Kopie geöffnet werden.",
        );
      info = fresh[0];
      remoteHeads = fresh.length > 1 ? fresh : undefined;
      const revision = await frozenApi().download(info);
      requireGeneration(g);
      await replaceEntryDocument(existing, revision, { reopenDiscarded: true });
      existing.drive!.base = revision.revisionId;
      existing.drive!.acknowledged = signature(
        revision.document,
        revision.name,
      );
      delete existing.drive!.pending;
      delete existing.drive!.conflict;
      existing.discarded = false;
      await record(existing);
    }
    if (!workspace.order.includes(existing.id))
      workspace.order.push(existing.id);
    activate(existing.id);
    await syncAll();
    return;
  }
  const api = frozenApi(),
    g = session.generation,
    revision = await api.download(info);
  requireGeneration(g);
  if (revision.deleted)
    throw Error(
      "Diese Fassung ist archiviert. Sie kann als lokale Kopie wiederhergestellt werden.",
    );
  addDocument(revision.document, revision.name);
  const entry = activeEntry();
  entry.drive = {
    accountId: account.permissionId,
    documentId: revision.documentId,
    base: revision.revisionId,
    acknowledged: signature(revision.document, revision.name),
    ...(remoteHeads && remoteHeads.length > 1 ? { conflict: remoteHeads } : {}),
  };
  // Apply the shared block/offset position after the document is active.
  if (revision.selection)
    instance.state.doc.forEach((node, pos) => {
      if (node.attrs.id === revision.selection!.blockId)
        instance.commands.setTextSelection(
          pos + 1 + Math.min(node.content.size, revision.selection!.offset),
        );
    });
  entry.target = "drive";
  confirmSaved(entry, revision.document, revision.name);
  await record(entry);
  await syncAll(true);
}
async function resolveConflict(entry: Entry, chosen?: RevisionInfo) {
  if (busy) throw Error("Bitte den laufenden Datenaustausch abwarten.");
  const api = frozenApi(),
    g = session.generation;
  busy = true;
  try {
    await persistWorkspace(false);
    const binding = entry.drive!;
    const remote = heads(
      await api.revisions(binding.documentId),
      binding.documentId,
    );
    requireGeneration(g);
    let source = entry.document,
      name = entry.name;
    if (chosen) {
      const r = await api.download(chosen);
      requireGeneration(g);
      source = r.document;
      name = r.name;
    }
    if (
      !confirm(
        `„${name}“ als gemeinsamen Stand übernehmen? Alle bisherigen Fassungen bleiben als Revisionen und lokale Sicherung erhalten.`,
      )
    )
      return;
    await backupEntry(entry, "Vor bewusster Konfliktauflösung", true);
    if (chosen) {
      const r = makeRevision(
        binding.documentId,
        source,
        name,
        remote.map((v) => v.revisionId),
      );
      await replaceEntryDocument(entry, r);
    }
    await stage(
      entry,
      remote.map((v) => v.revisionId),
      false,
      source,
      name,
    );
    await completePending(entry, api, g);
    const remaining = heads(
      await api.revisions(binding.documentId),
      binding.documentId,
    );
    requireGeneration(g);
    if (remaining.length !== 1 || remaining[0].revisionId !== binding.base)
      binding.conflict = remaining;
    else await publish(entry, await api.download(remaining[0]), api, g);
    await record(entry);
  } finally {
    busy = false;
    syncingEntry = undefined;
    state();
  }
}
async function conflicts(entry: Entry) {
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
  if (!entry.drive || busy) return;
  if (
    !confirm(
      `„${entry.name}“ auf Drive archivieren? Die lokale Fassung und alle bisherigen Drive-Revisionen bleiben erhalten.`,
    )
  )
    return;
  const api = frozenApi(),
    g = session.generation;
  busy = true;
  try {
    await persistWorkspace(false);
    const remote = heads(
      await api.revisions(entry.drive.documentId),
      entry.drive.documentId,
    );
    requireGeneration(g);
    if (remote.length !== 1 || remote[0].revisionId !== entry.drive.base) {
      entry.drive.conflict = remote;
      await record(entry);
      throw Error(
        "Drive wurde inzwischen geändert. Bitte zuerst die Fassungen prüfen.",
      );
    }
    await stage(
      entry,
      remote.map((r) => r.revisionId),
      true,
    );
    await completePending(entry, api, g);
  } finally {
    busy = false;
    syncingEntry = undefined;
    state();
  }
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
      .then((current) =>
        configureDriveStorage(api, session.token(), a, current),
      )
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
export async function openDriveProject(documentId: string) {
  if (!session.token() && !(await connectDrive())) return;
  const tips = heads(await frozenApi().revisions(documentId), documentId);
  if (!tips.length)
    throw Error(
      "Das Drive-Projekt ist nicht erreichbar. Lokale Sicherungen bleiben erhalten.",
    );
  await openRemote(tips[0], tips.length > 1 ? tips : undefined);
}
export async function saveToDrive(entry = activeEntry()) {
  if (!entry) return false;
  if (!session.token() && !(await connectDrive())) return false;
  if (!storage) {
    storage = await frozenApi().storage();
    if (!storage && account)
      storage = await configureDriveStorage(
        frozenApi(),
        session.token(),
        account,
      );
    if (!storage) return false;
  }
  if (entry.id !== workspace.active) activate(entry.id);
  let boundHere = false;
  if (!entry.drive) {
    const original = entry.document.documentId;
    if (
      typeof original === "string" &&
      (await frozenApi().revisions(original)).length
    ) {
      const id = newId();
      entry.document = { ...entry.document, documentId: id };
      if (entry.id === workspace.active) setDocumentIdentity(id);
    }
    await bindActive(entry);
    boundHere = true;
  }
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
  if (!boundHere) await syncAll(true);
  capture();
  for (
    let attempt = 0;
    attempt < 2 &&
    !entry.discarded &&
    dirty(entry) &&
    !entry.drive?.conflict?.length &&
    !messages.has(entry.id) &&
    session.token();
    attempt++
  ) {
    await syncAll(true);
    capture();
  }
  state();
  return (
    !!entry.drive &&
    verified.has(entry.id) &&
    !entry.drive.pending &&
    !entry.drive.conflict?.length &&
    !dirty(entry) &&
    !messages.has(entry.id)
  );
}
export function projectLocation(entry: { name: string; target?: string; file?: { path: string }; drive?: { documentId: string } } | undefined = activeEntry()) {
  return entry
    ? entry.name +
        " · " +
        (entry.drive
          ? "Google Drive / Projekte"
          : entry.file
            ? "Datei " + entry.file.path
            : entry.target === "local"
              ? "Lokal in diesem Browser"
              : "Speicherziel noch nicht gewählt")
    : "";
}
export async function initializeDrive(editor: Editor) {
  instance = editor;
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
  add("drive-connect", "Mit Google Drive verbinden …", connectDrive);
  add(
    "drive-documents",
    "Google Drive – Dokumente und Einstellungen …",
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
    indicator.textContent = driveStatus();
    accountIndicator.textContent = accountStatus();
    accountIndicator.classList.toggle("connected", !!session.token());
    document.querySelector("#drive-connect")!.textContent = session.token()
      ? "Google Drive – Konto verwalten …"
      : hadSession
        ? "Google Drive erneut verbinden …"
        : "Mit Google Drive verbinden …";
    locationIndicator.textContent = projectLocation();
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
  window.addEventListener("strom-close-resumed", () => void syncAll());
  window.addEventListener("strom-unsaved", state);
  window.addEventListener("strom-document-changed", state);
  window.addEventListener("online", () => void syncAll());
  window.addEventListener("offline", state);
  setInterval(() => {
    if (!document.hidden) state();
  }, 1000);
  setInterval(() => {
    if (!document.hidden) void syncAll();
  }, 30000);
  state();
}
