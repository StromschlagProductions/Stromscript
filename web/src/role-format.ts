import studio from "../../shared/studio.json" with { type: "json" };
import { pageGeometry } from "./custom-layout";

/** Adapted from the focused format delta in PR #28; no renderer dependency.
 * Sheet insets in mm, original type/line metrics in pt. */
export function roleFormat(profile: string | undefined, layout = pageGeometry(profile)) {
  return { family: studio.roleStyle.family, font: layout.roleBold ? "bold" : "regular", weight: layout.roleBold ? 700 : 400,
    size: 12, leading: 12, color: studio.roleStyle.color,
    left: layout.left + layout.role, right: layout.right, top: layout.top,
  } as const;
}

/** Verified hmtx metrics of the shipped original Bold TTF. Browser canvas can
 * return a fallback's advances while fonts load; it must not choose page breaks.
 * A binary/fontkit test pins the source and checks all supported codepoints. */
export const roleFontMetrics = {
  sha256: "ff1f38786c849d1c41fa8e447960abdb2bd75fdfb0cfcdeb524fad65a5af3638",
  unitsPerEm: 2048, advance: 1228, zeroAdvance: 0x0326,
} as const;
export const roleAdvancePoints = (text: string) => [...text].reduce((units, c) =>
  units + (c.codePointAt(0) === roleFontMetrics.zeroAdvance ? 0 : roleFontMetrics.advance), 0) * 12 / roleFontMetrics.unitsPerEm;

/** Identical token wrapping for screen and PDF from the original Bold font's
 * intrinsic advances in points. Includes long single words and soft breaks. */
export function continuationHeading(profile: string | undefined, name: string, columnWidth?: number, layout = pageGeometry(profile)) {
  const measure = roleAdvancePoints;
  const format = roleFormat(profile, layout), mm = 72 / 25.4;
  const width = (columnWidth ?? 210 - format.left - format.right) * mm;
  const rows = [""];
  let used = 0;
  const next = () => { rows.push(""); used = 0; };
  for (const token of (name + " (FORTS.)").split(/(\u2028|\n|[^\S\n\u2028]+|[^\s\u2028]+)/u).filter(Boolean)) {
    if (/^[\u2028\n]$/.test(token)) { next(); continue; }
    const advance = measure(token);
    if (used && used + advance > width) next();
    if (!used && !token.trim()) continue;
    if (advance <= width) { rows[rows.length - 1] += token; used += advance; }
    else for (const character of token) {
      const step = measure(character);
      if (used && used + step > width) next();
      rows[rows.length - 1] += character; used += step;
    }
  }
  // Keep the entire label below the page-number line. Extra heading height
  // consumes real space on the new page, in both pagination and PDF.
  const top = Math.max(format.top * mm - rows.length * format.leading, 12 * mm + 12 + 4);
  const dialogueTop = top + rows.length * format.leading;
  return { rows, top, dialogueTop, reserve: dialogueTop - format.top * mm };
}
