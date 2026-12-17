/** Keep whole words at 14 px without stretching the shared time/scene axis.
 * Where proportional boxes are too narrow, labels form balanced rows above a
 * separate, unchanged proportional band. Long custom words remain scrollable. */
export function phaseLabels(phases: HTMLElement, band: HTMLElement) {
  const canvas = document.createElement("canvas"), context = canvas.getContext("2d")!;
  let disposed = false;
  function update() {
    if (disposed || !phases.clientWidth) return;
    const buttons = [...phases.querySelectorAll<HTMLButtonElement>(".narrative-phase")];
    if (!buttons.length) { band.hidden = true; return; }
    const widths = buttons.map(button => {
      const s = getComputedStyle(button);
      context.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const longest = Math.max(...(button.textContent ?? "").split(/\s+/u).map(word => context.measureText(word).width));
      return Math.ceil(longest + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) +
        parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth) + 2);
    });
    const width = phases.clientWidth;
    const wrapped = buttons.some((button, i) => width * parseFloat(button.style.width) / 100 < widths[i]);
    if (wrapped) {
      const minimum = Math.max(...widths), capacity = Math.max(1, Math.floor((width + 4) / (minimum + 4)));
      const rows = Math.ceil(buttons.length / capacity), columns = Math.ceil(buttons.length / rows);
      phases.style.setProperty("--phase-columns", String(columns));
      phases.style.setProperty("--phase-label-min", minimum + "px");
    }
    phases.toggleAttribute("data-wrapped", wrapped);
    band.hidden = !wrapped;
  }
  const resize = new ResizeObserver(update); resize.observe(phases);
  document.fonts.addEventListener("loadingdone", update);
  return { update, dispose() {
    disposed = true; resize.disconnect();
    document.fonts.removeEventListener("loadingdone", update);
  } };
}
