import type { Editor } from "@tiptap/core";
import { activeEntry } from "./workspace";
import { casting } from "./management";
import { el, button } from "./dialog";
import { flushDocumentControls } from "./edit-leases";
import "./workshop.css";

const sections = ["Skript", "Rollen und Besetzung", "Casting und Bewerber", "Sprecherkoordination", "Castingtexte", "Unterlagen und Berichte"];
/** Device navigation owns no document data. Existing entry-bound author forms
 * are presented in the main work area; the live editor and its history survive. */
export function initializeWorkshop(editor: Editor, persist: () => unknown, openReports: (type: string, host?: HTMLElement) => unknown) {
  const tabs = document.querySelector<HTMLElement>("#document-tabs")!;
  const strip = el("div", document.body); strip.id = "document-strip"; tabs.before(strip);
  const heading = el("div", strip); heading.id = "workshop-heading";
  const toggle = button(heading, "‹", () => setOpen(!open, true));
  toggle.id = "workshop-toggle"; toggle.setAttribute("aria-controls", "workshop");
  const title = el("span", heading); title.id = "workshop-project";
  strip.append(tabs);
  const panel = el("section", document.body); panel.id = "workshop";
  panel.setAttribute("aria-label", "Projektbereiche");
  const nav = el("nav", panel); nav.setAttribute("aria-label", "Projektbereich auswählen");
  const content = el("section", document.body); content.id = "workshop-content";
  content.setAttribute("aria-label", "Projektarbeitsbereich"); content.hidden = true;
  let selected = 0, generation = 0;
  let motionEnd: ReturnType<typeof setTimeout> | undefined;
  let owner = activeEntry();
  let open = localStorage.getItem("stromscript-workshop-open") === null
    ? innerWidth >= 1200 : localStorage.getItem("stromscript-workshop-open") === "true";
  const main = document.querySelector<HTMLElement>("main")!;
  const buttons = sections.map((label, index) => {
    const b = button(nav, label, () => select(index));
    b.id = `workshop-section-${index}`; b.setAttribute("aria-controls", index ? content.id : main.id || "script-frame");
    return b;
  });
  nav.onkeydown = event => {
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0 || !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (i + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    // Arrow keys explore navigation without opening expensive author forms.
    buttons.forEach((b, n) => b.tabIndex = n === next ? 0 : -1);
    buttons[next].focus();
  };
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); if (innerWidth <= 1050) setOpen(false, true); select(0); }
  });
  function preserveScroll(action: () => void) {
    const current = activeEntry(), top = main.scrollTop, left = main.scrollLeft;
    action(); main.scrollTop = top; main.scrollLeft = left;
    const afterTop = main.scrollTop, afterLeft = main.scrollLeft;
    requestAnimationFrame(() => {
      if (activeEntry() === current && main.scrollTop === afterTop && main.scrollLeft === afterLeft) {
        main.scrollTop = top; main.scrollLeft = left;
      }
    });
  }
  function select(index: number) {
    const token = ++generation;
    flushDocumentControls();
    content.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(d => d.close());
    content.replaceChildren(); selected = index;
    buttons.forEach((b, i) => { b.setAttribute("aria-current", String(i === selected)); b.tabIndex = i === selected ? 0 : -1; });
    const producing = index !== 0 && !!activeEntry();
    preserveScroll(() => {
      document.body.classList.toggle("production-area", producing);
      main.inert = producing; main.setAttribute("aria-hidden", String(producing)); content.hidden = !producing;
    });
    if (!producing) { preserveScroll(() => editor.view.focus()); return; }
    content.setAttribute("aria-labelledby", buttons[index].id);
    if (open && innerWidth <= 1050) setOpen(false, true);
    if (index <= 3) casting(editor, persist, (index - 1) as 0 | 1 | 2, content);
    else if (index === 5) openReports("Sprecher", content);
    else {
      el("h2", content, "Castingtexte");
      el("p", content, "Der Castingtext-Generator ist in diesem Zwischenstand noch nicht verfügbar. Rollenbeschreibungen und Bewerbungen stehen unter Casting und Bewerber bereit.");
    }
    const dialog = content.querySelector("dialog");
    dialog?.addEventListener("close", () => { if (generation === token) select(0); }, { once: true });
    // The existing dialog's title is contextual when embedded in this area.
    if (index <= 3) dialog?.querySelector("h2")?.replaceChildren(document.createTextNode(sections[index]));
  }
  function setOpen(value: boolean, save = false) {
    if (save) {
      clearTimeout(motionEnd); document.body.classList.add("workshop-moving");
      motionEnd = setTimeout(() => document.body.classList.remove("workshop-moving"), 260);
    }
    preserveScroll(() => {
      open = value; panel.inert = !open; panel.setAttribute("aria-hidden", String(!open));
      toggle.textContent = open ? "‹" : "›";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Projektbereiche einklappen" : "Projektbereiche öffnen");
      toggle.title = open ? "Projektbereiche einklappen" : "Projektbereiche öffnen";
      document.body.classList.toggle("workshop-open", open);
      if (save) { localStorage.setItem("stromscript-workshop-open", String(open)); toggle.focus({ preventScroll: true }); }
    });
  }
  function updateTitle() { title.textContent = activeEntry()?.name ?? "Kein Projekt geöffnet"; title.title = title.textContent; }
  window.addEventListener("strom-document-changed", () => {
    const next = activeEntry(); updateTitle();
    if (next !== owner) { owner = next; select(selected); }
  });
  window.addEventListener("strom-document-replaced", () => { if (selected) select(0); });
  for (const event of ["strom-project-changed", "strom-saved"]) window.addEventListener(event, updateTitle);
  setOpen(open); updateTitle();
  buttons[0].setAttribute("aria-current", "true"); buttons.slice(1).forEach(b => b.tabIndex = -1);
}
