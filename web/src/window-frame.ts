/** Shared chrome for app-owned floating dialogs. No document/model dependency.
 * Installed explicitly at presentation; global listeners live only while open. */
import './window-frame.css';

type Geometry = { x: number; y: number; width: number; height: number };
type Options = { title?: string; resizable?: boolean; modal?: boolean; /** Device key: the window opens again where the author left it. */ remember?: string };
type Frame = { start(origin: HTMLElement | null): void; maximize(): boolean; grow(width?: number): void };
const frames = new WeakMap<HTMLDialogElement, Frame>();
let front = 1100;

export function presentDialog(dialog: HTMLDialogElement, options: Options = {}) {
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const origin = active?.closest('header nav > details')?.querySelector<HTMLElement>(':scope > summary') ?? active;
  if (options.modal === false) dialog.show(); else dialog.showModal();
  // Existing builders append their controls synchronously after presenting.
  // No global DOM observer or intercepted browser API is needed.
  queueMicrotask(() => {
    if (!dialog.isConnected || !dialog.open) return;
    let frame = frames.get(dialog);
    if (!frame) { frame = mount(dialog, options); frames.set(dialog, frame); }
    frame.start(origin);
  });
}

export function maximizeWindow(dialog: HTMLDialogElement) {
  return frames.get(dialog)?.maximize() ?? false;
}

/** Enlarge a window to its content, up to the screen. It never shrinks while
 * open, so its controls stay in place, and never overrides a chosen size. */
export function growWindow(dialog: HTMLDialogElement, contentWidth = 0) { frames.get(dialog)?.grow(contentWidth); }

function mount(d: HTMLDialogElement, options: Options): Frame {
  const focused = d.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined;
  const intro = d.id === 'stromscript-intro', help = d.id === 'program-help';
  const title = options.title ?? d.getAttribute('aria-label') ?? d.querySelector('h2')?.textContent ?? 'STROMSCRIPT';
  d.setAttribute('aria-label', title);
  const initial = d.getBoundingClientRect();
  const resizable = options.resizable ?? (help || d.matches('.script-tool,.runtime-comparison,.consultation-dialog,.project-picker,.clipboard-dialog,.locations-dialog,.cover-editor,.drive-dialog,#spelling-settings,#report-dialog') || !!d.querySelector('textarea'));
  const node = (tag: string, name: string) => { const el = document.createElement(tag); el.className = name; return el; };
  const head = d.querySelector<HTMLElement>(':scope > .help-head') ?? node('div', 'window-head');
  head.classList.add('window-head'); head.tabIndex = 0;
  head.setAttribute('role', 'group'); head.setAttribute('aria-label', `${title} – Fenster verschieben`);
  head.title = 'Titelleiste ziehen · mit Fokus: Pfeiltasten verschieben, Umschalt+Pfeiltasten Größe ändern';
  let heading = head.querySelector('h2') ?? d.querySelector('h2');
  if (!heading) { heading = document.createElement('h2'); heading.textContent = title; }
  head.prepend(heading);
  const dismiss = d.querySelector<HTMLButtonElement>('.help-close,.intro-close') ?? document.createElement('button');
  dismiss.classList.add('window-close'); dismiss.type = 'button'; dismiss.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  if (!dismiss.hasAttribute('aria-label')) dismiss.setAttribute('aria-label', `${title} schließen`);
  dismiss.title = 'Schließen · Escape';
  // The cancel event is the existing Escape contract, including busy/dirty guards.
  const cancel = () => { if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(''); };
  dismiss.onclick = cancel; head.append(dismiss);
  const foot = intro ? d.querySelector<HTMLElement>('.intro-footer')! : node('div', 'window-footer');
  foot.classList.add('window-footer');
  if (!intro) {
    const close = [...d.querySelectorAll<HTMLButtonElement>('button')].find(b => b !== dismiss && b.textContent?.trim() === 'Schließen');
    if (close) { close.type = 'button'; foot.append(close); }
    else {
      // Decision dialogs retain their actual actions, without an extra close.
      // Only direct action buttons move; nested forms keep their submit owner.
      for (const b of [...d.children]) if (b instanceof HTMLButtonElement) foot.append(b);
      const actions = [...d.querySelectorAll<HTMLElement>('div')].find(row => row.children.length > 0 && [...row.children].every(child => child instanceof HTMLButtonElement));
      if (actions && actions !== head && !head.contains(actions)) {
        const form = actions.closest('form');
        if (form) {
          form.id ||= `window-form-${++front}`;
          actions.querySelectorAll('button').forEach(button => button.setAttribute('form', form.id));
        }
        foot.append(actions);
      }
    }
  }
  const body = node('div', 'window-body');
  for (const child of [...d.childNodes]) if (child !== head && child !== foot) body.append(child);
  d.append(head, body); if (foot.childNodes.length) d.append(foot);
  d.classList.add('app-window');
  if (help) body.classList.add('window-help-body');
  const handle = resizable ? node('button', 'window-resize') as HTMLButtonElement : undefined;
  if (handle) { handle.type = 'button'; handle.setAttribute('aria-label', `${title} – Fenstergröße ändern`); handle.title = 'Ziehen oder Pfeiltasten: Fenstergröße ändern'; d.append(handle); }
  d.dataset.resizable = String(resizable);
  focused?.focus({preventScroll:true});
  let geometry: Geometry | undefined, restore: Geometry | undefined, compactRestore: Geometry | undefined, full = false, running = false, sized = false;
  const memory = options.remember && `stromscript-window-${options.remember}`;
  let controller: AbortController | undefined, observer: ResizeObserver | undefined;
  let returnTo: HTMLElement | null = null;
  const viewport = () => {
    const v = window.visualViewport;
    return { x: v?.offsetLeft ?? 0, y: v?.offsetTop ?? 0, width: v?.width ?? innerWidth, height: v?.height ?? innerHeight };
  };
  const read = (): Geometry => { const r = d.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
  const constrain = (g: Geometry): Geometry => {
    const v = viewport(), gap = 4, scale = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale')) || 1;
    const width = Math.min(v.width - gap * 2, Math.max(Math.min(320 * scale, v.width - gap * 2), g.width));
    const height = Math.min(v.height - gap * 2, Math.max(Math.min((resizable ? 220 : 160) * scale, v.height - gap * 2), g.height));
    return { width, height, x: Math.max(v.x + gap, Math.min(v.x + v.width - width - gap, g.x)), y: Math.max(v.y + gap, Math.min(v.y + v.height - height - gap, g.y)) };
  };
  if (memory) try {
    const saved = JSON.parse(localStorage.getItem(memory) ?? 'null');
    if (saved && ['x','y','width','height'].every(key => Number.isFinite(saved[key]))) { geometry = { x: saved.x, y: saved.y, width: saved.width, height: saved.sized === true ? saved.height : initial.height }; sized = saved.sized === true; }
  } catch { /* default place */ }
  const store = () => { if (memory && geometry) try { localStorage.setItem(memory, JSON.stringify({ ...geometry, sized })); } catch { /* this session only */ } };
  const write = (g: Geometry) => {
    Object.assign(d.style, { position: 'fixed', inset: 'auto', margin: '0', left: `${g.x}px`, top: `${g.y}px`, width: `${g.width}px`, height: `${g.height}px` });
  };
  const fit = () => {
    if (!d.open || !d.isConnected) { stop(); return; }
    const v = viewport();
    if (v.width <= 600) {
      compactRestore ??= read();
      // Writing tools keep the established lower part of a small screen, so
      // the non-modal editor can still be touched and corrected above them.
      const chrome = head.getBoundingClientRect().height + foot.getBoundingClientRect().height;
      const height = d.classList.contains('script-tool') ? Math.min(v.height, Math.max(v.height * .6, chrome + 96)) : v.height;
      write({ x: v.x, y: v.y + v.height - height, width: v.width, height });
    }
    else if (full) write({ x: v.x, y: v.y, width: v.width, height: v.height });
    else if (compactRestore) { geometry = constrain(geometry ?? compactRestore); compactRestore = undefined; write(geometry); }
    else if (geometry) { geometry = constrain(geometry); write(geometry); }
    else {
      // Keep native centering/right-side anchors until the user moves or resizes.
      const current = read(), bounded = constrain(current);
      if (Math.abs(current.x - bounded.x) > 1 || Math.abs(current.y - bounded.y) > 1 || Math.abs(current.width - bounded.width) > 1 || Math.abs(current.height - bounded.height) > 1) write(bounded);
    }
  };
  const raise = () => { d.style.zIndex = String(++front); };
  const adjust = (dx: number, dy: number, size: boolean) => {
    if (full || viewport().width <= 600) return;
    const r = read(); geometry = constrain(size ? { ...r, width: r.width + dx, height: r.height + dy } : { ...r, x: r.x + dx, y: r.y + dy }); if (size) sized = true; write(geometry); store();
  };
  const keys = (e: KeyboardEvent, size = false) => {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    if ((size || e.shiftKey) && !resizable) return;
    e.preventDefault(); e.stopPropagation();
    adjust(e.key === 'ArrowLeft' ? -16 : e.key === 'ArrowRight' ? 16 : 0, e.key === 'ArrowUp' ? -16 : e.key === 'ArrowDown' ? 16 : 0, size || e.shiftKey);
  };
  head.addEventListener('keydown', e => keys(e)); handle?.addEventListener('keydown', e => keys(e, true));
  const drag = (target: HTMLElement, size: boolean) => {
    target.addEventListener('pointerdown', e => {
      if (e.button !== 0 || full || viewport().width <= 600 || (!size && (e.target as Element).closest('button,input,select,textarea,a,[contenteditable]'))) return;
      // Geometry gestures must not blur a pending author form and thereby
      // commit its change handler. Keyboard users focus the frame with Tab.
      e.preventDefault(); raise();
      const start = read(), x = e.clientX, y = e.clientY;
      target.setPointerCapture(e.pointerId);
      const move = (event: PointerEvent) => {
        if (event.pointerId !== e.pointerId) return;
        geometry = constrain(size ? { ...start, width: start.width + event.clientX - x, height: start.height + event.clientY - y } : { ...start, x: start.x + event.clientX - x, y: start.y + event.clientY - y }); if (size) sized = true; write(geometry);
      };
      const end = () => { store(); target.removeEventListener('pointermove', move); target.removeEventListener('lostpointercapture', end); };
      target.addEventListener('pointermove', move); target.addEventListener('lostpointercapture', end, {once:true});
    });
  };
  drag(head, false); if (handle) drag(handle, true);
  d.addEventListener('pointerdown', raise, {passive:true});
  d.addEventListener('focusin', raise);
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); cancel(); } });
  function stop() { running = false; controller?.abort(); observer?.disconnect(); }
  d.addEventListener('close', stop);
  d.addEventListener('close', () => {
    // Let existing specialist close handlers keep their own focus contract.
    // Native dialogs whose menu opener has disappeared still have a visible
    // top-level menu target instead of leaving keyboard focus on the body.
    const target = returnTo; returnTo = null;
    if ((document.activeElement === document.body || d.contains(document.activeElement)) && target?.isConnected && !target.closest('[inert]') && target.getClientRects().length) target.focus({preventScroll:true});
  });
  return {
    grow(contentWidth = 0) {
      if (!d.open || full || sized || viewport().width <= 600) return;
      const style = getComputedStyle(body), missing = Math.ceil(contentWidth - (body.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)));
      if (missing > 0) { const now = read(), wide = constrain({ ...now, x: now.x - missing, width: now.width + missing }); if (geometry) geometry = wide; write(wide); }
      const r = read(), extra = body.scrollHeight - body.clientHeight;
      if (extra > 0) { const next = constrain({ ...r, height: r.height + extra + 1 }); if (geometry) geometry = next; write(next); }
    },
    start(origin) {
      if (running) { fit(); return; }
      returnTo = origin;
      running = true; controller = new AbortController(); const signal = controller.signal;
      window.addEventListener('resize', fit, {signal}); window.addEventListener('strom-layout', fit, {signal});
      window.visualViewport?.addEventListener('resize', fit, {signal}); window.visualViewport?.addEventListener('scroll', fit, {signal});
      observer = new ResizeObserver(fit); observer.observe(d); observer.observe(head);
      if (!geometry && !full) {
        // Chrome is added around the old content, keeping its original anchor.
        const r = read(); const anchored = { ...r, x: initial.x, y: initial.y };
        if (initial.width) anchored.width = initial.width;
        write(constrain(anchored));
      }
      raise(); fit();
    },
    maximize() {
      full = !full; d.classList.toggle('window-maximized', full);
      if (full) restore = read(); else if (restore) { geometry = constrain(restore); write(geometry); }
      fit(); return full;
    },
  };
}
