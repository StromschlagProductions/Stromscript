import type { Editor } from "@tiptap/core";
import { shortToggle, type Ideas } from "./ideas";
import { mountRolePanel } from "./role-solo-panel";

/** Right sidebar: switch between the existing scene list, "Ideenpool",
 * which shows the one Story Forge idea list (no copy), and "Rollen" with
 * Solo/Mute per channel (I26). Device preference only. */
export function initializeSidePanel(ideas: Ideas, editor: Editor) {
  const aside = document.querySelector<HTMLElement>("#scene-navigator") ?? document.querySelector<HTMLElement>("aside")!;
  const scenes = aside.querySelector<HTMLElement>("#scenes")!;
  const heading = aside.querySelector<HTMLElement>(":scope > h2");
  const tabs = document.createElement("div");
  tabs.className = "side-tabs"; tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Seitenleiste umschalten");
  const tab = (id: string, label: string, panel: string) => {
    const b = document.createElement("button");
    b.type = "button"; b.id = id; b.textContent = label; b.setAttribute("aria-controls", panel);
    // Pointer use keeps the author's writing focus, like the navigator toggle.
    b.onpointerdown = e => { if (e.button === 0) e.preventDefault(); };
    tabs.append(b);
    return b;
  };
  const scenesTab = tab("side-tab-scenes", "Szenen", "scenes");
  const planTab = tab("side-tab-plan", "Ideenpool", "plan-panel");
  const rolesTab = tab("side-tab-roles", "Rollen", "roles-panel");
  if (heading) heading.replaceWith(tabs); else aside.prepend(tabs);
  
  const panel = document.createElement("section");
  panel.id = "plan-panel"; panel.setAttribute("aria-label", "Ideenpool");
  const bar = document.createElement("div"); bar.className = "plan-bar";
  const list = document.createElement("div"); list.className = "plan-list";
  const hints = document.createElement("p"); hints.className = "ideas-hints";
  hints.textContent = "Enter: neuer Gedanke · Umschalt+Enter: neue Zeile · Alt+↑↓: verschieben";
  panel.append(bar, list, hints);
  scenes.after(panel);
  const toggle = shortToggle(ideas, "side", bar);
  const forge = document.createElement("button");
  forge.type = "button"; forge.className = "plan-open-forge"; forge.textContent = "In Story Forge öffnen";
  forge.onclick = () => window.dispatchEvent(new Event("strom-open-forge-ideas"));
  // The thought with the caret, shown in the large planning view.
  const plan = document.createElement("button");
  plan.type = "button"; plan.className = "plan-show-timeline"; plan.textContent = "In Planung zeigen";
  plan.title = "Den aktuellen Gedanken in der Story-Forge-Zeitleiste zeigen";
  plan.onpointerdown = e => { if (e.button === 0) e.preventDefault(); };
  plan.onclick = () => window.dispatchEvent(new CustomEvent("strom-open-forge-plan", { detail: ideas.currentId() }));
  bar.append(plan, forge);

  const roles = document.createElement("section");
  panel.after(roles);
  mountRolePanel(editor, roles);

  type View = "scenes" | "plan" | "roles";
  let view: View = "scenes";
  try {
    const saved = localStorage.getItem("stromscript-side-view");
    if (saved === "plan" || saved === "roles") view = saved;
  } catch { /* device preference only */ }
  const returnToSide = () => { ideas.mount("side", list, list); toggle.render(); };
  function show(next: View, save = true) {
    view = next;
    scenesTab.setAttribute("aria-pressed", String(view === "scenes"));
    planTab.setAttribute("aria-pressed", String(view === "plan"));
    rolesTab.setAttribute("aria-pressed", String(view === "roles"));
    scenes.hidden = view !== "scenes";
    panel.hidden = view !== "plan";
    roles.hidden = view !== "roles";
    if (view === "plan") returnToSide();
    if (save) try { localStorage.setItem("stromscript-side-view", view); } catch { /* device preference only */ }
  }
  scenesTab.onclick = () => show("scenes");
  planTab.onclick = () => show("plan");
  rolesTab.onclick = () => show("roles");
  // Das Figur-Symbol der Werkzeugleiste öffnet diesen Reiter (I26).
  window.addEventListener("strom-open-roles", () => {
    if (document.body.classList.contains("production-area")) document.getElementById("workshop-section-0")?.click();
    const toggle = document.getElementById("navigator-toggle");
    if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    show("roles");
  });
  returnToSide();
  show(view, false);
  return { returnToSide };
}
