/** A click exists only if the pressed element is still there when the button is
 * released. Lists that redraw after saving, syncing or typing therefore wait
 * while the author is pressing something inside them (B47). */
let pressed: Element | undefined, dragging = false, timer: ReturnType<typeof setTimeout> | undefined;
const waiting = new Map<Element, () => void>();

function released() {
  pressed = undefined; dragging = false;
  const jobs = [...waiting.values()]; waiting.clear();
  for (const job of jobs) job();
}
/** The click of this very press is dispatched first; touch sends it later. */
function release(delay = 0) { if (!pressed) return; clearTimeout(timer); timer = setTimeout(released, delay); }
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", event => { clearTimeout(timer); if (waiting.size) released(); dragging = false; pressed = event.target instanceof Element ? event.target : undefined; }, true);
  window.addEventListener("pointerup", event => release(event.pointerType === "mouse" ? 0 : 80), true);
  // Once the click arrives nothing can be lost any more: its own handler may
  // redraw at once, and what waited follows directly.
  window.addEventListener("click", () => { if (!pressed) return; pressed = undefined; dragging = false; clearTimeout(timer); timer = setTimeout(released, 0); }, true);
  // A native drag cancels the pointer but still needs its source element.
  window.addEventListener("dragstart", () => { dragging = !!pressed; }, true);
  window.addEventListener("pointercancel", () => { if (!dragging) release(); }, true);
  window.addEventListener("dragend", () => release(), true);
  // Only leaving the window ends a press; a field losing the focus does not.
  window.addEventListener("blur", event => { if (event.target === window) release(); }, true);
}

/** True while the author presses inside the host: do not redraw now. The given
 * redraw runs once, right after the click has arrived. */
export function heldBy(host: Element | undefined | null, redraw: () => void) {
  if (!host || !pressed || !host.contains(pressed)) return false;
  waiting.set(host, redraw); // the latest request replaces older ones
  return true;
}
/** Writes a label only when it differs. WebKit drops the click as well when the
 * text of the pressed control is replaced by the very same words. */
export function relabel(el: Element, text: string) { if (el.textContent !== text) el.textContent = text; }
/** Puts the elements in order without detaching those already in place. */
export function arrange(host: Element, nodes: Element[]) {
  const wanted = new Set(nodes);
  for (const old of [...host.children]) if (!wanted.has(old)) old.remove();
  nodes.forEach((node, index) => { if (host.children[index] !== node) host.insertBefore(node, host.children[index] ?? null); });
}
