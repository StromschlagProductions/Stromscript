import studio from "../../../shared/studio.json" with { type: "json" };

/* I11 – Dual Dialog. Zwei unmittelbar aufeinanderfolgende Takes stehen
 * nebeneinander. Kein DOM: Editor, Seitenplanung, PDF und Austauschformate
 * verwenden dieselbe Regel. Beide Rollenzeilen tragen dieselbe Paarkennung; ein
 * Paar gilt nur, solange der zweite Take direkt auf den ersten folgt. Steht
 * etwas dazwischen, erscheinen beide normal untereinander und kein Text geht
 * verloren. */
export type Column = 1 | 2;
export interface DualMark { pair: string; column: Column }
/** Block indexes: first role, second role, end (exclusive). */
export interface DualPair { start: number; second: number; end: number }

export function dualMark(value: unknown): DualMark | undefined {
  const mark = value as DualMark | undefined;
  return mark && typeof mark === "object" && typeof mark.pair === "string" && mark.pair.length > 0 && mark.pair.length <= 100 &&
    (mark.column === 1 || mark.column === 2) ? mark : undefined;
}
/** End of the take that begins at this role: directions and dialogue belong to it. */
export function takeEnd(kind: (index: number) => number | undefined, role: number) {
  let end = role + 1;
  while (kind(end) === 3 || kind(end) === 4) end++;
  return end;
}
export function dualPairs(length: number, kind: (index: number) => number, mark: (index: number) => unknown): DualPair[] {
  const pairs: DualPair[] = [], at = (index: number) => index < length ? kind(index) : undefined;
  for (let start = 0; start < length; start++) {
    if (kind(start) !== 2) continue;
    const first = dualMark(mark(start));
    if (first?.column !== 1) continue;
    const second = takeEnd(at, start), other = at(second) === 2 ? dualMark(mark(second)) : undefined;
    if (other?.column !== 2 || other.pair !== first.pair) continue;
    pairs.push({ start, second, end: takeEnd(at, second) });
    start = pairs.at(-1)!.end - 1;
  }
  return pairs;
}
export const blockPairs = (blocks: readonly { kind: number; dual?: unknown }[]) =>
  dualPairs(blocks.length, i => blocks[i].kind, i => blocks[i].dual);

/** Space between the columns; a four-digit take number fits into it. */
export const dualGutter = 14;
const directionIndent = 5;
/** Insets from the regular text area in millimetres. Same values as dual.css. */
export function dualBox(profile: string | undefined, column: Column) {
  const layout = studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
  const half = (210 - layout.left - layout.right + dualGutter) / 2;
  return { left: column === 1 ? 0 : half, right: column === 1 ? half : 0, direction: directionIndent,
    centered: profile !== "compact", width: half - dualGutter } as const;
}
