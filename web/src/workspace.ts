import { get, set, update } from "idb-keyval";
import { EditorState } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";
import {
  fromEditor,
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
  if (!workspace) return;
  mutation++;
  if (status) status.textContent = "Ungesicherte Änderungen";
  if (fileChanged) activeEntry().changed = true;
  window.dispatchEvent(new Event("strom-unsaved"));
}
let editor: Editor,
  status: Element,
  queue = Promise.resolve(),
  revision = 0,
  switching = false;
const states = new Map<string, EditorState>();
export const activeEntry = () => workspace?.documents[workspace.active];
export function saveView(value: Record<string, any>) {
  if (workspace && !switching) {
    activeEntry().view = structuredClone(value);
    markWorkspaceChanged(false);
    project.layout = {
      ...project.layout,
      profile: value.profile,
      font: value.font,
      colors: value.colors,
      takePosition: value.takePosition,
      cast: value.cast,
    };
    void persistWorkspace(false).catch(() => {});
  }
}
export function capture() {
  if (!workspace || switching) return;
  const entry = activeEntry();
  entry.document = fromEditor(editor.getJSON());
  entry.selection = {
    anchor: editor.state.selection.anchor,
    head: editor.state.selection.head,
  };
  entry.scroll = document.querySelector("main")!.scrollTop;
  states.set(entry.id, editor.state);
}
export function persistWorkspace(changed = true) {
  capture();
  if (changed) markWorkspaceChanged();
  const snapshot = structuredClone(workspace),
    rev = ++revision,
    savedMutation = mutation;
  drawTabs();
  queue = queue
    .catch(() => {})
    .then(async () => {
      const commit = newId();
      await update(key, (stored) => {
        if (stored?.commit !== lastCommit)
          throw Error(
            "Ablage in einem anderen Browserfenster geändert. Bitte zuerst exportieren.",
          );
        return { ...snapshot, commit };
      });
      lastCommit = commit;
      if (rev === revision && savedMutation === mutation) {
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
  };
  workspace.order.push(id);
  activate(id);
}
export function exported() {
  activeEntry().changed = false;
  void persistWorkspace(false).catch(() => {});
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
    close.onclick = async () => {
      if (
        entry.changed &&
        !confirm(
          "Dokument schließen? Es bleibt in der lokalen Ablage erhalten. Für eine unabhängige Kopie vorher exportieren.",
        )
      )
        return;
      try {
        await persistWorkspace(false);
      } catch {
        return;
      }
      if (workspace.order.length === 1) addDocument();
      if (workspace.active === id)
        activate(workspace.order.find((v) => v !== id)!);
      workspace.order = workspace.order.filter((v) => v !== id);
      states.delete(id);
      drawTabs();
      void persistWorkspace(false).catch(() => {});
    };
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
