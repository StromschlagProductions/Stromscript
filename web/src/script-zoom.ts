import studio from "../../shared/studio.json" with { type: "json" };
export const zoomValues = studio.scriptZoom.values;
/** Nearest supported step; an exact tie chooses the larger, more readable step. */
export function nearestZoom(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return studio.scriptZoom.default;
  return zoomValues.reduce((best, v) =>
    Math.abs(v - n) <= Math.abs(best - n) ? v : best,
  );
}
export function adjacentZoom(value: number, direction: number): number {
  return zoomValues[
    Math.max(
      0,
      Math.min(
        zoomValues.length - 1,
        zoomValues.indexOf(nearestZoom(value)) + direction,
      ),
    )
  ];
}
