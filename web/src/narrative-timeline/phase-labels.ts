/** Reserve enough shared plot width for whole words at a uniform 14 px.
 * Percentages remain untouched: phases, axis and scenes scroll as one surface. */
export function phaseLabels(phases: HTMLElement) {
  const plot = phases.closest<HTMLElement>(".timeline-plot")!;
  const canvas = document.createElement("canvas"), context = canvas.getContext("2d")!;
  let disposed = false;
  function update() {
    if (disposed || !phases.clientWidth) return;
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
    disposed = true; resize.disconnect(); plot.style.removeProperty("min-width");
    document.fonts.removeEventListener("loadingdone", update);
  } };
}
