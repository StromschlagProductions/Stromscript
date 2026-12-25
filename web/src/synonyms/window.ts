import type { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import { activeEntry } from "../workspace";
import { presentDialog, growWindow } from "../window-frame";
import type { Answer } from "./lookup";
import "./synonyms.css";

interface Target { from: number; to: number; word: string; owner: string; doc: Editor["state"]["doc"] }
let worker: Worker | undefined, sequence = 0;
const pending = new Map<number, (answer: Answer | undefined) => void>();
/** The list is read once, off the writing thread and without any network
 * service: only the app's own offline file. */
function ask(word: string): Promise<Answer | undefined> {
  if (!worker) {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = event => { pending.get(event.data.id)?.(event.data.answer); pending.delete(event.data.id); };
    worker.onerror = event => { event.preventDefault(); worker?.terminate(); worker = undefined; pending.forEach(done => done(undefined)); pending.clear(); };
  }
  const id = ++sequence;
  return new Promise(resolve => {
    pending.set(id, resolve);
    worker!.postMessage({ id, word, url: new URL("thesaurus/openthesaurus-de.txt.gz", location.origin + import.meta.env.BASE_URL).href });
  });
}
const wordPattern = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;
/** The word at a script position. Role names are changed in the role list. */
export function synonymTarget(editor: Editor, position: number): Target | undefined {
  const owner = activeEntry()?.id, { doc } = editor.state;
  if (!owner || !editor.isEditable || position < 0 || position > doc.content.size) return;
  const at = doc.resolve(position);
  if (!at.parent.isTextblock || at.parent.attrs.kind === 2) return;
  const text = at.parent.textBetween(0, at.parent.content.size, undefined, "\u2028");
  for (const match of text.matchAll(wordPattern))
    if (at.parentOffset >= match.index && at.parentOffset <= match.index + match[0].length && /\p{L}/u.test(match[0]))
      return { from: at.start() + match.index, to: at.start() + match.index + match[0].length, word: match[0], owner, doc };
}
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: Element, text?: string, className?: string) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  parent.append(el); return el;
};
export function openSynonyms(editor: Editor, target?: Target) {
  if (!activeEntry() || document.querySelector("dialog:modal")) return;
  const dialog = document.createElement("dialog"); dialog.className = "synonyms-dialog"; dialog.id = "synonyms";
  node("h2", dialog, "Synonyme");
  const form = node("form", dialog, undefined, "synonyms-search");
  const label = node("label", form, "Wort"), field = node("input", label);
  field.type = "text"; field.setAttribute("aria-label", "Wort"); field.value = target?.word ?? ""; field.spellcheck = false; field.maxLength = 80;
  const search = node("button", form, "Nachschlagen"); search.type = "submit";
  const state = node("p", dialog, "", "synonyms-state"); state.setAttribute("role", "status");
  const list = node("div", dialog, undefined, "synonyms-list");
  const source = node("p", dialog, undefined, "synonyms-source"); source.append("Wortschatz: ");
  const link = node("a", source, "OpenThesaurus, Lizenz und Quelle"); link.href = import.meta.env.BASE_URL + "thesaurus/LICENSES.txt"; link.target = "_blank"; link.rel = "noopener";
  const close = node("button", dialog, "Schließen"); close.type = "button"; close.onclick = () => dialog.close();
  let ticket = 0;
  function insert(word: string) {
    // The window is modal; still never write over a text that has changed.
    if (!target || activeEntry()?.id !== target.owner || !editor.isEditable ||
      editor.state.doc.textBetween(target.from, Math.min(target.to, editor.state.doc.content.size), undefined, "\u2028") !== target.word) {
      state.textContent = "Der Text wurde inzwischen geändert. Bitte das Wort erneut wählen."; return;
    }
    const marks = editor.state.doc.nodeAt(target.from)?.marks ?? [], tr = editor.state.tr.replaceWith(target.from, target.to, editor.schema.text(word, marks));
    tr.setSelection(TextSelection.create(tr.doc, target.from + word.length));
    dialog.close();
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.view.dispatch(tr.scrollIntoView());
    editor.view.dispatch(closeHistory(editor.state.tr));
    editor.view.focus();
  }
  async function lookup(word: string) {
    const current = ++ticket; word = word.trim();
    list.replaceChildren();
    if (!word) { state.textContent = "Schreibe ein Wort in das Feld, oder setze den Cursor vorher in ein Wort im Skript."; return; }
    state.textContent = "Wird nachgeschlagen …";
    const answer = await ask(word);
    if (current !== ticket || !dialog.isConnected) return;
    if (!answer) { state.textContent = "Der Wortschatz konnte nicht geladen werden. Schließe STROMSCRIPT einmal ganz und öffne es neu."; return; }
    if (!answer.base || !answer.meanings.length) { state.textContent = `Zu „${word}“ ist nichts verzeichnet. Versuche es mit der Grundform oder einem ähnlichen Wort.`; return; }
    const differs = answer.base.toLocaleLowerCase("de") !== word.toLocaleLowerCase("de");
    state.textContent = (differs ? `Grundform: ${answer.base}. ` : "") + (target ? differs ? "Ein Klick setzt das Wort ein, die Endung passt du selbst an." : "Ein Klick setzt das Wort ein." : "Ein Klick schlägt das Wort nach.");
    if (answer.also.length) {
      const row = node("p", list, "Auch möglich: ", "synonyms-also");
      for (const base of answer.also) { const b = node("button", row, base); b.type = "button"; b.onclick = () => { field.value = base; void lookup(base); }; }
    }
    for (const [i, meaning] of answer.meanings.entries()) {
      const group = node("section", list, undefined, "synonyms-meaning"); group.setAttribute("aria-label", `Bedeutung ${i + 1}`);
      for (const { word: other, note } of meaning.words) {
        const b = node("button", group, other); b.type = "button";
        if (note) node("span", b, ` ${note}`, "synonyms-note");
        b.onclick = () => { if (target) insert(other); else { field.value = other; void lookup(other); } };
      }
    }
    growWindow(dialog);
  }
  form.onsubmit = event => { event.preventDefault(); void lookup(field.value); };
  dialog.onclose = () => { ticket++; dialog.remove(); };
  document.body.append(dialog);
  presentDialog(dialog, { title: "Synonyme", resizable: true, remember: "synonyms" });
  field.focus(); field.select();
  void lookup(field.value);
}
export function initializeSynonyms(editor: Editor) {
  const button = document.createElement("button");
  button.id = "synonyms-open"; button.type = "button"; button.textContent = "Synonyme …";
  // Like the spelling window: the word at the cursor, also without a mouse.
  button.onclick = () => openSynonyms(editor, synonymTarget(editor, editor.state.selection.from));
  document.getElementById("spelling-settings-open")!.after(button);
  const refresh = () => { button.disabled = !activeEntry(); };
  document.querySelectorAll<HTMLDetailsElement>("nav > details")[1].addEventListener("toggle", refresh); refresh();
  editor.on("destroy", () => { worker?.terminate(); worker = undefined; pending.clear(); });
}
