import studio from "../../shared/studio.json" with { type: "json" };
import { newId, normalize, type Block, type Document, type Run } from "./model";
import { assignRole } from "./roles";
export const namedKind = (name: string): number | undefined => {
  const n = normalize(name).replace(/[._-]/g, " ");
  const groups = [
    ["scene heading", "scene", "szene", "szenenüberschrift"],
    ["action", "handlung"],
    ["character", "role", "rolle", "sprecher"],
    ["dialogue", "dialog", "dialogue text"],
    ["parenthetical", "direction", "spielanweisung", "sprecher regie"],
    ["atmo", "atmosphere", "atmosphäre", "ambience"],
    ["sfx", "sound", "sound effect", "geräusch"],
    ["music", "musik", "score"],
    ["transition", "übergang"],
    ["note", "notiz"],
    ["regie", "regiehinweis", "general direction"],
  ];
  const i = groups.findIndex((g) => g.includes(n));
  return i < 0 ? undefined : i;
};
export function explicitKind(t: string): number | undefined {
  if (
    /^(?:\d+[.)]?\s+)?(?:INT\.?\s*\/\s*EXT\.?|INT\.?|EXT\.?|I\/E\.?)\s|^SZENE\s+\d/i.test(
      t,
    )
  )
    return 0;
  if (/^ATMO\s*:/i.test(t)) return 5;
  if (/^(?:SFX|GERÄUSCH)\s*:/i.test(t)) return 6;
  if (/^(?:MUSIK|MUSIC|SCORE)\s*:/i.test(t)) return 7;
  if (/^(?:REGIE|REGIEHINWEIS)\s*:/i.test(t)) return 10;
  if (/^\([^\n]*\)$/.test(t)) return 4;
}
export function inlineRuns(text: string, markup = true): Run[] {
  if (!markup) return text ? [[text, false, false]] : [];
  const runs: Run[] = [];
  let bold = false,
    italic = false,
    under = false;
  const add = (c: string) => {
    const r = runs.at(-1);
    if (r && r[1] === bold && r[2] === italic && !!r[3] === under) r[0] += c;
    else runs.push(under ? [c, bold, italic, true] : [c, bold, italic]);
  };
  for (let i = 0; i < text.length;) {
    if (text[i] === "\\" && i + 1 < text.length && /[\\*_]/.test(text[i + 1])) {
      add(text[i + 1]);
      i += 2;
      continue;
    }
    const token = text.startsWith("***", i)
      ? "***"
      : text.startsWith("**", i)
        ? "**"
        : text[i] === "*"
          ? "*"
          : text[i] === "_"
            ? "_"
            : "";
    const active =
      token === "***"
        ? bold && italic
        : token === "**"
          ? bold
          : token === "*"
            ? italic
            : under;
    if (token && (active || text.indexOf(token, i + token.length) >= 0)) {
      if (token.includes("*")) {
        if (token.length >= 2) bold = !bold;
        if (token.length !== 2) italic = !italic;
      } else under = !under;
      i += token.length;
    } else add(text[i++]);
  }
  return runs;
}
export function markedRuns(runs: Run[]) {
  return runs
    .map((r) => {
      const t = r[0].replace(/[\\*_]/g, "\\$&"),
        a = (r[1] ? "**" : "") + (r[2] ? "*" : "") + (r[3] ? "_" : "");
      return a + t + [...a].reverse().join("");
    })
    .join("");
}
export function textDocument(
  source: string,
  current = 1,
  known: string[] = [],
  fountain = false,
): { doc: Document; structured: boolean } {
  const lines = source
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const blocks: Block[] = [],
    ids = new Map<string, Set<string>>(),
    names = new Set(known.map(normalize));
  let dialogue = false,
    structured = false;
  for (let i = 0; i < lines.length; i++) {
    let t = lines[i],
      probe = t.trim(),
      kind: number | undefined;
    if (fountain && !probe) continue;
    if (fountain && /^\.(?!\.)/.test(probe)) {
      kind = 0;
      t = probe.slice(1);
    } else if (fountain && probe.startsWith("@")) {
      kind = 2;
      t = probe.slice(1);
    } else if (fountain && probe.startsWith("!")) {
      t = probe.slice(1);
      kind = explicitKind(t) ?? 1;
      if ([5, 6, 7, 10].includes(kind)) t = t.replace(/^[^:]+:\s*/, "");
    } else if (fountain && probe.startsWith(">")) {
      kind = 8;
      t = probe.slice(1);
    } else if (fountain && probe.startsWith("[[") && probe.endsWith("]]")) {
      kind = 9;
      t = probe.slice(2, -2);
    } else kind = explicitKind(probe);
    const roleProbe = inlineRuns(probe)
      .map((r) => r[0])
      .join("")
      .replace(/:$/, "");
    const next = lines
      .slice(i + 1)
      .find((l) => l.trim())
      ?.trim();
    if (
      kind === undefined &&
      roleProbe &&
      (names.has(normalize(roleProbe)) ||
        (/^[\p{Lu}\p{N} ._'’–-]{1,60}:?$/u.test(roleProbe) &&
          !!next &&
          [undefined, 4].includes(explicitKind(next)) &&
          !/^[@!>.]/.test(next)))
    ) {
      kind = 2;
      t = probe;
    }
    if (kind !== undefined) {
      structured = true;
      if (kind === 2) {
        dialogue = true;
      } else if (kind !== 4) dialogue = false;
    } else kind = dialogue ? 3 : structured ? 1 : current;
    if (kind === 4 && fountain) t = probe.slice(1, -1);
    const runs = inlineRuns(
      t.replaceAll("\n", "\u2028"),
      fountain || /\*\*[^*]+\*\*/.test(t),
    );
    if (kind === 2 && runs.at(-1)?.[0].endsWith(":"))
      runs.at(-1)![0] = runs.at(-1)![0].slice(0, -1);
    const name = normalize(runs.map((r) => r[0]).join(""));
    if (kind === 2 && name) names.add(name);
    blocks.push({
      id: newId(),
      kind,
      ...(kind === 2 && name
        ? { role: assignRole(ids, runs.map((r) => r[0]).join(""), newId) }
        : {}),
      runs,
    });
  }
  return {
    doc: {
      format: "stromscript",
      version: 2,
      project: { id: newId() },
      blocks: blocks.length
        ? blocks
        : [{ id: newId(), kind: current, runs: [] }],
    },
    structured,
  };
}
export function sceneSuggestions(prefix: string, scenes: string[]) {
  const starters = ["INT. ", "EXT. ", "INT./EXT. "],
    times = [...studio.sceneTimes];
  times.push(
    ...scenes
      .map((s) => s.match(/[-–—]\s*([^–—-]+)$/)?.[1]?.trim() ?? " ")
      .filter((t) => t.trim()),
  );
  const found = prefix.match(/^(.*?[-–—]\s*)([^–—-]*)$/);
  const start = prefix.match(/^(INT\.\/EXT\.|INT\.|EXT\.)\s+/i)?.[0];
  const locations = scenes
    .map((s) =>
      s
        .replace(/^(INT\.\/EXT\.|INT\.|EXT\.)\s+/i, "")
        .replace(/\s+[-–—]\s+.*$/, "")
        .trim(),
    )
    .filter(Boolean);
  const pool = found
    ? times.map((t) => found[1].replace(/[\s–—-]+$/, "") + " - " + t)
    : [
        ...starters,
        ...(start ? locations.map((l) => start + l) : []),
        ...scenes,
      ];
  const seen = new Set<string>();
  return pool
    .filter((s) => {
      const n = normalize(s);
      if (
        seen.has(n) ||
        !(found
          ? normalize(s.split(" - ").at(-1)!).startsWith(normalize(found[2]))
          : n.startsWith(normalize(prefix))) ||
        n === normalize(prefix)
      )
        return false;
      seen.add(n);
      return true;
    })
    .slice(0, 12);
}
