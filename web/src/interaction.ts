import {appendExtensionContext} from './extensions/surfaces';
import { screenModes } from "./screen-projection";
import { presentDialog } from "./window-frame";
import { attachSpellingContext } from "./spelling";
import { insertParenthetical } from "./dialogue-commands";
import { refreshFloatingMenus } from "./menus";
import { claimContextMenu } from "./context-menu";
import { operationIntent, acceptsIntent, activeEntry } from "./workspace";
import type { Editor } from "@tiptap/core";
import { Fragment, Slice } from "@tiptap/pm/model";
import { closeHistory } from "@tiptap/pm/history";
import {
  fromEditor,
  newId,
  validate,
  kinds,
  uiKinds,
  registeredRoles,
  normalize,
  type Document,
} from "./model";
import { htmlDocument, nativeHTML } from "./import";
import { textDocument } from "./textflow";
import { dualMark } from "./dual-dialogue/pairs";
import { dualAtCursor } from "./dual-dialogue/view";
import { openSynonyms, synonymTarget } from "./synonyms/window";
import { runDualDialogue } from "./dual-dialogue/command";
import { parseFountain, exportFountain, looksLikeFountain } from "./fountain";
const mime = "application/x-stromscript-v1";
export function selectedDocument(editor: Editor): Document {
  const { doc, selection: { from, to, $from } } = editor.state;
  const visible = screenModes(editor.state);
  const first = $from.index(0);
  const content = doc.cut(from, to).toJSON().content ?? [];
  const d = fromEditor({ content: visible
    ? content.filter((_: unknown, i: number) => visible[first+i] !== "hide")
    : content });
  return { format: "stromscript", version: 2, blocks: d.blocks };
}
function known(editor: Editor) {
  return [
    ...registeredRoles(),
    ...fromEditor(editor.getJSON())
      .blocks.filter((b) => b.kind === 2)
      .map((b) => b.runs.map((r) => r[0]).join("")),
  ];
}
export function insertDocument(editor: Editor, d: Document) {
  if (!editor.isEditable) return;
  // A native copy may carry an authoritative UUID already known by this
  // owner. Keep it; a name collision is not a reason to remap the copy.
  const ownerRoles = new Set(Object.keys(editor.state.doc.attrs.native?.project?.roles ?? {}));
  editor.state.doc.forEach(node => { if (node.attrs.kind === 2 && node.attrs.role) ownerRoles.add(node.attrs.role); });
  const nodes = d.blocks.map((b) =>
    editor.schema.node(
      "paragraph",
      { kind: b.kind, id: newId(),
        role: b.kind === 2 && b.role && ownerRoles.has(b.role) ? b.role : null,
        roleKey: b.kind === 2 && b.role && ownerRoles.has(b.role) ? normalize(b.runs.map(r => r[0]).join("")) : null,
        ...(b.kind === 2 && dualMark(b.dual) ? { extra: { dual: dualMark(b.dual) } } : {}) },
      b.runs.flatMap((r) =>
        r[0].split("\u2028").flatMap((t, i) => {
          const marks = [
            ...(r[1] ? [editor.schema.marks.bold.create()] : []),
            ...(r[2] ? [editor.schema.marks.italic.create()] : []),
            ...(r[3] ? [editor.schema.marks.underline.create()] : []),
          ];
          return [
            ...(i
              ? [editor.schema.node("hardBreak", null, undefined, marks)]
              : []),
            ...(t ? [editor.schema.text(t, marks)] : []),
          ];
        }),
      ),
    ),
  );
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(
    editor.state.tr
      .replaceSelection(new Slice(Fragment.from(nodes), 0, 0))
      .scrollIntoView(),
  );
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.focus();
}
export function pasteData(
  editor: Editor,
  text: string,
  html = "",
  native = "",
  mode: "smart" | "fountain" | "current" = "smart",
) {
  const current = editor.state.selection.$from.parent.attrs.kind;
  if (mode === "current") {
    const tr = editor.state.tr;
    let first = true;
    for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
      if (!first)
        tr.split(tr.selection.from, 1, [
          {
            type: editor.schema.nodes.paragraph,
            attrs: { kind: current, id: newId(), role: null },
          },
        ]);
      tr.insertText(line);
      first = false;
    }
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.view.dispatch(tr.scrollIntoView());
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.view.focus();
    return;
  }
  let doc: Document | undefined;
  if (mode === "fountain") doc = parseFountain(text);
  if (!doc && native) {
    try {
      doc = validate(JSON.parse(native));
    } catch {
      /* visible fallback */
    }
  }
  if (!doc && html) {
    const result = htmlDocument(html, current, known(editor));
    doc =
      !result.structured && looksLikeFountain(text)
        ? parseFountain(text)
        : result.doc;
  }
  if (!doc) {
    const fountain = looksLikeFountain(text);
    doc = fountain
      ? parseFountain(text)
      : textDocument(text, current, known(editor)).doc;
  }
  insertDocument(editor, doc);
}
export function interaction(editor: Editor, change: (k: number) => void) {
  const dom = editor.view.dom;
  const copy = (e: ClipboardEvent, cut = false) => {
    if((e.target as Element).closest?.('.script-note'))return;
    if (editor.state.selection.empty) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const d = selectedDocument(editor);
    if (!d.blocks.length) return;
    e.clipboardData?.setData(mime, JSON.stringify(d));
    e.clipboardData?.setData(
      "text/plain",
      d.blocks.map((b) => b.runs.map((r) => r[0]).join("")).join("\n"),
    );
    e.clipboardData?.setData("text/html", nativeHTML(d));
    if (cut) editor.chain().focus().deleteSelection().run();
  };
  dom.addEventListener("copy", (e) => copy(e), true);
  dom.addEventListener("cut", (e) => copy(e, true), true);
  dom.addEventListener(
    "paste",
    (e) => {
      if((e.target as Element).closest?.('.script-note'))return;
      if (!e.clipboardData) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      pasteData(
        editor,
        e.clipboardData.getData("text/plain"),
        e.clipboardData.getData("text/html"),
        e.clipboardData.getData(mime),
      );
    },
    true,
  );
  function changedTarget(intent: ReturnType<typeof operationIntent>) {
    if (acceptsIntent(intent)) return false;
    const notice = document.createElement("p");
    notice.role = "alert";
    notice.className = "operation-notice";
    notice.textContent = "Zwischenablage abgebrochen: Dokument oder Auswahl wurde geändert. Bitte erneut ausführen.";
    document.body.append(notice);
    setTimeout(() => notice.remove(), 6000);
    return true;
  }
  function fallback(mode: "smart" | "fountain" | "current", intent = operationIntent()) {
    const dialog = document.createElement("dialog");
    dialog.className = "clipboard-dialog";
    dialog.innerHTML =
      '<form method="dialog"><h2>Text einfügen</h2><p>Hier mit Strg+V einfügen und übernehmen.</p><textarea aria-label="Text zum Einfügen" rows="12"></textarea><div><button value="cancel">Abbrechen</button><button value="paste">Einfügen</button></div></form>';
    document.body.append(dialog);
    dialog.addEventListener("close", () => {
      if (dialog.returnValue === "paste" && !changedTarget(intent))
        pasteData(
          editor,
          dialog.querySelector("textarea")!.value,
          "",
          "",
          mode,
        );
      dialog.remove();
    });
    presentDialog(dialog, {title:dialog.getAttribute("aria-label") ?? dialog.querySelector("h2")?.textContent ?? "Text kopieren"});
    dialog.querySelector("textarea")!.focus();
  }
  async function paste(mode: "smart" | "fountain" | "current" = "smart") {
    const intent = operationIntent();
    if (!intent) return;
    try {
      if (mode === "smart" && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        let text = "",
          html = "";
        for (const item of items) {
          if (item.types.includes("text/plain"))
            text = await (await item.getType("text/plain")).text();
          if (item.types.includes("text/html"))
            html = await (await item.getType("text/html")).text();
        }
        if (!changedTarget(intent)) pasteData(editor, text, html);
      } else {
        const text = await navigator.clipboard.readText();
        if (!changedTarget(intent)) pasteData(editor, text, "", "", mode);
      }
    } catch {
      if (!changedTarget(intent)) fallback(mode, intent);
    }
  }
  async function copySelection(fountain = false, cut = false) {
    if (editor.state.selection.empty) return;
    const intent = operationIntent();
    const d = selectedDocument(editor);
    if (!d.blocks.length) return;
    const text = fountain
        ? exportFountain(d)
        : d.blocks.map((b) => b.runs.map((r) => r[0]).join("")).join("\n");
    try {
      if (!fountain && navigator.clipboard.write && window.ClipboardItem)
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": new Blob([text], { type: "text/plain" }),
            "text/html": new Blob([nativeHTML(d)], { type: "text/html" }),
          }),
        ]);
      else await navigator.clipboard.writeText(text);
      if (cut && !changedTarget(intent)) editor.chain().focus().deleteSelection().run();
    } catch {
      const dialog = document.createElement("dialog");
      dialog.className = "clipboard-dialog";
      const p = document.createElement("p");
      p.textContent = "Text markieren und mit Strg+C kopieren.";
      const area = document.createElement("textarea");
      area.value = text;
      area.rows = 12;
      const close = document.createElement("button");
      close.textContent = "Schließen";
      close.onclick = () => dialog.close();
      dialog.append(p, area, close);
      document.body.append(dialog);
      dialog.onclose = () => dialog.remove();
      presentDialog(dialog, {title:dialog.getAttribute("aria-label") ?? dialog.querySelector("h2")?.textContent ?? "Text kopieren"});
      area.select();
    }
  }
  const button = (label: string, action: () => void, id?: string) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.type = "button";
    b.role = "menuitem";
    if (id) b.id = id;
    b.onclick = action;
    return b;
  };
  function showSubmenu(d: HTMLDetailsElement) {
    d.open = true;
    refreshFloatingMenus();
  }
  const fountainMenu = () => {
    const d = document.createElement("details");
    d.className = "submenu";
    d.innerHTML =
      '<summary>Fountain</summary><div class="submenu-items" role="menu"></div>';
    const box = d.lastElementChild!;
    box.append(
      button(
        "Als Fountain kopieren · Strg+Umschalt+C",
        () => void copySelection(true),
      ),
      button(
        "Als Fountain einfügen · Strg+Umschalt+V",
        () => void paste("fountain"),
      ),
    );
    d.onpointerenter = () => showSubmenu(d);
    return d;
  };
  const editMenu = document
    .querySelectorAll("nav > details")[1]
    .querySelector(".menu-items")!;
  editMenu.prepend(
    button(
      "Ausschneiden · Strg+X",
      () => void copySelection(false, true),
      "cut",
    ),
    button("Kopieren · Strg+C", () => void copySelection(), "copy"),
    button("Einfügen · Strg+V", () => void paste(), "paste"),
    button(
      "Im aktuellen Format einfügen · Strg+Alt+V",
      () => void paste("current"),
      "paste-current",
    ),
    fountainMenu(),
  );
  let context: HTMLElement | undefined;
  let contextResize: ResizeObserver | undefined;
  const close = () => {
    document
      .querySelectorAll<HTMLDetailsElement>("nav details")
      .forEach((d) => (d.open = false));
    contextResize?.disconnect();
    contextResize = undefined;
    context?.remove();
    context = undefined;
    refreshFloatingMenus();
  };
  // Only an open context menu owns a stale word target. Keep unrelated main
  // menus intact, and avoid scanning/updating them on every ordinary keystroke.
  const invalidateContext=()=>{if(context)close();};
  editor.on('update',invalidateContext);
  window.addEventListener('strom-document-changed',invalidateContext);
  window.addEventListener('strom-dictionary-changed',invalidateContext);
  dom.addEventListener("contextmenu", (e) => {
    if((e.target as Element).closest('.script-note'))return;
    e.preventDefault();
    close();
    if (editor.state.selection.empty) {
      const pos = editor.view.posAtCoords({ left: e.clientX, top: e.clientY });
      if (pos) editor.commands.setTextSelection(pos.pos);
    }
    context = document.createElement("div");
    context.className = "context-menu floating-menu";
    context.role = "menu";
    claimContextMenu(context);
    context.append(
      button("Ausschneiden", () => void copySelection(false, true)),
      button("Kopieren", () => void copySelection()),
      button("Einfügen", () => void paste()),
      button("Im aktuellen Format einfügen", () => void paste("current")),
      fountainMenu(),
    );
    const formats = document.createElement("details");
    formats.className = "submenu";
    formats.innerHTML =
      '<summary>Skriptformat</summary><div class="submenu-items" role="menu"></div>';
    for (const k of uiKinds)
      formats.lastElementChild!.append(button(kinds[k], () => change(k)));
    formats.onpointerenter = () => showSubmenu(formats);
    formats.lastElementChild!.append(button(dualAtCursor(editor.state) ? "Dual Dialog auflösen" : "Dual Dialog", () => runDualDialogue(editor)));
    formats.lastElementChild!.append(button("Profilausrichtung wiederherstellen", () => document.getElementById("quick-align-default")?.click()));
    context.append(formats);
    const notePos=editor.view.posAtCoords({left:e.clientX,top:e.clientY})?.pos;
    const synonym = notePos === undefined ? undefined : synonymTarget(editor, notePos);
    if (synonym) context.append(button("Synonyme …", () => openSynonyms(editor, synonym)));
    const noteDocument=editor.state.doc,noteOwner=activeEntry()?.id;
    if(notePos!==undefined&&noteOwner)context.append(button('Skriptnotiz hinzufügen …',()=>{
      if(editor.state.doc===noteDocument&&activeEntry()?.id===noteOwner)
        window.dispatchEvent(new CustomEvent('strom-add-script-note',{detail:{position:notePos,owner:noteOwner}}));
    }));
    const spellingPos = editor.view.posAtCoords({ left:e.clientX, top:e.clientY });
    if (spellingPos) attachSpellingContext(context,spellingPos.pos);
    appendExtensionContext(context,()=>activeEntry()?.id===noteOwner&&editor.state.doc===noteDocument&&editor.isEditable,()=>{const selection=editor.state.selection,at=editor.state.doc.resolve(notePos??selection.head),text=selection.empty?at.parent.textContent:editor.state.doc.textBetween(selection.from,selection.to,'\n'),block=selection.empty?at.parent.attrs.id:selection.$from.parent.attrs.id;return {text,title:text.trim().split('\n')[0].slice(0,100)||'Skriptauszug',source:{kind:'script',name:activeEntry()?.name??'Skript',projectId:noteOwner,blockId:block,excerpt:text}};});
    document.body.append(context);
    refreshFloatingMenus();
    context.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const panel = event.currentTarget as HTMLElement;
      const items = [...panel.querySelectorAll<HTMLElement>("button:not([disabled]),summary")]
        .filter(item => item.closest(".floating-menu") === panel);
      if (!items.length) return;
      event.preventDefault(); event.stopPropagation();
      const at = items.indexOf(document.activeElement as HTMLElement);
      items[event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
        (at + (event.key === "ArrowUp" ? -1 : 1) + items.length) % items.length].focus();
    });
    context.style.left =
      Math.max(8, Math.min(e.clientX, innerWidth - context.offsetWidth - 8)) +
      "px";
    context.style.top =
      Math.max(8, Math.min(e.clientY, innerHeight - context.offsetHeight - 8)) +
      "px";
    contextResize = new ResizeObserver(() => {
      if (!context) return;
      context.style.left = Math.max(8, Math.min(e.clientX, innerWidth - context.offsetWidth - 8)) + 'px';
      context.style.top = Math.max(8, Math.min(e.clientY, innerHeight - context.offsetHeight - 8)) + 'px';
    });
    contextResize.observe(context);
    context.querySelector<HTMLElement>("button:not([disabled])")?.focus();
    context.addEventListener("click", (ev) => {
      if ((ev.target as Element).closest("button")) close();
    });
  });
  dom.addEventListener("keydown", e => {
    if((e.target as Element).closest('.script-note'))return;
    if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
    e.preventDefault();
    const caret = editor.view.coordsAtPos(editor.state.selection.head);
    dom.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true,
      clientX: caret.left, clientY: caret.bottom }));
  });
  const menus = [
    ...document.querySelectorAll<HTMLDetailsElement>("nav > details"),
  ];
  let openedByHover: HTMLDetailsElement | undefined;
  // A new interface scale moves the menu headings below a resting pointer.
  // Only a real movement may switch to the neighbouring menu.
  let pointer: { x: number; y: number } | undefined;
  for (const type of ["pointermove", "pointerdown"] as const)
    document.addEventListener(type, (e) => { pointer = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
  for (const menu of menus) {
    const summary = menu.querySelector("summary")!;
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      const open = openedByHover === menu || !menu.open;
      openedByHover = undefined;
      close();
      menu.open = open;
    });
    summary.addEventListener("pointerenter", (e) => {
      if (pointer?.x === e.clientX && pointer.y === e.clientY) return;
      if (menus.some((d) => d.open) && !menu.open) {
        close();
        menu.open = true;
        openedByHover = menu;
      }
    });
  }
  document.addEventListener("pointerdown", (e) => {
    if (!(e.target as Element).closest("nav,.context-menu")) close();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && (context || menus.some((m) => m.open))) {
        const nested = [
          ...document.querySelectorAll<HTMLDetailsElement>(
            "nav details.submenu[open],.context-menu details.submenu[open]",
          ),
        ].at(-1);
        if (nested && (!context || nested.contains(document.activeElement))) {
          nested.open = false;
          nested.querySelector<HTMLElement>("summary")!.focus();
        } else {
          const summary = menus
            .find((m) => m.open)
            ?.querySelector<HTMLElement>("summary");
          const fromContext = !!context;
          close();
          if (fromContext) editor.view.focus();
          else summary?.focus();
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || document.activeElement?.closest("input,textarea,dialog"))
        return;
      if (e.shiftKey && e.code === "KeyC") {
        e.preventDefault();
        void copySelection(true);
      } else if (e.shiftKey && e.code === "KeyV") {
        e.preventDefault();
        void paste("fountain");
      } else if (e.altKey && e.code === "KeyV") {
        e.preventDefault();
        void paste("current");
      }
    },
    true,
  );
  return { paste, copySelection, close };
}
