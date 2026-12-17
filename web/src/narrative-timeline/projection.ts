import type { TimelineContext } from "../timeline/contracts";
import type { NarrativeModel } from "./contracts";
/** Positions are references, never inferred scene assignments. Unknown high stays unknown. */
export function projectModel(model: NarrativeModel, context: TimelineContext) {
  const seconds = context.timeBasis.seconds;
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) return { phases: [], landmarks: [] };
  const position = (fraction: number) => context.axis.percentFor(fraction * seconds);
  return {
    phases: model.phases.flatMap(phase => {
      const start = position(phase.start), end = position(phase.end);
      return start === null || end === null ? [] : [{ phase, start, width: end - start, startSeconds: phase.start * seconds, endSeconds: phase.end * seconds }];
    }),
    landmarks: model.landmarks.flatMap(landmark => {
      const at = position(landmark.at);
      return at === null ? [] : [{ landmark, at, seconds: landmark.at * seconds }];
    }),
  };
}
export const minutes = (seconds: number) => `${(seconds / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 })} min`;
export const percent = (value: number) => `${(value * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`;
