import type { Editor } from "@tiptap/core";
import type { Project } from "./model";
import { scriptIndex } from "./script-index";
import { activeEntry } from "./workspace";
import { casting } from "./management";
import { el, button } from "./dialog";
import "./workshop.css";

const sections = ["Rollen und Besetzung", "Casting und Bewerber", "Sprecherkoordination", "Castingtexte", "Sprecherunterlagen und Berichte"];
/** Device-only navigation. Read existing metadata/indexes; authoring remains in
 * the existing entry-bound management and snapshot-bound output commands. */
export function initializeWorkshop(editor: Editor, persist: () => unknown, openReports: (type: string) => unknown) {
  const tabs = document.querySelector<HTMLElement>("#document-tabs")!;
  const strip = document.createElement("div"); strip.id = "document-strip";
  tabs.before(strip);
  const toggle = button(strip, "Projektbereiche", () => setOpen(!open, true));
  toggle.id = "workshop-toggle"; toggle.setAttribute("aria-controls", "workshop");
  strip.append(tabs);
  const panel = el("section", document.body); panel.id = "workshop";
  panel.setAttribute("aria-label", "Projektbereiche");
  const header = el("div", panel); header.className = "workshop-header";
  el("div", header, "Projekt").className = "secondary";
  const title = el("h2", header); title.id = "workshop-project";
  const close = button(header, "‹ Einklappen", () => setOpen(false, true));
  close.setAttribute("aria-label", "Projektbereiche einklappen");
  const nav = el("nav", panel);
  nav.setAttribute("aria-label", "Projektbereich auswählen");
  const content = el("div", panel); content.id = "workshop-content"; content.role = "region";
  const back = button(panel, "Zurück zum Schreiben", returnToWriting); back.className = "workshop-back";
  let selected = Number(localStorage.getItem("stromscript-workshop-section") ?? 0);
  if (!Number.isInteger(selected) || selected < 0 || selected >= sections.length) selected = 0;
  let open = localStorage.getItem("stromscript-workshop-open") === null
    ? innerWidth >= 1200 : localStorage.getItem("stromscript-workshop-open") === "true";
  let snapshot: { owner: ReturnType<typeof activeEntry>; identity: unknown; roles: { id: string; name: string; takes: number; alias: string; applications: number; submitted: boolean }[]; applications: number; credits: number } | undefined;
  let stamp = "";
  const buttons = sections.map((label, index) => {
    const b = button(nav, label, () => {
      selected = index; localStorage.setItem("stromscript-workshop-section", String(index)); render();
    });
    b.id = `workshop-section-${index}`; b.setAttribute("aria-controls", content.id);
    return b;
  });
  nav.onkeydown = event => {
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0 || !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (i + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].click(); buttons[next].focus();
  };
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); returnToWriting(); }
  });
  function preserveScroll(action: () => void) {
    const main = document.querySelector<HTMLElement>("main")!, owner = activeEntry();
    const top = main.scrollTop, left = main.scrollLeft;
    action(); main.scrollTop = top; main.scrollLeft = left;
    const afterTop = main.scrollTop, afterLeft = main.scrollLeft;
    requestAnimationFrame(() => {
      if (activeEntry() === owner && main.scrollTop === afterTop && main.scrollLeft === afterLeft) {
        main.scrollTop = top; main.scrollLeft = left;
      }
    });
  }
  function returnToWriting() {
    if (open && innerWidth <= 1050) setOpen(false, true);
    if (activeEntry()) preserveScroll(() => editor.view.focus());
  }
  function setOpen(value: boolean, save = false) {
    preserveScroll(() => {
      open = value; panel.hidden = !open; toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("workshop-open", open);
      if (save) localStorage.setItem("stromscript-workshop-open", String(open));
      toggle.title = open ? "Projektbereiche einklappen" : "Projektbereiche öffnen";
      if (open) { refresh(); if (save) buttons[selected].focus(); }
      else toggle.focus({ preventScroll: true });
    });
  }
  function refresh() {
    const owner = activeEntry();
    title.textContent = owner?.name ?? "Kein Projekt geöffnet";
    toggle.title = open ? "Projektbereiche einklappen" : "Projektbereiche öffnen";
    back.disabled = !owner;
    if (!open) { snapshot = undefined; stamp = ""; return; }
    if (!owner) { snapshot = undefined; stamp = ""; render(); return; }
    const native = editor.state.doc.attrs.native;
    const project: Project = native?.project ?? {};
    // scriptIndex is already used by the editor; this is a cached projection,
    // not fromEditor/getJSON/production.analyze or a second paragraph scan.
    const indexed = scriptIndex(editor.state.doc).roles;
    const used = new Map(indexed.map(role => [role.id, role]));
    const ids = [...new Set([...(project.roleOrder ?? []).filter(id => project.roles?.[id] || used.has(id)), ...Object.keys(project.roles ?? {}), ...used.keys()])];
    const applications = new Map<string, number>();
    for (const application of project.applications ?? []) applications.set(application.role, (applications.get(application.role) ?? 0) + 1);
    const roles = ids.map(id => ({ id, name: used.get(id)?.name ?? project.roles?.[id]?.name ?? "Unbenannte Rolle", takes: used.get(id)?.takes ?? 0,
      alias: project.people?.[project.final?.[id] ?? ""]?.alias ?? native?.speakers?.[id] ?? "",
      applications: applications.get(id) ?? 0, submitted: !!project.coordination?.[id]?.submitted }));
    const next = JSON.stringify([owner.id, owner.name, native?.documentId, roles, project.applications?.length ?? 0, project.credits?.length ?? 0]);
    if (stamp === next && snapshot?.owner === owner) return;
    stamp = next; snapshot = { owner, identity: native?.documentId, roles, applications: project.applications?.length ?? 0, credits: project.credits?.length ?? 0 };
    render();
  }
  function action(label: string, callback: () => unknown) {
    const owner = snapshot?.owner, identity = snapshot?.identity;
    const b = button(content, label, () => {
      if (!b.isConnected || !owner || activeEntry() !== owner || editor.state.doc.attrs.native?.documentId !== identity) return;
      callback();
    });
    b.className = "workshop-action";
  }
  function render() {
    buttons.forEach((b, i) => { b.setAttribute("aria-current", String(i === selected)); b.tabIndex = i === selected ? 0 : -1; });
    content.setAttribute("aria-labelledby", buttons[selected].id);
    content.replaceChildren();
    if (!snapshot) { el("p", content, "Ein Projekt öffnen oder ein neues Skript anlegen."); return; }
    const { roles } = snapshot, assigned = roles.filter(role => role.alias);
    el("h3", content, sections[selected]);
    const note = (text: string) => el("p", content, text).className = "workshop-summary";
    const list = (items: typeof roles, detail: (role: typeof roles[number]) => string) => {
      const ul = el("ul", content); ul.className = "workshop-list";
      for (const role of items.slice(0, 20)) {
        const li = el("li", ul); el("strong", li, role.name); el("span", li, detail(role));
      }
      if (items.length > 20) note(`20 von ${items.length} Rollen angezeigt. Die vollständige Liste steht in der Verwaltung.`);
    };
    if (selected === 0) {
      note(`${roles.length} Rollen · ${assigned.length} besetzt · ${roles.length - assigned.length} offen`);
      list(roles, role => `${role.alias || "Noch nicht besetzt"} · ${role.takes} Takes`);
      action("Rollen verwalten", () => casting(editor, persist, 0));
    } else if (selected === 1) {
      note(`${snapshot.applications} Bewerbungen · ${assigned.length} besetzte Rollen`);
      list(roles, role => `${role.applications} Bewerbungen · ${role.alias || "Besetzung offen"}`);
      action("Casting und Bewerber verwalten", () => casting(editor, persist, 1));
    } else if (selected === 2) {
      note(`${assigned.filter(role => role.submitted).length} von ${assigned.length} besetzten Rollen: Takes eingereicht`);
      list(assigned, role => `${role.alias} · ${role.submitted ? "Takes eingereicht" : "Takes ausstehend"}`);
      if (!assigned.length) note("Noch keine Sprecher zugeordnet.");
      action("Sprecherkoordination öffnen", () => casting(editor, persist, 2));
    } else if (selected === 3) {
      note("Ein Generator für Castingtexte ist in diesem Programmstand noch nicht vorhanden.");
      note("Rollenbeschreibungen, Bewerbungen und Besetzungen stehen bereits in der Castingverwaltung bereit.");
      action("Castingverwaltung öffnen", () => casting(editor, persist, 1));
    } else {
      note(`${assigned.length} besetzte Rollen · ${snapshot.credits} weitere Credits`);
      note("Vorhanden: Rollen- und Sprecherskripte als PDF sowie Berichte mit CSV-, Kopier- und PDF-Ausgabe.");
      action("Sprecherunterlagen öffnen", () => openReports("Sprecher"));
      action("Berichte öffnen", () => openReports("Szenen"));
    }
  }
  for (const event of ["strom-document-changed", "strom-project-changed", "strom-saved"]) window.addEventListener(event, refresh);
  setOpen(open); refresh();
}
