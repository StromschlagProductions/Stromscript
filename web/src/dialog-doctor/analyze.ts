/** Dialogdoktor (I48): counts and compares, never interprets. No document,
 * editor or DOM dependency; every hint is a question to the author. */
import { speechTime, words } from "../production";
import { normalize } from "../text-normalize";
import { splitRole } from "../roles";

export type Area = "names" | "repeats" | "speeches" | "exposition";
export interface DoctorBlock { id: string; kind: number; role?: string; text: string }
export interface Place { blockId: string; take: number; role: string; from?: number; to?: number }
export interface Share { role: string; name: string; seconds: number }
export interface Hint {
  /** Stable for the same passage or saying; „gewollt“ is remembered by it. */
  key: string; area: Area; title: string; detail: string; ideas: string[];
  places: Place[]; /** Paragraphs shown as one passage. */ marks?: string[]; scene?: { title: string; shares: Share[] };
}
export interface Line { id: string; text: string; start: number }
export interface Take { index: number; number: number; scene: number; role: string; block: string; lines: Line[]; text: string; seconds: number; words: number;
  /** Speaking time between sounds; the first value continues the previous take. */
  stretches: string[] }

const kindsOfSound = new Set([1, 5, 6, 7]);
export const isNarrator = (name: string) => /^(ERZÄHL|NARRATOR|OFF-STIMME)/u.test(name.toLocaleUpperCase("de"));
/** Groups and voices never have a name the listener could be waiting for. */
export const isGroup = (name: string) => /^(ALLE|BEIDE|CHOR|MENGE|GRUPPE|KINDER|LEUTE|STIMMEN?|PUBLIKUM)\b/u.test(name.toLocaleUpperCase("de")) || /[&/+]|\bUND\b/u.test(name);
/** Who is speaking is usually clear from the job or the family role. */
const jobs = /(?:polizist|kommissar|beamt|lehrer|arzt|ärzt|schwester|pfleger|sprecher|moderator|reporter|kurator|richter|anwält|anwalt|bürgermeister|wirt|kellner|verkäufer|fahrer|pilot|soldat|wach|wächter|pfarrer|priester|nachbar|mutter|vater|oma|opa|mama|papa|junge|mädchen|mann|frau|kind|passant|gast|kunde|kundin|computer|stimme|ansage|papagei|hund|katze)(?:in|er|en|innen)?$/u;
const titles = new Set(["der", "die", "das", "von", "van", "dr", "doktor", "prof", "professor", "herr", "frau", "miss", "mister", "mrs", "sir", "und", "the", "alte", "alter", "junge", "junger", "kleine", "kleiner"]);
const titleCase = (name: string) => name.toLocaleLowerCase("de").replace(/(^|[\s-])(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("de"));
/** Spoken words only: stage directions inside a line are not heard. */
const spoken = (text: string) => text.replace(/\([^()]*\)/g, part => " ".repeat(part.length));
const seconds = (value: number) => value < 90 ? `rund ${Math.round(value / 5) * 5 || 5} Sekunden` : `rund ${Math.floor(Math.round(value) / 60)}:${String(Math.round(value) % 60).padStart(2, "0")} Minuten`;
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const list = (items: string[]) => items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + " und " + items.at(-1);

export interface Reading { takes: Take[]; sceneTitles: string[]; names: Map<string, string>; between: Map<number, number> }
export function read(blocks: readonly DoctorBlock[], extensions: readonly string[] = []): Reading {
  const takes: Take[] = [], sceneTitles = ["Vor der ersten Szene"], names = new Map<string, string>(), between = new Map<number, number>();
  let current: Take | undefined, number = 0, sounds = 0;
  for (const block of blocks) {
    if (block.kind === 0) { sceneTitles.push(block.text.trim() || "Szene ohne Titel"); current = undefined; sounds = 0; }
    else if (block.kind === 2) {
      current = undefined;
      if (!block.text.trim()) continue;
      number++;
      const base = splitRole(block.text.trim(), extensions).base.trim(), role = block.role ?? normalize(base);
      if (!names.has(role)) names.set(role, titleCase(base));
      current = { index: takes.length, number, scene: sceneTitles.length - 1, role, block: block.id, lines: [], text: "", seconds: 0, words: 0, stretches: [""] };
      between.set(current.index, sounds); sounds = 0;
      takes.push(current);
    } else if (block.kind === 3 && current) {
      const text = spoken(block.text);
      current.lines.push({ id: block.id, text, start: current.text.length }); current.text += text + "\n"; current.stretches[current.stretches.length - 1] += text + "\n";
    } else if (kindsOfSound.has(block.kind) && block.text.trim()) {
      // Dialogue may continue after a sound without a new cue.
      sounds++; if (current?.stretches.at(-1)) current.stretches.push("");
    }
  }
  for (const take of takes) { take.seconds = speechTime(take.text); take.words = words(take.text); }
  return { takes, sceneTitles, names, between };
}
const place = (take: Take, from?: number, to?: number): Place => {
  const line = from === undefined ? take.lines[0] : take.lines.filter(l => l.start <= from).at(-1) ?? take.lines[0];
  if (!line) return { blockId: take.block, take: take.number, role: take.role };
  return { blockId: line.id, take: take.number, role: take.role, ...(from === undefined ? {} : { from: from - line.start, to: Math.min(line.text.length, to! - line.start) }) };
};
function shares(reading: Reading, scene: number): Share[] {
  const all = new Map<string, number>();
  for (const take of reading.takes) if (take.scene === scene) all.set(take.role, (all.get(take.role) ?? 0) + take.seconds);
  return [...all].filter(([, s]) => s > 0).map(([role, s]) => ({ role, name: reading.names.get(role)!, seconds: s })).sort((a, b) => b.seconds - a.seconds);
}

/** 1 – A new voice whose name is not heard around its first lines. */
function unnamed(reading: Reading, limit = 10): Hint[] {
  const hints: Hint[] = [];
  for (const [role, name] of reading.names) {
    const own = reading.takes.filter(take => take.role === role && take.words);
    if (own.length < 3 || isNarrator(name) || isGroup(name)) continue;
    const parts = name.split(/[\s-]+/u).filter(part => part.length > 2 && !titles.has(part.toLocaleLowerCase("de")) && !jobs.test(part.toLocaleLowerCase("de")));
    if (!parts.length) continue;
    const escaped = parts.map(part => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const heard = new RegExp(`(?<![\\p{L}\\p{N}])(?:${escaped.join("|")})(?:s|es|n|en|’|')?(?![\\p{L}\\p{N}])`, "u");
    const mention = (take: Take) => heard.test(take.text) || take.text.includes(name.toLocaleUpperCase("de"));
    const first = own[0];
    // An introduction right before the first line counts, e.g. by a narrator.
    const near = reading.takes.find(take => take.scene === first.scene && take.index >= first.index - 6 && take.index < first.index && mention(take));
    if (near) continue;
    const next = reading.takes.find(take => take.index >= first.index && mention(take));
    if (next && next.index - first.index <= limit) continue;
    const before = reading.takes.find(take => take.index < first.index && mention(take));
    const lines = own.filter(take => !next || take.index < next.index).length;
    hints.push({ key: `names:${role}`, area: "names", title: name,
      detail: `${name} spricht zum ersten Mal in Take ${first.number}. ` + (next
        ? `Der Name fällt danach erst in Take ${next.number}; bis dahin hört man ${count(lines, "Take", "Takes")} dieser Stimme.`
        : `Danach fällt der Name im ganzen Skript nicht mehr.`) + (before ? ` Vorher wurde er schon einmal erwähnt, in Take ${before.number}.` : ""),
      ideas: ["Jemand spricht die Figur kurz nach dem ersten Auftritt mit Namen an.", "Die Figur stellt sich selbst vor oder meldet sich, zum Beispiel am Telefon.", "Der Erzähler nennt sie beim Eintreten.", "So lassen: Der Hörer soll rätseln, oder Beruf und Situation reichen aus."],
      places: [place(first), ...(next ? [place(next)] : [])], marks: first.lines.map(line => line.id) });
  }
  return hints.sort((a, b) => a.places[0].take - b.places[0].take);
}

const small = new Set("aber als also am an auch auf aus bei bin bist da damit dann das dass dein dem den der des dich die dir doch du durch ein eine einem einen einer eines er es für hab habe haben hat hatte hätte hast ich ihm ihn ihr im in ins ist ja jetzt kann kannst kein keine man mal mehr mein mich mir mit muss musst nach nicht nichts noch nur ob oder schon sein seine sich sie sind so soll um und uns von vor war was weil wenn wer werden wie will wir wird wo würde zu zum zur hier dir wäre ist's gibt gibt's sehr etwas alles wurde worden über unter ohne gegen meine meinen meinem meiner deine deinen deinem deiner seine seinen seinem seiner ihre ihren ihrem ihrer unser unsere unseren euch eure können könnt könnte konnte wollen willst wollte sollen sollte müssen hatten hast waren sei denn dort diese dieser dieses diesem".split(" "));
const dangling = new Set("dass und oder der die das den dem des ein eine einen einem einer in im an am auf aus bei mit von vom zu zum zur für als wie wenn weil ob so".split(" "));
const articles = new Set("der die das den dem des ein eine einen einem einer".split(" ")), exclaim = new Set("oh ach ah na nee ne ja hey hallo tja mein ey".split(" "));
const upper = (value: string) => /^\p{Lu}/u.test(value);
interface Token { word: string; from: number; to: number; stop: boolean }
function tokens(text: string): Token[] {
  const found = [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}]+)*['’]?/gu)];
  return found.map((m, i) => ({ word: m[0].normalize("NFC").toLocaleLowerCase("de").replace(/’/g, "'").replace(/'$/, ""), from: m.index, to: m.index + m[0].length,
    stop: /[.!?…:;\n„“"»«]/u.test(text.slice(m.index + m[0].length, found[i + 1]?.index ?? text.length)) || i === found.length - 1 }));
}
/** 2 – The same wording again and again: a saying of one role or of several. */
function repeats(reading: Reading): Hint[] {
  type Use = { take: Take; from: number; to: number };
  const phrases = new Map<string, Use[]>(), own = new Set([...reading.names.values()].flatMap(name => name.toLocaleLowerCase("de").split(/[\s-]+/u)));
  for (const take of reading.takes) {
    if (isNarrator(reading.names.get(take.role)!)) continue;
    const row = tokens(take.text);
    for (let i = 0; i < row.length; i++) for (let n = 1; n <= 8 && i + n <= row.length; n++) {
      if (n > 1 && row[i + n - 2].stop) break; // A saying does not run across sentences.
      const part = row.slice(i, i + n), sentence = (i === 0 || row[i - 1].stop) && part.at(-1)!.stop;
      // Short complete utterances count, as well as longer wording anywhere.
      if (n < 3 && !(n === 2 && sentence)) continue;
      const said = part.map(t => take.text.slice(t.from, t.to)), last = part.at(-1)!.word;
      if (dangling.has(last)) continue;
      const content = part.filter(t => !small.has(t.word) && !own.has(t.word));
      if (n === 2) {
        // „Oh Mann“ or „Keine Ahnung“, but neither „Die Tür“ nor „Frau Weber“.
        if (!content.length || articles.has(part[0].word) || !exclaim.has(part[0].word) && !small.has(part[0].word) && said.every(upper)) continue;
      } else {
        // Names, places and things are the subject of the story, not a saying.
        const plain = content.filter(t => { const at = part.indexOf(t); return !upper(said[at]) || at === 0 && (i === 0 || row[i - 1].stop); });
        if (!sentence && !plain.length || n === 3 && !sentence && content.length + part.filter(t => t.word.length > 3).length < 2) continue;
      }
      const key = part.map(t => t.word).join(" ");
      const uses = phrases.get(key) ?? []; phrases.set(key, uses);
      if (uses.at(-1)?.take !== take) uses.push({ take, from: part[0].from, to: part.at(-1)!.to });
    }
  }
  const kept: Array<[string, Use[]]> = [];
  // The longest wording represents all of its shorter parts.
  for (const [key, uses] of [...phrases].filter(([key, uses]) => uses.length >= (new Set(uses.map(use => use.take.role)).size > 1 && key.split(" ").length < 4 ? 4 : 3)).sort((a, b) => b[0].length - a[0].length))
    if (!kept.some(([longer, more]) => ` ${longer} `.includes(` ${key} `) && uses.length <= more.length + 1)) kept.push([key, uses]);
  // Overlapping windows of one saying ("jahre und kein" / "und kein bisschen").
  const distinct = kept.filter(([, uses], i) => !kept.slice(0, i).some(([, more]) => uses.filter(use => more.some(m => m.take === use.take && m.from < use.to && use.from < m.to)).length > uses.length / 2));
  return distinct.map(([key, uses]): Hint => {
    const by = new Map<string, number>(); for (const use of uses) by.set(use.take.role, (by.get(use.take.role) ?? 0) + 1);
    const people = [...by].sort((a, b) => b[1] - a[1]), quote = uses[0].take.text.slice(uses[0].from, uses[0].to).replace(/\s+/g, " "), single = people.length === 1, mostly = !single && uses.length >= 5 && people[0][1] >= uses.length * .6, name = reading.names.get(people[0][0])!;
    return { key: `repeats:${single ? people[0][0] : "*"}:${key}`, area: "repeats", title: `„${quote}“`,
      detail: mostly ? `Kommt in ${uses.length} Takes vor, die meisten bei ${name}: ${list(people.map(([role, n]) => `${reading.names.get(role)} (${n})`))}. Ist es ${/[sßxz]$/u.test(name) ? `ein Spruch von ${name}` : `${name}s Spruch`}?` : single ? `${name} sagt das in ${uses.length} Takes. Gehört das zur Figur?` : `Kommt in ${uses.length} Takes vor, bei ${list(people.map(([role, n]) => `${reading.names.get(role)} (${n})`))}. Reden die Figuren hier absichtlich gleich?`,
      ideas: mostly ? [`Bei den anderen ersetzen, dann gehört der Spruch allein zu ${name}.`, "Seltener einsetzen, damit es stärker wirkt.", "So lassen: Das sagt man eben so."] : single ? ["So lassen: Es ist ein Spruch oder eine Sprachmacke der Figur.", "Seltener einsetzen, damit es stärker wirkt.", "An einer Stelle anders formulieren."] : ["Nur einer Figur überlassen, dann wird es ihr Spruch.", "Für die anderen eine eigene Formulierung suchen.", "So lassen: Es ist ein Echo, ein Zitat oder ein gemeinsamer Spruch."],
      places: uses.map(use => place(use.take, use.from, use.to)) };
  }).sort((a, b) => b.places.length - a.places.length || a.places[0].take - b.places[0].take);
}

/** 3 – One voice for a long time; own takes separated only by sounds belong together. */
function speeches(reading: Reading, limit: number): Hint[] {
  const hints: Hint[] = [];
  for (let i = 0; i < reading.takes.length;) {
    const first = reading.takes[i], group = [first], parts = [...first.stretches]; let j = i + 1;
    while (j < reading.takes.length && reading.takes[j].scene === first.scene && reading.takes[j].role === first.role) {
      const more = reading.takes[j].stretches;
      if (reading.between.get(j)) parts.push(...more); else { parts[parts.length - 1] += more[0]; parts.push(...more.slice(1)); }
      group.push(reading.takes[j++]);
    }
    i = j;
    const times = parts.filter(part => words(part)).map(speechTime), breaks = times.length - 1, longest = Math.max(0, ...times);
    const time = group.reduce((sum, take) => sum + take.seconds, 0), name = reading.names.get(first.role)!;
    // Sounds already divide a speech; only a very long one is still shown.
    if (longest < limit && time < limit * 2 || isNarrator(name)) continue;
    const all = shares(reading, first.scene), others = all.filter(share => share.role !== first.role && !isNarrator(share.name) && !isGroup(share.name));
    // Only a role already heard in this scene is known to be there.
    const waiting = others.map(share => {
      let silent = 0;
      for (let k = group.at(-1)!.index; k >= 0 && reading.takes[k].scene === first.scene; k--) { if (reading.takes[k].role === share.role) return { name: share.name, silent }; silent += reading.takes[k].seconds; }
      return undefined;
    }).filter(value => value !== undefined).sort((a, b) => a.silent - b.silent).slice(0, 3);
    hints.push({ key: `speeches:${first.block}`, area: "speeches", title: `${name} · Take ${first.number}`,
      detail: `${name} spricht hier ${seconds(time)} am Stück${breaks ? `, ${breaks === 1 ? "einmal" : breaks + "-mal"} durch Geräusch, Musik oder Handlung unterbrochen, am längsten ${seconds(longest)} ohne Pause` : ""}. ` + (waiting.length
        ? `${list(waiting.map(w => w.name))} ${waiting.length === 1 ? "ist" : "sind"} in dieser Szene auch da${waiting[0].silent >= time + 15 ? ` und ${waiting.length === 1 ? "hat" : "haben"} seit ${seconds(waiting[0].silent)} nichts gesagt` : ""}.` : others.length ? `${list(others.slice(0, 3).map(o => o.name))} ${others.length === 1 ? "spricht" : "sprechen"} erst später in dieser Szene.` : "Sonst spricht in dieser Szene niemand."),
      ideas: [...(others.length ? [`${waiting[0]?.name ?? others[0].name} fragt nach, widerspricht oder zieht einen falschen Schluss.`] : []), "Ein Geräusch oder eine Handlung unterbricht die Rede.", "Auf mehrere Häppchen verteilen oder kürzen.", "So lassen: Es ist eine Wutrede, eine Geschichte oder ein Moment, der den Raum braucht."],
      places: [place(first)], marks: group.flatMap(take => take.lines.map(line => line.id)), scene: { title: reading.sceneTitles[first.scene], shares: all } });
  }
  return hints;
}

const signs: Array<[string, RegExp]> = [
  ["Jahreszahl", /(?<![\p{L}\p{N}])(?:1[0-9]{3}|20[0-9]{2})(?![\p{L}\p{N}])/u],
  ["Jahrhundert", /Jahrhundert|Jahrtausend/u],
  ["Rückblick", /(?<!\p{L})(?:damals|einst|seinerzeit|ursprünglich|vor (?:\p{L}+ )?(?:\d+|\p{L}+) (?:Jahren|Generationen))(?!\p{L})/iu],
  ["Erklärung", /(?<!\p{L})(?:nämlich|das bedeutet|das heißt|es handelt sich|sogenannte[nrms]?|der Legende nach|der Sage nach|gilt als|galt als|bezeichnet)(?!\p{L})/iu],
];
/** 4 – Wording that often carries background, and a narrator inside a scene. */
function exposition(reading: Reading): Hint[] {
  const hints: Hint[] = [], byScene = new Map<number, Take[]>();
  for (const take of reading.takes) { const row = byScene.get(take.scene); if (row) row.push(take); else byScene.set(take.scene, [take]); }
  for (const take of reading.takes) {
    const name = reading.names.get(take.role)!, scene = byScene.get(take.scene)!;
    if (isNarrator(name)) {
      const at = scene.indexOf(take), before = scene.slice(0, at).some(t => !isNarrator(reading.names.get(t.role)!)), after = scene.slice(at + 1).some(t => !isNarrator(reading.names.get(t.role)!));
      if (!before || !after || !take.words) continue;
      hints.push({ key: `exposition:${take.block}`, area: "exposition", title: `${name} · Take ${take.number}`, detail: `${name} spricht hier mitten in der Szene, ${seconds(take.seconds)}. Braucht der Hörer das genau an dieser Stelle?`,
        ideas: ["So lassen: Der Erzähler überbrückt, verdichtet oder sorgt für Stimmung.", "An den Anfang der Szene ziehen.", "Durch ein Geräusch oder eine Handlung hörbar machen.", "Eine Figur sagt es nebenbei, weil sie gerade einen Grund dafür hat."], places: [place(take)], marks: take.lines.map(line => line.id) });
      continue;
    }
    const found = signs.filter(([, sign]) => sign.test(take.text)).map(([label]) => label), quoted = [...take.text.matchAll(/(?:[„»]|(?<=^|\s)[“"](?=\S))[^„“”"»«]{160,}(?:[“”"«]|$)/gu)].length > 0;
    if (quoted) found.push("langes Zitat oder Vorlesen");
    if (!found.length || take.words < (found.length > 1 ? 30 : 45)) continue;
    hints.push({ key: `exposition:${take.block}`, area: "exposition", title: `${name} · Take ${take.number}`,
      detail: `Hier wird vielleicht viel erklärt: ${count(take.words, "Wort", "Wörter")}, Anzeichen: ${list(found)}.`,
      ideas: ["Erzähler: Könnten ein, zwei Sätze das übernehmen?", "Aufteilen: Kann jemand nachfragen, widersprechen oder unterbrechen?", "Geräusch oder Handlung: Kann man es hören, statt dass es jemand sagt?", "Streichen: Weiß der Hörer es schon, oder braucht er es gar nicht?", "So lassen: Es ist spannend genug erzählt."], places: [place(take)], marks: take.lines.map(line => line.id) });
  }
  return hints;
}

export const spokenSentences = (text: string) => text.split(/(?<=[.!?…]["“”»«]?)\s+|\n+/u).map(part => part.trim()).filter(part => words(part));

export interface Overview { narratorScenes: number; scenes: number; narratorShare: number }
export function overview(reading: Reading): Overview {
  const scenes = new Set<number>(), narrated = new Set<number>(); let all = 0, narrator = 0;
  for (const take of reading.takes) { scenes.add(take.scene); all += take.seconds; if (isNarrator(reading.names.get(take.role)!)) { narrated.add(take.scene); narrator += take.seconds; } }
  return { scenes: scenes.size, narratorScenes: narrated.size, narratorShare: all ? narrator / all : 0 };
}
export const defaultSeconds = 30;
export function examine(blocks: readonly DoctorBlock[], options: { seconds?: number; extensions?: readonly string[] } = {}) {
  const reading = read(blocks, options.extensions);
  return { overview: overview(reading), hints: { names: unnamed(reading), repeats: repeats(reading), speeches: speeches(reading, options.seconds ?? defaultSeconds), exposition: exposition(reading) } satisfies Record<Area, Hint[]> };
}
