import { sessions, type DocumentIntent } from "./session";
import { get, set, update } from "idb-keyval";
import { writeWorkspace } from "./workspace-store";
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
  /// Windows-Prototyp: echte Projektdatei (nur wenn target === "file").
  file?: { path: string };
  savedSignature?: string;
  savedDocument?: Document;
  savedName?: string;
  savedAt?: string;
  drive?: Binding & { archived?: boolean };
}
interface Workspace {
  version: 4;
  commit?: string;
  active: string;
  order: string[];
  documents: Record<string, Entry>;
}
let key =
  localStorage.getItem("stromscript-workspace-key") ||
  "stromscript-workspace-04";
export let workspace: Workspace;
let lastCommit: string | undefined;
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
  queue = Promise.resolve(),
  revision = 0,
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
  if (workspace && !switching) {
    activeEntry().view = structuredClone(value);
    const previous = canonical(project.layout ?? {});
    project.layout = {
      ...project.layout,
      profile: value.profile,
      font: value.font,
      colors: value.colors,
      takePosition: value.takePosition,
      cast: value.cast,
    };
    if (previous !== canonical(project.layout)) commitMetadata();
    markWorkspaceChanged(false);
    void persistWorkspace(false).catch(() => {});
  }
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
export function capture(force = false) {
  if (!workspace || switching || !activeEntry()) return;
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
export function persistWorkspace(changed = true) {
  if (changed) commitMetadata();
  capture();
  if (changed) markWorkspaceChanged();
  const localSignatures = new Map(
    Object.values(workspace.documents)
      .filter(
        (entry) => entry.target === "local" && !entry.drive && !entry.closing,
      )
      .map((entry) => [entry.id, entrySignature(entry)]),
  );
  const snapshot = structuredClone(workspace),
    rev = ++revision,
    savedMutation = mutation;
  for (const entry of Object.values(snapshot.documents)) {
    entry.localPending = false;
    if (entry.target === "local" && !entry.drive && !entry.closing) {
      entry.savedSignature = localSignatures.get(entry.id);
      entry.savedDocument = structuredClone(entry.document);
      entry.savedName = entry.name;
      entry.savedAt = new Date().toISOString();
      entry.changed = false;
    }
    delete entry.closing;
  }
  drawTabs();
  queue = queue
    .catch(() => {})
    .then(async () => {
      const commit = newId();
      await writeWorkspace(key, snapshot, lastCommit, commit);
      lastCommit = commit;
      if (rev === revision && savedMutation === mutation) {
        for (const entry of Object.values(workspace.documents)) {
          entry.localPending = false;
          const saved = snapshot.documents[entry.id];
          if (saved?.target === "local" && !saved.drive && !entry.closing)
            confirmSaved(entry, saved.document, saved.name, saved.savedAt);
        }
        status.textContent = "Lokal gespeichert";
        window.dispatchEvent(new Event("strom-saved"));
      }
    })
    .catch((e) => {
      status.textContent = "Speichern fehlgeschlagen – bitte exportieren!";
      status.setAttribute("title", String(e));
      throw e;
    });
  return queue;
}
export function activate(id: string) {
  if (id === workspace.active) return;
  capture();
  switching = true;
  workspace.active = id;
  const entry = activeEntry(),
    content = toEditor(entry.document);
  sessions.activate(id);
  const old = states.get(id);
  editor.view.updateState(
    old ??
      EditorState.create({
        schema: editor.schema,
        plugins: editor.state.plugins,
        doc: editor.schema.nodeFromJSON(content),
      }),
  );
  if (!old && entry.selection)
    editor.commands.setTextSelection({
      from: entry.selection.anchor,
      to: entry.selection.head,
    });
  bindMetadata(editor.state.doc.attrs.native);
  sessions.observe(id, editor.state.doc);
  switching = false;
  document.querySelector("main")!.scrollTop = entry.scroll ?? 0;
  window.dispatchEvent(new Event("strom-document-changed"));
  drawTabs();
  editor.view.focus();
  requestAnimationFrame(() => {
    document.querySelector("main")!.scrollTop = entry.scroll ?? 0;
  });
  void persistWorkspace(false).catch(() => {});
}
export function addDocument(doc?: Document, name = "Unbenannt") {
  capture();
  const id = newId();
  workspace.documents[id] = {
    id,
    name,
    document: doc ?? {
      format: "stromscript",
      version: 1,
      blocks: [{ id: newId(), kind: 0, runs: [] }],
    },
    view: structuredClone(doc?.project?.layout ?? {}),
    changed: !!doc,
  };
  workspace.order.push(id);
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
  entry.savedSignature = signature(document, name);
  entry.savedDocument = structuredClone(document);
  entry.savedName = name;
  entry.savedAt = at;
  entry.changed = entrySignature(entry) !== entry.savedSignature;
  drawTabs();
}
export async function closeDocument(id: string) {
  const entry = workspace.documents[id];
  activate(id);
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
      };
      document.body.append(d);
      d.showModal();
    });
    if (answer === "cancel") {
      entry.closing = false;
      window.dispatchEvent(new Event("strom-close-resumed"));
      void persistWorkspace(false);
      return false;
    }
    if (answer === "save") {
      entry.closing = false;
      if (!(await saveHandler(entry)) || hasUnsaved(entry)) return false;
    }
    if (answer === "discard") {
      await backupEntry(entry, "Vor bewusstem Verwerfen", true);
      if (entry.drive) entry.discarded = true;
      if (entry.savedDocument) {
        entry.document = structuredClone(entry.savedDocument);
        entry.name = entry.savedName ?? entry.name;

        states.delete(id);
        switching = true;
        editor.commands.setContent(toEditor(entry.document), {
          emitUpdate: false,
        });
        switching = false;
      }
      entry.changed = false;
      entry.closing = false;
    }
  }
  try {
    await persistWorkspace(false);
  } catch {
    return false;
  }
  if (workspace.order.length === 1) addDocument();
  if (workspace.active === id) activate(workspace.order.find((v) => v !== id)!);
  workspace.order = workspace.order.filter((v) => v !== id);
  states.delete(id);
  drawTabs();
  await persistWorkspace(false);
  return true;
}
export function reopenEntry(id: string) {
  if (!workspace.documents[id]) return;
  if (!workspace.order.includes(id)) workspace.order.push(id);
  activate(id);
  drawTabs();
}
function drawTabs() {
  const bar = document.querySelector("#document-tabs")!;
  bar.replaceChildren();
  for (const id of workspace.order) {
    const entry = workspace.documents[id],
      tab = document.createElement("div");
    tab.className = "document-tab";
    tab.draggable = true;
    const b = document.createElement("button");
    b.role = "tab";
    b.textContent = entry.name + (entry.changed ? " •" : "");
    b.setAttribute("aria-selected", String(id === workspace.active));
    b.onclick = () => activate(id);
    tab.append(b);
    const close = document.createElement("button");
    close.textContent = "×";
    close.title = `${entry.name} schließen`;
    close.setAttribute("aria-label", close.title);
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
    bar.append(tab);
  }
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
  const saved = await get(key);
  if (saved) {
    if (
      saved.version !== 4 ||
      !Array.isArray(saved.order) ||
      !saved.order.length ||
      new Set(saved.order).size !== saved.order.length ||
      !saved.order.includes(saved.active)
    )
      throw Error("Lokale Dokumentablage ist beschädigt.");
    for (const id of Object.keys(saved.documents)) {
      if (!saved.documents[id] || saved.documents[id].id !== id)
        throw Error("Dokumentreferenz ist beschädigt.");
      validate(saved.documents[id].document);
    }
    if (!(await get("stromscript-workspace-before-05")))
      await set("stromscript-workspace-before-05", structuredClone(saved));
    workspace = saved;
    lastCommit = saved.commit;
  } else {
    const legacy = await get("stromscript-document"),
      id = newId();
    workspace = {
      version: 4,
      commit: newId(),
      active: id,
      order: [id],
      documents: {
        [id]: {
          id,
          name: legacy ? "Wiederhergestelltes Skript" : "Unbenannt",
          document: legacy ? validate(legacy) : fromEditor(editor.getJSON()),
          view: (await get("stromscript-view-02")) ?? {},
        },
      },
    };
    let resolved = workspace;
    await update(key, (stored) => {
      resolved = stored ?? workspace;
      return structuredClone(resolved);
    });
    workspace = resolved;
    lastCommit = workspace.commit;
  }
  editor.commands.setContent(toEditor(activeEntry().document), {
    emitUpdate: false,
  });
  bindMetadata(editor.state.doc.attrs.native);
  sessions.activate(workspace.active);
  sessions.observe(workspace.active, editor.state.doc);
  if (activeEntry().selection)
    editor.commands.setTextSelection({
      from: activeEntry().selection!.anchor,
      to: activeEntry().selection!.head,
    });
  document.querySelector("main")!.scrollTop = activeEntry().scroll ?? 0;
  drawTabs();
  window.dispatchEvent(new Event("strom-document-changed"));
  window.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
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

export async function recoveryWorkspace() {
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
          blocks: [{ id: newId(), kind: 0, runs: [] }],
        },
        view: {},
      },
    },
  };
  await set(key, structuredClone(workspace));
  lastCommit = workspace.commit;
  localStorage.setItem("stromscript-workspace-key", key);
  editor.commands.setContent(toEditor(activeEntry().document), {
    emitUpdate: false,
  });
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
    document: structuredClone(entry.document),
    pinned,
  };
  await update<LocalBackup[]>("stromscript-backups-05", (old) => {
    const all = [...(old ?? []), backup];
    const ordinary = all
      .filter((b) => b.entryId === entry.id && !b.pinned)
      .map((b) => b.id);
    const keep = new Set(ordinary.slice(-20));
    return all.filter(
      (b) => b.entryId !== entry.id || b.pinned || keep.has(b.id),
    );
  });
  return backup;
}
export async function localBackups(): Promise<LocalBackup[]> {
  return (await get("stromscript-backups-05")) ?? [];
}
export async function replaceEntryDocument(entry: Entry, revision: Revision) {
  capture();
  const expectedRevision = documentRevision(entry);
  const expectedDocument = entry.document;
  await backupEntry(entry, "Vor Übernahme einer Drive-Fassung", true);
  if (entry.id === workspace.active) capture();
  if (documentRevision(entry) !== expectedRevision || entry.document !== expectedDocument || entry.closing || entry.discarded)
    throw Error("Dokument während der Sicherung geändert. Die lokale Fassung bleibt erhalten; Übernahme abgebrochen.");
  entry.document = structuredClone(revision.document);
  entry.name = revision.name;
  confirmSaved(entry, revision.document, revision.name);
  entry.view = { ...entry.view, ...revision.document.project?.layout };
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
