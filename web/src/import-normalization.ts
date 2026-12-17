import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { TextSelection } from "@tiptap/pm/state";
import { fromEditor, toEditor, normalize, type Document, type Run } from "./model";

const formats = new Set(["fadein", "fdx", "fountain", "txt", "html"]);
export const importUppercase = (text: string) => text.toLocaleUpperCase("de");

/** Read-only projection. Identities are never inferred from the converted label.
 * Native author documents without known import provenance are not rewritten. */
export function normalizeImportedDocument(document: Document): Document {
  const source = document.sourceImport as Record<string, unknown> | undefined;
  if (!source || !formats.has(String(source.format))) return document;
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
  if (!originals.length && !Object.keys(originalNames).length) return document;
  return { ...document, blocks,
    ...(Object.keys(originalNames).length ? { project: { ...document.project, roles } } : {}),
    // Keep originals also after workspace reload (Undo itself is session-local).
    // Never replace an already present/unknown provenance field.
    sourceImport: { ...source, ...(!Object.hasOwn(source, "stromscriptUppercaseV1") ? {
      stromscriptUppercaseV1: { blocks: originals, roleNames: originalNames },
    } : {}) },
  };
}

export function importedDocument(document: Document, format: string, text?: string) {
  return normalizeImportedDocument({ ...document, sourceImport: {
    ...(document.sourceImport as object ?? {}), format, ...(text === undefined ? {} : { text }),
  } });
}

/** One synchronous, undoable correction on the just-installed owner state.
 * No timer, async response, save target or cross-document lookup. */
export function normalizeInstalledImport(editor: Editor): boolean {
  const source = editor.state.doc.attrs.native?.sourceImport;
  if (!source || !formats.has(String(source.format))) return false;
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
