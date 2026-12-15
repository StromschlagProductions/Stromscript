import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { assignRole, splitRole } from "./roles";
import { newId, normalize, draftMetadata, type Document } from "./model";
import { closeHistory } from "@tiptap/pm/history";

/** Immutable operation identity. UI commands can require the original selection;
 * saves/analyses can outlive activation but always keep their original revision. */
export interface DocumentIntent {
  documentId: string;
  revision: number;
  activation: number;
  anchor: number;
  head: number;
}
class Sessions {
  private records = new Map<string, { revision: number; doc?: PMNode }>();
  private activation = 0;
  private active?: string;
  activate(id?: string) {
    if (this.active !== id) this.activation++;
    this.active = id;
  }
  observe(id: string, doc: PMNode) {
    const old = this.records.get(id);
    if (!old) this.records.set(id, { revision: 0, doc });
    else if (old.doc !== doc) { old.revision++; old.doc = doc; }
    return this.records.get(id)!.revision;
  }
  revision(id: string) { return this.records.get(id)?.revision ?? 0; }
  release(id: string) { this.records.delete(id); }
  intent(id: string, editor: Editor): DocumentIntent {
    return { documentId: id, revision: this.observe(id, editor.state.doc),
      activation: this.activation, anchor: editor.state.selection.anchor,
      head: editor.state.selection.head };
  }
  accepts(intent: DocumentIntent, id: string | undefined, editor: Editor, selection = true) {
    return id === intent.documentId && this.activation === intent.activation &&
      this.observe(id, editor.state.doc) === intent.revision &&
      (!selection || (editor.state.selection.anchor === intent.anchor &&
        editor.state.selection.head === intent.head));
  }
}
export const sessions = new Sessions();

/** Rename text and registry in ONE history entry. UUIDs are carried by the
 * paragraphs themselves, including aliases restored from another tab's history. */
export function renameRole(editor: Editor, id: string, name: string) {
  const native = draftMetadata(editor.state.doc.attrs.native);
  native.project ??= {};
  native.project.roles ??= {};
  native.project.roles[id] = { ...native.project.roles[id], name };
  const replacements: { pos: number; node: PMNode; text: string }[] = [];
  editor.state.doc.forEach((node, pos) => {
    if (node.attrs.kind === 2 && node.attrs.role === id)
      replacements.push({ pos, node, text: name + splitRole(node.textContent, native.project?.roleExtensions).extension });
  });
  editor.view.dispatch(closeHistory(editor.state.tr));
  const tr = editor.state.tr;
  for (const { pos, node, text } of replacements.reverse()) {
    tr.insertText(text, pos + 1, pos + node.nodeSize - 1);
    tr.setNodeMarkup(pos, undefined, { ...node.attrs, role: id, roleKey: normalize(text) });
  }
  tr.setDocAttribute("native", native);
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
}

/** Only changed paragraphs are normalized on ordinary text edits. Identity is a
 * transaction property, never a side effect of serializing a snapshot. */
export function identityPlugin() {
  return new Plugin({
    appendTransaction(transactions, old, state) {
      if (!transactions.some(t => t.docChanged)) return null;
      const positions = new Set<number>();
      const collect = (from: number, to: number) => {
        const start = Math.max(0, Math.min(from, state.doc.content.size));
        const end = Math.max(start, Math.min(to, state.doc.content.size));
        state.doc.nodesBetween(start, end, (node, pos) => {
          if (node.type.name === "paragraph") { positions.add(pos); return false; }
        });
        const resolved = state.doc.resolve(start);
        if (resolved.depth && resolved.parent.type.name === "paragraph") positions.add(resolved.before());
      };
      // Compose each transaction's maps through all later changes.
      for (let i = 0; i < transactions.length; i++) {
        const tr = transactions[i];
        for (let j = 0; j < tr.mapping.maps.length; j++) {
          tr.mapping.maps[j].forEach((_a, _b, c, d) => {
            let from = tr.mapping.slice(j + 1).map(c, -1), to = tr.mapping.slice(j + 1).map(d, 1);
            for (const later of transactions.slice(i + 1)) {
              from = later.mapping.map(from, -1); to = later.mapping.map(to, 1);
            }
            collect(from, to);
          });
        }
      }
      if (!positions.size) return null;
      const tr = state.tr;
      let roles: Map<string, string> | undefined;
      let seen: Set<string> | undefined;
      for (const pos of positions) {
        const node = state.doc.nodeAt(pos);
        if (!node || node.type.name !== "paragraph") continue;
        const attrs = { ...node.attrs };
        const previous = old.doc.nodeAt(Math.min(pos, old.doc.content.size));
        if (!attrs.id || previous?.attrs.id !== attrs.id) {
          if (!seen) {
            seen = new Set();
            state.doc.forEach((n, p) => { if (!positions.has(p) && n.attrs.id) seen!.add(n.attrs.id); });
          }
          if (!attrs.id || seen.has(attrs.id)) attrs.id = newId();
          seen.add(attrs.id);
        }
        const name = normalize(node.textContent);
        if (attrs.kind === 2 && name && (!attrs.role || attrs.roleKey !== name)) {
          if (!roles) {
            roles = new Map();
            old.doc.forEach(n => { if (n.attrs.kind === 2 && n.attrs.role)
              roles!.set(normalize(n.textContent), n.attrs.role); });
            for (const [id, info] of Object.entries((state.doc.attrs.native as Document)?.project?.roles ?? {}))
              if (!roles.has(normalize(info.name))) roles.set(normalize(info.name), id);
          }
          attrs.role = assignRole(roles, node.textContent, newId,
            (state.doc.attrs.native as Document)?.project?.roleExtensions ?? []);
          attrs.roleKey = name;
        }
        if (attrs.kind !== 2 || !name) { attrs.role = null; attrs.roleKey = null; }
        if (Object.keys(attrs).some(k => attrs[k] !== node.attrs[k])) tr.setNodeMarkup(pos, undefined, attrs);
      }
      return tr.docChanged ? tr : null;
    },
  });
}
