import { refreshFloatingMenus } from './menus';

function touchSubmenu(owner: HTMLDetailsElement) {
  owner.querySelector('summary')!.addEventListener('click', event => {
    event.preventDefault(); owner.open = true; refreshFloatingMenus();
    if ((event as MouseEvent).detail === 0) owner.querySelector<HTMLElement>('button:not(:disabled),select:not(:disabled)')?.focus();
  });
}

/** Existing commands remain the owners of their behavior. The menus use the
 * same profile selector and handlers; they do not create another project model. */
export function distributeToolbarCommands() {
  const menus = [...document.querySelectorAll<HTMLDetailsElement>('header nav > details')];
  const contents = (name: string) => menus.find(m => m.querySelector('summary')?.textContent === name)!.querySelector<HTMLElement>('.menu-items')!;
  const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const refresh: (() => void)[] = [];
  function command(parent: HTMLElement, id: string, label: string) {
    const original = element<HTMLButtonElement>(id), button = document.createElement('button');
    button.id = 'menu-' + id; button.textContent = label; button.onclick = () => original.click(); parent.append(button);
    refresh.push(() => { button.disabled = original.disabled; button.setAttribute('aria-pressed', original.getAttribute('aria-pressed') ?? 'false'); });
  }
  const file = contents('Datei'), view = contents('Ansicht');
  file.append(element('fountain-export'), element('preview'), element('print'));
  command(file, 'pdf', 'PDF exportieren …');
  const profile = document.createElement('details'); profile.id = 'layout-profile-menu'; profile.className = 'submenu';
  profile.innerHTML = '<summary>Layoutprofil</summary><div class="submenu-items"></div>';
  const label = document.createElement('label'); label.append('Layoutprofil ', element('profile'));
  profile.lastElementChild!.append(label, element('font-import')); touchSubmenu(profile); view.append(profile);
  const zoomLabel = document.createElement('label'), zoom = document.createElement('select'), originalZoom = element<HTMLSelectElement>('zoom');
  zoomLabel.append('Skriptzoom ', zoom); zoom.id = 'menu-zoom'; zoom.setAttribute('aria-label', 'Skriptzoom'); zoom.innerHTML = originalZoom.innerHTML;
  zoom.onchange = () => { originalZoom.value = zoom.value; originalZoom.dispatchEvent(new Event('change', { bubbles: true })); };
  refresh.push(() => { zoom.value = originalZoom.value; zoom.disabled = originalZoom.disabled; }); view.append(zoomLabel);
  command(view, 'view-mode', 'Seiten / fortlaufende Ansicht');
  view.append(element('cast-toggle'), element('cover-toggle'), element('take-position').closest('label')!, element('format-colors'));
  for (const owner of menus) owner.addEventListener('toggle', () => { if (owner.open) refresh.forEach(update => update()); });
  refresh.forEach(update => update());
}

/** Runs once after optional modules have installed their commands. */
export function finalizeMenuLayout() {
  const menus = [...document.querySelectorAll<HTMLDetailsElement>('header nav > details')];
  const content = (name: string) => menus.find(m => m.querySelector('summary')?.textContent === name)!.querySelector<HTMLElement>('.menu-items')!;
  const element = (id: string) => document.getElementById(id)!;
  const separator = () => { const hr = document.createElement('hr'); hr.className = 'menu-separator'; return hr; };
  const edit = content('Bearbeiten');
  const direction = element('insert-direction');
  direction.removeAttribute('role');
  direction.setAttribute('aria-label', 'Spielanweisung im Dialog · Strg+Enter'); direction.title = 'Spielanweisung im Dialog · Strg+Enter';
  direction.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3C3 6 3 18 8 21 M16 3c5 3 5 15 0 18 M10 8h4 M10 12h4 M10 16h4"/></svg>';
  document.querySelectorAll('.toolbar-group')[2].prepend(direction);
  // Formatting proxies call these original handlers. Keep them out of menus
  // and the tab sequence without duplicating their editing implementation.
  const handlers = document.createElement('div'); handlers.hidden = true; handlers.id = 'script-command-handlers';
  handlers.append(element('bold'), element('italic'), element('underline')); document.querySelector('#app')!.append(handlers);
  const standard = ['undo', 'redo', 'cut', 'copy', 'paste', 'paste-current'].map(element);
  const extras = [...edit.children].filter(node => !standard.includes(node as HTMLElement) && node.id !== 'spelling-settings-open' && !(node as HTMLElement).classList.contains('submenu'));
  edit.replaceChildren(...standard, separator(), element('spelling-settings-open'), ...extras);
  // Fountain remains in the context menu and on its established shortcuts.
  const view = content('Ansicht'), remaining = new Set([...view.children]);
  const detached = new Map([...view.querySelectorAll<HTMLElement>('[id]')].map(node => [node.id, node]));
  const add = (id: string) => { const node = detached.get(id) ?? element(id); remaining.delete(node.closest('label') ?? node); view.append(node.closest('label') ?? node); };
  view.replaceChildren();
  add('layout-profile-menu'); add('format-colors'); add('take-position'); view.append(separator());
  add('ui-scale-settings'); add('menu-zoom'); view.append(separator());
  add('focus'); add('nav'); add('cast-toggle'); view.append(separator());
  add('cover-toggle'); add('menu-view-mode');
  for (const id of ['overview-size-menu', 'page-settings']) { if (detached.has(id)) add(id); }
  // Preserve future view commands even if another feature registered them.
  remaining.forEach(node => { if (node.isConnected || node.parentElement === null) view.append(node); });
  element('nav').textContent = 'Rechte Seitenleiste ein-/ausblenden · F6';
  element('cast-toggle').textContent = 'Szenenbesetzung anzeigen';
  element('cover-toggle').textContent = 'Titelblatt im Editor';
  const states = () => {
    element('focus').setAttribute('aria-pressed', String(document.body.classList.contains('focus')));
    element('cast-toggle').setAttribute('aria-pressed', String(document.body.dataset.cast === 'visible'));
    element('cover-toggle').setAttribute('aria-pressed', String(!document.body.classList.contains('hide-cover')));
  };
  new MutationObserver(states).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-cast'] }); states();
  const project = document.createElement('details'); project.className = 'submenu'; project.id = 'file-project-menu';
  project.innerHTML = '<summary>Projekt</summary><div class="submenu-items"></div>';
  project.lastElementChild!.append(element('locations')); touchSubmenu(project); content('Datei').append(separator(), project);
  element('archive').remove();
}
