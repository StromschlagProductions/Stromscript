import { presentDialog } from "./window-frame";
import {productVersion} from './product-version';
import './intro.css';

const startupKey = 'stromscript-show-intro';
const asset = (name: string) => `${import.meta.env.BASE_URL}branding/startscreen/${name}`;
export {productVersion} from './product-version';

/** Device chrome only: no workspace, document or editor history is modified. */
export function initializeIntro() {
  let current: HTMLDialogElement | undefined;
  function open(startup = false) {
    if (current?.open) { current.querySelector<HTMLButtonElement>('.intro-continue')?.focus(); return; }
    const focused = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    const previous = focused?.closest('header nav > details')?.querySelector<HTMLElement>(':scope > summary') ?? focused;
    const dialog = document.createElement('dialog');
    current = dialog;
    dialog.id = 'stromscript-intro';
    dialog.setAttribute('aria-label', 'Über STROMSCRIPT');
    const image = (parent: HTMLElement, name: string, alt: string, className: string) => {
      const img = document.createElement('img');
      img.src = asset(name); img.alt = alt; img.className = className; img.draggable = false;
      parent.append(img); return img;
    };
    const close = document.createElement('button');
    close.className = 'intro-close'; close.textContent = '×'; close.setAttribute('aria-label', 'Über STROMSCRIPT schließen');
    close.onclick = () => dialog.close();
    const stage = document.createElement('div'); stage.className = 'intro-stage';
    const artwork = image(stage, 'george-steven-slogan-approved.webp', "George und Steven: LET THEM HEAR IT, DON'T TELL THEM.", 'intro-artwork');
    artwork.width = 2048; artwork.height = 1536;
    const title = document.createElement('div'); title.className = 'intro-title';
    image(title, 'emblem-master-1254.png', 'STROMSCRIPT-Doppelring-Emblem', 'intro-emblem');
    image(title, 'stromscript-wordmark-segoe-white.png', 'STROMSCRIPT', 'intro-wordmark');
    const versionLabel = document.createElement('p'); versionLabel.textContent = productVersion;
    const copyright = document.createElement('p'); copyright.textContent = '© 2026 Stromschlag Productions';
    title.append(versionLabel, copyright);
    const overlay = document.createElement('div'); overlay.className = 'intro-brand-overlay'; overlay.setAttribute('aria-hidden', 'true');
    image(overlay, 'emblem-master-1254.png', '', 'intro-emblem');
    image(overlay, 'stromscript-wordmark-segoe-white.png', '', 'intro-wordmark');
    image(overlay, 'stromschlag-productions-wordmark-segoe-white.png', '', 'intro-production');
    stage.append(title, overlay);
    const footer = document.createElement('div'); footer.className = 'intro-footer';
    image(footer, 'stromscript-wordmark-segoe-white.png', 'STROMSCRIPT', 'intro-static-wordmark');
    const info = document.createElement('p'); info.className = 'intro-info'; info.textContent = `${productVersion} · © 2026 Stromschlag Productions`;
    const choices = document.createElement('div'); choices.className = 'intro-choices';
    const label = document.createElement('label'), check = document.createElement('input');
    check.type = 'checkbox';
    try { check.checked = localStorage.getItem(startupKey) !== 'false'; } catch { check.checked = true; }
    const feedback = document.createElement('span'); feedback.role = 'status';
    check.onchange = () => {
      try { localStorage.setItem(startupKey, String(check.checked)); feedback.textContent = ''; }
      catch { feedback.textContent = 'Startwahl konnte nicht dauerhaft gespeichert werden.'; }
    };
    label.append(check, 'Beim Start anzeigen');
    const proceed = document.createElement('button'); proceed.className = 'intro-continue';
    proceed.textContent = startup ? 'Weiter' : 'Schließen'; proceed.autofocus = true;
    proceed.onclick = () => dialog.close();
    choices.append(label, proceed); footer.append(info, choices, feedback);
    dialog.append(close, stage, footer); document.body.append(dialog);
    dialog.addEventListener('cancel', event => { event.preventDefault(); dialog.close(); });
    dialog.addEventListener('close', () => {
      // Remove all animation/image nodes and listeners with this dialog. No
      // interval, animation frame or image polling survives a closed window.
      dialog.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      dialog.querySelectorAll('img').forEach(img => img.removeAttribute('src'));
      dialog.remove(); if (current === dialog) current = undefined;
      if (previous?.isConnected && !previous.closest('[inert]')) previous.focus({ preventScroll: true });
    }, { once: true });
    presentDialog(dialog);
  }
  const help = document.createElement('details');
  help.innerHTML = '<summary>Hilfe</summary><div class="menu-items"></div>';
  const about = document.createElement('button'); about.id = 'about-stromscript'; about.textContent = 'Über STROMSCRIPT';
  about.onclick = () => { help.open = false; open(); };
  // The help texts are a separate, lazily loaded part of the offline package.
  const manual = document.createElement('button'); manual.id = 'program-help-open'; manual.textContent = 'STROMSCRIPT-Hilfe';
  // Remember the writing position outside menus, so closing the help returns there.
  let writingFocus: Element | null = null;
  document.addEventListener('focusin', event => {
    const target = event.target as Element;
    if (!target.closest('header, nav, .floating-menu, .context-menu, #program-help, dialog')) writingFocus = target;
  });
  manual.onclick = () => { help.open = false; void import('./help/viewer').then(viewer => viewer.openProgramHelp(undefined, writingFocus)); };
  const changes=document.createElement('button');changes.id='release-history-open';changes.textContent='Was ist neu?';changes.onclick=()=>{help.open=false;void import('./release-history').then(module=>module.showReleaseHistory());};
  const homepage = document.createElement('button'); homepage.id = 'homepage-open'; homepage.textContent = 'STROMSCRIPT-Homepage';
  homepage.title = 'STROMSCRIPT-Produktseite in einem neuen Tab öffnen';
  homepage.onclick = () => { help.open = false; window.open('https://larseickstaedt.de/stromscript.html', '_blank', 'noopener'); };
  help.lastElementChild!.append(manual, changes, homepage, about); document.querySelector('header nav')!.append(help);
  let show = true;
  try { show = localStorage.getItem(startupKey) !== 'false'; } catch { /* Still closable without storage. */ }
  return () => { if (show) open(true); };
}
