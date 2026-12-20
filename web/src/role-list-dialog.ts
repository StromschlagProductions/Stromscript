import type { Editor } from "@tiptap/core";
import { documentModal } from "./document-dialog";
import { el, button, area } from "./dialog";
import { guardDialogAction } from "./dialog-guards";
import { addRoleList, roleListPreview, type RoleListReceipt } from "./role-list";

export function roleListDialog(editor: Editor, accepted: (receipt: RoleListReceipt) => void, parent?: HTMLDialogElement) {
  const { dialog, scope } = documentModal("Rollenliste einfügen …");
  dialog.classList.add("role-list-dialog");
  const closeWithParent = () => dialog.close();
  parent?.addEventListener("close", closeWithParent);
  dialog.addEventListener("close", () => parent?.removeEventListener("close", closeWithParent), { once: true });
  // This is a draft, not an author control: typing or canceling never creates roles.
  el("p", dialog, "Eine Rolle pro Zeile. Leerzeilen werden übersprungen; entfernte Aufzählungszeichen zeigt die Vorschau. Zusätzlicher Text bleibt Teil des Namens.");
  const field = area(dialog, "Rollenliste", "", () => {});
  field.rows = 5; field.spellcheck = false;
  const summary = el("p", dialog); summary.setAttribute("role", "status");
  const wrap = el("div", dialog); wrap.className = "table-scroll role-list-preview";
  wrap.tabIndex = 0; wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", "Vorschau der Rollenliste");
  const table = el("table", wrap), head = el("tr", el("thead", table));
  for (const text of ["Eingabe", "Rollenname", "Ergebnis"]) el("th", head, text);
  const body = el("tbody", table);
  el("p", dialog, "Bestehende Rollen bleiben unverändert und getrennt. Rückgängig schützt inzwischen bearbeitete oder verwendete neue Rollen.");
  const controls = el("div", dialog); controls.className = "management-tools";
  button(controls, "Abbrechen", () => dialog.close());
  const apply = button(controls, "Rollen übernehmen", () => {
    if (!scope.valid() || (parent && (!parent.isConnected || !parent.open))) return;
    try {
      const receipt = addRoleList(editor, field.value);
      if (!receipt.entries.length) { preview(); return; }
      dialog.close(); accepted(receipt);
    } catch (error) { summary.textContent = String((error as Error).message); }
  });
  function preview() {
    if (!scope.valid()) return;
    body.replaceChildren();
    try {
      const rows = roleListPreview(field.value, editor.state.doc);
      const count = (state: string) => rows.filter(row => row.state === state).length;
      const added = count("neu");
      summary.textContent = `${added} neu · ${count("vorhanden")} vorhanden · ${count("wiederholt")} wiederholt · ${count("mehrdeutig")} mehrdeutig` + (rows.length > 100 ? ` · Vorschau: erste 100 von ${rows.length} Zeilen` : "");
      for (const row of rows.slice(0, 100)) {
        const tr = el("tr", body); tr.dataset.result = row.state;
        el("td", tr, row.original); el("td", tr, row.name);
        el("td", tr, ({ neu: "Wird angelegt", vorhanden: "Bereits vorhanden", wiederholt: "Wiederholt – übersprungen", mehrdeutig: "Mehrere bestehende Rollen – übersprungen" })[row.state]);
      }
      apply.disabled = !added; apply.textContent = `${added} ${added === 1 ? "Rolle" : "Rollen"} übernehmen`;
    } catch (error) { apply.disabled = true; summary.textContent = (error as Error).message; }
  }
  field.oninput = guardDialogAction(dialog, preview);
  preview(); field.focus();
}
