import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { addRole, assignRole, matchingRoles, roleBaseKey, splitRole, type RoleCandidates } from "./roles";
import { recordEntry, recordObject, recordSlot, recordUUID } from "./provenance";
import { newId, normalize, draftMetadata, type Document } from "./model";
import { closeHistory } from "@tiptap/pm/history";
import { uppercaseName } from './name-case';
import { allowSceneDocumentEdit } from './scene-focus-state';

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
  name = uppercaseName(name);
  const native = draftMetadata(editor.state.doc.attrs.native);
  native.project ??= {};
  native.project.roles ??= {};
  native.project.roles[id] = { ...native.project.roles[id], name };
  const replacements: { pos: number; node: PMNode; text: string; extra: PMNode["attrs"]["extra"] }[] = [];
  editor.state.doc.forEach((node, pos) => {
    const matches = node.attrs.kind === 2 && node.attrs.role === id;
    const fields = { ...node.attrs.extra };
    const origin = recordEntry(fields, editKey, (v): v is RoleEdit => validEdit(v) && v.paragraph === node.attrs.id);
    const clear = origin && (matches || origin[1].role === id);
    if (clear) delete fields[origin[0]];
    if (matches || clear) replacements.push({ pos, node,
      text: matches ? name + splitRole(node.textContent, native.project?.roleExtensions).extension : node.textContent,
      extra: clear ? fields : node.attrs.extra });
  });
  editor.view.dispatch(closeHistory(editor.state.tr));
  const tr = editor.state.tr;
  for (const { pos, node, text, extra } of replacements.reverse()) {
    tr.insertText(text, pos + 1, pos + node.nodeSize - 1);
    tr.setNodeMarkup(pos, undefined, { ...node.attrs, extra, roleKey: normalize(text) });
  }
  tr.setDocAttribute("native", native);
  allowSceneDocumentEdit(tr, 'role-rename');
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
}

// Editor labels are displayed uppercase. Index that projection as well for
// native ß/ss aliases, without changing either stored text or importer keys.
const visibleRole = (text: string) => text.toLocaleUpperCase("de");
const editBase = (text: string, extra: readonly string[]) => roleBaseKey(visibleRole(text), extra);
const editKey = "stromscriptRoleEditV1";
type RoleEdit = { schema: "stromscript/role-edit"; version: 1; paragraph: string; role: string; key: string };
const validEdit = (value: unknown): value is RoleEdit => recordObject(value) &&
  value.schema === "stromscript/role-edit" && value.version === 1 &&
  recordUUID(value.paragraph) && recordUUID(value.role) &&
  typeof value.key === "string" && !!value.key && normalize(value.key) === value.key;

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
      let roles: RoleCandidates | undefined;
      let seen: Set<string> | undefined;
      for (const pos of positions) {
        const node = state.doc.nodeAt(pos);
        if (!node || node.type.name !== "paragraph") continue;
        const attrs = { ...node.attrs };
        const previous = old.doc.nodeAt(Math.min(pos, old.doc.content.size));
        if (!attrs.id || previous?.attrs.id !== attrs.id) {
          if (!seen) {
            seen = new Set();
            // A changed paragraph that keeps its own id owns it as well (B51).
            state.doc.forEach((n, p) => {
              if (n.attrs.id && (!positions.has(p) || p <= old.doc.content.size && old.doc.nodeAt(p)?.attrs.id === n.attrs.id)) seen!.add(n.attrs.id);
            });
          }
          if (!attrs.id || seen.has(attrs.id)) attrs.id = newId();
          seen.add(attrs.id);
        }
        const name = normalize(node.textContent);
        if (attrs.kind === 2 && (!attrs.role || attrs.roleKey !== name)) {
          const extra = (state.doc.attrs.native as Document)?.project?.roleExtensions ?? [];
          if (!roles) {
            roles = new Map();
            old.doc.forEach(n => { if (n.attrs.kind === 2 && n.attrs.role)
              addRole(roles!, visibleRole(n.textContent), n.attrs.role); });
            for (const [id, info] of Object.entries((state.doc.attrs.native as Document)?.project?.roles ?? {}))
              addRole(roles, visibleRole(info.name), id);
          }
          const fields = { ...attrs.extra };
          let fieldsChanged = false;
          let origin = recordEntry(fields, editKey, (v): v is RoleEdit => validEdit(v) && v.paragraph === attrs.id);
          // Record only an observed authoritative binding, never infer an old
          // assignment from a label. Needed when edits leave an ambiguous name.
          if (!origin && attrs.role && attrs.roleKey && matchingRoles(roles, visibleRole(attrs.roleKey), extra).size > 1) {
            origin = [recordSlot(fields, editKey), { schema: "stromscript/role-edit", version: 1,
              paragraph: attrs.id, role: attrs.role, key: attrs.roleKey }];
          }
          if (name) {
            if (origin && editBase(name, extra) === editBase(origin[1].key, extra)) {
              attrs.role = origin[1].role;
              if (Object.hasOwn(fields, origin[0])) { delete fields[origin[0]]; fieldsChanged = true; }
              origin = undefined;
            } else if (!(attrs.role && attrs.roleKey && editBase(name, extra) === editBase(attrs.roleKey, extra))) {
              attrs.role = assignRole(roles, visibleRole(node.textContent), newId, extra);
            }
            attrs.roleKey = name;
          } else { attrs.role = null; attrs.roleKey = null; }
          if (origin && fields[origin[0]] !== origin[1]) { fields[origin[0]] = origin[1]; fieldsChanged = true; }
          if (fieldsChanged) attrs.extra = fields;
          if (name) addRole(roles, visibleRole(name), attrs.role);
        }
        if (attrs.kind !== 2) { attrs.role = null; attrs.roleKey = null; }
        if (Object.keys(attrs).some(k => attrs[k] !== node.attrs[k])) tr.setNodeMarkup(pos, undefined, attrs);
      }
      return tr.docChanged ? tr : null;
    },
  });
}
