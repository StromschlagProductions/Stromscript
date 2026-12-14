import { newId, normalize, type Document } from "./model";
import { formattedText } from "./workflow";
export function exportFountain(d: Document) {
  return (
    d.blocks
      .map((b) => {
        const t = b.runs
          .map((r) => r[0])
          .join("")
          .replaceAll("\u2028", "\n");
        switch (b.kind) {
          case 0:
            return "." + t;
          case 2:
            return "@" + t;
          case 3:
            return t;
          case 4:
            return formattedText(4, t);
          case 5:
          case 6:
          case 7:
            return "!" + formattedText(b.kind, t);
          case 10:
            return "!REGIE: " + t;
          case 8:
            return ">" + t;
          case 9:
            return "[[" + t + "]]";
          default:
            return "!" + t;
        }
      })
      .join("\n\n") + "\n"
  );
}
export function parseFountain(source: string): Document {
  const blocks: Document["blocks"] = [],
    ids = new Map<string, string>();
  let dialogue = false;
  for (const paragraph of source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n\s*\n/)) {
    let t = paragraph,
      kind = 1;
    if (/^\.(?!\.)/.test(t)) {
      kind = 0;
      t = t.slice(1);
      dialogue = false;
    } else if (/^(INT\.?|EXT\.?|INT\.?\/EXT\.?)\s/i.test(t)) {
      kind = 0;
      dialogue = false;
    } else if (t.startsWith("@")) {
      kind = 2;
      t = t.slice(1);
      dialogue = true;
    } else if (/^!ATMO:/i.test(t)) {
      kind = 5;
      t = t.replace(/^!ATMO:\s*/i, "");
      dialogue = false;
    } else if (/^!SFX:/i.test(t)) {
      kind = 6;
      t = t.replace(/^!SFX:\s*/i, "");
      dialogue = false;
    } else if (/^!(MUSIK|MUSIC):/i.test(t)) {
      kind = 7;
      t = t.replace(/^!(MUSIK|MUSIC):\s*/i, "");
      dialogue = false;
    } else if (/^!REGIE:/i.test(t)) {
      kind = 10;
      t = t.replace(/^!REGIE:\s*/i, "");
      dialogue = false;
    } else if (t.startsWith("!")) {
      kind = 1;
      t = t.slice(1);
      dialogue = false;
    } else if (t.startsWith(">")) {
      kind = 8;
      t = t.slice(1);
      dialogue = false;
    } else if (t.startsWith("[[") && t.endsWith("]]")) {
      kind = 9;
      t = t.slice(2, -2);
    } else if (t.startsWith("(") && t.endsWith(")")) {
      kind = 4;
      t = t.slice(1, -1);
    } else if (dialogue) kind = 3;
    else if (/^[\p{Lu}\p{N} ._'’\-]+$/u.test(t) && t.trim()) {
      kind = 2;
      dialogue = true;
    }
    const name = normalize(t);
    if (kind === 2 && !ids.has(name)) ids.set(name, newId());
    blocks.push({
      id: newId(),
      kind,
      ...(kind === 2 && name ? { role: ids.get(name) } : {}),
      runs: t ? [[t.replaceAll("\n", "\u2028"), false, false]] : [],
    });
  }
  return {
    format: "stromscript",
    version: blocks.some((b) => b.kind === 10) ? 2 : 1,
    blocks: blocks.length ? blocks : [{ id: newId(), kind: 0, runs: [] }],
  };
}
