import { Extension, type Editor } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { takeEnd } from "../dual-dialogue/pairs";
import "./writing-view.css";

/* I15: two independent device settings for undisturbed writing. View only:
 * text, sheets, PDF and runtime never read them. */
type Option = "center" | "dim";
const keys: Record<Option, string> = { center: "stromscript-writing-center", dim: "stromscript-writing-dim" };
const active: Record<Option, boolean> = { center: read("center"), dim: read("dim") };
function read(option: Option) { try { return localStorage.getItem(keys[option]) === "true"; } catch { return false; } }
const show = () => { for (const option of ["center", "dim"] as const) document.body.toggleAttribute(`data-writing-${option}`, active[option]); };

const settingsKey = new PluginKey<number>("writingView");
/** Whole takes stay bright; every other paragraph stands for itself. */
function bright(state: EditorState) {
  if (!active.dim) return DecorationSet.empty;
  const { doc, selection } = state, at = (index: number) => index < doc.childCount ? doc.child(index).attrs.kind as number : undefined;
  let first = selection.$from.index(0), last = selection.$to.index(0);
  if (first >= doc.childCount) return DecorationSet.empty;
  let role = first; while (role > 0 && [3, 4].includes(at(role)!)) role--;
  if (at(role) === 2) first = role;
  if ([2, 3, 4].includes(at(last)!)) last = takeEnd(at, last) - 1;
  const list: Decoration[] = [];
  let pos = selection.$from.depth ? selection.$from.before(1) : 0;
  for (let i = selection.$from.index(0); i > first; i--) pos -= doc.child(i - 1).nodeSize;
  for (let i = first; i <= Math.min(last, doc.childCount - 1); i++) {
    const size = doc.child(i).nodeSize;
    list.push(Decoration.node(pos, pos + size, { class: "writing-here" }));
    pos += size;
  }
  return DecorationSet.create(doc, list);
}
/** The author keeps the writing line in the middle of the window. */
export const centersWriting = () => active.center;
let center: (() => void) | undefined;
function centering(view: EditorView) {
  const main = document.querySelector<HTMLElement>("main")!;
  // Only writing and keyboard steps move the page. Wheel, touch and a click
  // leave it where the author put it.
  let follow = false;
  const move = () => {
    if (!active.center || !follow || !view.hasFocus() || view.composing || document.body.dataset.workspace === "empty") return;
    const caret = view.coordsAtPos(view.state.selection.head), frame = main.getBoundingClientRect();
    const by = (caret.top + caret.bottom) / 2 - (frame.top + frame.height / 2);
    if (Math.abs(by) > 1) main.scrollTop += by;
  };
  const writing = (event: KeyboardEvent) => { if (!["Control", "Shift", "Alt", "Meta"].includes(event.key)) follow = true; };
  const browsing = () => { follow = false; };
  view.dom.addEventListener("keydown", writing);
  main.addEventListener("pointerdown", browsing);
  main.addEventListener("wheel", browsing, { passive: true });
  main.addEventListener("touchmove", browsing, { passive: true });
  main.addEventListener("strom-pagination", move);
  center = () => { follow = true; move(); };
  return {
    update(_view: EditorView, previous: EditorState) {
      if (view.state.doc !== previous.doc || !view.state.selection.eq(previous.selection)) move();
    },
    destroy() {
      center = undefined;
      view.dom.removeEventListener("keydown", writing);
      main.removeEventListener("pointerdown", browsing);
      main.removeEventListener("wheel", browsing);
      main.removeEventListener("touchmove", browsing);
      main.removeEventListener("strom-pagination", move);
    },
  };
}
export const writingView = Extension.create({
  name: "writingView",
  addProseMirrorPlugins() {
    return [new Plugin({
      key: settingsKey,
      state: { init: () => 0, apply: (tr, value: number) => tr.getMeta(settingsKey) ? value + 1 : value },
      props: { decorations: bright },
      view: centering,
    })];
  },
});
/** Two switches next to the focus mode; both start switched off. */
export function initializeWritingView(editor: Editor) {
  const labels: Record<Option, string> = { center: "Schreibzeile in der Mitte", dim: "Rest abdunkeln" };
  let before = document.getElementById("focus")!;
  for (const option of ["center", "dim"] as const) {
    const button = document.createElement("button");
    button.id = "writing-" + option; button.type = "button"; button.textContent = labels[option];
    const state = () => button.setAttribute("aria-pressed", String(active[option]));
    button.onclick = () => {
      active[option] = !active[option];
      try { localStorage.setItem(keys[option], String(active[option])); } catch { /* applies to this session */ }
      show(); state();
      editor.view.dispatch(editor.state.tr.setMeta(settingsKey, true).setMeta("addToHistory", false));
      editor.view.focus();
      if (option === "center" && active.center) center?.();
    };
    before.after(button); before = button; state();
  }
  show();
}
