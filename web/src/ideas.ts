import {coreEnabled,watchCore} from './extensions/core';
import { Extension, type Editor } from "@tiptap/core";
import { EditorState, Plugin, PluginKey, TextSelection, type Transaction, type Command } from "@tiptap/pm/state";
import { EditorView, Decoration, DecorationSet } from "@tiptap/pm/view";
import { Fragment, Schema, Slice, type Node as PMNode } from "@tiptap/pm/model";
import { closeHistory, history, redo, undo } from "@tiptap/pm/history";
import { keymap } from "@tiptap/pm/keymap";
import { baseKeymap } from "@tiptap/pm/commands";
import { newId, type Document, type IdeaEntry } from "./model";
import { sortable } from "./reorder";
import { activeEntry, markWorkspaceChanged, registerSecondaryEditor, workspace,currentView } from "./workspace";
import { effectiveCategory, categoryLabels, placement, positionText, targetSeconds, type ForgePlan } from "./forge-plan-data";
import {knownNotes} from './script-notes/data';
import "./ideas.css";
import { ideaSelection } from './consultation/selection';
import { validateStore as validateConsultation } from './consultation/contracts';
import type { RuntimeSource, RuntimeSnapshot } from "./timeline/contracts";
import {stationLabel,stationSeconds} from './model-stations';
import {readPreferences} from './narrative-timeline/preferences';
import {modelRole} from './forge-plan-data';

/* Story Forge idea list. One paragraph is one entry with a stable, invisible
   UUID. The list is project data of the active script document (project.ideas):
   never script text, never PDF/Fountain/production output. It is a small
   ProseMirror editor (the script's own editing technology) with its own undo
   history; both views show this one editor. */

const ideasMeta = "stromscriptIdeas";
const estimateKey = new PluginKey<number | null>("ideasPlanningEstimate");
type StationProjection={custom:ReturnType<typeof readPreferences>['custom']|undefined;seconds:number|null;filter:string;modelId:string;libraryId?:string};
const stationKey=new PluginKey<StationProjection|undefined>('ideasModelStations');
type Entries = IdeaEntry[] | undefined;
/** The idea list and its planning settings (project.forgePlan) travel together:
 * both are owned by this editor and its own undo history. */
interface Stored { ideas: Entries; plan: ForgePlan | undefined; consultation?: unknown }
const nativeStored = (doc: PMNode): Stored => {
  const project = (doc.attrs.native as Document | null)?.project;
  return { ideas: project?.ideas, plan: project?.forgePlan as ForgePlan | undefined, consultation: project?.ideaConsultation };
};
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const sameStored = (a: Stored, b: Stored) => same(a.ideas, b.ideas) && same(a.plan, b.plan) && (a.consultation===b.consultation||JSON.stringify(a.consultation)===JSON.stringify(b.consultation));

const blockTags = ["p", "li", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "dt", "dd"];
function clipboardAttributes(dom: HTMLElement) {
  let extra: Record<string, unknown> | null = null;
  try {
    const value = JSON.parse(dom.getAttribute("data-idea-extra") ?? "null");
    if (value && typeof value === "object" && !Array.isArray(value)) extra = value;
  } catch { /* Foreign HTML without valid entry metadata remains ordinary text. */ }
  return { id: dom.getAttribute("data-idea-id"), extra, clipboardCopy: dom.getAttribute("data-idea-copy") === "true" };
}
export const ideasSchema = new Schema({
  nodes: {
    doc: { content: "idea+", attrs: { plan: { default: null }, consultation: { default: undefined } } },
    idea: {
      content: "inline*",
      attrs: { id: { default: null }, extra: { default: null }, clipboardCopy: { default: false } },
      parseDOM: [
        { tag: "div[data-idea-id]", contentElement: ".idea-text", getAttrs: dom => clipboardAttributes(dom as HTMLElement) },
        ...blockTags.map(tag => ({ tag })),
        { tag: "pre", preserveWhitespace: "full" as const },
      ],
      toDOM: node => ["div", { class: "idea", ...(node.attrs.extra ? { "data-idea-extra": JSON.stringify(node.attrs.extra) } : {}), ...(node.attrs.clipboardCopy ? { "data-idea-copy": "true" } : {}), ...(node.attrs.id ? { "data-idea-id": node.attrs.id, "data-drag-id": node.attrs.id } : {}) },
        ["span", { class: "idea-handle", "data-idea-handle": "", contenteditable: "false", "aria-hidden": "true", title: "Ziehen zum Verschieben" }],
        ["div", { class: "idea-text" }, 0]],
    },
    text: { group: "inline" },
    hardBreak: { inline: true, group: "inline", selectable: false, parseDOM: [{ tag: "br" }], toDOM: () => ["br"] },
  },
});

function entryText(node: PMNode) {
  let text = "";
  node.forEach(child => { text += child.type.name === "hardBreak" ? "\n" : child.text ?? ""; });
  return text;
}
/** Editor document → stored entries. A single empty entry is no list at all. */
export function serializeIdeas(doc: PMNode,keepEmpty=false): Entries {
  const entries: IdeaEntry[] = [];
  doc.forEach(node => entries.push({ ...(node.attrs.extra ?? {}), id: node.attrs.id ?? newId(), text: entryText(node) }));
  return entries.length===1&&!entries[0].text&&!keepEmpty&&Object.keys(entries[0]).every(k=>k==='id'||k==='text')?undefined:entries;
}
/** Planning settings of the editor document (project.forgePlan). */
export function serializePlan(doc: PMNode): ForgePlan | undefined {
  const plan = doc.attrs.plan as ForgePlan | null;
  return plan && Object.keys(plan).length ? plan : undefined;
}
function ideasContent(entries: Entries, plan?: ForgePlan, consultation?: unknown) {
  const list = entries?.length ? entries : [{ id: newId(), text: "" }];
  return {
    type: "doc",
    attrs: { plan: plan ?? null, consultation },
    content: list.map(({ id, text, ...extra }) => ({
      type: "idea",
      attrs: { id, extra: Object.keys(extra).length ? extra : null },
      content: text.split("\n").flatMap((part, i) => [
        ...(i ? [{ type: "hardBreak" }] : []),
        ...(part ? [{ type: "text", text: part }] : []),
      ]),
    })),
  };
}

/** Whole entries selected from the start of one to the end of another. */
function wholeEntries(state: EditorState) {
  const { $from, $to, empty } = state.selection;
  if (empty || $from.depth !== 1 || $to.depth !== 1 || $from.parentOffset !== 0 || $to.parentOffset !== $to.parent.content.size) return undefined;
  return { from: $from.before(1), to: $to.after(1), first: $from.index(0), last: $to.index(0) };
}

/** Move the entries touched by the selection by one position. */
function moveSelected(state: EditorState, dispatch: ((tr: Transaction) => void) | undefined, direction: -1 | 1) {
  const { $from, $to, anchor, head } = state.selection;
  const doc = state.doc;
  let first = $from.index(0), last = $to.index(0);
  if (last > first && $to.parentOffset === 0 && !state.selection.empty) last--;
  const neighbour = direction < 0 ? first - 1 : last + 1;
  if (neighbour < 0 || neighbour >= doc.childCount) return true;
  if (!dispatch) return true;
  let start = 0;
  for (let i = 0; i < Math.min(first, neighbour); i++) start += doc.child(i).nodeSize;
  const nodes: PMNode[] = [];
  for (let i = Math.min(first, neighbour); i <= Math.max(last, neighbour); i++) nodes.push(doc.child(i));
  const end = start + nodes.reduce((n, node) => n + node.nodeSize, 0);
  const moving = direction < 0 ? nodes.slice(1) : nodes.slice(0, -1);
  const other = direction < 0 ? nodes[0] : nodes.at(-1)!;
  const ordered = direction < 0 ? [...moving, other] : [other, ...moving];
  const shift = direction < 0 ? -other.nodeSize : other.nodeSize;
  const tr = closeHistory(state.tr).replaceWith(start, end, Fragment.from(ordered));
  tr.setSelection(TextSelection.create(tr.doc, anchor + shift, head + shift)).scrollIntoView();
  tr.setMeta("ideasMove", true);
  dispatch(tr);
  return true;
}

/** Move one entry (pointer drag) before another entry or to the end. */
export function moveIdea(view: EditorView, id: string, before?: string) {
  if (!view.editable || id === before) return false;
  const positions: { id: string; from: number; node: PMNode }[] = [];
  view.state.doc.forEach((node, from) => positions.push({ id: node.attrs.id, from, node }));
  const source = positions.find(p => p.id === id), target = before ? positions.find(p => p.id === before) : undefined;
  if (!source || (before && !target)) return false;
  const index = positions.indexOf(source);
  if ((target && positions.indexOf(target) === index + 1) || (!before && index === positions.length - 1)) return false;
  const { state } = view;
  const inside = state.selection.from > source.from && state.selection.to < source.from + source.node.nodeSize;
  const tr = closeHistory(state.tr).delete(source.from, source.from + source.node.nodeSize);
  const destination = target ? tr.mapping.map(target.from, -1) : tr.doc.content.size;
  tr.insert(destination, source.node);
  if (inside) tr.setSelection(TextSelection.create(tr.doc, destination + (state.selection.anchor - source.from), destination + (state.selection.head - source.from)));
  view.dispatch(tr.scrollIntoView());
  view.dispatch(closeHistory(view.state.tr));
  return true;
}

/** Delete in an emptied thought removes that thought; it never pulls the next
 * thought's text into it (which would hand over the emptied one's plan data). */
const deleteEmpty: Command = (state, dispatch) => {
  const { $head, empty } = state.selection;
  if (!empty || $head.depth !== 1 || $head.parent.content.size || $head.index(0) >= state.doc.childCount - 1) return false;
  if (dispatch) {
    const tr = state.tr.delete($head.before(1), $head.after(1));
    dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min($head.before(1) + 1, tr.doc.content.size)))).scrollIntoView());
  }
  return true;
};
const lineBreak: Command = (state, dispatch) => {
  dispatch?.(state.tr.replaceSelectionWith(ideasSchema.nodes.hardBreak.create()).scrollIntoView());
  return true;
};
/** In the short view, collapsed entries must not swallow caret movement: at the
 * edge of an entry, Up/Down (with Shift: extend) go to the neighbouring entry,
 * which then opens. The full view keeps the browser's natural line movement. */
function vertical(dir: -1 | 1, extend: boolean): Command {
  return (state, dispatch, view) => {
    if (!view || !view.dom.closest(".ideas.short") || !view.endOfTextblock(dir < 0 ? "up" : "down")) return false;
    const index = state.selection.$head.index(0) + dir;
    if (index < 0 || index >= state.doc.childCount) return false;
    let pos = 0;
    for (let i = 0; i < index; i++) pos += state.doc.child(i).nodeSize;
    const target = dir > 0 ? pos + 1 : pos + state.doc.child(index).nodeSize - 1;
    dispatch?.(state.tr.setSelection(TextSelection.create(state.doc, extend ? state.selection.anchor : target, target)).scrollIntoView());
    return true;
  };
}
function behaviour() {
  let cutRange: { from: number; to: number } | undefined;
  let copying = true;
  return new Plugin({
    key: new PluginKey("ideasBehaviour"),
    /** Unique UUID per entry. Existing, untouched entries keep theirs; pasted
     * copies and split remainders get new ones; moved/cut entries keep theirs. */
    appendTransaction(transactions, _old, state) {
      let tr: Transaction | undefined;
      const cut = transactions.find(t => t.getMeta("uiEvent") === "cut");
      if (cut && cutRange && state.doc.childCount > 1) {
        // Cutting whole entries removes the entries, not only their text.
        const $at = state.doc.resolve(Math.min(cut.mapping.map(cutRange.from, -1) + 1, state.doc.content.size));
        const index = $at.index(0), node = state.doc.maybeChild(index);
        if (node && !node.content.size) {
          let pos = 0;
          for (let i = 0; i < index; i++) pos += state.doc.child(i).nodeSize;
          tr = state.tr.delete(pos, pos + node.nodeSize);
          tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(pos + 1, tr.doc.content.size))));
        }
      }
      cutRange = undefined;
      if (!transactions.some(t => t.docChanged) && !tr) return null;
      const doc = tr?.doc ?? state.doc;
      const changed = new Set<number>();
      for (const t of [...transactions, ...(tr ? [tr] : [])])
        for (const map of t.mapping.maps) map.forEach((_a, _b, from, to) => {
          const size = doc.content.size;
          doc.nodesBetween(Math.max(0, Math.min(from, size)), Math.max(0, Math.min(to, size)), (_node, pos) => { changed.add(pos); return false; });
        });
      const unchanged = new Set<string>();
      doc.forEach((node, pos) => { if (!changed.has(pos) && node.attrs.id) unchanged.add(node.attrs.id); });
      const seen = new Set<string>();
      doc.forEach((node, pos) => {
        let id = node.attrs.id as string | null;
        let extra = node.attrs.extra as Record<string, unknown> | null;
        if (!id || seen.has(id) || (changed.has(pos) && unchanged.has(id))) {
          // A split remainder or a second paste of the same cut is a new thought:
          // it does not inherit the planned position or model function.
          if (id && extra && ("plan" in extra || "modelRole" in extra)) {
            const { plan: _plan, modelRole: _role, ...rest } = extra;
            extra = Object.keys(rest).length ? rest : null;
          }
          id = newId();
        }
        seen.add(id);
        if (id !== node.attrs.id || node.attrs.clipboardCopy || extra !== node.attrs.extra) {
          tr ??= state.tr;
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, id, extra, clipboardCopy: false });
        }
      });
      return tr ?? null;
    },
    props: {
      decorations(state) {
        const decorations: Decoration[] = [];
        const index = state.selection.$head.index(0);
        const target = targetSeconds(state.doc.attrs.plan);
        state.doc.forEach((node, offset, i) => {
          const attrs: Record<string, string> = {};
          if (i === index) attrs.class = "current";
          // Quiet planning hints: position and optional category, never text.
          const at = placement(node.attrs.extra), kind = effectiveCategory(node.attrs.extra, entryText(node));
          const meta = [kind.category ? `${categoryLabels[kind.category]}${kind.suggested ? " (Vorschlag)" : ""}` : "", at === null ? "" : `Geplant ${positionText(at, target, estimateKey.getState(state) ?? null)}`].filter(Boolean);
          if (at !== null) attrs["data-placed"] = "true";
          if (kind.category) attrs["data-category"] = kind.category;
          if (meta.length) attrs["data-meta"] = meta.join(" · ");
          if(meta.length)attrs['data-side-meta']=[kind.category?categoryLabels[kind.category]:'',at===null?'':'Geplant '+positionText(at,target,estimateKey.getState(state)??null)].filter(Boolean).join(' · ');
          if(kind.category)attrs['data-category-label']=categoryLabels[kind.category];
          if(at!==null)attrs['data-plan-label']='Geplant '+positionText(at,target,estimateKey.getState(state)??null);
          const projection=stationKey.getState(state),label=projection&&stationLabel(node.attrs.extra,projection.custom,projection.seconds,projection.libraryId);
          if(label){attrs['data-station-label']=label.text;attrs['data-station-key']=label.key;}
          // Thoughts of other stations step back but stay in place and editable (B48).
          if(projection&&node.content.size&&projection.filter!=='all'&&(projection.filter==='unassigned'?!!label:projection.filter==='other'?!(label&&(!label.station||modelRole(node.attrs.extra)?.model!==projection.modelId)):label?.key!==projection.filter))attrs['data-station-other']='true';
          if (state.doc.childCount === 1 && !node.content.size) attrs["data-placeholder"] = "Ersten Gedanken schreiben …";
          if (Object.keys(attrs).length) decorations.push(Decoration.node(offset, offset + node.nodeSize, attrs));
        });
        return DecorationSet.create(state.doc, decorations);
      },
      handleDOMEvents: {
        mousedown(_view, event) {
          if ((event.target as Element).closest?.("[data-idea-handle]")) { event.preventDefault(); return true; }
          return false;
        },
        copy() { copying = true; return false; },
        cut(view) {
          copying = false;
          const whole = wholeEntries(view.state);
          cutRange = whole ? { from: whole.from, to: whole.to } : undefined;
          return false;
        },
      },
      /** Whole copied entries are inserted as entries next to the cursor entry,
       * never merged into its text. Anything else is ordinary text pasting. */
      handlePaste(view, _event, slice) {
        const first = slice.content.firstChild;
        if (slice.openStart || slice.openEnd || !first || first.type !== ideasSchema.nodes.idea) return false;
        // The clipboard carries copy intent across projects and process restarts.
        // Every paste of a copy receives fresh IDs, even without a collision in
        // the destination. Cuts retain their IDs; the duplicate guard still
        // protects repeated pastes into the same document.
        const nodes: PMNode[] = [];
        slice.content.forEach(node => nodes.push(node.type.create({ ...node.attrs,
          id: node.attrs.clipboardCopy ? newId() : node.attrs.id, clipboardCopy: false }, node.content, node.marks)));
        const content = Fragment.from(nodes);
        const tr = view.state.tr;
        if (!tr.selection.empty) tr.deleteSelection();
        const $pos = tr.selection.$from, entry = $pos.parent;
        let at: number;
        if (!entry.content.size) { at = $pos.before(1); tr.replaceWith(at, $pos.after(1), content); }
        else {
          if ($pos.parentOffset === entry.content.size) at = $pos.after(1);
          else if ($pos.parentOffset === 0) at = $pos.before(1);
          else { tr.split($pos.pos); at = $pos.pos + 1; }
          tr.insert(at, content);
        }
        const end = at + content.size;
        tr.setSelection(TextSelection.near(tr.doc.resolve(end - 1), -1)).scrollIntoView().setMeta("uiEvent", "paste");
        view.dispatch(tr);
        return true;
      },
      /** Copying whole entries copies the entries, not only their text. */
      transformCopied(slice, view) {
        const whole = wholeEntries(view.state);
        if (!whole) { copying = true; return slice; }
        const nodes: PMNode[] = [];
        view.state.doc.slice(whole.from, whole.to).content.forEach(node =>
          nodes.push(node.type.create({ ...node.attrs, clipboardCopy: copying }, node.content, node.marks)));
        copying = true;
        return new Slice(Fragment.from(nodes), 0, 0);
      },
    },
  });
}
const plugins = [
  new Plugin({key:stationKey,state:{init:()=>undefined,apply:(tr,before)=>tr.getMeta(stationKey)??before}}),
  new Plugin({ key: estimateKey, state: { init: () => null, apply: (tr, before) => tr.getMeta(estimateKey) === undefined ? before : tr.getMeta(estimateKey) } }),
  history(),
  keymap({
    "Mod-z": undo, "Shift-Mod-z": redo, "Mod-y": redo,
    "Shift-Enter": lineBreak, "Mod-Enter": lineBreak, Delete: deleteEmpty,
    "Alt-ArrowUp": (state, dispatch) => moveSelected(state, dispatch, -1),
    "Alt-ArrowDown": (state, dispatch) => moveSelected(state, dispatch, 1),
    ArrowUp: vertical(-1, false), ArrowDown: vertical(1, false),
    "Shift-ArrowUp": vertical(-1, true), "Shift-ArrowDown": vertical(1, true),
  }),
  keymap(baseKeymap),
  behaviour(),
];

interface Host { area: HTMLElement; scroller: HTMLElement; short: boolean }

/** Script editor extension: ideas are changed only by the idea editor. Script
 * undo/redo of an older metadata snapshot must not take back idea edits, and
 * external document replacement (file, Drive, recovery) is followed. */
export function ideasGuard(changed: () => void) {
  return Extension.create({
    name: "ideasGuard",
    addProseMirrorPlugins() {
      return [new Plugin({
        appendTransaction(transactions, old, state) {
          if (transactions.some(t => t.getMeta(ideasMeta))) return null;
          const before = nativeStored(old.doc), after = nativeStored(state.doc);
          if (sameStored(before, after)) return null;
          const native = state.doc.attrs.native as Document | null;
          if (!native) return null;
          const project = { ...native.project };
          if (before.ideas) project.ideas = before.ideas; else delete project.ideas;
          if (before.plan) project.forgePlan = before.plan; else delete project.forgePlan;
          if (before.consultation !== undefined) project.ideaConsultation = before.consultation; else delete project.ideaConsultation;
          return state.tr.setDocAttribute("native", { ...native, project })
            .setMeta("addToHistory", false).setMeta(ideasMeta, true);
        },
        view() {
          return { update(view, previous) {
            if (view.state.doc.attrs.native !== previous.doc.attrs.native) changed();
          } };
        },
      })];
    },
  });
}

export function initializeIdeas(script: Editor, runtime?: RuntimeSource) {
  const selection=ideaSelection();
  const root = document.createElement("div");
  root.className = "ideas";
  const element = document.createElement("div");
  root.append(element);
  const next = document.createElement("button");
  next.type = "button"; next.className = "ideas-next"; next.textContent = "Nächsten Gedanken schreiben …";
  root.append(next);
  const empty = document.createElement("p");
  empty.className = "ideas-unavailable"; empty.textContent = "Kein Dokument geöffnet.";
  root.append(empty);
  let pending = false, timer: ReturnType<typeof setTimeout> | undefined, enabled = false;
  let owner: string | undefined, written: Stored = { ideas: undefined, plan: undefined };
  let dragOwner:string|undefined;
  root.addEventListener('pointerdown',event=>{if((event.target as Element).closest('[data-idea-handle]'))dragOwner=owner;},true);
  const listeners = new Set<() => void>();
  const notify = () => { for (const listener of listeners) listener(); };
  let lastFocus: "script" | "ideas" = "script";
  const states = new Map<string, { state: EditorState; written: Stored }>();
  const fresh = (stored: Stored) => EditorState.create({ schema: ideasSchema, plugins:[...plugins,selection.plugin],
    doc: ideasSchema.nodeFromJSON(ideasContent(stored.ideas, stored.plan,stored.consultation)) });
  const updateNext = () => {
    const last = view.state.doc.lastChild;
    next.hidden = !enabled || !last || !last.content.size;
    empty.hidden = !!activeEntry();
  };
  const view: EditorView = new EditorView(element, {
    state: fresh({ ideas: undefined, plan: undefined }),
    editable: () => enabled,
    attributes: { class: "ideas-doc", "aria-label": "Ideenpool", spellcheck: "false", lang: "de" },
    dispatchTransaction(tr) {
      view.updateState(view.state.apply(tr));
      updateNext();
      selection.changed();
      notify();
      if (!tr.docChanged || !activeEntry()) return;
      pending = true;
      markWorkspaceChanged();
      clearTimeout(timer);
      timer = setTimeout(flush, 300);
    },
  });
  function flush(force=false) {
    clearTimeout(timer); timer = undefined;
    if (!pending&&!force) return;
    pending = false;
    const entry = activeEntry();
    const native = script.state.doc.attrs.native as Document | null;
    if (!entry || entry.id !== owner || !native) return;
    const keepEmpty=knownNotes(native.project?.scriptNotes)?.items.some(note=>note.ideaId===view.state.doc.firstChild?.attrs.id)??false;
    const next: Stored = { ideas: serializeIdeas(view.state.doc,keepEmpty), plan: serializePlan(view.state.doc), consultation:view.state.doc.attrs.consultation };
    if (sameStored(next, nativeStored(script.state.doc))) { written = nativeStored(script.state.doc); return; }
    const project = { ...native.project };
    if (next.ideas) project.ideas = next.ideas; else delete project.ideas;
    if (next.plan) project.forgePlan = next.plan; else delete project.forgePlan;
    if (next.consultation !== undefined) project.ideaConsultation = next.consultation; else delete project.ideaConsultation;
    written = next;
    script.view.dispatch(script.state.tr.setDocAttribute("native", { ...native, project })
      .setMeta("addToHistory", false).setMeta(ideasMeta, true));
  }
  /** Follow the active document; keep each document's own idea history. */
  function sync() {
    const entry = activeEntry();
    const stored = nativeStored(script.state.doc);
    if (entry?.id === owner) {
      if (entry && !pending && !sameStored(stored, written)) view.updateState(fresh(stored));
      if (!pending) written = stored;
    } else {
      clearTimeout(timer); timer = undefined; pending = false;
      if (owner) states.set(owner, { state: view.state, written });
      for (const id of states.keys()) if (!workspace.documents[id]) states.delete(id);
      owner = entry?.id;
      const cached = entry ? states.get(entry.id) : undefined;
      view.updateState(cached && sameStored(cached.written, stored) ? cached.state : fresh(stored));
      written = stored;
    }
    if (enabled !== !!entry) { enabled = !!entry; view.setProps({}); }
    updateNext();
    selection.sync(owner);
    notify();
  }
  // Switching between script and plan always starts a new undo step.
  view.dom.addEventListener("focus", () => { lastFocus = "ideas"; view.dispatch(closeHistory(view.state.tr)); });
  view.dom.addEventListener("blur", () => flush());
  script.on("focus", () => { lastFocus = "script"; });
  registerSecondaryEditor({ flush, pending: id => pending && id === owner });
  next.onclick = () => {
    const last = view.state.doc.lastChild!;
    const end = view.state.doc.content.size;
    if (last.content.size) {
      const tr = closeHistory(view.state.tr).insert(end, ideasSchema.nodes.idea.create({ id: newId() }));
      tr.setSelection(TextSelection.create(tr.doc, end + 1)).scrollIntoView();
      view.dispatch(tr);
    } else view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, end - 1)));
    view.focus();
  };
  const hosts = new Map<string, Host>();
  const sorted = new Map<HTMLElement,()=>void>();
  script.on("destroy",()=>{for(const dispose of sorted.values())dispose();sorted.clear();});
  let shown: string | undefined;
  function mount(where: "side" | "forge", area: HTMLElement, scroller: HTMLElement, focus = false) {
    let host = hosts.get(where);
    if (!host || host.area !== area) {
      let short = where === "side";
      try { const saved = localStorage.getItem(`stromscript-ideas-short-${where}`); if (saved !== null) short = saved === "true"; } catch { /* device preference only */ }
      host = { area, scroller, short };
      hosts.set(where, host);
    }
    if (!sorted.has(scroller)) {
      sorted.set(scroller,sortable(scroller, ".idea[data-drag-id]", (id, before) => {if(owner&&dragOwner===owner)moveIdea(view,id,before);}, "[data-idea-handle]", {
        over: (x, y) => { hoveredDrop=undefined;if(!owner||dragOwner!==owner)return false;for(const target of dropTargets)if(target.over(x,y)&&!hoveredDrop)hoveredDrop=target;return !!hoveredDrop; },
        drop: (id, x, y) => !!owner&&dragOwner===owner&&!!hoveredDrop?.drop(id, x, y),
      }));
    }
    shown = where;
    selection.host(where === "forge" && coreEnabled("assistants"));
    // A list filter belongs to the large planning view only; every mount starts unfiltered.
    delete root.dataset.placedFilter; delete root.dataset.categoryFilter;
    stationFilter='all';refreshStations();
    root.classList.toggle("short", host.short);
    root.dataset.view = where;
    if (root.parentElement !== area) area.append(root);
    updateNext();
    requestAnimationFrame(() => {
      if (shown !== where || !root.isConnected) return;
      if (focus && enabled) view.focus();
      const { node } = view.domAtPos(view.state.selection.head);
      const target = (node instanceof Element ? node : node.parentElement)?.closest(".idea");
      target?.scrollIntoView({ block: "nearest" });
    });
  }
  function setShort(where: "side" | "forge", value: boolean) {
    const host = hosts.get(where);
    if (!host) return;
    host.short = value;
    try { localStorage.setItem(`stromscript-ideas-short-${where}`, String(value)); } catch { /* device preference only */ }
    if (shown === where) root.classList.toggle("short", value);
  }
  type DropTarget={over(x:number,y:number):boolean;drop(id:string,x:number,y:number):boolean};
  const dropTargets=new Set<DropTarget>();let hoveredDrop:DropTarget|undefined;
  const find = (id: string) => {
    let found: { node: PMNode; pos: number } | undefined;
    view.state.doc.forEach((node, pos) => { if (!found && node.attrs.id === id) found = { node, pos }; });
    return found;
  };
  /** One planning change = one undo step in the idea history; never script undo. */
  function update(id: string, patch: Record<string, unknown>,planPatch?:Record<string,unknown>) {
    const hit = find(id);
    if (!hit || !enabled) return false;
    const extra: Record<string, unknown> = { ...(hit.node.attrs.extra ?? {}) };
    for (const [key, value] of Object.entries(patch)) { if (value === undefined) delete extra[key]; else extra[key] = value; }
    const plan=planPatch?{...(view.state.doc.attrs.plan??{}),...planPatch}:undefined;
    if (same(extra, hit.node.attrs.extra ?? {})&&(!plan||same(plan,view.state.doc.attrs.plan??{}))) return false;
    lastFocus = "ideas";
    let tr=closeHistory(view.state.tr).setNodeMarkup(hit.pos, undefined, { ...hit.node.attrs, extra: Object.keys(extra).length ? extra : null });if(plan)tr=tr.setDocAttribute('plan',plan);view.dispatch(tr);
    view.dispatch(closeHistory(view.state.tr));
    return true;
  }
  function setPlan(patch: Record<string, unknown>) {
    if (!enabled) return false;
    const plan: Record<string, unknown> = { ...(view.state.doc.attrs.plan ?? {}) };
    for (const [key, value] of Object.entries(patch)) { if (value === undefined) delete plan[key]; else plan[key] = value; }
    if (same(plan, view.state.doc.attrs.plan ?? {})) return false;
    lastFocus = "ideas";
    view.dispatch(closeHistory(view.state.tr).setDocAttribute("plan", Object.keys(plan).length ? plan : null));
    view.dispatch(closeHistory(view.state.tr));
    return true;
  }
  /** Put the caret into an entry (it opens in the short view) and show it. */
  function reveal(id: string, focus = true) {
    const hit = find(id);
    if (!hit) return false;
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, hit.pos + 1 + hit.node.content.size)));
    if (focus && enabled) view.focus();
    requestAnimationFrame(() => (view.nodeDOM(hit.pos) as HTMLElement | null)?.scrollIntoView?.({ block: "nearest" }));
    return true;
  }
  window.addEventListener("strom-document-changed", sync);
  window.addEventListener("strom-document-replaced", () => { pending = false; clearTimeout(timer); });
  sync();
  watchCore(()=>selection.host(shown === "forge" && coreEnabled("assistants")));
  selection.mount(root,view,(action,ideaId)=>window.dispatchEvent(new CustomEvent('strom-idea-consultation',{detail:{owner:activeEntry()?.id,action,ideaId}})));
  selection.sync(owner);
  // Share the existing revision-bound result. This projection never changes
  // thought data/history or starts a second timing engine. A hidden list does
  // not keep the optional runtime worker alive just for its planning labels.
  let visible = false,projectedVisible=false, releaseRuntime: (() => void) | undefined;
  let stationFilter='all';
  function refreshStations(){
    const raw=currentView().narrativeTimeline,prefs=readPreferences(raw),snapshot=runtime?.getSnapshot();
    const context:StationProjection={custom:raw?.custom?prefs.custom:undefined,modelId:prefs.modelId,seconds:stationSeconds(prefs,view.state.doc.attrs.plan,snapshot?.documentId===owner?snapshot:undefined),filter:stationFilter,libraryId:currentView().narrativeLibraryId};
    if(JSON.stringify(stationKey.getState(view.state))!==JSON.stringify(context))view.dispatch(view.state.tr.setMeta(stationKey,context).setMeta('addToHistory',false));
  }
  const refreshEstimate = (snapshot: RuntimeSnapshot | undefined) => {
    const estimate = snapshot?.status === "ready" && snapshot.documentId === owner && owner === activeEntry()?.id &&
      Number.isFinite(snapshot.analysis.total.estimate) && snapshot.analysis.total.estimate > 0 ? snapshot.analysis.total.estimate : null;
    if ((estimateKey.getState(view.state) ?? null) !== estimate)
      view.dispatch(view.state.tr.setMeta(estimateKey, estimate).setMeta("addToHistory", false));
    refreshStations();
  };
  const useRuntime = () => {
    let placed = false;
    let assigned=false;view.state.doc.forEach(node => { if (placement(node.attrs.extra) !== null) placed = true;if(modelRole(node.attrs.extra))assigned=true; });
    const needed = (visible||projectedVisible) && enabled && (targetSeconds(view.state.doc.attrs.plan) === null && placed || assigned&&readPreferences(currentView().narrativeTimeline).basis.kind==='estimate');
    if (needed && !releaseRuntime && runtime) {
      releaseRuntime = () => {}; // acquire may synchronously publish a cached result
      releaseRuntime = runtime.acquire();
    } else if (!needed && releaseRuntime) {
      const release = releaseRuntime; releaseRuntime = undefined; release();
    }
    refreshEstimate(runtime?.getSnapshot());
  };
  const unsubscribeRuntime = runtime?.subscribe(refreshEstimate);
  listeners.add(useRuntime);
  window.addEventListener('strom-narrative-model',useRuntime);
  refreshStations();
  const visibility = new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting) && !root.closest("[hidden],[inert]"); useRuntime(); });
  visibility.observe(root);
  script.on("destroy", () => { visibility.disconnect(); listeners.delete(useRuntime); unsubscribeRuntime?.(); releaseRuntime?.();window.removeEventListener('strom-narrative-model',useRuntime); });
  return {
    view, mount, sync, flush, setShort, update, setPlan, reveal, selection,
    park(){flush();shown=undefined;selection.host(false);root.remove();lastFocus="script";},
    filterStation(filter:string){stationFilter=filter;refreshStations();},
    projectedVisible(value:boolean){if(value!==projectedVisible){projectedVisible=value;useRuntime();}},
    stationLabel(extra:Record<string,unknown>|null){const p=stationKey.getState(view.state);return p?stationLabel(extra,p.custom,p.seconds,p.libraryId):undefined;},
    /** The script-note editor writes the SAME idea, never a text copy. */
    editText(id:string,text:string){
      const hit=find(id);if(!enabled||!hit||entryText(hit.node)===text)return false;
      if(text.length>1000000)throw Error('Die Skriptnotiz ist zu lang.');
      const content=text.replace(/\r\n?/g,'\n').split('\n').flatMap((line,index)=>[
        ...(index?[ideasSchema.nodes.hardBreak.create()]:[]),...(line?[ideasSchema.text(line)]:[]),
      ]);
      lastFocus='ideas';view.dispatch(view.state.tr.replaceWith(hit.pos+1,hit.pos+hit.node.nodeSize-1,content));return true;
    },
    createIdea(text='',extra:Record<string,unknown>={}){
      if(!enabled)return undefined;
      const id=newId(),doc=ideasSchema.nodeFromJSON(ideasContent([{...extra,id,text}]));
      let tr=closeHistory(view.state.tr);
      if(view.state.doc.childCount===1&&!view.state.doc.firstChild!.content.size&&!serializeIdeas(view.state.doc)?.length)
        tr=tr.replaceWith(0,view.state.doc.content.size,doc.content);
      else tr=tr.insert(view.state.doc.content.size,doc.content);
      lastFocus='ideas';view.dispatch(tr);view.dispatch(closeHistory(view.state.tr));flush();return id;
    },
    /** Takes one idea out again, as its own step of the idea history. */
    discardIdea(id:string){
      if(!enabled)return;
      let at=-1;view.state.doc.forEach((node,pos)=>{if(node.attrs.id===id)at=pos;});if(at<0)return;
      const node=view.state.doc.nodeAt(at)!,tr=closeHistory(view.state.tr);
      if(view.state.doc.childCount===1)tr.delete(at+1,at+1+node.content.size).setNodeMarkup(at,undefined,{...node.attrs,extra:null});else tr.delete(at,at+node.nodeSize);
      lastFocus='ideas';view.dispatch(tr);view.dispatch(closeHistory(view.state.tr));flush();
    },
    consultationData:()=>view.state.doc.attrs.consultation as unknown,
    projectId:()=>{const id=(script.state.doc.attrs.native as Document|undefined)?.documentId;return typeof id==='string'?id:activeEntry()?.id??'';},
    /** One idea-history transaction changes text/metadata and receipts together. */
    commitConsultation(data:unknown,entries?:IdeaEntry[]){
      if(!enabled||activeEntry()?.id!==owner)throw Error('Das Dokument wurde inzwischen gewechselt.');
      validateConsultation(data);
      const state=view.state,tr=closeHistory(state.tr);
      if(entries){
        const doc=ideasSchema.nodeFromJSON(ideasContent(entries,serializePlan(state.doc),data));
        const locate=(pos:number)=>{const at=state.doc.resolve(pos),id=at.depth?at.parent.attrs.id:undefined;let result=1;doc.forEach((node,start)=>{if(node.attrs.id===id)result=start+1+Math.min(at.parentOffset,node.content.size);});return result;};
        tr.replaceWith(0,state.doc.content.size,doc.content).setSelection(TextSelection.create(tr.doc,locate(state.selection.anchor),locate(state.selection.head)));
      }
      tr.setDocAttribute('consultation',data);lastFocus='ideas';view.dispatch(tr);view.dispatch(closeHistory(view.state.tr));
    },
    enabled: () => enabled,
    entries: () => { const list: { id: string; text: string; extra: Record<string, unknown> | null }[] = [];
      view.state.doc.forEach(node => { if (node.attrs.id) list.push({ id: node.attrs.id, text: entryText(node), extra: node.attrs.extra }); }); return list; },
    plan: () => (view.state.doc.attrs.plan ?? {}) as ForgePlan,
    estimateSeconds: () => estimateKey.getState(view.state) ?? null,
    currentId: () => view.state.doc.maybeChild(view.state.selection.$head.index(0))?.attrs.id as string | undefined,
    onChange(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    setDropTarget(target:DropTarget){dropTargets.add(target);return()=>{dropTargets.delete(target);if(hoveredDrop===target)hoveredDrop=undefined;};},
    /** Device-only list filter of the large view; the current entry always stays visible. */
    setFilter(filter: { placed?: "all" | "placed" | "open"; category?: string }) {
      root.dataset.placedFilter = filter.placed ?? "all"; root.dataset.categoryFilter = filter.category ?? "all";
    },
    markFocused: (target: "ideas"|"script"="ideas") => { lastFocus = target; view.dispatch(closeHistory(view.state.tr)); },
    shortView: (where: "side" | "forge") => hosts.get(where)?.short ?? where === "side",
    // The common model also owns placed-note history while its list UI is parked.
    focusedLast: () => lastFocus === "ideas",
    undo: () => { if(view.dom.isConnected&&!root.closest("[hidden],[inert]"))view.focus(); undo(view.state, view.dispatch); },
    /** Planning controls outside the list: same idea history, focus stays put. */
    history: (direction: "undo" | "redo") => { lastFocus = "ideas"; return (direction === "undo" ? undo : redo)(view.state, view.dispatch); },
    redo: () => { if(view.dom.isConnected&&!root.closest("[hidden],[inert]"))view.focus(); redo(view.state, view.dispatch); },
  };
}

export type Ideas = ReturnType<typeof initializeIdeas>;

/** Same visible on/off mark as the short view of the idea list. */
export function switchMark() {
  const mark = document.createElement("span");
  mark.className = "switch"; mark.setAttribute("aria-hidden", "true");
  return mark;
}

/** Short-view toggle shown above a list host. */
export function shortToggle(ideas: Ideas, view: "side" | "forge", parent: HTMLElement) {
  const toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "ideas-short-toggle";
  toggle.innerHTML = '<span class="switch" aria-hidden="true"></span><span>Kurzansicht</span>';
  const render = () => toggle.setAttribute("aria-pressed", String(ideas.shortView(view)));
  toggle.onpointerdown = event => { if (event.button === 0) event.preventDefault(); };
  toggle.onclick = () => { ideas.setShort(view, !ideas.shortView(view)); render(); };
  parent.append(toggle);
  render();
  return { toggle, render };
}
