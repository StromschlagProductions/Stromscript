/** I46 – Absatzgestaltung einzelner Zeilen, die ein Import mitbringt.
 * Optionale Felder am Absatz; fehlend gilt unverändert das Ausgabeprofil.
 * Kein DOM: Editor, PDF und Worker verwenden dieselben geprüften Werte. */
export type ParagraphLayout = { spaceBefore?: number; indentLeft: number; indentRight: number; textColor?: string };
const none: ParagraphLayout = Object.freeze({ indentLeft: 0, indentRight: 0 });
const within = (value: unknown, max: number) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max ? value : undefined;
export const paragraphLayoutFields = ["spaceBefore", "indentLeft", "indentRight", "textColor"] as const;

/** Abstand in Zeilen, Einzüge in Millimetern. Gilt nur für Handlung; ein in
 * Dialog oder Atmo umgewandelter Absatz folgt wieder ganz seinem Format. */
export function paragraphLayout(kind: number, extra: Record<string, unknown> | null | undefined): ParagraphLayout {
  if (kind !== 1 || !extra) return none;
  const spaceBefore = within(extra.spaceBefore, 10);
  let indentLeft = within(extra.indentLeft, 120) ?? 0, indentRight = within(extra.indentRight, 120) ?? 0;
  if (indentLeft + indentRight > 120) indentLeft = indentRight = 0;
  const textColor = typeof extra.textColor === "string" && /^#[\da-f]{6}$/i.test(extra.textColor) ? extra.textColor : undefined;
  return { ...(spaceBefore === undefined ? {} : { spaceBefore }), indentLeft, indentRight, ...(textColor ? { textColor } : {}) };
}
export function paragraphStyle(kind: number, extra: Record<string, unknown> | null | undefined) {
  const layout = paragraphLayout(kind, extra);
  return [
    layout.spaceBefore === undefined ? "" : `--space-before:${layout.spaceBefore}`,
    layout.indentLeft ? `--own-left:${layout.indentLeft}mm` : "",
    layout.indentRight ? `--own-right:${layout.indentRight}mm` : "",
    layout.textColor ? `--own-color:${layout.textColor}` : "",
  ].filter(Boolean);
}
