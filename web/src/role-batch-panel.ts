/** I25: Bedienung der Sammelausgabe in „Berichte“ (Rollen bzw. Sprecher). */
import type { Document } from "./model";
import { el, button } from "./dialog";
import { download } from "./refinement";
import { outputFilename } from "./output-filename";
import { outputTask, OutputCancelled } from "./output-host";
import { isNative, nativeChooseFolder, nativeFolderExisting, nativeFolderWrite, type NativeFolder } from "./native-bridge";
import { batchItems, batchZip, produceBatch, uniqueFilenames, BatchCancelled, type BatchItem, type BatchMode } from "./role-batch";

type Projection = (doc: Document, highlight?: string) => Promise<{ bytes: Uint8Array }>;

export function roleBatchPanel(
  host: HTMLElement,
  doc: Document,
  mode: BatchMode,
  projectName: string | undefined,
  projection: Projection,
  dialog: HTMLDialogElement,
) {
  const items = batchItems(doc, mode, projectName);
  const plural = mode === "roles" ? "Rollen" : "Sprecher";
  const box = el("section", host);
  box.className = "role-batch";
  box.setAttribute("aria-label", `Sammelausgabe ${plural}-PDFs`);
  el("h3", box, mode === "roles" ? "Sammelausgabe: ein PDF je Rolle" : "Sammelausgabe: ein PDF je Sprecher");
  if (!items.length) {
    el("p", box, mode === "roles" ? "Noch keine Rolle mit Takes." : "Noch keine Besetzung mit Takes eingetragen.");
    return;
  }
  const selected = new Set(items.map((i) => i.key));
  const list = el("div", box);
  list.className = "role-batch-list";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", `${plural} auswählen`);
  const checks = items.map((item) => {
    const label = el("label", list);
    const input = el("input", label);
    input.type = "checkbox";
    input.checked = true;
    input.setAttribute("aria-label", `${item.label} auswählen`);
    input.onchange = () => { if (input.checked) selected.add(item.key); else selected.delete(item.key); update(); };
    el("span", label, item.label);
    const meta = el("small", label, `${item.takes} ${item.takes === 1 ? "Take" : "Takes"}`);
    if (mode === "speakers" && item.ids.length > 1) meta.textContent += ` · ${item.ids.length} Rollen`;
    return input;
  });
  const actions = el("div", box);
  actions.className = "role-batch-actions";
  const all = button(actions, "Alle", () => setAll(true));
  const none = button(actions, "Keine", () => setAll(false));
  const start = button(actions, "", () => void run());
  start.className = "role-batch-start";
  const stop = button(actions, "Abbrechen", () => { cancelled = true; stop.disabled = true; status.textContent = "Wird abgebrochen …"; });
  stop.hidden = true;
  const progress = el("progress", box);
  progress.hidden = true;
  const status = el("p", box);
  status.className = "role-batch-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  let running = false, cancelled = false;
  dialog.addEventListener("close", () => { cancelled = true; });
  function setAll(value: boolean) {
    checks.forEach((c, i) => { c.checked = value; if (value) selected.add(items[i].key); else selected.delete(items[i].key); });
    update();
  }
  function update() {
    const n = selected.size;
    start.textContent = isNative
      ? `${n} ${n === 1 ? "PDF" : "PDFs"} in Ordner speichern …`
      : `${n} ${n === 1 ? "PDF" : "PDFs"} als ZIP ↓`;
    start.disabled = running || !n;
    for (const c of [...checks, all, none]) c.disabled = running;
  }
  update();
  /** Kurze Rückfrage im Bereich selbst; nie stilles Überschreiben. */
  function ask(text: string, choices: [string, string][]) {
    return new Promise<string>((resolve) => {
      const question = el("div", box);
      question.className = "role-batch-question";
      question.setAttribute("role", "alertdialog");
      question.setAttribute("aria-label", "Vorhandene Dateien");
      el("p", question, text);
      const row = el("div", question);
      const buttons = choices.map(([value, label]) => button(row, label, () => { question.remove(); resolve(value); }));
      dialog.addEventListener("close", () => resolve("cancel"), { once: true });
      buttons[0]?.focus();
    });
  }
  async function run() {
    if (running) return;
    const chosen = items.filter((i) => selected.has(i.key));
    if (!chosen.length) return;
    running = true; cancelled = false; update();
    status.textContent = "";
    try {
      await outputTask(async () => {
        let folder: NativeFolder | null = null, names = chosen.map((i) => i.filename), replace = false;
        if (isNative) {
          folder = await nativeChooseFolder(`Zielordner für ${plural}-PDFs wählen`);
          if (!folder) { status.textContent = ""; return; }
          const existing = await nativeFolderExisting(folder, names);
          if (existing.length) {
            const shown = existing.slice(0, 3).join(", ") + (existing.length > 3 ? ` und ${existing.length - 3} weitere` : "");
            const answer = await ask(
              `${existing.length === 1 ? "Eine dieser Dateien gibt" : `${existing.length} dieser Dateien gibt`} es im Ordner schon: ${shown}.`,
              [["rename", "Zusätzlich mit neuem Namen ablegen"], ["replace", "Vorhandene ersetzen"], ["cancel", "Abbrechen"]],
            );
            if (answer === "cancel" || cancelled) { status.textContent = "Abgebrochen. Es wurde nichts gespeichert."; return; }
            if (answer === "replace") replace = true;
            else {
              // Freie Namen „… (2).pdf“ suchen, die es im Ordner ebenfalls noch nicht gibt.
              const originals = names, taken = new Set(existing);
              for (let round = 0; ; round++) {
                names = uniqueFilenames(originals, taken);
                const clash = await nativeFolderExisting(folder, names);
                if (!clash.length) break;
                if (round >= 20) throw Error("Keine freien Dateinamen im Zielordner gefunden.");
                clash.forEach((n) => taken.add(n));
              }
            }
          }
        }
        progress.hidden = false; stop.hidden = false; stop.disabled = false;
        const files = await produceBatch(
          chosen,
          async (ids) => (await projection(doc, ids.join("\n"))).bytes,
          (done, total, current?: BatchItem) => {
            progress.max = total; progress.value = done;
            status.textContent = current ? `PDF ${done + 1} von ${total}: ${current.label}` : `${total} PDFs erzeugt.`;
          },
          () => cancelled,
        );
        stop.hidden = true;
        if (folder) {
          status.textContent = "Speichert im Zielordner …";
          for (const [i, file] of files.entries()) await nativeFolderWrite(folder, names[i], file.bytes, replace);
          status.textContent = `${files.length} ${files.length === 1 ? "PDF" : "PDFs"} gespeichert in ${folder.path}.`;
        } else {
          const zip = batchZip(files.map((f, i) => ({ name: names[i], bytes: f.bytes })));
          await download(zip as unknown as BlobPart, outputFilename(projectName, "zip", `${plural}-PDFs`), "application/zip");
          status.textContent = `ZIP mit ${files.length} ${files.length === 1 ? "PDF" : "PDFs"} heruntergeladen.`;
        }
      });
    } catch (e) {
      if (e instanceof BatchCancelled || e instanceof OutputCancelled)
        status.textContent = isNative ? "Abgebrochen. Es wurde nichts gespeichert." : "Abgebrochen. Es wurde keine ZIP-Datei erstellt.";
      else status.textContent = `Sammelausgabe fehlgeschlagen: ${e instanceof Error ? e.message : String(e)}`;
    } finally {
      running = false; progress.hidden = true; stop.hidden = true; update();
    }
  }
}
