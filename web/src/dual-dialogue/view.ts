import { Extension, type Editor } from "@tiptap/core";
import type { Fragment, Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { kinds, newId } from "../model";
import { screenModes, screenProjectionKey } from "../screen-projection";
import { dualPairs, takeEnd, type DualPair } from "./pairs";
import "./dual.css";

const pairCache = new WeakMap<Fragment, DualPair[]>();
export function documentPairs(doc: PMNode) {
  let pairs = pairCache.get(doc.content);
  if (!pairs) {
    pairs = dualPairs(doc.childCount, i => doc.child(i).attrs.kind, i => doc.child(i).attrs.extra?.dual);
    pairCache.set(doc.content, pairs);
  }
  return pairs;
}
const none: DualPair[] = [];
/** Only two completely visible takes stand side by side. With Solo, Mute or a
 * cue line the remaining take uses its regular width again. */
export function shownPairs(state: EditorState) {
  const pairs = documentPairs(state.doc);
  if (!pairs.length) return none;
  const modes = screenModes(state);
  if (!modes) return pairs;
  return pairs.filter(pair => modes.slice(pair.start, pair.end).every(mode => mode === "show"));
}
/** A script note between the two takes is shown right above the pair. */
export function outsidePair(state: EditorState, position: number) {
  const pairs = shownPairs(state);
  if (!pairs.length) return position;
  const starts = positions(state.doc);
  for (const pair of pairs) if (position > starts[pair.start] && position < starts[pair.end]) return starts[pair.start];
  return position;
}
const positionCache = new WeakMap<Fragment, number[]>();
function positions(doc: PMNode) {
  let list = positionCache.get(doc.content);
  if (!list) { list = []; doc.forEach((_node, pos) => list!.push(pos)); list.push(doc.content.size); positionCache.set(doc.content, list); }
  return list;
}
const decorationCache = new WeakMap<Fragment, { key: string; set: DecorationSet }>();
function spacer(name: string, id: string) {
  const el = document.createElement("span");
  el.className = name; el.dataset.dualId = id; el.contentEditable = "false"; el.setAttribute("aria-hidden", "true");
  return el;
}
function decorations(state: EditorState) {
  const pairs = shownPairs(state);
  if (!pairs.length) return DecorationSet.empty;
  const key = screenProjectionKey(state), old = decorationCache.get(state.doc.content);
  if (old?.key === key) return old.set;
  const starts = positions(state.doc), list: Decoration[] = [];
  for (const pair of pairs) {
    const id = String(state.doc.child(pair.start).attrs.id);
    for (let i = pair.start; i < pair.end; i++)
      list.push(Decoration.node(starts[i], starts[i + 1], { "data-dual": i < pair.second ? "1" : "2" }));
    list.push(Decoration.widget(starts[pair.second], () => spacer("dual-pull", id), { side: -20000, key: "dual-pull-" + id, ignoreSelection: true }),
      Decoration.widget(starts[pair.end], () => spacer("dual-rest", id), { side: -20000, key: "dual-rest-" + id, ignoreSelection: true }));
  }
  const set = DecorationSet.create(state.doc, list);
  decorationCache.set(state.doc.content, { key, set });
  return set;
}
const size = (el: Element, property: "height" | "marginTop") => parseFloat(getComputedStyle(el)[property]) || 0;
/** Height from the top of one role to the end of its take, page gaps included. */
function extent(role: Element, end: Element) {
  let total = size(role, "height");
  for (let el = role.nextElementSibling; el && el !== end; el = el.nextElementSibling) total += size(el, "marginTop") + size(el, "height");
  return total;
}
/** Paragraphs stay flat siblings. The second column is moved up beside the
 * first one; the remainder keeps the following paragraph below the longer one.
 * Widget styles are view state and never reach the document. */
class Columns {
  private observer = new ResizeObserver(() => this.align());
  private seen = new Set<Element>();
  private nodes: PMNode[] = [];
  private paged = () => { if (this.seen.size) this.align(); };
  private main = document.querySelector("main");
  constructor(private view: EditorView) {
    // Page gaps between the paragraphs of a very long pair are not observed.
    this.main?.addEventListener("strom-pagination", this.paged);
    this.refresh();
  }
  refresh() {
    const { doc } = this.view.state, pairs = shownPairs(this.view.state), elements = new Set<Element>(), nodes: PMNode[] = [];
    if (!pairs.length && !this.seen.size) return;
    if (pairs.length) {
      const starts = positions(doc);
      for (const pair of pairs) for (let i = pair.start; i < pair.end; i++) {
        const el = this.view.nodeDOM(starts[i]);
        if (el instanceof Element) elements.add(el);
        nodes.push(doc.child(i));
      }
    }
    // Typing elsewhere leaves both columns as they are.
    const unchanged = nodes.length === this.nodes.length && nodes.every((node, i) => node === this.nodes[i]) &&
      elements.size === this.seen.size && [...elements].every(el => this.seen.has(el));
    this.nodes = nodes;
    if (unchanged) return;
    for (const el of this.seen) if (!elements.has(el)) this.observer.unobserve(el);
    for (const el of elements) if (!this.seen.has(el)) this.observer.observe(el);
    this.seen = elements;
    if (pairs.length) this.align();
  }
  align() {
    for (const pull of this.view.dom.querySelectorAll<HTMLElement>(":scope > .dual-pull")) {
      const rest = this.view.dom.querySelector<HTMLElement>(`:scope > .dual-rest[data-dual-id="${CSS.escape(pull.dataset.dualId!)}"]`);
      let first: Element | null = pull.previousElementSibling, second: Element | null = pull.nextElementSibling;
      while (first && first.getAttribute("data-kind") !== "2") first = first.previousElementSibling;
      while (second && second.getAttribute("data-kind") !== "2") second = second.nextElementSibling;
      if (!first || !second || !rest) continue;
      const left = extent(first, pull), right = extent(second, rest);
      const up = -(left + size(second, "marginTop")) + "px", down = Math.max(0, left - right) + "px";
      if (pull.style.marginTop !== up) pull.style.marginTop = up;
      if (rest.style.height !== down) rest.style.height = down;
    }
  }
  destroy() { this.observer.disconnect(); this.seen.clear(); this.main?.removeEventListener("strom-pagination", this.paged); }
}
export const dualDialogue = Extension.create({
  name: "dualDialogue",
  addProseMirrorPlugins() {
    return [new Plugin({
      key: new PluginKey("dualDialogue"),
      props: { decorations },
      view(view) {
        const columns = new Columns(view);
        return {
          update() { columns.refresh(); },
          destroy() { columns.destroy(); },
        };
      },
    })];
  },
});

/** The take around a position: any place in its role, direction or dialogue. */
function takeAt(doc: PMNode, index: number) {
  let role = index;
  while (role >= 0 && [3, 4].includes(doc.child(role).attrs.kind)) role--;
  return role >= 0 && doc.child(role).attrs.kind === 2 ? role : -1;
}
export function dualAtCursor(state: EditorState) {
  const index = state.selection.$from.index(0);
  return documentPairs(state.doc).find(pair => index >= pair.start && index < pair.end);
}
export type DualResult = { done: "joined" | "separated" } | { hint: string };
/** One command joins this take with the next one, or separates its pair again. */
export function toggleDualDialogue(editor: Editor): DualResult {
  const { state } = editor, { doc } = state, starts = positions(doc);
  if (!editor.isEditable) return { hint: "Zuerst ein Skript öffnen." };
  const mark = (tr: EditorState["tr"], index: number, dual: unknown) => {
    const node = doc.child(index), extra = { ...node.attrs.extra };
    if (dual) extra.dual = dual; else delete extra.dual;
    tr.setNodeMarkup(starts[index], undefined, { ...node.attrs, extra });
  };
  const commit = (tr: EditorState["tr"]) => {
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.view.dispatch(tr);
    editor.view.dispatch(closeHistory(editor.state.tr));
  };
  const existing = dualAtCursor(state);
  if (existing) {
    const tr = state.tr;
    mark(tr, existing.start, undefined); mark(tr, existing.second, undefined);
    commit(tr);
    return { done: "separated" };
  }
  const role = takeAt(doc, state.selection.$from.index(0));
  if (role < 0) return { hint: "Setze den Cursor in den ersten der beiden Takes, in die Rolle oder den Dialog." };
  const at = (index: number) => index < doc.childCount ? doc.child(index).attrs.kind as number : undefined;
  const second = takeEnd(at, role);
  if (at(second) !== 2) {
    // Say what is in the way; the author often overlooks a single line.
    let next = second; while (next < doc.childCount && at(next) !== 2 && at(next) !== 0) next++;
    if (at(next) !== 2) return { hint: "In dieser Szene folgt nach diesem Take kein weiterer. Dual Dialog braucht zwei Takes direkt hintereinander." };
    const between = [...new Set(Array.from({ length: next - second }, (_, i) => doc.child(second + i).textContent.trim() ? kinds[at(second + i)!] : "Leerzeile"))];
    return { hint: `Zwischen diesem Take und dem nächsten steht noch etwas: ${between.join(", ")}. Dual Dialog braucht zwei Takes direkt hintereinander.` };
  }
  if (documentPairs(doc).some(pair => pair.start === second)) return { hint: "Der nächste Take steht schon in einem Dual Dialog." };
  const modes = screenModes(state);
  if (modes && modes.slice(role, takeEnd(at, second)).some(mode => mode !== "show"))
    return { hint: "Einer der beiden Takes ist ausgeblendet. Zeige zuerst wieder alle Rollen." };
  const pair = newId(), tr = state.tr;
  mark(tr, role, { pair, column: 1 }); mark(tr, second, { pair, column: 2 });
  commit(tr);
  return { done: "joined" };
}
