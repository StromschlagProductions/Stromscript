import type { Editor } from "@tiptap/core";
import type { Node as PMNode, Schema } from "@tiptap/pm/model";
import { Step, StepMap, StepResult } from "@tiptap/pm/transform";
import { closeHistory } from "@tiptap/pm/history";
import { newId, type Document, type Project } from "./model";
import { nameKey } from "./acoustic-role-names";
import { splitRole } from "./roles";
import { scriptIndex } from "./script-index";
import { commitMetadata } from "./workspace";
import { uppercaseName } from './name-case';

export type ListRow = { original: string; name: string; state: "neu" | "vorhanden" | "mehrdeutig" | "wiederholt" };
export function roleListPreview(text: string, doc: PMNode) {
  if (text.length > 1000000) throw Error("Die Rollenliste ist zu lang (höchstens 1.000.000 Zeichen).");
  const native = doc.attrs.native as Document, extensions = native.project?.roleExtensions;
  const key = (name: string) => nameKey(splitRole(name, extensions).base);
  const existing = new Map<string, Set<string>>();
  const add = (name: string, id: string) => {
    const k = key(name); if (!k) return;
    if (!existing.has(k)) existing.set(k, new Set()); existing.get(k)!.add(id);
  };
  for (const [id, role] of Object.entries(native.project?.roles ?? {})) add(role.name, id);
  for (const block of scriptIndex(doc).blocks)
    if (block.node.attrs.kind === 2 && block.node.attrs.role) add(block.text, block.node.attrs.role);
  const seen = new Set<string>(), rows: ListRow[] = [];
  for (const line of text.split(/\r\n?|\n/)) {
    const original = line.trim(); if (!original) continue;
    const name = uppercaseName(original.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/u, "").trim());
    if (!name) continue;
    const k = key(name), candidates = existing.get(k);
    const state = seen.has(k) ? "wiederholt" : candidates?.size ? candidates.size === 1 ? "vorhanden" : "mehrdeutig" : "neu";
    rows.push({ original, name, state }); seen.add(k);
  }
  return rows;
}
type CreatedRole = { id: string; name: string };
export type RoleListReceipt = { entries: CreatedRole[]; orderBefore?: string[]; baseOrder: string[] };
function references(doc: PMNode, native: Document) {
  const result = new Set<string>();
  const visit = (value: unknown) => {
    if (typeof value === "string") result.add(value);
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) { result.add(key); visit(child); }
  };
  const { roles, roleOrder: _order, ...rest } = native.project ?? {};
  // Registry keys and ordering are not uses. Unknown role data and every other
  // project field may reference a role and remain protected too.
  visit({ ...native, project: { ...rest, roles: Object.values(roles ?? {}) } });
  doc.forEach(node => { if (node.attrs.role) result.add(node.attrs.role); });
  return result;
}
function actual(doc: PMNode, receipt: RoleListReceipt, adding: boolean) {
  const native = doc.attrs.native as Document, roles = native.project?.roles ?? {};
  const used = adding ? undefined : references(doc, native);
  return receipt.entries.filter(({ id, name }) => adding ? !Object.hasOwn(roles, id) :
    roles[id]?.name === name && Object.keys(roles[id]).length === 1 && !used!.has(id));
}
/** Differential metadata history: never restore an old snapshot of the project,
 * casting, consultation, or roles authored by a different action. */
class RoleListStep extends Step {
  constructor(readonly receipt: RoleListReceipt, readonly adding: boolean) { super(); }
  apply(doc: PMNode) {
    const native = doc.attrs.native as Document;
    if (!native) return StepResult.fail("Kein aktives Skript.");
    const changed = actual(doc, this.receipt, this.adding);
    if (!changed.length) return StepResult.ok(doc);
    const roles = { ...native.project?.roles };
    const project: Project = { ...native.project, roles };
    const ids = new Set(changed.map(entry => entry.id));
    if (this.adding) {
      for (const { id, name } of changed) roles[id] = { name };
      const order = [...(project.roleOrder ?? this.receipt.baseOrder)], seen = new Set(order);
      for (const id of ids) if (!seen.has(id)) { order.push(id); seen.add(id); }
      project.roleOrder = order;
    } else {
      for (const id of ids) delete roles[id];
      if (project.roleOrder) {
        project.roleOrder = project.roleOrder.filter(id => !ids.has(id));
        if (!this.receipt.orderBefore && JSON.stringify(project.roleOrder) === JSON.stringify(this.receipt.baseOrder)) delete project.roleOrder;
      }
      if (!Object.keys(roles).length && !native.project?.roles) delete project.roles;
    }
    return StepResult.ok(doc.type.create({ ...doc.attrs, native: { ...native, project } }, doc.content, doc.marks));
  }
  getMap() { return StepMap.empty; }
  invert(doc: PMNode) { return new RoleListStep({ ...this.receipt, entries: actual(doc, this.receipt, this.adding) }, !this.adding); }
  map() { return this; }
  toJSON() { return { stepType: "stromscriptRoleList", receipt: this.receipt, adding: this.adding }; }
  static fromJSON(_schema: Schema, value: any) { return new RoleListStep(value.receipt, value.adding); }
}
Step.jsonID("stromscriptRoleList", RoleListStep);
function dispatch(editor: Editor, step: RoleListStep) {
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(editor.state.tr.step(step));
  editor.view.dispatch(closeHistory(editor.state.tr));
}
export function addRoleList(editor: Editor, text: string): RoleListReceipt {
  commitMetadata();
  const rows = roleListPreview(text, editor.state.doc), native = editor.state.doc.attrs.native as Document;
  const roles = { ...native.project?.roles };
  for (const role of scriptIndex(editor.state.doc).roles) roles[role.id] ??= { name: role.name };
  const orderBefore = native.project?.roleOrder ? [...native.project.roleOrder] : undefined;
  const receipt = { entries: rows.filter(row => row.state === "neu").map(row => ({ id: newId(), name: row.name })),
    orderBefore, baseOrder: orderBefore ?? Object.keys(roles).sort((a, b) => roles[a].name.localeCompare(roles[b].name, "de")) };
  if (receipt.entries.length) dispatch(editor, new RoleListStep(receipt, true));
  return receipt;
}
export function undoRoleList(editor: Editor, receipt: RoleListReceipt) {
  commitMetadata();
  const removable = actual(editor.state.doc, receipt, false);
  if (removable.length) dispatch(editor, new RoleListStep(receipt, false));
  const remaining = receipt.entries.filter(entry => Object.hasOwn(editor.state.doc.attrs.native.project?.roles ?? {}, entry.id));
  return { removed: removable.length, protected: remaining.length };
}
