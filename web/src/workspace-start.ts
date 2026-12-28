import { button, el } from "./dialog";
import { activeEntry, continueHere, recentEntries, reopenEntry, workspaceGuest } from "./workspace";
import { openDriveProject } from "./drive-workspace";
import "./workspace-start.css";

/** Shown in the writing area while no script is open: the first steps, or the
 * explanation that another window is writing. Holds no document data. */
export function initializeWorkspaceStart() {
  const panel = document.createElement("section");
  panel.id = "workspace-start";
  panel.setAttribute("aria-label", "Start");
  document.querySelector("main")!.prepend(panel);
  let shown = "";
  function draw() {
    const guest = workspaceGuest(), empty = !activeEntry();
    panel.hidden = !empty;
    if (!empty) { shown = ""; panel.replaceChildren(); return; }
    const recent = guest ? [] : recentEntries().sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? "")).slice(0, 6);
    const state = JSON.stringify([guest, recent.map(entry => [entry.id, entry.name, entry.savedAt])]);
    if (state === shown) return;
    shown = state; panel.replaceChildren();
    if (guest) drawGuest(guest); else drawStart(recent);
  }
  function drawStart(recent: ReturnType<typeof recentEntries>) {
    el("h1", panel, "Kein Skript geöffnet");
    const actions = el("div", panel); actions.className = "start-actions";
    const create = button(actions, "Neues Skript", () => document.getElementById("new")!.click()); create.className = "start-primary";
    button(actions, "Öffnen oder importieren …", () => document.getElementById("open")!.click());
    if (!recent.length) { el("p", panel, "Du kannst Skripte aus Fade In, Final Draft, Fountain und Textdateien übernehmen."); return; }
    el("h2", panel, "Letzte Projekte");
    const list = el("ul", panel), status = el("p", panel); status.setAttribute("role", "status");
    for (const entry of recent) {
      const id = entry.id, driveId = entry.drive?.documentId, discarded = !!entry.discarded;
      const open = button(el("li", list), "", () => {
        status.textContent = "";
        void (driveId && discarded ? openDriveProject(driveId) : reopenEntry(id)).catch(error => {
          status.textContent = error instanceof Error ? error.message : String(error);
        });
      });
      el("span", open, entry.name);
      const place = entry.drive ? "Google Drive" : "Auf diesem Gerät";
      el("small", open, place + (entry.savedAt ? " · " + new Date(entry.savedAt).toLocaleDateString("de", { day: "numeric", month: "long", year: "numeric" }) : ""));
    }
  }
  function drawGuest(reason: NonNullable<ReturnType<typeof workspaceGuest>>) {
    el("h1", panel, "STROMSCRIPT ist schon in einem anderen Fenster geöffnet");
    if (reason === "rescued") el("p", panel, "Dort wurde weitergeschrieben. Deine Fassung aus diesem Fenster ist nicht verloren: Du findest sie nach „Hier weiterarbeiten“ unter Datei → Lokale Sicherungen …");
    el("p", panel, "Damit nichts verloren geht, schreibt immer nur ein Fenster am Skript. Beim Wechsel wird dort zuerst alles gesichert. Das Idea Lab kannst du in beiden Fenstern benutzen.");
    const actions = el("div", panel); actions.className = "start-actions";
    const status = el("p", panel); status.setAttribute("role", "status");
    const go = button(actions, "Hier weiterarbeiten", () => {
      go.disabled = true; status.textContent = "Das andere Fenster sichert seinen Stand …";
      void continueHere().then(refusal => { if (refusal && go.isConnected) { status.textContent = refusal; go.disabled = false; } });
    });
    go.className = "start-primary";
  }
  for (const event of ["strom-document-changed", "strom-workspace-guest", "strom-saved", "strom-project-lists"]) window.addEventListener(event, draw);
  draw();
}
