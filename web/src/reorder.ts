import { currentNotes, NotesStep, rawNotes } from "./script-notes/positions";
import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { TextSelection } from "@tiptap/pm/state";
import { focusedScene, allowSceneDocumentEdit } from "./scene-focus-state";
export function moveScene(editor: Editor, id: string, before?: string) {
  if (!editor.isEditable || id === before) return false;
  const scenes: { id: string; from: number; to: number }[] = [];
  editor.state.doc.forEach((n, pos) => {
    if (n.attrs.kind === 0) {
      if (scenes.length) scenes.at(-1)!.to = pos;
      scenes.push({
        id: n.attrs.id,
        from: pos,
        to: editor.state.doc.content.size,
      });
    }
  });
  const source = scenes.find((s) => s.id === id),
    target = before ? scenes.find((s) => s.id === before) : undefined;
  if (
    !source ||
    (before && !target) ||
    target?.from === source.to ||
    (!before && source.to === editor.state.doc.content.size)
  )
    return false;
  const fragment = editor.state.doc.slice(source.from, source.to).content;
  const tr = editor.state.tr.delete(source.from, source.to);
  const destination = target
    ? tr.mapping.map(target.from, -1)
    : tr.doc.content.size;
  tr.insert(destination, fragment);
  const notes = currentNotes(editor.state.doc);
  if (notes?.items.length) {
    // At a heading boundary the note still belongs to the preceding scene.
    const items = notes.items.map(note => {
      const p = note.position;
      if (p === null) return note;
      const position = p > source.from && p <= source.to
        ? destination + p - source.from : tr.mapping.map(p, -1);
      return { ...note, position };
    });
    tr.step(new NotesStep(rawNotes(editor.state.doc), { ...notes, items }));
  }
  if (focusedScene(editor.state)) {
    const relocate = (point: number) => point >= source.from && point < source.to
      ? destination + point - source.from : tr.mapping.map(point, 1);
    tr.setSelection(TextSelection.create(tr.doc, relocate(editor.state.selection.anchor), relocate(editor.state.selection.head)));
    allowSceneDocumentEdit(tr, 'reorder');
  } else tr.setSelection(TextSelection.create(tr.doc, destination + 1));
  tr.scrollIntoView();
  editor.view.dispatch(closeHistory(editor.state.tr));
  editor.view.dispatch(tr);
  editor.view.dispatch(closeHistory(editor.state.tr));
  return true;
}
// Pointer sorting shares one behavior for scene and role lists. Nothing is mutated before drop.
export function sortable(
  container: HTMLElement,
  selector: string,
  move: (id: string, before?: string) => void,
  handle?: string,
  /** Optional drop target outside the list (Story Forge timeline). */
  outside?: { over(x: number, y: number): boolean; drop(id: string, x: number, y: number): boolean },
) {
  const listeners = new AbortController();
  const options = {signal:listeners.signal};
  let active:
    | {
        id: string;
        pointer: number;
        pointerType:string;
        x: number;
        y: number;
      startY:number;
        dragging: boolean;
        row: HTMLElement;
        before?: string;
      }
    | undefined;
  let frame = 0,
    line: HTMLDivElement | undefined,
    suppress = false;
  const rows = () => [...container.querySelectorAll<HTMLElement>(selector)];
  function cleanup() {
    // Capture release can dispatch lostpointercapture; retire ownership first.
    const previous=active;active=undefined;
    cancelAnimationFrame(frame);frame=0;line?.remove();line=undefined;
    container.classList.remove("sorting","dropping-outside");previous?.row.classList.remove("drag-source");
    delete container.dataset.dropBefore;
    // Existing external previews clear on an off-screen hit test. Keep finite
    // coordinates: editor caret hit-testing rejects NaN in some browsers.
    outside?.over(-1e9,-1e9);
    if(previous&&container.hasPointerCapture(previous.pointer))container.releasePointerCapture(previous.pointer);
  }
  function usable(){return container.isConnected&&!container.closest('[hidden],[inert]')&&!!container.getBoundingClientRect().height;}
  function locate() {
    if (!active?.dragging) return;
    const away = !!outside?.over(active.x, active.y);
    container.classList.toggle("dropping-outside", away);
    if (line) line.hidden = away;
    if (away) { active.before = undefined; delete container.dataset.dropBefore; return; }
    const rect = container.getBoundingClientRect(),
      list = rows();
    const y = Math.max(rect.top + 1, Math.min(rect.bottom - 1, active.y));
    const next = list.find(
      (r) =>
        r.getBoundingClientRect().top + r.getBoundingClientRect().height / 2 >
        y,
    );
    active.before = next?.dataset.dragId;
    container.dataset.dropBefore = active.before ?? "end";
    const at =
      next?.getBoundingClientRect().top ??
      list.at(-1)?.getBoundingClientRect().bottom ??
      rect.top;
    line!.style.cssText = `left:${rect.left}px;top:${Math.max(rect.top, Math.min(rect.bottom, at))}px;width:${rect.width}px`;
  }
  function tick() {
    if (!active?.dragging) return;
    if(!usable()){cleanup();return;}
    const rect = container.getBoundingClientRect();
    const distance =
      active.y < rect.top + 44
        ? active.y - (rect.top + 44)
        : active.y > rect.bottom - 44
          ? active.y - (rect.bottom - 44)
          : 0;
    if (distance)
      container.scrollTop += Math.max(-24, Math.min(24, distance / 2));
    locate();
    frame = requestAnimationFrame(tick);
  }
  container.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.pointerType==='touch'&&!e.isPrimary) return;
    cleanup();suppress=false;
    const row = (e.target as Element).closest<HTMLElement>(selector);
    if (
      !row ||
      !row.dataset.dragId ||
      (handle && !(e.target as Element).closest(handle)) ||
      (e.target as Element).closest(
        "input,textarea,select,button:not([data-drag-handle])",
      )
    )
      return;
    active = {
      id: row.dataset.dragId,
      pointer: e.pointerId,
      pointerType:e.pointerType,
      x: e.clientX,
      y: e.clientY,
      startY:e.clientY,
      dragging: false,
      row,
    };
  },options);
  container.addEventListener("pointermove", (e) => {
    if (!active || active.pointer !== e.pointerId) return;
    if(!usable()||(active.pointerType!=="touch"&&(e.buttons&1)===0)){cleanup();return;}
    const distance = Math.hypot(e.clientX - active.x, e.clientY - active.startY);
    active.y = e.clientY;
    if (!active.dragging && distance < 5) return;
    active.x = e.clientX;
    if (!active.dragging) {
      active.dragging = true;
      container.setPointerCapture(e.pointerId);
      active.row.classList.add("drag-source");
      container.classList.add("sorting");
      line = document.createElement("div");
      line.className = "drop-line";
      document.body.append(line);
      frame = requestAnimationFrame(tick);
    }
    e.preventDefault();
    locate();
  },options);
  container.addEventListener("pointerup", (e) => {
    if (!active || active.pointer !== e.pointerId) return;
    const { id, before, dragging } = active;
    suppress = dragging;
    cleanup();
    container.classList.remove("dropping-outside");
    if (dragging) {
      e.preventDefault();
      if (outside?.over(e.clientX, e.clientY)) outside.drop(id, e.clientX, e.clientY);
      else move(id, before);
    }
  },options);
  const cancelled=(e:PointerEvent)=>{if(active?.pointer===e.pointerId){suppress=active.dragging;cleanup();}};
  container.addEventListener("pointercancel",cancelled,options);
  container.addEventListener("lostpointercapture",cancelled,options);
  container.addEventListener(
    "click",
    (e) => {
      if (suppress) {
        suppress = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    {capture:true,...options},
  );
  const escape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && active) {
      suppress = active.dragging;
      cleanup();
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  };
  document.addEventListener("keydown", escape, {capture:true,...options});
  document.addEventListener("pointerup",()=>{if(active)cleanup();},options);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cleanup();},options);
  window.addEventListener("blur",cleanup,options);
  for(const name of ['strom-workspace-area','strom-document-changed','strom-document-replaced'])window.addEventListener(name,cleanup,options);
  return () => {
    cleanup();
    listeners.abort();
  };
}
