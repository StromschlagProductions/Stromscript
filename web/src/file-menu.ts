import { offlineCheckButton } from "./offline-check";
import { refreshFloatingMenus } from "./menus";

/** Arrange existing command nodes; their handlers, IDs and availability stay owned
 * by the file, output and Drive workflows. Called once after those are installed. */
export function organizeFileMenu(menu: Element) {
  const command = (id: string) => menu.querySelector<HTMLElement>(`#${id}`)!;
  const recent = command("recent-projects").closest("details")!;
  const imports = [...menu.querySelectorAll<HTMLDetailsElement>(":scope > details.submenu")]
    .find(owner => owner.querySelector("summary")?.textContent === "Importieren")!;
  const submenu = (id: string, title: string, commands: HTMLElement[]) => {
    const owner = document.createElement("details");
    owner.id = id; owner.className = "submenu";
    const summary = document.createElement("summary"); summary.textContent = title;
    const panel = document.createElement("div"); panel.className = "submenu-items";
    panel.setAttribute("role", "group"); panel.setAttribute("aria-label", title);
    panel.append(...commands); owner.append(summary, panel);
    summary.addEventListener("click", event => {
      // Hover/touch may already have opened it before the click arrives.
      event.preventDefault(); owner.open = true; refreshFloatingMenus();
      if (event.detail === 0) panel.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    });
    return owner;
  };
  const exports = submenu("file-export-menu", "Exportieren", [command("menu-pdf"), command("fountain-export")]);
  const drive = submenu("file-drive-menu", "Google Drive", [command("drive-connect"), command("drive-documents"), command("drive-sync")]);
  const groups = [
    [command("new"), command("open"), recent],
    [command("save"), command("save-as"), command("download-copy"), command("local-backups"), offlineCheckButton()],
    [imports, exports],
    [command("preview"), command("print")],
    [drive],
  ];
  menu.replaceChildren(...groups.flatMap((group, index) => {
    if (!index) return group;
    const separator = document.createElement("div");
    separator.className = "menu-separator"; separator.setAttribute("role", "separator");
    return [separator, ...group];
  }));
}
