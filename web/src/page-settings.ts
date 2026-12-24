import { presentDialog } from "./window-frame";
import type { Editor } from "@tiptap/core";
import { project, draftMetadata } from "./model";
import { closeHistory } from "@tiptap/pm/history";
import { markWorkspaceChanged, persistWorkspace } from "./workspace";
import { el, button } from "./dialog";
import { bindDocumentDialog } from "./document-dialog";
export function initializePageSettings(editor: Editor) {
  const menu = document
    .querySelectorAll("nav > details")[2]
    .querySelector(".menu-items")!;
  const open = () => {
    const d = document.createElement("dialog");
    const scope = bindDocumentDialog(d);
    d.setAttribute("aria-label", "Seitenumbrüche");
    el("h2", d, "Seitenumbrüche");
    const label = el("label", d),
      all = el("input", label);
    all.type = "checkbox";
    all.checked = project.layout?.sceneStartNewPage === true;
    label.append("Jede Szene auf einer neuen Seite beginnen");
    let scenePos: number | undefined;
    editor.state.doc.forEach((node, pos) => {
      if (node.attrs.kind === 0 && pos <= editor.state.selection.from)
        scenePos = pos;
    });
    const sceneLabel = el("label", d),
      scene = el("input", sceneLabel);
    scene.type = "checkbox";
    scene.disabled = scenePos === undefined;
    scene.checked =
      scenePos !== undefined &&
      editor.state.doc.nodeAt(scenePos)?.attrs.extra?.pageBreakBefore === true;
    sceneLabel.append("Seitenumbruch vor dieser Szene");
    // I46: an imported page break before ordinary text can be switched, too.
    const current = editor.state.selection.$from, textPos = current.depth ? current.before(1) : undefined,
      textNode = textPos === undefined ? null : editor.state.doc.nodeAt(textPos);
    const textLabel = el("label", d), textBreak = el("input", textLabel);
    textBreak.type = "checkbox";
    textBreak.disabled = !textNode || textNode.attrs.kind === 0;
    textBreak.checked = !textBreak.disabled && textNode!.attrs.extra?.pageBreakBefore === true;
    textLabel.append("Seitenumbruch vor dem Absatz an der Schreibmarke");
    const apply = button(d, "Übernehmen", async () => {
      if (!scope.valid()) return;
      apply.disabled = true;
      all.disabled = true;
      scene.disabled = true;
      const textLocked = textBreak.disabled;
      textBreak.disabled = true;
      try {
        const native = draftMetadata(editor.state.doc.attrs.native);
        native.project ??= {};
        native.project.layout = { ...native.project.layout, sceneStartNewPage: all.checked };
        const tr = closeHistory(editor.state.tr).setDocAttribute("native", native);
        if (scenePos !== undefined) {
          const node = editor.state.doc.nodeAt(scenePos)!;
          const extra = { ...node.attrs.extra };
          if (scene.checked) extra.pageBreakBefore = true;
          else delete extra.pageBreakBefore;
          tr.setNodeMarkup(scenePos, undefined, { ...node.attrs, extra });
        }
        if (textPos !== undefined && !textLocked) {
          const node = editor.state.doc.nodeAt(textPos)!, extra = { ...node.attrs.extra };
          if (textBreak.checked) extra.pageBreakBefore = true;
          else delete extra.pageBreakBefore;
          tr.setNodeMarkup(textPos, undefined, { ...node.attrs, extra });
        }
        editor.view.dispatch(tr);
        editor.view.dispatch(closeHistory(editor.state.tr));
        markWorkspaceChanged();
        await persistWorkspace(false);
        window.dispatchEvent(new Event("strom-layout"));
        d.close();
      } catch (e) {
        el("p", d, e instanceof Error ? e.message : String(e));
        apply.disabled = false;
        all.disabled = false;
        scene.disabled = scenePos === undefined;
        textBreak.disabled = textLocked;
      }
    });
    button(d, "Abbrechen", () => d.close());
    d.onclose = () => d.remove();
    document.body.append(d);
    presentDialog(d);
  };
  button(menu, "Seitenumbrüche …", open).id = "page-settings";
  document.querySelector("#scenes")!.addEventListener("contextmenu", (e) => {
    const b = (e.target as Element).closest<HTMLElement>(
      "button[data-drag-id]",
    );
    if (!b) return;
    e.preventDefault();
    b.click();
    open();
  });
}
