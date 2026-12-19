/** Fit one proportional band without changing its coordinates or the plot width.
 * Standalone/injected hosts may be mounted after construction (d137b010). */
export function phaseLabels(phases: HTMLElement) {
  const context = document.createElement("canvas").getContext("2d")!;
  let disposed = false;
  const property = (key: string, value: string) => {
    if (phases.style.getPropertyValue(key) !== value) phases.style.setProperty(key, value);
  };
  function update() {
    if (disposed || !phases.clientWidth) return;
    const buttons = [...phases.querySelectorAll<HTMLElement>(".narrative-phase")];
    if (!buttons.length) return;
    const style = getComputedStyle(buttons[0]);
    const measure = (text: string, size: number) => {
      context.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
      return context.measureText(text).width;
    };
    const fits = (size: number, padding: number) => buttons.every(button => {
      const available = phases.clientWidth * parseFloat(button.style.width) / 100;
      return Math.max(0, ...(button.textContent ?? "").split(/\s+/u).map(w => measure(w, size))) + padding * 2 + 4 <= available;
    });
    let size = 14, padding = 6;
    if (!fits(size, padding)) padding = 2;
    while (size > 10 && !fits(size, padding)) size -= .5;
    const vertical = !fits(size, padding);
    if (vertical) {
      const narrowest = Math.min(...buttons.map(b => phases.clientWidth * parseFloat(b.style.width) / 100));
      padding = narrowest < 24 ? 0 : 2;
      size = Math.max(10, Math.min(12, Math.floor((narrowest - padding * 2 - 2) / 1.25 * 2) / 2));
    }
    property("--phase-font", size + "px"); property("--phase-padding", padding + "px");
    property("--phase-height", vertical ? Math.ceil(Math.max(...buttons.map(b => measure(b.textContent ?? "", size))) + padding * 2 + 8) + "px" : "auto");
    const mode = vertical ? "vertical" : "horizontal";
    if (phases.dataset.layout !== mode) phases.dataset.layout = mode;
  }
  const resize = new ResizeObserver(update); resize.observe(phases);
  document.fonts.addEventListener("loadingdone", update);
  return { update, dispose() {
    disposed = true; resize.disconnect(); document.fonts.removeEventListener("loadingdone", update);
  } };
}
