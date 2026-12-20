/** Existing commands remain the owners of their behavior. The regular menus
 * provide keyboard-accessible entry points when toolbar groups scroll away. */
export function distributeToolbarCommands() {
  const menus = [...document.querySelectorAll<HTMLDetailsElement>("header nav > details")];
  const menu = (name: string) => menus.find(m => m.querySelector("summary")?.textContent === name)!;
  const contents = (name: string) => menu(name).querySelector<HTMLElement>(".menu-items")!;
  const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const refresh: (() => void)[] = [];
  function command(parent: HTMLElement, id: string, label: string, action?: () => void) {
    const original = element<HTMLButtonElement>(id), button = document.createElement("button");
    button.id = "menu-" + id; button.textContent = label;
    button.onclick = action ?? (() => original.click()); parent.append(button);
    refresh.push(() => { button.disabled = original.disabled; button.setAttribute("aria-pressed", original.getAttribute("aria-pressed") ?? "false"); });
  }
  function select(parent: HTMLElement, id: string, title: string) {
    const original = element<HTMLSelectElement>(id), label = document.createElement("label"), copy = document.createElement("select");
    label.textContent = title + " "; copy.id = "menu-" + id; copy.setAttribute("aria-label", title);
    copy.innerHTML = original.innerHTML;
    copy.onchange = () => { original.value = copy.value; original.dispatchEvent(new Event("change", { bubbles: true })); };
    refresh.push(() => { copy.value = original.value; copy.disabled = original.disabled; });
    label.append(copy); parent.append(label);
  }
  const file = contents("Datei"), edit = contents("Bearbeiten"), view = contents("Ansicht"), tools = contents("Werkzeuge");
  // Move existing menu commands instead of leaving conflicting categories.
  file.append(element("fountain-export"), element("preview"), element("print"));
  command(file, "pdf", "PDF exportieren …");
  command(file, "cover", "Titelblatt gestalten …");
  command(edit, "quick-search", "Suchen … · Strg+F");
  select(edit, "kind", "Skriptformat");
  for (const [id, label] of [["left", "Linksbündig"], ["center", "Zentriert"], ["right", "Rechtsbündig"], ["justify", "Blocksatz"], ["default", "Profilausrichtung wiederherstellen"]])
    command(edit, "quick-align-" + id, label);
  select(view, "profile", "Layoutprofil"); select(view, "zoom", "Skriptzoom");
  command(view, "view-mode", "Seiten / fortlaufende Ansicht");
  view.append(element("cast-toggle"), element("cover-toggle"), element("take-position").closest("label")!, element("format-colors"));
  // I26: Das Figur-Symbol öffnet den Reiter „Rollen“; der Menüeintrag öffnet
  // weiterhin die unveränderte Besetzung.
  command(tools, "casting", "Rollen & Besetzung", () => window.dispatchEvent(new Event("strom-open-casting"))); const reports = document.createElement("button");
  reports.id = "menu-reports"; reports.textContent = "Unterlagen & Berichte";
  reports.onclick = () => window.dispatchEvent(new Event("strom-open-reports")); tools.append(reports);
  refresh.push(() => { reports.disabled = element<HTMLButtonElement>("casting").disabled; });
  for (const owner of menus) owner.addEventListener("toggle", () => { if (owner.open) refresh.forEach(update => update()); });
  refresh.forEach(update => update());
}
