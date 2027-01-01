import {flushDocumentControls} from './edit-leases';
import {coreReady,beforeCoreDisable} from './extensions/core';
import {initializeExtensions} from './extensions/ui';
import {initializeTypewriter} from './typewriter';
import {scriptToolsDecorations} from './script-tools/decorations';
import { initializeWritingPosition } from './writing-position';
import {initializeScriptTools} from './script-tools/tools';
import {initializeDialogDoctor} from './dialog-doctor/panel';
import { initializeDictation } from './dictation/panel';
import { dictationPlace } from './dictation/position';
import { initializeIntro } from "./intro";
import { finalizeMenuLayout } from "./toolbar-menus";
import { acousticRoleDisplay } from "./acoustic-role-display";
import { spellingDecorations, initializeSpelling } from "./spelling";
import { jumpToScene } from "./script-navigation";
import { identityPlugin } from "./session";
import { nameCasePlugin } from './name-case-plugin';
import { scriptIndex } from "./script-index";
import { roleSuggestions } from "./role-suggestions";
import { initializePageSettings } from "./page-settings";
import { initializeMenus } from "./menus";
import { initializeFileWorkflow } from "./file-workflow";
import { initializeWorkshop } from "./workshop";
import { initializeWritingWorkspace } from "./writing-workspace";
import { initializeRuntime } from "./runtime-host";
import { initializeDrive } from "./drive-workspace";
import {labHistory} from './idea-lab/view';
import {labService} from './idea-lab/service';
import {productVersion} from './product-version';
import { Editor, Extension } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { Plugin, type EditorState } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import {
  initializeWorkspace,
  persistWorkspace,
  addDocument,
  activeEntry,
  capture,
  stageReloadDraft,
  recoveryWorkspace,
  takeStartNotice,
  markWorkspaceChanged,
  refreshDocumentAvailability,
} from "./workspace";
import { cycle } from "./workflow";
import { sceneSuggestions } from "./textflow";
import { moveScene, sortable } from "./reorder";
import { interaction } from "./interaction";
import { importFile } from "./import";
import {
  kinds,
  uiKinds,
  newId,
  registeredRoles,
  next,
  tabNext,
  normalize,
  validate,
  toEditor,
  fromEditor,
} from "./model";
import "./style.css";
import "./shell-theme.css";
import { pagination } from "./pagination";
import { dualDialogue } from "./dual-dialogue/view";
import { initializeSynonyms } from "./synonyms/window";
import { initializeWritingView, writingView } from "./writing-view";
import { el, modal } from "./dialog";
import { initializeDualDialogue } from "./dual-dialogue/command";
import { refine, derived } from "./refinement";
import { isNative } from "./native-bridge";
import { insertParenthetical, continueParenthetical } from "./dialogue-commands";
import { initializeDocumentControls } from "./document-controls";
import { scriptFontsReady } from "./script-fonts";
import { ideasGuard, initializeIdeas, type Ideas } from "./ideas";
import {scriptNotePositions} from './script-notes/positions';
import {scriptNoteDecorations,initializeScriptNotes} from './script-notes/view';
import {initializeIdeaContext} from './script-notes/idea-context';
import { initializeIdeaConsultation } from './consultation/ui';
import { initializeSidePanel } from "./side-plan";
import { roleSolo, filterActive, refuseFilteredEdit } from "./role-solo";
import { screenModes } from "./screen-projection";
import { sceneFocus } from "./scene-focus";
import { paragraphStyle } from "./paragraph-layout";
import { showImportNotices } from "./import-notices";
import { initializeWorkspaceStart } from "./workspace-start";
import { focusedScene } from "./scene-focus-state";
let ideas: Ideas | undefined;
let updateRefinement: ReturnType<typeof refine> | undefined;
let refreshedState: EditorState | undefined;
/// <reference types="vite/client" />
const root = document.querySelector<HTMLDivElement>("#app")!;
root.inert = true;
root.innerHTML = `<header><strong>STROMSCRIPT <small>WEB · ${productVersion}</small></strong><nav aria-label="Menü"><details><summary>Datei</summary><button id="new">Neu</button><button id="open">Öffnen …</button><button id="save" disabled>Speichern</button></details><details><summary>Bearbeiten</summary><button id="undo">Rückgängig</button><button id="redo">Wiederholen</button><button id="bold">Fett</button><button id="italic">Kursiv</button><button id="underline">Unterstreichen</button></details><details><summary>Ansicht</summary><button id="focus">Fokusmodus · F11</button><button id="nav">Szenen · F6</button><button id="print">Drucken / PDF</button></details></nav><label>Element <select id="kind">${uiKinds
  .map((i) => `<option value="${i}">${kinds[i]}</option>`)
  .join(
    "",
  )}</select></label></header><main><div id="script-frame"><section id="paper" aria-label="Drehbuch"></section></div><aside><h2>Szenen</h2><div id="scenes"></div></aside></main><footer><span id="status" role="status">Lokale Sicherung wird geladen …</span><span id="hint"></span></footer><p class="notice">Nur in diesem Browser gespeichert · Kein Geräteabgleich · Browserdaten können verloren gehen. Regelmäßig als Datei exportieren.</p><input type="file" id="file" accept=".stromscript,.fadein,.fountain,.fdx,.txt,application/json,text/plain" hidden>`;
const status = document.querySelector("#status")!;
try {
  await scriptFontsReady();
} catch {
  status.textContent = "Originalschrift Courier Prime konnte nicht geladen werden. Schreiben ist gesperrt. Bitte Verbindung beziehungsweise vollständiges Programmpaket prüfen und erneut öffnen.";
  status.setAttribute("role", "alert");
  throw Error("Originale Courier Prime nicht verfügbar; Editor wurde nicht aktiviert.");
}
const select = document.querySelector<HTMLSelectElement>("#kind")!;
let maximumSaveTimer: ReturnType<typeof setTimeout> | undefined;
let dirty = false,
  timer: ReturnType<typeof setTimeout>,
  dismissed = false,
  suggestionIndex = 0,
  candidates: string[] = [];
const attrs = Extension.create({
  name: "screenplay",
  addProseMirrorPlugins() {
    return [nameCasePlugin(), identityPlugin()];
  },
  addGlobalAttributes() {
    return [
      { types: ["doc"], attributes: { native: { default: null, rendered: false } } },
      {
        types: ["paragraph"],
        attributes: {
          kind: {
            default: 0,
            parseHTML: (el) => Number(el.getAttribute("data-kind") ?? 0),
            renderHTML: (a) => ({ "data-kind": a.kind }),
          },
          id: { default: null },
          role: { default: null },
          roleKey: { default: null, rendered: false },
          extra: {
            default: null,
            renderHTML: (attrs) => {
              const alignment = attrs.extra?.alignment, own = paragraphStyle(attrs.kind, attrs.extra);
              if (["left", "center", "right", "justify"].includes(alignment)) own.push(`text-align:${alignment}`);
              return own.length ? { style: own.join(";") } : {};
            },
          },
        },
      },
    ];
  },
});
function type(kind: number) {
  if (!activeEntry()) return;
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor
    .chain()
    .focus()
    .updateAttributes("paragraph", { kind, role: null })
    .run();
  editor.view.dispatch(closeHistory(editor.state.tr));
  dismissed = false;
  refresh();
}
function accept() {
  const { $from } = editor.state.selection;
  const start = $from.start();
  const name = candidates[suggestionIndex];
  editor.view.dispatch(closeHistory(editor.state.tr));
  // Insert text only: parsing a string as HTML can replace the paragraph type.
  editor.view.dispatch(
    editor.state.tr.insertText(name, start, start + $from.parent.content.size),
  );
  editor.view.dispatch(closeHistory(editor.state.tr));
  dismissed = true;
  refresh();
}
function tab(backwards: boolean) {
  if (editor.view.composing) return false;
  if (!editor.state.selection.empty) return true;
  if (!backwards && editor.isFocused && candidates.length && !dismissed) {
    accept();
    return true;
  }
  const { $from, empty } = editor.state.selection;
  if (!empty) return true;
  const kind = $from.parent.attrs.kind;
  if (!backwards && kind === 3 && !$from.parent.content.size && $from.index(-1) > 0) {
    const previous = $from.node(-1).child($from.index(-1) - 1);
    if (previous.attrs.kind === 2 && previous.textContent.trim()) return insertParenthetical(editor);
  }
  if (
    $from.parent.content.size &&
    [2, 3, 4].includes(kind) &&
    (!backwards || kind === 3)
  ) {
    const nextKind = kind === 3 ? (backwards ? 2 : 6) : kind === 2 ? 4 : 3;
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor
      .chain()
      .setTextSelection($from.end())
      .splitBlock()
      .updateAttributes("paragraph", {
        kind: nextKind,
        id: newId(),
        role: null,
        extra: null,
      })
      .run();
    editor.view.dispatch(closeHistory(editor.state.tr));
  } else {
    const previous =
      $from.index(-1) > 0
        ? $from.node(-1).child($from.index(-1) - 1).attrs.kind
        : undefined;
    type(cycle(kind, previous, backwards));
  }
  refresh();
  return true;
}
/** Keep a single selection and history step even when it spans hidden takes. */
function formatVisible(name: "bold" | "italic" | "underline") {
  const { state } = editor, { doc, selection: { from, to, empty } } = state;
  if (empty || !filterActive()) return false;
  const visible = screenModes(state)!;
  const mark = state.schema.marks[name], ranges: [number, number][] = [];
  doc.forEach((node, pos, i) => {
    if (visible[i] === "hide") return;
    const start = Math.max(from, pos+1), end = Math.min(to, pos+node.nodeSize-1);
    if (start < end) ranges.push([start, end]);
  });
  if (!ranges.length) return refuseFilteredEdit();
  const remove = ranges.every(([a,b]) => {
    let marked = true;
    doc.nodesBetween(a,b,node => {
      if (node.isText && !mark.isInSet(node.marks)) marked = false;
    });
    return marked;
  });
  const tr = state.tr;
  for (const [a,b] of ranges) {
    if (remove) tr.removeMark(a,b,mark);
    else tr.addMark(a,b,mark.create());
  }
  editor.view.dispatch(tr);
  editor.view.focus();
  return true;
}

const keys = Extension.create({
  name: "writingKeys",
  priority: 1000,
  addKeyboardShortcuts() {
    return {
      "Mod-b": () => formatVisible("bold"),
      "Mod-i": () => formatVisible("italic"),
      "Mod-u": () => formatVisible("underline"),
      "Mod-Enter": () => insertParenthetical(editor),
      Enter: () => {
        if (editor.view.composing) return false;
        if (continueParenthetical(editor)) return true;
        if (filterActive()) return refuseFilteredEdit();
        if (!editor.state.selection.empty) {
          // Delete and transition atomically. Do not merge the deletion with
          // recently typed text or create a separate empty-format undo step.
          const tr = closeHistory(editor.state.tr).deleteSelection();
          const at = tr.selection.$from, kind = at.parent.attrs.kind;
          if (!at.parent.content.size) {
            tr.setNodeMarkup(at.before(), undefined, { ...at.parent.attrs, kind: next[kind], role: null });
          } else {
            const end = at.parentOffset === at.parent.content.size;
            tr.split(at.pos, 1, [{type: at.parent.type, attrs: { ...at.parent.attrs,
              kind: end ? next[kind] : kind, id: newId(), role: null, roleKey: null, extra: null }}]);
          }
          editor.view.dispatch(tr.scrollIntoView());
          editor.view.dispatch(closeHistory(editor.state.tr));
          dismissed = false;
          refresh();
          return true;
        }
        const { $from } = editor.state.selection;
        const kind = $from.parent.attrs.kind;
        const current = editor.state.selection.$from;
        if (!current.parent.content.size) {
          type(next[kind]);
          return true;
        }
        const end = current.parentOffset === current.parent.content.size;
        editor
          .chain()
          .splitBlock()
          .updateAttributes("paragraph", {
            kind: end ? next[kind] : kind,
            id: newId(),
            role: null,
            extra: null,
          })
          .run();
        dismissed = false;
        refresh();
        return true;
      },
      Tab: () => tab(false),
      "Shift-Tab": () => tab(true),
      Escape: () => {
        dismissed = true;
        refresh();
        return true;
      },
      ArrowDown: () => {
        if (candidates.length && !dismissed) {
          suggestionIndex = (suggestionIndex + 1) % candidates.length;
          refresh();
          return true;
        }
        return false;
      },
      ArrowUp: () => {
        if (candidates.length && !dismissed) {
          suggestionIndex =
            (suggestionIndex + candidates.length - 1) % candidates.length;
          refresh();
          return true;
        }
        return false;
      },
      "Ctrl-Space": () => {
        dismissed = false;
        refresh();
        return true;
      },
      ...Object.fromEntries(
        uiKinds.map((kind, i) => [
          `Mod-${(i + 1) % 10}`,
          () => {
            type(kind);
            return true;
          },
        ]),
      ),
    };
  },
});
await coreReady;
export const editor: Editor = new Editor({
  editable: false,
  element: document.querySelector("#paper")!,
  extensions: [
    StarterKit.configure({
      heading: false,
      bulletList: false,
      orderedList: false,
      listItem: false,
      blockquote: false,
      codeBlock: false,
      code: false,
      strike: false,
      horizontalRule: false,
      link: false,
    }),
    attrs,
    keys,
    derived,
    acousticRoleDisplay,
    roleSolo,
    sceneFocus,
    dualDialogue,
    scriptToolsDecorations,
    pagination,
    spellingDecorations,
    ideasGuard(() => ideas?.sync()),
    scriptNotePositions,
    scriptNoteDecorations,
    writingView,
    dictationPlace,
  ],
  content: {
    type: "doc",
    content: [{ type: "paragraph", attrs: { kind: 0, id: newId() } }],
  },
  editorProps: {
    attributes: {
      "aria-label": "Skript schreiben",
      spellcheck: "false",
      lang: "de",
    },
  },
  onUpdate() {
    if (!activeEntry()) return;
    dirty = true;
    markWorkspaceChanged();
    dismissed = false;
    suggestionIndex = 0;
    status.textContent = "Ungesicherte Änderungen";
    clearTimeout(timer);
    timer = setTimeout(() => persist(false, true), 400);
    maximumSaveTimer ??= setTimeout(() => persist(false, true), 5000);
    refreshFromState();
  },
  onSelectionUpdate() {
    dismissed = false;
    suggestionIndex = 0;
    refreshFromState();
  },
});
function persist(changed = true, automatic = false) {
  clearTimeout(timer); clearTimeout(maximumSaveTimer); maximumSaveTimer = undefined;
  if (!activeEntry()) return Promise.resolve();
  return persistWorkspace(changed, automatic).catch(() => {});
}
function refreshFromState() {
  if (refreshedState !== editor.state) refresh();
}
function refresh() {
  refreshedState = editor.state;
  if (!activeEntry()) {
    document.querySelector("#scenes")!.replaceChildren();
    document.querySelector("#scenes")!.removeAttribute("data-content");
    document.querySelector("#hint")!.textContent = "";
    const popup = document.querySelector<HTMLElement>("#suggestions");
    if (popup) popup.hidden = true;
    updateRefinement?.();
    return;
  }
  const { $from } = editor.state.selection;
  const kind = $from.parent.attrs.kind;
  const legacyOption = select.querySelector<HTMLOptionElement>("option[data-legacy]");
  if (legacyOption && Number(legacyOption.value) !== kind) legacyOption.remove();
  if (!uiKinds.includes(kind) && (!legacyOption || Number(legacyOption.value) !== kind)) {
    const option = document.createElement("option");
    option.value = String(kind);
    // Plain text from an import is ordinary Handlung, nothing outdated.
    option.textContent = kinds[kind] + (kind === 1 ? "" : " (Altbestand)");
    option.disabled = true;
    option.dataset.legacy = "true";
    select.append(option);
  }
  select.value = String(kind);
  const direction = document.querySelector<HTMLButtonElement>("#insert-direction");
  const directionUnavailable = kind !== 3 || !editor.state.selection.$from.sameParent(editor.state.selection.$to);
  if (direction && direction.disabled !== directionUnavailable) direction.disabled = directionUnavailable;
  const index = scriptIndex(editor.state.doc);
  const sceneNames = index.sceneNames;
  const before: string[] = [],
    after: string[] = [],
    inScene: string[] = [];
  const scenes = document.querySelector<HTMLElement>("#scenes")!;
  const sceneKey = index.sceneKey;
  if (scenes.dataset.content !== sceneKey) {
    const sceneScroll = scenes.scrollTop;
    scenes.replaceChildren();
    for (const scene of index.scenes) {
      const b = document.createElement("button");
      b.textContent = scene.title || "Neue Szene";
      b.dataset.dragId = scene.id;
      b.dataset.dragHandle = "";
      b.dataset.number = String(scene.number).padStart(2, "0");
      b.onclick = () => { jumpToScene(editor, scene.id); };
      scenes.append(b);
    }
    scenes.dataset.content = sceneKey;
    scenes.scrollTop = sceneScroll;
  }
  const block = $from.index(0);
  const focus = focusedScene(editor.state);
  const activeScene = focus ? index.scenes.find(scene => scene.id === focus.id) : index.scenes[(index.sceneNumber[block] ?? 0) - 1];
  const activeSceneButton = activeScene
    ? scenes.children[activeScene.number - 1]
    : undefined;
  const previousSceneButton = scenes.querySelector('[aria-current="true"]');
  if (previousSceneButton !== activeSceneButton) {
    previousSceneButton?.removeAttribute("aria-current");
    activeSceneButton?.setAttribute("aria-current", "true");
  }
  if (kind === 2) {
    for (const take of index.takes) {
      if (take.block < block) {
        before.push(take.role);
        if (take.block >= (activeScene?.index ?? 0)) inScene.push(take.role);
      } else if (take.block > block) after.push(take.role);
    }
  }
  const prefix = normalize($from.parent.textContent);
  candidates = editor.view.dom.dataset.notePlacement ? [] :
    kind === 2 &&
    !editor.view.composing &&
    editor.state.selection.empty &&
    $from.parentOffset === $from.parent.content.size
      ? roleSuggestions(prefix, inScene, [
          ...before,
          ...after,
          ...registeredRoles(),
        ])
      : kind === 0 &&
          !editor.view.composing &&
          editor.state.selection.empty &&
          $from.parentOffset === $from.parent.content.size
        ? sceneSuggestions($from.parent.textContent, sceneNames)
        : [];
  suggestionIndex = Math.min(
    suggestionIndex,
    Math.max(0, candidates.length - 1),
  );
  const hint = document.querySelector("#hint")!;
  const hintText =
    candidates.length && !dismissed
      ? `${candidates[suggestionIndex].toLocaleUpperCase("de")} · Tab übernimmt · Pfeile wählen · Esc verwirft`
      : kind === 3 ? "Strg+Enter: Spielanweisung im Dialog · Enter: nächste Rolle"
        : "Enter: nächstes Element · Tab: Elementwechsel";
  if (hint.textContent !== hintText) hint.textContent = hintText;
  let popup = document.getElementById("suggestions");
  if (!popup) {
    popup = document.createElement("div");
    popup.id = "suggestions";
    popup.role = "listbox";
    popup.setAttribute("aria-label", "Schreibvorschläge");
    document.body.append(popup);
  }
  const optionsKey = JSON.stringify(candidates);
  if (popup.dataset.options !== optionsKey) {
    popup.replaceChildren();
    for (const [i, n] of candidates.entries()) {
      const b = document.createElement("button");
      b.role = "option";
      b.setAttribute("aria-selected", String(i === suggestionIndex));
      b.textContent = n;
      b.onpointerdown = (e) => {
        e.preventDefault();
        suggestionIndex = i;
        accept();
      };
      popup.append(b);
    }
    popup.dataset.options = optionsKey;
  } else {
    [...popup.children].forEach((button, i) => {
      const selected = String(i === suggestionIndex);
      if (button.getAttribute("aria-selected") !== selected) button.setAttribute("aria-selected", selected);
    });
  }
  const hidden = dismissed || !candidates.length || !editor.isFocused;
  if (popup.hidden !== hidden) popup.hidden = hidden;
  if (!popup.hidden) {
    const coords = editor.view.coordsAtPos($from.pos);
    // Measure the actual longest label before clamping to the viewport.
    const box = popup.getBoundingClientRect();
    popup.style.left =
      Math.max(8, Math.min(coords.left, innerWidth - 8 - box.width)) + "px";
    const below = coords.bottom + 4;
    popup.style.top =
      Math.max(
        8,
        Math.min(
          below + box.height <= innerHeight - 8
            ? below
            : coords.top - 4 - box.height,
          innerHeight - 8 - box.height,
        ),
      ) + "px";
  }
  updateRefinement?.();
}
select.onchange = () => type(Number(select.value));
function bind(id: string, fn: () => void) {
  document.getElementById(id)!.onclick = () => {
    fn();
    document
      .querySelectorAll<HTMLDetailsElement>("nav details")
      .forEach((d) => (d.open = false));
  };
}
// Undo/redo act on the editor used last: script and plan never undo each other.
function globalHistory(direction:'undo'|'redo'){
  if(document.body.classList.contains('plugin-library-active')){const active=document.activeElement;if(active instanceof HTMLInputElement||active instanceof HTMLTextAreaElement){active.focus({preventScroll:true});document.execCommand(direction);}return;}
  if(labHistory(direction))return;
  if(ideas?.focusedLast()){ideas[direction]();return;}
  // This plain EditorView has no React render to wait for. A deferred Tiptap
  // focus could steal the next note/idea keystroke after the author moved on.
  editor.commands[direction]();editor.view.focus();editor.commands.scrollIntoView();
}
bind("undo", () => globalHistory('undo'));
bind("redo", () => globalHistory('redo'));
bind("bold", () => formatVisible("bold") || editor.chain().focus().toggleBold().run());
bind("italic", () => formatVisible("italic") || editor.chain().focus().toggleItalic().run());
bind("underline", () => formatVisible("underline") || editor.chain().focus().toggleUnderline().run());
bind("focus", () => document.body.classList.toggle("focus"));
bind("nav", () => document.getElementById("navigator-toggle")?.click());
bind("print", () => window.print());
bind("new", () => {
  clearTimeout(timer);
  addDocument();
  refresh();
});
bind("open", () => {
  const f = document.querySelector<HTMLInputElement>("#file")!;
  f.accept = ".stromscript,.fadein,.fountain,.fdx,.txt";
  f.click();
});
document.querySelector<HTMLInputElement>("#file")!.onchange = async (e) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const previousStatus = status.textContent;
  status.textContent = "Datei wird geöffnet …";
  try {
    const doc = await importFile(file);
    clearTimeout(timer);
    addDocument(
      doc,
      file.name.replace(/\.(stromscript|fadein|fountain|fdx|txt)$/i, ""),
    );
    refresh();
    await persist(false);
    // A saved project was already reported when it was imported.
    if (!/\.stromscript$/i.test(file.name)) showImportNotices(doc.sourceImport, file.name);
  } catch (e) {
    if (status.textContent === "Datei wird geöffnet …")
      status.textContent = previousStatus;
    alert(`Öffnen fehlgeschlagen: ${(e as Error).message}`);
  } finally {
    input.value = "";
  }
};
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
    if (document.querySelector("dialog:modal")) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    document.getElementById("new")!.click();
  }
  if (e.key === "F11") {
    e.preventDefault();
    document.body.classList.toggle("focus");
  }
  if(e.key==='F6'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();
    if(!e.repeat&&!document.querySelector('dialog:modal')){
      if(e.shiftKey)window.dispatchEvent(new Event('strom-toggle-left-sidebar'));
      else document.getElementById('nav')!.click();
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    if(document.body.classList.contains('idea-lab-active')){void labService.flush(undefined,true).then(()=>labService.tick()).catch(()=>{});return;}
    document.getElementById("save")!.click();
  }
});
window.addEventListener("beforeunload", (e) => {
  if (dirty && !isNative) {
    stageReloadDraft();
    e.preventDefault();
    e.returnValue = "";
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && dirty) void persist();
});
// Prototyp: die automatische Schreibmessung braucht den Editor in der gebauten App.
if (isNative) (window as unknown as { __strom: unknown }).__strom = { editor };
initializeDocumentControls();
updateRefinement = refine(editor, persist);
const showStartupIntro = initializeIntro();
interaction(editor, type);
const disposeSceneSort=sortable(
  document.querySelector<HTMLElement>("#scenes")!,
  "button[data-drag-id]",
  (id, before) => { if (moveScene(editor, id, before)) ideas?.markFocused('script'); },
);
editor.on("destroy",disposeSceneSort);
editor.on("focus", () => refresh());
window.addEventListener("strom-edit-resumed", event => {
  const owner = (event as CustomEvent<{id:string}>).detail?.id;
  // Native dialog removal can leave focus on the script while its browser
  // selection still points outside it. Let all close handlers finish, then
  // restore only this already-focused owner's existing ProseMirror selection.
  queueMicrotask(() => {
    if (editor.isDestroyed || activeEntry()?.id !== owner || document.activeElement !== editor.view.dom || document.querySelector("dialog:modal")) return;
    const selection = editor.view.dom.ownerDocument.getSelection();
    if (!selection?.focusNode || !editor.view.dom.contains(selection.focusNode)) editor.view.focus();
  });
});
editor.on("blur", () => {
  const p = document.getElementById("suggestions");
  if (p) p.hidden = true;
});
let workspaceReady = false;
try {
  await initializeWorkspace(editor, status);
  workspaceReady = true;
} catch (e) {
  status.textContent = "Lokale Ablage wird neu vorbereitet …";
  alert(String(e) + " Die bisherige Ablage bleibt erhalten.");
  try {
    await recoveryWorkspace();
  } catch {
    editor.setEditable(false);
    throw Error(
      "Lokale Ablage nicht verfügbar. Browser-Speicher freigeben und neu laden.",
    );
  }
}
window.addEventListener("strom-document-changed", () => {
  dismissed = false;
  suggestionIndex = 0;
  refresh();
  window.dispatchEvent(new Event("strom-layout"));
});
window.addEventListener("strom-project-changed", refresh);
window.addEventListener("strom-placement-changed", refresh);
window.addEventListener("strom-unsaved", () => {
  dirty = true;
});
window.addEventListener("strom-saved", (event) => {
  dirty = !!(event as CustomEvent).detail?.pending;
});
await initializeDrive(editor);
initializeFileWorkflow(editor);
initializePageSettings(editor);
initializeMenus();
initializeWorkspaceStart();
export const runtime = initializeRuntime(editor);
ideas = initializeIdeas(editor, runtime);
const scriptNotes=initializeScriptNotes(editor,ideas,runtime);
initializeIdeaContext(editor,ideas);
initializeIdeaConsultation(ideas);
const sidePanel = initializeSidePanel(ideas, editor);
initializeWorkshop(editor, persist, (type, host) => updateRefinement?.openReports(type, host), runtime, { ideas, returnToSide: sidePanel.returnToSide });
initializeWritingWorkspace();
initializeSpelling(editor,ideas);
finalizeMenuLayout();
initializeDualDialogue(editor);
initializeWritingView(editor);
initializeSynonyms(editor);
initializeScriptTools(editor,ideas);
initializeWritingPosition(editor);
initializeDialogDoctor(editor);
initializeDictation(editor,scriptNotes);
initializeTypewriter(editor);
initializeExtensions(editor,ideas);
beforeCoreDisable(async()=>{ flushDocumentControls(); ideas?.flush(); await persistWorkspace(false); });
updateRefinement?.();
window.addEventListener("pagehide", () => capture());
refreshDocumentAvailability();
refresh();
root.inert = false;
status.textContent = workspaceReady
  ? "Lokal bereit"
  : "Alte Ablage nicht lesbar – getrennter Wiederherstellungsbereich";
editor.view.focus();
showStartupIntro();
const startNotice = takeStartNotice();
if (startNotice) {
  const dialog = modal(startNotice.title);
  for (const text of startNotice.text) el("p", dialog, text);
}

if (import.meta.env.PROD && !isNative && "serviceWorker" in navigator)
  import("./web-update").then(({ initializeWebUpdates }) => initializeWebUpdates(import.meta.env.BASE_URL))
    .catch(() => {
      status.textContent = "Offline-Start nicht verfügbar; Datei exportieren.";
    });
