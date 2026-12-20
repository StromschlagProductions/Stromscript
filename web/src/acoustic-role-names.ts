import type { Document, Project, Run } from "./model";
import { splitRole } from "./roles";

export const acousticKind = (kind: number) => kind === 5 || kind === 6 || kind === 7;
export const acousticJoin = (previous: number | undefined, current: number) => previous !== undefined && acousticKind(previous) && acousticKind(current);
export const nameKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleUpperCase("de");
export function roleVocabulary(project: Project | undefined, spoken: Iterable<string>) {
  return [...new Set([...Object.values(project?.roles ?? {}).map(role => role.name), ...spoken]
    .map(name => nameKey(splitRole(name, project?.roleExtensions).base)).filter(Boolean))].sort();
}
export function documentVocabulary(doc: Document) {
  return roleVocabulary(doc.project, doc.blocks.filter(block => block.kind === 2)
    .map(block => block.runs.map(run => run[0]).join("")));
}
type Trie = { next: Map<string, Trie>; end?: true };
export type NameRange = { from: number; to: number };
const word = (char: string | undefined) => !!char && /[\p{L}\p{M}\p{N}_]/u.test(char);

/** Unicode case expansion and NFC matching retain original UTF-16 offsets.
 * This is a display vocabulary, never a role identity or a text migration. */
export class AcousticNames {
  readonly signature: string;
  private root: Trie = { next: new Map() };
  constructor(names: readonly string[]) {
    const keys = [...new Set(names.map(nameKey).filter(Boolean))].sort();
    this.signature = JSON.stringify(keys);
    for (const name of keys) {
      let node = this.root;
      for (const char of name) {
        if (!node.next.has(char)) node.next.set(char, { next: new Map() });
        node = node.next.get(char)!;
      }
      node.end = true;
    }
  }
  ranges(text: string): NameRange[] {
    if (!this.root.next.size) return [];
    const units: { char: string; from: number; to: number }[] = [];
    for (const match of text.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
      const from = match.index!, to = from + match[0].length;
      for (const raw of match[0].normalize("NFC").toLocaleUpperCase("de")) {
        const char = /\s/u.test(raw) ? " " : raw;
        if (char === " " && units.at(-1)?.char === " ") units.at(-1)!.to = to;
        else units.push({ char, from, to });
      }
    }
    const result: NameRange[] = [];
    for (let start = 0; start < units.length; start++) {
      if (word(units[start].char) && word(units[start - 1]?.char)) continue;
      let node = this.root, last = -1;
      for (let at = start; at < units.length; at++) {
        const next = node.next.get(units[at].char);
        if (!next) break;
        node = next;
        if (node.end && !(word(units[at].char) && word(units[at + 1]?.char))) last = at;
      }
      if (last >= 0) {
        result.push({ from: units[start].from, to: units[last].to });
        start = last;
      }
    }
    return result;
  }
}

/** Split only display runs, preserving each existing B/I/U flag, including names
 * spanning differently marked runs and German ß → SS expansion. */
export function acousticRuns(runs: readonly Run[], names: AcousticNames): Run[] {
  const ranges = names.ranges(runs.map(run => run[0]).join(""));
  if (!ranges.length) return [...runs];
  const result: Run[] = [];
  let offset = 0;
  for (const run of runs) {
    const end = offset + run[0].length;
    let at = offset;
    for (const range of ranges) {
      if (range.to <= at || range.from >= end) continue;
      const from = Math.max(at, range.from), to = Math.min(end, range.to);
      if (from > at) result.push([run[0].slice(at - offset, from - offset), ...run.slice(1)] as Run);
      result.push([run[0].slice(from - offset, to - offset).toLocaleUpperCase("de"), ...run.slice(1)] as Run);
      at = to;
    }
    if (at < end) result.push([run[0].slice(at - offset), ...run.slice(1)] as Run);
    offset = end;
  }
  return result;
}
