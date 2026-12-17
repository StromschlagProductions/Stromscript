import studio from "../../shared/studio.json" with { type: "json" };

/** Adapted from the focused format delta in PR #28; no renderer dependency.
 * Sheet insets in mm, original type/line metrics in pt. */
export function roleFormat(profile: string | undefined) {
  const layout = studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
  return { family: studio.roleStyle.family, font: "bold", weight: 700,
    size: 12, leading: 12, color: studio.roleStyle.color,
    left: layout.left + layout.role, right: layout.right, top: layout.top,
  } as const;
}

/** Identical token wrapping for screen and PDF, using each original font's
 * measured advances in points. Includes long single words and soft breaks. */
export function continuationHeading(profile: string | undefined, name: string, measure: (text: string) => number) {
  const format = roleFormat(profile), mm = 72 / 25.4;
  const width = (210 - format.left - format.right) * mm;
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
