import "./pane-splitter.css";

/** One vertical divider for a pane width that belongs to this device only.
 * The width is stored without the interface scale, so it keeps its proportion
 * when the scale changes. No document or Drive data is involved. */
export interface PaneSplitter { element: HTMLElement; refresh(): void; cancel(): void; dispose(): void }
export function paneSplitter(options: {
  parent: HTMLElement;
  label: string;
  /** localStorage key of this one pane. */
  key: string;
  /** Currently displayed pane width in CSS pixels. */
  width(): number;
  /** Allowed range in CSS pixels for the present window. */
  bounds(): [number, number];
  /** undefined restores the designed default width. */
  apply(width: number | undefined): void;
  /** Called around a change, for example to keep the writing position. */
  before?(): void;
  after?(): void;
}): PaneSplitter {
  const life = new AbortController(), { signal } = life;
  const element = document.createElement("div");
  element.className = "pane-splitter"; element.role = "separator"; element.tabIndex = 0;
  element.setAttribute("aria-orientation", "vertical");
  element.setAttribute("aria-label", options.label);
  element.title = "Breite ziehen · Pfeiltasten · Doppelklick: Standardbreite";
  options.parent.append(element);
  const scale = () => Number(getComputedStyle(document.documentElement).getPropertyValue("--ui-scale")) || 1;
  let wanted: number | undefined;
  try {
    const raw = localStorage.getItem(options.key), n = Number(raw);
    if (raw !== null && Number.isFinite(n) && n > 0) wanted = n;
  } catch { /* the designed width applies */ }
  let drag: { pointer: number; x: number; width: number; before: number | undefined; moved: boolean } | undefined;
  let applied: number | undefined;

  function range(): [number, number] {
    const [low, high] = options.bounds();
    return [Math.round(low), Math.round(Math.max(low, high))];
  }
  function refresh() {
    if (signal.aborted) return;
    const [low, high] = range();
    const next = wanted === undefined ? undefined : Math.round(Math.max(low, Math.min(high, wanted * scale())));
    if (next !== applied) { options.before?.(); applied = next; options.apply(next); options.after?.(); }
    for (const [name, value] of [["aria-valuemin", low], ["aria-valuemax", high], ["aria-valuenow", Math.round(options.width())]] as const)
      if (element.getAttribute(name) !== String(value)) element.setAttribute(name, String(value));
  }
  function save() {
    try {
      if (wanted === undefined) localStorage.removeItem(options.key);
      else localStorage.setItem(options.key, String(Math.round(wanted * 100) / 100));
    } catch { /* the width applies until the app is reloaded */ }
  }
  function choose(width: number | undefined) {
    const [low, high] = range();
    wanted = width === undefined ? undefined : Math.max(low, Math.min(high, width)) / scale();
    refresh();
  }
  function finish(keep: boolean) {
    const current = drag;
    if (!current) return;
    drag = undefined;
    element.classList.remove("dragging");
    document.body.classList.remove("resizing-pane");
    if (element.hasPointerCapture(current.pointer)) element.releasePointerCapture(current.pointer);
    if (keep && current.moved) save();
    else { wanted = current.before; refresh(); }
  }
  const cancel = () => finish(false);
  element.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    // Neither the author selection nor the focus moves with the divider.
    event.preventDefault(); event.stopPropagation();
    cancel();
    drag = { pointer: event.pointerId, x: event.clientX, width: options.width(), before: wanted, moved: false };
    element.setPointerCapture(event.pointerId);
    element.classList.add("dragging");
    document.body.classList.add("resizing-pane");
  }, { signal });
  element.addEventListener("pointermove", event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    if (event.pointerType === "mouse" && !(event.buttons & 1)) { cancel(); return; }
    if (!drag.moved && Math.abs(event.clientX - drag.x) < 2) return;
    drag.moved = true;
    choose(drag.width + event.clientX - drag.x);
  }, { signal });
  element.addEventListener("pointerup", event => { if (drag?.pointer === event.pointerId) finish(true); }, { signal });
  element.addEventListener("pointercancel", cancel, { signal });
  element.addEventListener("lostpointercapture", cancel, { signal });
  window.addEventListener("blur", cancel, { signal });
  window.addEventListener("keydown", event => {
    if (!drag || event.key !== "Escape") return;
    event.preventDefault(); event.stopPropagation(); cancel();
  }, { signal, capture: true });
  element.addEventListener("dblclick", () => { choose(undefined); save(); }, { signal });
  element.addEventListener("keydown", event => {
    const step = event.shiftKey ? 40 : 10, [low, high] = range();
    const width = event.key === "ArrowLeft" ? options.width() - step : event.key === "ArrowRight" ? options.width() + step
      : event.key === "Home" ? low : event.key === "End" ? high : undefined;
    if (width === undefined && event.key !== "Enter") return;
    event.preventDefault(); event.stopPropagation();
    choose(width); save();
  }, { signal });
  window.addEventListener("resize", refresh, { signal });
  window.addEventListener("strom-layout", refresh, { signal });
  refresh();
  return { element, refresh, cancel, dispose() { cancel(); life.abort(); element.remove(); } };
}
