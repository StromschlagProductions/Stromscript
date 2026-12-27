import { newId, type Block, type Document, type Run } from "./model";
import { formattedText } from "./workflow";
import { explicitKind, inlineRuns, markedRuns, textDocument } from "./textflow";
import { assignRole } from "./roles";
import { blockPairs } from "./dual-dialogue/pairs";

// Auszeichnungen dürfen in Fountain keine Zeilen überspannen. Deshalb wird
// jede weiche Zeile eines Textlaufs einzeln ausgezeichnet.
const lines = (runs: Run[]) =>
  runs
    .flatMap((r) =>
      r[0]
        .split(" ")
        .map((t, i) => [
          i ? "\n" : "",
          t ? markedRuns([[t, r[1], r[2], r[3]]]) : "",
        ]),
    )
    .flat()
    .join("");
const isEmpty = (b: Block) => !b.runs.some((r) => r[0]);

export function exportFountain(d: Document) {
  const out: string[] = [];
  // Fountain marks the second of two simultaneous speakers with a caret.
  const second = new Set(blockPairs(d.blocks).map(pair => pair.second));
  for (let i = 0; i < d.blocks.length; i++) {
    const b = d.blocks[i],
      t = lines(b.runs);
    if (b.kind === 2) {
      // Rolle, Spielanweisungen und Dialog bilden einen zusammenhängenden
      // Fountain-Dialogblock ohne Leerzeilen.
      const block = ["@" + t + (second.has(i) ? " ^" : "")];
      let previous = 2;
      while (
        i + 1 < d.blocks.length &&
        [3, 4].includes(d.blocks[i + 1].kind)
      ) {
        const n = d.blocks[++i];
        if (n.kind === 3 && isEmpty(n)) continue;
        if (n.kind === 3 && previous === 3) block.push("  ");
        block.push(
          n.kind === 4 ? formattedText(4, lines(n.runs)) : lines(n.runs),
        );
        previous = n.kind;
      }
      out.push(block.join("\n"));
      continue;
    }
    switch (b.kind) {
      case 0:
        out.push("." + t);
        break;
      case 3:
        // Dialog ohne vorausgehende Rolle kann Fountain nicht ausdrücken.
        out.push(t);
        break;
      case 4:
        out.push(formattedText(4, t));
        break;
      case 5:
      case 6:
      case 7:
        out.push("!" + formattedText(b.kind, t));
        break;
      case 10:
        out.push("!REGIE: " + t);
        break;
      case 8:
        out.push(">" + t);
        break;
      case 9:
        out.push("[[" + t + "]]");
        break;
      default:
        out.push("!" + t);
    }
  }
  return out.join("\n\n") + "\n";
}

const effect = (line: string) => {
  const k = explicitKind(line.replace(/^!/, "").trim());
  return k !== undefined && [5, 6, 7, 10].includes(k) ? k : undefined;
};
// Fountain-Rolle: vollständig großgeschriebener Name, optional mit Zusatz in
// Klammern und Doppeldialogmarke.
export function fountainCharacter(line: string) {
  const t = line.trim().replace(/\s*\^$/, "");
  const name = t.replace(/\s*\(.*\)\s*$/, "");
  return (
    /^[\p{Lu}\p{N}][\p{Lu}\p{N} ._'’&–-]*$/u.test(name) &&
    /\p{Lu}/u.test(name) &&
    !/(?:^|\s)TO:$/.test(t)
  );
}
const sceneStart = (t: string) =>
  /^(?:INT|EXT|EST|INT\.?\/EXT|I\/E)[.\s]/i.test(t) ||
  explicitKind(t) === 0;

// Bis 0.6.2 trennte STROMSCRIPT Rolle, Spielanweisung und Dialog durch
// Leerzeilen. Solche Dateien erkennt man an einer erzwungenen Rolle, auf die
// nach einer Leerzeile unmarkierter Text folgt.
export function legacyStromscriptFountain(source: string) {
  const l = source.replace(/\r\n?/g, "\n").split("\n");
  for (let i = 0; i + 2 < l.length; i++)
    if (
      /^\s*@\S/.test(l[i]) &&
      !l[i + 1].trim() &&
      l[i + 2].trim() &&
      !/^\s*(?:[@!>]|\.(?!\.)|\[\[)/.test(l[i + 2]) &&
      !sceneStart(l[i + 2].trim())
    )
      return true;
  return false;
}

// Fountain beim Einfügen: erzwungene Elemente oder ein normgerechter
// Dialogblock (Leerzeile, Rolle, direkt folgender Text) in Text mit Leerzeilen.
export function looksLikeFountain(text: string) {
  if (/^(?:\.(?!\.)\S|@\S|!(?:Atmo|SFX|Musik|REGIE):)/im.test(text))
    return true;
  const l = text.replace(/\r\n?/g, "\n").split("\n");
  if (!l.some((x) => !x.trim())) return false;
  return l.some(
    (x, i) =>
      i + 1 < l.length &&
      (i === 0 || !l[i - 1].trim()) &&
      !!l[i + 1].trim() &&
      fountainCharacter(x) &&
      !sceneStart(x.trim()),
  );
}

export function parseFountain(source: string): Document {
  if (legacyStromscriptFountain(source))
    return textDocument(source, 1, [], true).doc;
  const l = source
    .replace(/^﻿/, "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const blocks: Block[] = [],
    ids = new Map<string, Set<string>>();
  const runs = (t: string) => inlineRuns(t);
  const push = (kind: number, t: string) => {
    const r = runs(t),
      name = r.map((x) => x[0]).join("");
    blocks.push({
      id: newId(),
      kind,
      ...(kind === 2 && name.trim()
        ? { role: assignRole(ids, name, newId) }
        : {}),
      runs: r,
    });
  };
  /** A character line; a caret joins it with the take directly before it. */
  const character = (t: string) => {
    const dual = /\s*(?<!\\)\^\s*$/.exec(t);
    push(2, dual ? t.slice(0, dual.index) : t);
    if (!dual) return;
    let first = blocks.length - 2;
    while (first >= 0 && [3, 4].includes(blocks[first].kind)) first--;
    if (first < 0 || blocks[first].kind !== 2 || blocks[first].dual) return;
    const pair = newId();
    blocks[first].dual = { pair, column: 1 }; blocks.at(-1)!.dual = { pair, column: 2 };
  };
  const append = (t: string) => {
    const b = blocks.at(-1)!;
    b.runs.push([" ", false, false], ...runs(t));
  };
  // Mehrzeilige Klammern bzw. Notizen bis zur schließenden Zeile sammeln.
  const until = (i: number, open: string, close: string) => {
    if (!l[i].trim().startsWith(open) || l[i].includes(close)) return i;
    for (let j = i + 1; j < l.length && l[j].trim(); j++) {
      if (l[j].includes(open)) return i;
      if (l[j].trim().endsWith(close)) return j;
    }
    return i;
  };
  // Ende einer Spielanweisung in Klammern oder -1.
  const parenthetical = (i: number) => {
    const t = l[i].trim();
    if (!t.startsWith("(")) return -1;
    if (t.endsWith(")")) return i;
    const end = until(i, "(", ")");
    return end > i ? end : -1;
  };
  const joined = (i: number, j: number) =>
    l
      .slice(i, j + 1)
      .map((x) => x.trim())
      .join("\n");
  let dialogue = false,
    breakNext = false,
    blank = true;
  for (let i = 0; i < l.length; i++) {
    const raw = l[i],
      t = raw.trim();
    if (dialogue && /^ {2,}$/.test(raw)) {
      breakNext = true;
      continue;
    }
    if (!t) {
      dialogue = false;
      blank = true;
      continue;
    }
    // A literal "Musik:" in a speech belongs to the speaker. Only an
    // explicitly forced effect or a blank line ends that dialogue block.
    if (dialogue && !(t.startsWith("!") && effect(t) !== undefined)) {
      const end = parenthetical(i);
      if (end >= 0) {
        push(4, joined(i, end).slice(1, -1).replaceAll("\n", " "));
        i = end;
      } else if (blocks.at(-1)?.kind === 3 && !breakNext) append(t);
      else push(3, t);
      breakNext = false;
      continue;
    }
    dialogue = false;
    breakNext = false;
    const next = l[i + 1]?.trim() ?? "",
      previous = blocks.at(-1)?.kind,
      wasBlank = blank;
    blank = false;
    if (t.startsWith("!")) {
      const rest = t.slice(1),
        k = effect(rest);
      push(k ?? 1, k === undefined ? rest : rest.replace(/^[^:]+:\s*/, ""));
    } else if (t.startsWith("@")) {
      character(t.slice(1).trim());
      dialogue = true;
    } else if (/^\.(?!\.)/.test(t)) push(0, t.slice(1).trim());
    else if (t.startsWith(">") && !t.endsWith("<")) push(8, t.slice(1).trim());
    else if (t.startsWith(">") && t.endsWith("<"))
      push(1, t.slice(1, -1).trim());
    else if (t.startsWith("[[")) {
      const end = until(i, "[[", "]]"),
        whole = joined(i, end);
      if (whole.endsWith("]]")) {
        push(9, whole.slice(2, -2).replaceAll("\n", " "));
        i = end;
      } else push(1, t);
    } else if (wasBlank && sceneStart(t)) push(0, t);
    else if (
      wasBlank &&
      !/\p{Ll}/u.test(t) &&
      /(?:^|\s)TO:$/.test(t) &&
      !next
    )
      push(8, t);
    else if (wasBlank && next && fountainCharacter(t)) {
      character(t);
      dialogue = true;
    } else if (effect(t) !== undefined) {
      const k = effect(t)!;
      push(k, t.replace(/^[^:]+:\s*/, ""));
    } else if (wasBlank && parenthetical(i) >= 0) {
      const end = parenthetical(i);
      push(4, joined(i, end).slice(1, -1).replaceAll("\n", " "));
      i = end;
    } else if (
      !wasBlank &&
      previous !== undefined &&
      [1, 5, 6, 7, 10].includes(previous)
    )
      append(t);
    else push(1, t);
  }
  return {
    format: "stromscript",
    version: 2,
    project: { id: newId() },
    blocks: blocks.length ? blocks : [{ id: newId(), kind: 1, runs: [] }],
  };
}
