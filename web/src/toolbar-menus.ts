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
  const profile = element<HTMLSelectElement>('profile'); profile.setAttribute('aria-label', 'Layoutprofil');
  const label = document.createElement('label'); label.append('Layoutprofil ', profile);
  view.append(label, element('font-import'));
  const zoomLabel = document.createElement('label'), zoom = document.createElement('select'), originalZoom = element<HTMLSelectElement>('zoom');
  zoomLabel.append('Skriptzoom ', zoom); zoom.id = 'menu-zoom'; zoom.setAttribute('aria-label', 'Skriptzoom'); zoom.innerHTML = originalZoom.innerHTML;
  zoom.onchange = () => { originalZoom.value = zoom.value; originalZoom.dispatchEvent(new Event('change', { bubbles: true })); };
  refresh.push(() => { zoom.value = originalZoom.value; zoom.disabled = originalZoom.disabled; }); view.append(zoomLabel);
  view.append(element('cast-position').closest('label')!, element('cover-toggle'), element('take-position').closest('label')!, element('format-colors'));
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
  // Ctrl+Enter remains an editor command; its former menu entry is retired.
  document.getElementById('insert-direction')?.remove();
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
  add('ui-scale-select');add('menu-zoom');add('focus');add('nav');
  const left=document.createElement('button');left.id='menu-left-sidebar';left.textContent='Linke Seitenleiste ein-/ausblenden · Umschalt+F6';
  left.onclick=()=>window.dispatchEvent(new Event('strom-toggle-left-sidebar'));view.append(left);
  add('overview-size-menu');view.append(separator());
  add('profile');add('format-colors');add('take-position');add('cast-position');add('page-settings');
  // The private script font belongs to the existing Google Drive area. The
  // same command shows its verified local state and opens the one setup window.
  const font=detached.get('font-import')!;remaining.delete(font);
  document.querySelector('#file-drive-menu > .submenu-items')!.append(font);
  remaining.delete(detached.get('cover-toggle')!);
  const hidden=document.createElement('div');hidden.hidden=true;hidden.append(detached.get('cover-toggle')!);document.querySelector('#app')!.append(hidden);
  remaining.forEach(node=>{if((node as HTMLElement).classList.contains('menu-separator'))return;if(node.isConnected||node.parentElement===null)view.append(node);});
  element('nav').textContent='Rechte Seitenleiste ein-/ausblenden · F6';
  const coverEditor=document.createElement('button');coverEditor.id='cover-editor-open';coverEditor.textContent='Titelblatt-Editor …';
  coverEditor.onclick=()=>window.dispatchEvent(new Event('strom-open-cover-editor'));content('Werkzeuge').prepend(coverEditor);
  const states = () => {
    element('focus').setAttribute('aria-pressed', String(document.body.classList.contains('focus')));
    element('menu-left-sidebar').setAttribute('aria-pressed',String(document.body.classList.contains('workshop-open')));
  };
  new MutationObserver(states).observe(document.body, { attributes: true, attributeFilter: ['class'] }); states();
  const project = document.createElement('details'); project.className = 'submenu'; project.id = 'file-project-menu';
  project.innerHTML = '<summary>Projekt</summary><div class="submenu-items"></div>';
  project.lastElementChild!.append(element('locations')); touchSubmenu(project); content('Datei').append(separator(), project);
  element('archive').remove();
}
