import type { Editor } from "@tiptap/core";
import { activeEntry } from "../workspace";
import { dualAtCursor, toggleDualDialogue } from "./view";

function hint(text: string) {
  document.querySelector("#dual-notice")?.remove();
  const notice = document.createElement("p");
  notice.id = "dual-notice"; notice.className = "operation-notice"; notice.role = "status"; notice.textContent = text;
  document.body.append(notice);
  setTimeout(() => notice.remove(), 6000);
}
export function runDualDialogue(editor: Editor) {
  if (!activeEntry()) return;
  const result = toggleDualDialogue(editor);
  if ("hint" in result) hint(result.hint); else document.querySelector("#dual-notice")?.remove();
  editor.view.focus();
}
/** Bearbeiten → Dual Dialog. The same command separates an existing pair. */
export function initializeDualDialogue(editor: Editor) {
  const owner = document.querySelectorAll<HTMLDetailsElement>("nav > details")[1];
  const button = document.createElement("button");
  button.id = "dual-dialogue"; button.type = "button"; button.textContent = "Dual Dialog";
  button.title = "Diesen Take und den nächsten nebeneinander stellen, oder wieder untereinander";
  button.onclick = () => runDualDialogue(editor);
  const line = document.createElement("hr"); line.className = "menu-separator";
  document.getElementById("paste-current")!.after(line, button);
  const refresh = () => {
    button.disabled = !activeEntry();
    button.setAttribute("aria-pressed", String(!!activeEntry() && !!dualAtCursor(editor.state)));
  };
  owner.addEventListener("strom-menu-opening", refresh);
  owner.addEventListener("toggle", refresh);
  refresh();
}
