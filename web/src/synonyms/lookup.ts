import { irregularForms } from "./irregular";
/* I50 – Synonyme aus einer fertigen Liste. Eine Bedeutung je Zeile. Angezeigt
 * wird nur, was dort steht; das Ersatzwort wird nicht gebeugt. */
export interface Suggestion { /** Ready to insert. */ word: string; /** Usage hint such as "ugs.". */ note: string }
export interface Meaning { words: Suggestion[] }
export interface Answer { word: string; /** Entry that was found, or undefined. */ base?: string; /** Other possible entries. */ also: string[]; meanings: Meaning[] }

const lower = (text: string) => text.normalize("NFC").toLocaleLowerCase("de");
const tidy = (text: string) => text.replace(/\.\.\./g, "").replace(/\s+/g, " ").trim();
/** "(sein) Bündel schnüren (fig.)" → "sein Bündel schnüren", hint "fig."
 * `core` leaves optional words out, so that every spelling is found. */
export function readTerm(term: string): Suggestion & { core: string } {
  const notes: string[] = [];
  let rest = term.trim();
  for (let hint; (hint = /^(.*\S)\s+\(([^()]*)\)$/.exec(rest));) { if (hint[2] !== "...") notes.unshift(hint[2]); rest = hint[1]; }
  // "(jemandem)", "(irgendwohin)" are placeholders, never text to insert.
  const word = tidy(rest.replace(/\(([^()]*)\)/g, (_all, inner: string) => /^(?:jemand\w*|etwas|irgend\w*|es|\.\.\.)\b/.test(inner) ? "" : inner));
  return { word, note: notes.join(", "), core: tidy(rest.replace(/\([^()]*\)/g, "")) };
}
const separable = ["zurück", "zusammen", "herunter", "hinunter", "herüber", "hinüber", "heraus", "hinaus", "herein", "hinein", "herum", "umher", "wieder", "weiter", "nieder", "vorbei", "voraus", "davon", "empor", "entgegen", "fest", "fort", "heim", "nach", "rauf", "raus", "rein", "rum", "runter", "statt", "teil", "über", "unter", "durch", "auf", "aus", "bei", "ein", "her", "hin", "los", "mit", "vor", "weg", "ent", "ver", "zer", "miss", "ab", "an", "da", "um", "zu", "be", "er", "ge"];
const plain = (text: string) => text.replace(/äu/g, "au").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u");

export class Thesaurus {
  private lines: string[];
  private index = new Map<string, number[]>();
  private irregular = irregularForms();
  constructor(source: string) {
    this.lines = source.split("\n").filter(Boolean);
    this.lines.forEach((line, at) => {
      for (const term of line.split("|")) {
        const { word, core } = readTerm(term);
        for (const key of new Set([lower(word), lower(core)])) {
          if (!key) continue;
          const list = this.index.get(key);
          if (!list) this.index.set(key, [at]); else if (list.at(-1) !== at) list.push(at);
        }
      }
    });
  }
  get size() { return this.lines.length; }
  private known(word: string) { return this.index.has(word); }
  /** Base forms that really exist in the list, the most likely one first. */
  bases(input: string): string[] {
    const word = lower(input.trim()), found: string[] = [];
    const add = (form: string | undefined) => { if (form && this.known(form) && !found.includes(form)) found.push(form); };
    add(word);
    const noun = /^\p{Lu}/u.test(input.trim());
    const verb = (form: string, prefix = "") => {
      for (const base of this.irregular.get(form) ?? []) add(prefix + base);
      const stems = new Set<string>();
      for (const ending of ["test", "tet", "ten", "te", "est", "et", "st", "t", "end", "e"]) if (form.endsWith(ending) && form.length - ending.length >= 2) stems.add(form.slice(0, -ending.length));
      const participle = /^ge(.{2,})t$/.exec(form); if (participle) { stems.add(participle[1]); stems.add(participle[1].replace(/e$/, "")); }
      for (const stem of [...stems]) { add(prefix + stem + "en"); add(prefix + stem + "n"); }
    };
    verb(word);
    for (const prefix of separable) if (word.startsWith(prefix) && word.length > prefix.length + 2) {
      const rest = word.slice(prefix.length); verb(rest, prefix);
      // "aufzumachen", "anzurufen".
      if (rest.startsWith("zu")) add(prefix + rest.slice(2));
    }
    const endings = ["sten", "ster", "stes", "stem", "ste", "eren", "erer", "eres", "erem", "ere", "nen", "en", "em", "er", "es", "e", "n", "r", "s", "m"];
    const reduced = endings.filter(ending => word.endsWith(ending) && word.length - ending.length >= 2).map(ending => word.slice(0, -ending.length));
    for (const stem of reduced) { add(stem); add(stem + "e"); }
    // Häuser, Ängste, größer; dunklen, teure.
    for (const stem of [word, ...reduced]) if (plain(stem) !== stem) { add(plain(stem)); add(plain(stem) + "e"); }
    for (const stem of reduced) { const inner = /^(.*(?:[^aeiouäöü]|[ae]u))([lr])$/.exec(stem); if (inner) add(inner[1] + "e" + inner[2]); }
    if (noun) return found;
    // A lower-case word is no noun: entries that only exist as one come last.
    const spoken = (base: string) => this.index.get(base)!.some(at => this.lines[at].split("|").some(term => readTerm(term).core === base));
    return [...found.filter(spoken), ...found.filter(base => !spoken(base))];
  }
  find(input: string): Answer {
    const word = input.trim(), bases = this.bases(word), base = bases[0];
    if (!base) return { word, also: [], meanings: [] };
    const capital = /^\p{Lu}/u.test(word), name = (key: string) => {
      const terms = this.index.get(key)!.flatMap(at => this.lines[at].split("|").map(term => readTerm(term).core)).filter(term => lower(term) === key);
      return (capital ? terms.find(term => /^\p{Lu}/u.test(term)) : terms.find(term => /^\p{Ll}/u.test(term))) ?? terms[0];
    };
    const all = this.index.get(base)!.map(at => {
      const terms = this.lines[at].split("|").map(readTerm), is = (term: { word: string; core: string }) => lower(term.word) === base || lower(term.core) === base;
      const own = terms.find(is)!;
      return { own, words: terms.filter(term => term.word && !is(term)) };
    }).filter(entry => entry.words.length);
    const small = all.filter(entry => /^\p{Ll}/u.test(entry.own.core));
    // "dunkel" in running text is not "das Dunkel".
    const chosen = !capital && small.length ? small : all;
    const seen = new Set<string>();
    return { word, base: name(base), also: bases.slice(1, 5).map(name), meanings: chosen.map(entry => ({
      words: entry.words.filter((term, i, list) => list.findIndex(other => other.word === term.word) === i).map(term => ({
        // At the beginning of a sentence the replacement begins with a capital as well.
        word: capital && /^\p{Ll}/u.test(entry.own.core) ? term.word[0].toLocaleUpperCase("de") + term.word.slice(1) : term.word,
        note: term.note })) })).filter(meaning => {
      const key = JSON.stringify(meaning); if (seen.has(key)) return false; seen.add(key); return true;
    }) };
  }
}
