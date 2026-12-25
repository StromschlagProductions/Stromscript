import { heldBy } from "./pointer-hold";
import { el, button, modal, input, choose } from "./dialog";
import { recentEntries, reopenEntry } from "./workspace";
import { connectDrive, driveCatalogueKey, driveProjectChoices, isDriveConnected, openDriveProject } from "./drive-workspace";
import "./project-picker.css";

/** A single metadata list, with local identities merged with their existing
 * Drive binding. No document is copied, converted or merged by its name. */
export function openProjectPicker(openFile: () => void, importFile?: () => void) {
  const d = modal("Öffnen"); d.classList.add("project-picker");
  const actions = el("div", d); actions.className = "project-picker-actions";
  button(actions, importFile ? "Projektdatei öffnen (.stromscript) …" : "Lokale Datei öffnen / importieren", () => { d.close(); openFile(); }).dataset.action = "native-open";
  if (importFile) button(actions, "Importieren (Fade In, Fountain, FDX, Text) …", () => { d.close(); importFile(); });
  button(actions, "Google-Konto …", () => { d.close(); void connectDrive(); });
  const controls = el("div", d); controls.className = "project-picker-controls";
  const search = input(controls, "Projekte suchen", "", () => {});
  const sort = choose(controls, "Sortierung", [["name", "Name A–Z"], ["recent", "Zuletzt gespeichert"]], "name", render);
  const refresh = button(controls, "Liste aktualisieren", () => void load());
  const status = el("p", d); status.role = "status";
  const list = el("div", d); list.className = "project-picker-list";
  let remote: Awaited<ReturnType<typeof driveProjectChoices>> = [], ticket = 0, busy = false;
  let accountKey = driveCatalogueKey();
  const valid = () => d.isConnected && d.open;
  search.oninput = render;
  async function load() {
    const own = ++ticket; accountKey = driveCatalogueKey(); remote = []; render();
    refresh.disabled = true;
    status.textContent = isDriveConnected() ? "Gemeinsame Projektliste wird geladen …" : "Lokale Projekte sind verfügbar. Für die gemeinsame Liste mit Google verbinden.";
    try {
      const result = await driveProjectChoices();
      if (!valid() || own !== ticket || accountKey !== driveCatalogueKey()) return;
      remote = result; render();
      if (isDriveConnected()) status.textContent = "Projektliste geladen. Eine Verbindung bestätigt keine Speicherung.";
    } catch (error) {
      if (valid() && own === ticket) status.textContent = "Drive-Liste nicht verfügbar. Lokale Projekte bleiben erreichbar. " + (error instanceof Error ? error.message : String(error));
    } finally { if (valid() && own === ticket) refresh.disabled = false; }
  }
  function render() {
    if (heldBy(list, () => { if (valid()) render(); })) return;
    list.replaceChildren();
    const choices = new Map<string, { key: string; name: string; at: string; place: string; open: (wanted: () => void) => Promise<void> }>();
    for (const entry of recentEntries()) {
      const key = entry.drive ? `${entry.drive.accountId}:${entry.drive.documentId}` : `local:${entry.id}`;
      const id = entry.id, documentId = entry.drive?.documentId, discarded = entry.discarded;
      choices.set(key, { key, name: entry.name, at: entry.savedAt ?? "", place: entry.drive ? "Google Drive · lokal vorhanden" : entry.file ? "Lokale Datei" : "Auf diesem Gerät",
        open: async wanted => { wanted(); if (discarded && documentId) await openDriveProject(documentId, wanted); else await reopenEntry(id, wanted); } });
    }
    for (const entry of remote) choices.set(entry.key, { ...entry, name: choices.get(entry.key)?.name ?? entry.name });
    const query = search.value.trim().toLocaleLowerCase("de");
    const rows = [...choices.values()].filter(e => `${e.name} ${e.place}`.toLocaleLowerCase("de").includes(query))
      .sort((a, b) => sort.value === "recent" ? b.at.localeCompare(a.at) || a.name.localeCompare(b.name, "de") : a.name.localeCompare(b.name, "de"));
    if (!rows.length) { el("p", list, query ? "Keine passenden Projekte." : "Noch keine Projekte in dieser Liste."); return; }
    const table = el("table", list); table.setAttribute("aria-label", "Projekte");
    const head = el("tr", el("thead", table)); for (const value of ["Projekt", "Ablage", "Gespeichert"]) el("th", head, value);
    const body = el("tbody", table);
    for (const entry of rows) {
      const row = el("tr", body), own = ticket, key = accountKey;
      const open = button(el("td", row), entry.name, () => {
        if (busy || !valid() || !open.isConnected || own !== ticket || key !== driveCatalogueKey()) return;
        busy = true;
        const wanted = () => { if (!valid() || own !== ticket || key !== driveCatalogueKey()) throw Error("Projektöffnung wurde abgebrochen."); };
        void entry.open(wanted).then(() => { if (valid()) d.close(); }).catch(error => {
          if (valid()) status.textContent = error instanceof Error ? error.message : String(error);
        }).finally(() => busy = false);
      });
      open.className = "project-picker-name";
      el("td", row, entry.place);
      el("td", row, entry.at ? new Date(entry.at).toLocaleString("de") : "—");
    }
  }
  const accountChanged = () => { if (valid() && accountKey !== driveCatalogueKey()) void load(); };
  window.addEventListener("strom-drive-status", accountChanged);
  d.addEventListener("close", () => { ticket++; window.removeEventListener("strom-drive-status", accountChanged); }, { once: true });
  void load(); search.focus();
  return d;
}
