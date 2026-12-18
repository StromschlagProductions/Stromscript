/** Reserve enough shared plot width for whole words at a uniform 14 px.
 * Percentages remain untouched: phases, axis and scenes scroll as one surface. */
export function phaseLabels(phases: HTMLElement) {
  const canvas = document.createElement("canvas"), context = canvas.getContext("2d")!;
  let disposed = false, widthHost: HTMLElement | undefined;
  function update() {
    if (disposed) return;
    // Injected hosts may be standalone or mounted before their first context.
    // Reserve the shared axis only when present; never capture a null ancestor.
    const plot = phases.closest<HTMLElement>(".timeline-plot") ?? phases;
    if (widthHost !== plot) { widthHost?.style.removeProperty("min-width"); widthHost = plot; }
    let minimum = 640;
    for (const button of phases.querySelectorAll<HTMLElement>(".narrative-phase")) {
      const s = getComputedStyle(button), fraction = parseFloat(button.style.width) / 100;
      if (!(fraction > 0)) continue;
      context.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const word = Math.max(0, ...(button.textContent ?? "").split(/\s+/u).map(w => context.measureText(w).width));
      const padding = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth);
      minimum = Math.max(minimum, Math.ceil((word + padding + 2) / fraction));
    }
    const value = minimum + "px";
    if (plot.style.minWidth !== value) plot.style.minWidth = value;
  }
  const resize = new ResizeObserver(update); resize.observe(phases);
  document.fonts.addEventListener("loadingdone", update);
  return { update, dispose() {
    disposed = true; resize.disconnect(); widthHost?.style.removeProperty("min-width");
    document.fonts.removeEventListener("loadingdone", update);
  } };
}
