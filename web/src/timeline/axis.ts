import { clock } from "./format";
import type { RuntimeSnapshot, TimeBasis, TimelineAxis, TimelineContext } from "./contracts";

export function timelineContext(runtime: RuntimeSnapshot, basis: TimeBasis, planTarget: number | null = null): TimelineContext {
  if (basis.kind === "target" && (!Number.isFinite(basis.seconds) || basis.seconds <= 0)) throw new RangeError("Positive target duration required");
  const plan = planTarget !== null && Number.isFinite(planTarget) && planTarget > 0 ? planTarget : null;
  const estimate = runtime.status === "ready" ? runtime.analysis.total.estimate : 0;
  const basisSeconds = basis.kind === "target" ? basis.seconds : basis.kind === "estimate" ? estimate : basis.kind === "plan" ? plan ?? 0 : 0;
  // Material beyond the target stays fully visible; the target remains a mark.
  const extent = Math.max(estimate, basisSeconds, plan ?? 0);
  let endSeconds: number | null = null;
  const ticks: { seconds: number; percent: number; label: string }[] = [];
  if (extent > 0) {
    // Round intermediate ticks, exact material/target extent. Never round up the domain.
    const unit = extent >= 60 ? 60 : 1;
    const rough = Math.max(Number.MIN_VALUE, extent / unit / 7), magnitude = Math.max(Number.MIN_VALUE, 10 ** Math.floor(Math.log10(rough)));
    const step = [1, 2, 5, 10].map(n => n * magnitude).find(n => n >= rough)! * unit;
    endSeconds = extent;
    for (let i = 0; i <= 8 && i * step < endSeconds; i++) {
      const seconds = i * step;
      ticks.push(Object.freeze({ seconds, percent: seconds / endSeconds * 100,
        label: extent < 60 ? clock(seconds) : (seconds / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 }) }));
    }
    ticks.push(Object.freeze({ seconds: extent, percent: 100, label: clock(extent) }));
  }
  const end = endSeconds;
  const axis: TimelineAxis = Object.freeze({ startSeconds: 0, endSeconds, ticks: Object.freeze(ticks),
    percentFor: (seconds: number) => end !== null && Number.isFinite(seconds) && seconds >= 0 ? seconds / end * 100 : null });
  return Object.freeze({ runtime, axis, timeBasis: Object.freeze({ kind: basis.kind, seconds: basisSeconds > 0 ? basisSeconds : null }), planTargetSeconds: plan });
}
