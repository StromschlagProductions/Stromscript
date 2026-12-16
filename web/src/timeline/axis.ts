import type { RuntimeSnapshot, TimeBasis, TimelineAxis, TimelineContext } from "./contracts";

export function timelineContext(runtime: RuntimeSnapshot, basis: TimeBasis): TimelineContext {
  if (basis.kind === "target" && (!Number.isFinite(basis.seconds) || basis.seconds <= 0)) throw new RangeError("Positive target duration required");
  const estimate = runtime.status === "ready" ? runtime.analysis.total.estimate : 0;
  const basisSeconds = basis.kind === "target" ? basis.seconds : basis.kind === "estimate" ? estimate : 0;
  const extent = Math.max(estimate, basisSeconds);
  let endSeconds: number | null = null;
  const ticks: { seconds: number; percent: number; label: string }[] = [];
  if (extent > 0) {
    // At most eight readable ticks. Domain includes all current material and any voluntary target.
    const unit = extent >= 60 ? 60 : 1;
    const rough = Math.max(Number.MIN_VALUE, extent / unit / 7), magnitude = Math.max(Number.MIN_VALUE, 10 ** Math.floor(Math.log10(rough)));
    const step = [1, 2, 5, 10].map(n => n * magnitude).find(n => n >= rough)! * unit;
    const rounded = Math.ceil(extent / step) * step;
    endSeconds = Number.isFinite(rounded) ? rounded : extent;
    for (let i = 0; i <= 8 && i * step <= endSeconds; i++) {
      const seconds = i * step;
      ticks.push(Object.freeze({ seconds, percent: seconds / endSeconds * 100,
        label: (seconds / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 }) }));
    }
  }
  const end = endSeconds;
  const axis: TimelineAxis = Object.freeze({ startSeconds: 0, endSeconds, ticks: Object.freeze(ticks),
    percentFor: (seconds: number) => end !== null && Number.isFinite(seconds) && seconds >= 0 ? seconds / end * 100 : null });
  return Object.freeze({ runtime, axis, timeBasis: Object.freeze({ kind: basis.kind, seconds: basisSeconds > 0 ? basisSeconds : null }) });
}
