import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { TextSelection } from "@tiptap/pm/state";
import { recordEntry, recordObject, recordSlot, recordUUID } from "./provenance";
import { fromEditor, toEditor, normalize, type Document, type Run } from "./model";
import { uppercaseName } from './name-case';

const formats = new Set(["fadein", "fdx", "fountain", "txt", "html"]);
export const importUppercase = uppercaseName;

const completionKey = "stromscriptImportUppercase";
type Completion = { schema: "stromscript/import-uppercase"; version: 1; state: "complete";
  format: string; basis: "import" | "legacy" | "legacy-receipt" };
const completion = (value: unknown): value is Completion => recordObject(value) &&
  value.schema === "stromscript/import-uppercase" && value.version === 1 &&
  value.state === "complete" && typeof value.format === "string" && formats.has(value.format) &&
  ["import", "legacy", "legacy-receipt"].includes(String(value.basis));

// The previous producer wrote a nonempty receipt only for changed original
// text. Validate its complete shape; a foreign same-name field is not evidence.
function oldReceipt(value: unknown): boolean {
  if (!recordObject(value) || Object.keys(value).sort().join() !== "blocks,roleNames" ||
      !Array.isArray(value.blocks) || !recordObject(value.roleNames)) return false;
  const names = Object.entries(value.roleNames);
  return !!(value.blocks.length || names.length) && value.blocks.every(block =>
    recordObject(block) && Object.keys(block).sort().join() === "id,runs" && recordUUID(block.id) &&
    Array.isArray(block.runs) && block.runs.length > 0 && block.runs.every(run =>
      Array.isArray(run) && run.length >= 3 && run.length <= 4 && typeof run[0] === "string" &&
      run.slice(1).every(flag => typeof flag === "boolean")) &&
    block.runs.some(run => importUppercase(run[0]) !== run[0])) &&
    names.every(([id, name]) => recordUUID(id) && typeof name === "string" && importUppercase(name) !== name);
}

/** Read-only projection with a durable one-time completion receipt. An older
 * genuine receipt already means completed: later author text is not migrated. */
export function normalizeImportedDocument(document: Document, basis: "import" | "legacy" = "legacy"): Document {
  const source = document.sourceImport;
  if (!recordObject(source) || !formats.has(String(source.format))) return document;
  if (recordEntry(source, completionKey, (v): v is Completion => completion(v) && v.format === source.format)) return document;
  const receipt: Completion = { schema: "stromscript/import-uppercase", version: 1, state: "complete",
    format: String(source.format), basis: basis === "legacy" && oldReceipt(source.stromscriptUppercaseV1) ? "legacy-receipt" : basis };
  const completedSource = { ...source, [recordSlot(source, completionKey)]: receipt };
  if (receipt.basis === "legacy-receipt") return { ...document, sourceImport: completedSource };
  const originals: { id: string; runs: Run[] }[] = [];
  const blocks = document.blocks.map(block => {
    if (![0, 2].includes(block.kind)) return block;
    const runs = block.runs.map(run => [importUppercase(run[0]), ...run.slice(1)] as Run);
    if (runs.every((run, i) => run[0] === block.runs[i][0])) return block;
    originals.push({ id: block.id, runs: block.runs });
    return { ...block, runs };
  });
  const originalNames: Record<string, string> = {};
  const roles = Object.fromEntries(Object.entries(document.project?.roles ?? {}).map(([id, role]) => {
    const name = importUppercase(role.name);
    if (name === role.name) return [id, role];
    originalNames[id] = role.name;
    return [id, { ...role, name }];
  }));
  return { ...document, blocks,
    ...(Object.keys(originalNames).length ? { project: { ...document.project, roles } } : {}),
    // Keep originals also after workspace reload (Undo itself is session-local).
    // Never replace an already present/unknown provenance field.
    sourceImport: { ...completedSource, ...((originals.length || Object.keys(originalNames).length) && !Object.hasOwn(source, "stromscriptUppercaseV1") ? {
      stromscriptUppercaseV1: { blocks: originals, roleNames: originalNames },
    } : {}) },
  };
}

export function importedDocument(document: Document, format: string, text?: string) {
  return normalizeImportedDocument({ ...document, sourceImport: {
    ...(document.sourceImport as object ?? {}), format, ...(text === undefined ? {} : { text }),
  } }, "import");
}

/** One synchronous, undoable correction on the just-installed owner state.
 * No timer, async response, save target or cross-document lookup. */
export function normalizeInstalledImport(editor: Editor): boolean {
  const source = editor.state.doc.attrs.native?.sourceImport;
  if (!recordObject(source) || !formats.has(String(source.format)) ||
      recordEntry(source, completionKey, (v): v is Completion => completion(v) && v.format === source.format)) return false;
  const before = fromEditor(editor.state.doc.toJSON());
  const after = normalizeImportedDocument(before);
  if (after === before) return false;
  const converted = new Map(after.blocks.flatMap((block, i) => block === before.blocks[i] ? [] : [[block.id, {
    block, old: before.blocks[i].runs.map(run => run[0]).join(""),
  }] as const]));
  const changes: { pos: number; old: string; node: any; block: Document["blocks"][number] }[] = [];
  editor.state.doc.forEach((node, pos) => {
    const change = converted.get(node.attrs.id);
    if (change) changes.push({ pos, old: change.old, node, block: change.block });
  });
  const selection = editor.state.selection;
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(editor.state.tr.setDocAttribute("native", {
    ...before, sourceImport: after.sourceImport, blocks: [],
  }).setMeta("addToHistory", false));
  if (!changes.length && after.project === before.project) return true;
  const tr = editor.state.tr;
  for (const change of [...changes].reverse()) {
    const paragraph = editor.schema.nodeFromJSON(toEditor({ ...after, blocks: [change.block] }).content[0]);
    tr.replaceWith(change.pos + 1, change.pos + change.node.nodeSize - 1, paragraph.content);
    tr.setNodeMarkup(change.pos, undefined, { ...change.node.attrs,
      roleKey: change.block.kind === 2 ? normalize(paragraph.textContent) : null });
  }
  tr.setDocAttribute("native", { ...after, blocks: [] });
  const position = (old: number) => {
    const change = changes.find(c => old >= c.pos + 1 && old <= c.pos + c.node.nodeSize - 1);
    return change ? tr.mapping.map(change.pos + 1, -1) + importUppercase(change.old.slice(0, old - change.pos - 1)).length : tr.mapping.map(old);
  };
  tr.setSelection(TextSelection.create(tr.doc, position(selection.anchor), position(selection.head)));
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  return true;
}
