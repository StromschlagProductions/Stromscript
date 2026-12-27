/* I07 – recognised text in the author's spelling. Pure functions. */

/** The same sound for spellings a listener cannot tell apart. */
const sound = (word: string) => word.toLocaleLowerCase("de").replace(/ck/g, "k").replace(/[cgq]/g, "k").replace(/ph|v/g, "f")
  .replace(/th|dt|d/g, "t").replace(/b/g, "p").replace(/ü/g, "u").replace(/ä/g, "e").replace(/ß|z/g, "s").replace(/y/g, "i").replace(/(.)\1+/g, "$1");
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length];
}
const titled = (word: string) => word[0].toLocaleUpperCase("de") + word.slice(1).toLocaleLowerCase("de");
/** Single words of role names and scene headings, as they appear in dialogue. */
export function knownNames(roles: readonly string[], headings: readonly string[]) {
  const words = [...roles, ...headings.map(h => h.replace(/^\s*(INT|EXT|INNEN|AUSSEN|I\/E)[./\s]+/i, "").replace(/\s[-–—]\s[^-–—]*$/, ""))]
    .flatMap(text => text.match(/\p{L}{4,}/gu) ?? []);
  return [...new Set(words.map(titled))];
}
/** Whisper sometimes wraps a whole sentence in quotation marks, and invents
 * subtitle credits when nobody speaks. */
export function clean(text: string) {
  const plain = text.replace(/\s+/g, " ").trim().replace(/^[»«„“”"\s]+|[»«„“”"\s]+$/g, "");
  return /^(untertitel|copyright|amara\.org|swr \d|zdf)\b.*$/i.test(plain) || /amara\.org|untertitel(ung)? (der|des|im|von)/i.test(plain) ? "" : plain;
}
/** "Flüsternd." becomes "flüsternd": a direction continues the role's line.
 * Names and nouns keep their capital letter. */
export function direction(text: string, names: readonly string[], unknown: ReadonlySet<string>) {
  const plain = text.replace(/^[(\s]+|[).\s]+$/g, ""), first = plain.match(/^\p{Lu}\p{Ll}*(?!\p{L})/u)?.[0];
  if (!first) return plain;
  const small = first.toLocaleLowerCase("de"), noun = unknown.has(small) && !unknown.has(first);
  return noun || names.includes(first) ? plain : small + plain.slice(first.length);
}
const time = "(?:vor|nach)?mittags?|mitternacht|(?:morgen|abend)?dämmerung|morgengrauen|(?:spät|früh)?abends?|morgens?|nachts?|tags?|sonnen(?:auf|unter)gang|später|kurz darauf|gleich darauf|wenig später|gleiche zeit";
const atTheEnd = new RegExp(`^(.*?\\S)[\\s,;:.–—-]+((?:in der |im |am |bei |bei der |zur |gegen )?((?:früh|spät|tief|nächst|folgend)\\p{L}*\\s+)?(${time}))$`, "iu");
/** "Leuchtturm, Treppenhaus, Nacht." becomes "INT. LEUCHTTURM, TREPPENHAUS - NACHT". */
export function heading(prefix: string, text: string) {
  const plain = text.replace(/^(?:(?:innen|außen|intern|extern|interior|exterior|int|ext)(?!\p{L})[\s.,:;–—-]*)+/iu, "").replace(/(\p{L}{3,})\.\s+(?=\p{L})/gu, "$1, ").replace(/[\s.,;:!?]+$/, "");
  const found = plain.match(atTheEnd);
  const place = found ? found[1] : plain, when = found && (found[3] ? found[2] : found[4]);
  return !place ? "" : (prefix + " " + place + (when ? " - " + when : "")).toLocaleUpperCase("de");
}
/** `unknown` holds the words the German dictionary does not accept. A correct
 * German word is never turned into a name that merely looks similar. */
export function correctNames(text: string, names: readonly string[], unknown: ReadonlySet<string>) {
  const exact = new Set(names);
  return text.replace(/\p{Lu}\p{L}{2,}/gu, word => {
    if (exact.has(word) || names.some(name => word === name + "s" || word.toLocaleLowerCase("de") === name.toLocaleLowerCase("de"))) return word;
    const own = sound(word);
    const same = names.find(name => name.length > 4 && sound(name) === own);
    if (same) return same;
    if (!unknown.has(word)) return word;
    const near = names.filter(name => name.length > 4 && name[0] === word[0] && distance(own, sound(name)) <= (name.length > 8 ? 2 : 1));
    return near.length === 1 ? near[0] : word;
  });
}
