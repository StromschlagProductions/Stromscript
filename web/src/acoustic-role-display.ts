import { Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { AcousticNames, acousticKind, roleVocabulary, type NameRange } from "./acoustic-role-names";
import { scriptIndex } from "./script-index";

const owners = new WeakMap<PMNode, AcousticNames>();
const rendered = new WeakMap<PMNode, DecorationSet>();
function remember(doc: PMNode, names: AcousticNames, set: DecorationSet, deferred = false) {
  owners.set(doc, names); rendered.set(doc, set); return { names, set, deferred };
}
const matches = new WeakMap<AcousticNames, WeakMap<PMNode, NameRange[]>>();
function vocabulary(doc: PMNode) {
  return new AcousticNames(roleVocabulary(doc.attrs.native?.project,
    scriptIndex(doc).blocks.filter(block => block.node.attrs.kind === 2).map(block => block.text)));
}
function ranges(names: AcousticNames, node: PMNode) {
  let cache = matches.get(names);
  if (!cache) { cache = new WeakMap(); matches.set(names, cache); }
  let found = cache.get(node);
  if (!found) { found = names.ranges(node.textBetween(0, node.content.size, "", "\u2028")); cache.set(node, found); }
  return found;
}
/** Only this paragraph's changed display ranges invalidate its measured layout. */
export function acousticLayoutKey(doc: PMNode, node: PMNode, pos: number) {
  if (!acousticKind(node.attrs.kind)) return "";
  const set = rendered.get(doc);
  if (set) return set.find(pos + 1, pos + node.nodeSize - 1).map(range => `${range.from - pos - 1}:${range.to - pos - 1}`).join(",");
  let names = owners.get(doc);
  if (!names) { names = vocabulary(doc); owners.set(doc, names); }
  return ranges(names, node).map(range => `${range.from}:${range.to}`).join(",");
}
function affected(doc: PMNode, from: number, to: number, positions: Set<number>) {
  from = Math.max(0, Math.min(from, doc.content.size));
  to = Math.max(from, Math.min(to, doc.content.size));
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name === "paragraph") { positions.add(pos); return false; }
  });
  const resolved = doc.resolve(from);
  if (resolved.depth) positions.add(resolved.before(1));
  else if (doc.nodeAt(from)?.type.name === "paragraph") positions.add(from);
}
function changed(tr: Transaction) {
  const before = new Set<number>(), after = new Set<number>();
  tr.mapping.maps.forEach((map, i) => map.forEach((a, b, c, d) => {
    const back = tr.mapping.slice(0, i).invert(), forward = tr.mapping.slice(i + 1);
    affected(tr.before, back.map(a, -1), back.map(b, 1), before);
    affected(tr.doc, forward.map(c, -1), forward.map(d, 1), after);
  }));
  return { before, after };
}
function decorations(node: PMNode, pos: number, names: AcousticNames) {
  return acousticKind(node.attrs.kind) ? ranges(names, node).map(range =>
    Decoration.inline(pos + 1 + range.from, pos + 1 + range.to, { class: "acoustic-role-name" })) : [];
}
function all(doc: PMNode, names: AcousticNames) {
  const result: Decoration[] = [];
  doc.forEach((node, pos) => result.push(...decorations(node, pos, names)));
  return DecorationSet.create(doc, result);
}
type Display = { names: AcousticNames; set: DecorationSet; deferred: boolean };
const key = new PluginKey<Display>("acousticRoleNames");
export const acousticDisplayChanged = (before: import("@tiptap/pm/state").EditorState, after: import("@tiptap/pm/state").EditorState) =>
  key.getState(before)?.set !== key.getState(after)?.set;
export const acousticRoleDisplay = Extension.create({
  name: "acousticRoleNames",
  addProseMirrorPlugins() {
    let composing = false, pending = false, frame = 0, destroyed = false;
    const refresh = (view: EditorView) => {
      if (frame || destroyed || !pending || composing) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (destroyed || !pending) return;
        if (view.composing || composing) { refresh(view); return; }
        pending = false;
        view.dispatch(view.state.tr.setMeta(key, true).setMeta("addToHistory", false));
      });
    };
    return [new Plugin<Display>({
      key,
      state: {
        init: (_, state) => {
          const names = vocabulary(state.doc);
          return remember(state.doc, names, all(state.doc, names));
        },
        apply(tr, old, previous) {
          if (!tr.docChanged && !tr.getMeta(key)) return old;
          if (composing) {
            pending = true;
            return remember(tr.doc, old.names, old.set.map(tr.mapping, tr.doc), true);
          }
          const changes = changed(tr);
          const native = tr.doc.attrs.native?.project, beforeNative = previous.doc.attrs.native?.project;
          const roleChange = native?.roles !== beforeNative?.roles || native?.roleExtensions !== beforeNative?.roleExtensions ||
            [...changes.before].some(pos => previous.doc.nodeAt(pos)?.attrs.kind === 2) ||
            [...changes.after].some(pos => tr.doc.nodeAt(pos)?.attrs.kind === 2);
          let names = old.names;
          if (roleChange || tr.getMeta(key)) {
            const next = vocabulary(tr.doc);
            if (next.signature !== old.names.signature) names = next;
          }
          owners.set(tr.doc, names);
          if (names !== old.names || tr.getMeta(key) || old.deferred) return remember(tr.doc, names, all(tr.doc, names));
          let set = old.set.map(tr.mapping, tr.doc);
          for (const pos of changes.after) {
            const node = tr.doc.nodeAt(pos);
            if (!node || node.type.name !== "paragraph") continue;
            set = set.remove(set.find(pos, pos + node.nodeSize));
            set = set.add(tr.doc, decorations(node, pos, names));
          }
          return remember(tr.doc, names, set);
        },
      },
      props: {
        decorations: state => key.getState(state)?.set,
        handleDOMEvents: {
          compositionstart: () => { composing = true; return false; },
          compositionend: view => { composing = false; refresh(view); return false; },
        },
      },
      view: view => {
        // Workspace activation recreates plugin views while retaining the plugin.
        destroyed = false; composing = false; pending = !!key.getState(view.state)?.deferred; frame = 0;
        refresh(view);
        return { update: view => { if (!composing) refresh(view); }, destroy: () => { destroyed = true; cancelAnimationFrame(frame); frame = 0; } };
      },
    })];
  },
});
