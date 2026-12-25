import type { Node as PMNode } from "@tiptap/pm/model";
import { presentDialog } from "./window-frame";
import { boundaries, currentNotes, noteBoundary } from "./script-notes/positions";

export interface PrintedNote { before: number; text: string }
/** I51: open notes at their place in the script. Finished and unplaced notes
 * stay out; the text comes from the shared idea entry. */
export function openNotes(doc: PMNode): PrintedNote[] {
  const items = currentNotes(doc)?.items.filter(note => note.position !== null && !note.done) ?? [];
  if (!items.length) return [];
  const texts = new Map<string, string>((doc.attrs.native?.project?.ideas ?? []).map((idea: { id: string; text: string }) => [idea.id, idea.text]));
  const places = new Map(boundaries(doc).map((position, index) => [position, index]));
  return items.flatMap(note => {
    const text = texts.get(note.ideaId)?.trim(), before = places.get(noteBoundary(doc, note.position!));
    return text && before !== undefined ? [{ before, text }] : [];
  });
}
export interface PdfChoice { excerpt: boolean; notes: boolean }
/** Asked only when there is something to decide: an active Solo/Mute filter
 * (I26) or open script notes (I51). Both start with the plain complete script. */
export function askPdfContent(filter: string | undefined, notes: number): Promise<PdfChoice | undefined> {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.id = "solo-pdf-dialog"; dialog.className = "project-dialog";
    const title = document.createElement("h2"); title.textContent = "PDF exportieren";
    dialog.append(title);
    if (filter !== undefined) {
      const text = document.createElement("p");
      text.textContent = `Im Skript ist ein Filter aktiv (${filter}). Was soll ins PDF?`;
      dialog.append(text);
    }
    let box: HTMLInputElement | undefined;
    if (notes) {
      const label = document.createElement("label"); label.className = "pdf-notes";
      box = document.createElement("input"); box.type = "checkbox"; box.id = "pdf-notes";
      label.append(box, ` Skriptnotizen mitdrucken (${notes} ${notes === 1 ? "offene Notiz" : "offene Notizen"})`);
      dialog.append(label);
      if (filter !== undefined) {
        const only = document.createElement("p"); only.textContent = "Notizen erscheinen nur im kompletten Skript.";
        dialog.append(only);
      }
    }
    const row = document.createElement("div"); row.className = "solo-pdf-buttons";
    let result: PdfChoice | undefined;
    const add = (label: string, value: () => PdfChoice | undefined) => {
      const button = document.createElement("button"); button.type = "button"; button.textContent = label;
      button.onclick = () => { result = value(); dialog.close(); };
      row.append(button); return button;
    };
    const full = add(filter === undefined ? "PDF erstellen" : "Komplettes Skript", () => ({ excerpt: false, notes: !!box?.checked }));
    if (filter !== undefined) add("Nur die gefilterte Ansicht", () => ({ excerpt: true, notes: false }));
    add("Abbrechen", () => undefined);
    dialog.append(row);
    dialog.onclose = () => { dialog.remove(); resolve(result); };
    document.body.append(dialog);
    presentDialog(dialog, { title: "PDF exportieren" });
    full.focus();
  });
}
