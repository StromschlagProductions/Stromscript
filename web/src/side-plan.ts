import { shortToggle, type Ideas } from "./ideas";

/** Right sidebar: switch between the existing scene list and "Ideenpool",
 * which shows the one Story Forge idea list (no copy). Device preference only. */
export function initializeSidePanel(ideas: Ideas) {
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

  let view: "scenes" | "plan" = "scenes";
  try { if (localStorage.getItem("stromscript-side-view") === "plan") view = "plan"; } catch { /* device preference only */ }
  const returnToSide = () => { ideas.mount("side", list, list); toggle.render(); };
  function show(next: "scenes" | "plan", save = true) {
    view = next;
    scenesTab.setAttribute("aria-pressed", String(view === "scenes"));
    planTab.setAttribute("aria-pressed", String(view === "plan"));
    scenes.hidden = view !== "scenes";
    panel.hidden = view !== "plan";
    if (view === "plan") returnToSide();
    if (save) try { localStorage.setItem("stromscript-side-view", view); } catch { /* device preference only */ }
  }
  scenesTab.onclick = () => show("scenes");
  planTab.onclick = () => show("plan");
  returnToSide();
  show(view, false);
  return { returnToSide };
}
