/** Sprachduktus (I49): shows and asks, never judges. No document or DOM access. */
import type { Reading, Take } from "./analyze";
import { isGroup, isNarrator, spokenSentences } from "./analyze";
import { words } from "../production";

export interface VoiceTake { block: string; line: string; lines: string[]; number: number; scene: string; text: string; key: string; words: number }
export interface Voice { role: string; name: string; perSentence: number; questions: number; open: number; takes: VoiceTake[] }
export interface BlindQuestion { role: string; name: string; take: number; line: string; text: string }

const clean = (text: string) => text.replace(/\s+/g, " ").trim();
/** A rewritten take is asked about again. */
const mark = (text: string) => { let value = 5381; for (const c of text) value = (value * 33 ^ c.codePointAt(0)!) >>> 0; return value.toString(36); };
const percent = (part: number, all: number) => all ? Math.round(part / all * 100) : 0;

export function voices(reading: Reading, least = 5): Voice[] {
  const by = new Map<string, Take[]>();
  for (const take of reading.takes) if (take.words && take.lines.length) by.set(take.role, [...(by.get(take.role) ?? []), take]);
  return [...by].filter(([role, takes]) => takes.length >= least && !isNarrator(reading.names.get(role)!) && !isGroup(reading.names.get(role)!)).map(([role, takes]) => {
    const sentences = takes.flatMap(take => spokenSentences(take.text));
    return { role, name: reading.names.get(role)!, perSentence: sentences.reduce((sum, s) => sum + words(s), 0) / Math.max(1, sentences.length),
      questions: percent(sentences.filter(s => /\?["“”»«]?$/u.test(s)).length, sentences.length), open: percent(sentences.filter(s => /(?:…|\.\.\.)["“”»«]?$/u.test(s)).length, sentences.length),
      takes: takes.map(take => { const text = clean(take.text); return { block: take.block, line: take.lines[0].id, lines: take.lines.map(line => line.id), number: take.number, scene: reading.sceneTitles[take.scene], text, key: `voice:${take.block}:${mark(text)}`, words: take.words }; }) };
  }).sort((a, b) => b.takes.length - a.takes.length);
}

const shuffle = <T>(items: T[], random: () => number) => { const all = [...items]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };
/** Takes that neither name anybody nor are too short or long to be told apart. */
export function blindRound(all: Voice[], roles: string[], count = 8, random: () => number = Math.random): BlindQuestion[] {
  const names = new Set(all.flatMap(voice => voice.name.toLocaleLowerCase("de").split(/[\s-]+/u)).filter(part => part.length > 2));
  const secret = (text: string) => !(text.toLocaleLowerCase("de").match(/[\p{L}\p{M}]+/gu) ?? []).some(word => names.has(word) || names.has(word.replace(/s$/u, "")));
  const said = new Map<string, Set<string>>();
  for (const voice of all) for (const take of voice.takes) said.set(take.text, (said.get(take.text) ?? new Set()).add(voice.role));
  const decks = all.filter(voice => roles.includes(voice.role)).map(voice => {
    const seen = new Set<string>();
    return shuffle(voice.takes.filter(take => take.words >= 6 && take.words <= 30 && secret(take.text) && said.get(take.text)!.size === 1 && !seen.has(take.text) && seen.add(take.text)), random)
      .map(take => ({ role: voice.role, name: voice.name, take: take.number, line: take.line, text: take.text }));
  }).filter(deck => deck.length >= 2);
  if (decks.length < 2) return [];
  const round: BlindQuestion[] = [];
  for (let i = 0; round.length < count && decks.some(deck => deck.length > i); i++) for (const deck of shuffle(decks, random)) if (deck[i] && round.length < count) round.push(deck[i]);
  return shuffle(round, random);
}
