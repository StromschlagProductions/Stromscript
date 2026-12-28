import {coreEnabled,watchCore} from './extensions/core';
import type { Editor } from "@tiptap/core";
import { shortToggle, type Ideas } from "./ideas";
import { mountRolePanel } from "./role-solo-panel";
import { mountSceneFocus } from "./scene-focus-control";
import {attachStationGroups} from './side-station-groups';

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
  const scenePanel = document.createElement('section');
  scenePanel.id = 'scene-panel'; scenePanel.className = 'scene-panel';
  scenePanel.setAttribute('aria-label', 'Szenennavigation');
  scenes.before(scenePanel); scenePanel.append(scenes);
  const sceneFocus = mountSceneFocus(editor, scenes, () => ideas.markFocused('script'));
  
  const panel = document.createElement("section");
  panel.id = "plan-panel"; panel.setAttribute("aria-label", "Ideenpool");
  const bar = document.createElement("div"); bar.className = "plan-bar";
  const list = document.createElement("div"); list.className = "plan-list";
  const hints = document.createElement("p"); hints.className = "ideas-hints";
  hints.textContent = "Enter: neuer Gedanke · Umschalt+Enter: neue Zeile · Alt+↑↓: verschieben";
  panel.append(bar, list, hints);
  scenePanel.after(panel);
  const toggle = shortToggle(ideas, "side", bar);
  const disposeGroups=attachStationGroups(ideas,bar,list);editor.on('destroy',disposeGroups);
  const roles = document.createElement("section");
  panel.after(roles);
  mountRolePanel(editor, roles);

  type View = "scenes" | "plan" | "roles";
  let view: View = "scenes";
  try {
    const saved = localStorage.getItem("stromscript-side-view");
    if (saved === "plan" || saved === "roles") view = saved;
  } catch { /* device preference only */ }
  const returnToSide = () => { if(coreEnabled("ideas")){ideas.mount("side", list, list); toggle.render();}else ideas.park(); };
  function show(next: View, save = true) {
    view = next === "plan" && !coreEnabled("ideas") ? "scenes" : next;
    scenesTab.setAttribute("aria-pressed", String(view === "scenes"));
    planTab.setAttribute("aria-pressed", String(view === "plan"));
    rolesTab.setAttribute("aria-pressed", String(view === "roles"));
    scenes.hidden = view !== "scenes";
    scenePanel.hidden = view !== "scenes";
    sceneFocus.row.hidden = view !== "scenes";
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
  watchCore(()=>{if(coreEnabled("ideas"))rolesTab.before(planTab);else planTab.remove();if(!coreEnabled("ideas")){if(view==="plan")show("scenes");if(!document.body.classList.contains("production-area"))ideas.park();}});
  if(coreEnabled("ideas"))rolesTab.before(planTab);else planTab.remove();
  returnToSide();
  show(view, false);
  return { returnToSide };
}
