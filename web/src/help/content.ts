/**
 * STROMSCRIPT-Hilfe: one source for display and search.
 *
 * The texts live as versioned Markdown files in docs/hilfe/ (format described
 * in docs/hilfe/README.md). They are bundled at build time into this lazily
 * loaded chunk, so the help works offline and never requests anything.
 */
import timelineMarkdown from "../../../docs/TIMELINE_HILFE.md?raw";
import { timelineHelpContent } from "../timeline/help-content";

const sources = import.meta.glob("../../../docs/hilfe/[0-9][0-9]-*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const synonymSource = import.meta.glob("../../../docs/hilfe/synonyme.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

export interface Section {
  id: string;
  title: string;
  chapter: Chapter;
  blocks: Block[];
  /** Hidden search words of this section. */
  terms: string[];
  /** Plain text for search and snippets. */
  text: string;
}
export interface Chapter {
  id: string;
  title: string;
  short: string;
  terms: string[];
  sections: Section[];
}

const embeds: Record<string, () => string> = {
  zeitleiste: () => timelineHelpContent(timelineMarkdown),
};

function frontMatter(source: string) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source);
  const fields: Record<string, string> = {};
  if (!match) return { fields, body: source };
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) fields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { fields, body: source.slice(match[0].length) };
}
const list = (value = "") => value.split(",").map((v) => v.trim()).filter(Boolean);

/** Markup-free text for search and snippets. */
export function plain(text: string) {
  return text
    .replace(/\[([^\]]+)\]\(#[a-z0-9-]+\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith("### ")) { blocks.push({ type: "h", text: line.slice(4).trim() }); i++; continue; }
    if (line.startsWith("> ")) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) parts.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", text: parts.join(" ") });
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const cells = lines[i++].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
      }
      blocks.push({ type: "table", head: rows[0] ?? [], rows: rows.slice(1) });
      continue;
    }
    const bullet = /^(- |\d+\. )/.exec(line);
    if (bullet) {
      const ordered = bullet[1] !== "- ";
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) {
        let item = lines[i++].replace(/^(- |\d+\. )/, "");
        // Indented continuation lines belong to the same item.
        while (i < lines.length && /^ {2,}\S/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const parts: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(### |> |\||- |\d+\. )/.test(lines[i])) parts.push(lines[i++].trim());
    blocks.push({ type: "p", text: parts.join(" ") });
  }
  return blocks;
}

function blockText(block: Block): string {
  switch (block.type) {
    case "list": return block.items.join(" ");
    case "table": return [block.head, ...block.rows].flat().join(" ");
    default: return block.text;
  }
}

function parseChapter(source: string): Chapter {
  const { fields, body } = frontMatter(source.replace(/\r\n?/g, "\n"));
  const chapter: Chapter = {
    id: fields.id,
    title: fields.titel,
    short: fields.kurz ?? "",
    terms: list(fields.suchbegriffe),
    sections: [],
  };
  const parts = body.split(/^## /m).slice(1);
  for (const part of parts) {
    const [head, ...rest] = part.split("\n");
    const match = /^(.*?)\s*\{#([a-z0-9-]+)\}\s*$/.exec(head);
    if (!match) throw Error(`Hilfeabschnitt ohne Kennung: ${head}`);
    const terms: string[] = [];
    const lines: string[] = [];
    for (const line of rest) {
      const comment = /^<!--\s*(suchbegriffe|einbinden):\s*(.*?)\s*-->$/.exec(line.trim());
      if (comment?.[1] === "suchbegriffe") terms.push(...list(comment[2]));
      else if (comment?.[1] === "einbinden") {
        const embedded = embeds[comment[2]];
        if (!embedded) throw Error(`Unbekannter Hilfebaustein: ${comment[2]}`);
        lines.push("", ...embedded().replace(/\r\n?/g, "\n").split("\n"), "");
      } else if (!line.trim().startsWith("<!--")) lines.push(line);
    }
    const blocks = parseBlocks(lines);
    chapter.sections.push({
      id: match[2],
      title: match[1],
      chapter,
      blocks,
      terms,
      text: plain(blocks.map(blockText).join(" ")),
    });
  }
  return chapter;
}

export const chapters: Chapter[] = Object.keys(sources)
  .sort()
  .map((path) => parseChapter(sources[path]));
export const sections = new Map<string, Section>(
  chapters.flatMap((chapter) => chapter.sections.map((section) => [section.id, section] as const)),
);

/** Case-, umlaut- and ß-insensitive comparison form. */
export function fold(text: string) {
  return text
    .toLocaleLowerCase("de")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
const words = (text: string) => fold(text).split(/[^a-z0-9+]+/).filter(Boolean);

const synonymGroups: string[][] = Object.values(synonymSource).flatMap((source) =>
  source.split("\n").filter((line) => line.startsWith("- ")).map((line) => list(line.slice(2)).map(fold)),
);

interface Indexed { section: Section; title: string[]; terms: string[]; chapter: string[]; text: string[] }
const index: Indexed[] = [...sections.values()].map((section) => ({
  section,
  title: words(section.title),
  terms: words(section.terms.join(" ")),
  chapter: words([section.chapter.title, ...section.chapter.terms].join(" ")),
  text: words(section.text),
}));

/** All spellings that count as a hit for one query word. */
function variants(token: string) {
  const out = new Set([token]);
  for (const group of synonymGroups)
    if (group.some((word) => word === token || (token.length >= 4 && word.startsWith(token))))
      for (const word of group) for (const part of words(word)) out.add(part);
  return [...out];
}
// Very short words ("in", "pdf" stays fine) only count as whole words.
const hits = (list: string[], variant: string) =>
  list.some((word) => variant.length <= 2 ? word === variant
    : word.startsWith(variant) || (variant.length >= 5 && word.includes(variant)));

export interface Result { section: Section; score: number }
/** Every query word (or one of its synonyms) must occur in the section. */
export function search(query: string): Result[] {
  const tokens = words(query);
  if (!tokens.length) return [];
  const expanded = tokens.map(variants);
  const results: Result[] = [];
  for (const entry of index) {
    let score = 0;
    let all = true;
    for (const [i, forms] of expanded.entries()) {
      let best = 0;
      for (const form of forms) {
        const direct = form === tokens[i] ? 1 : 0.6;
        if (hits(entry.title, form)) best = Math.max(best, 10 * direct);
        else if (hits(entry.terms, form)) best = Math.max(best, 6 * direct);
        else if (hits(entry.chapter, form)) best = Math.max(best, 3 * direct);
        else if (hits(entry.text, form)) best = Math.max(best, 2 * direct);
      }
      if (!best) { all = false; break; }
      score += best;
    }
    if (all) results.push({ section: entry.section, score });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, 30);
}

/** Words to mark in the text for a query, synonyms included. */
export function markWords(query: string) {
  return [...new Set(words(query).flatMap(variants))].filter((w) => w.length >= 2);
}
