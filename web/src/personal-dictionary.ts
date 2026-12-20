import { get, update } from 'idb-keyval';
export const dictionaryKey = 'stromscript-personal-dictionary-v1';
export type WordChange = { word:string; counter:number; actor:string; deleted:boolean };
export type DictionaryData = { schema:'stromscript/personal-dictionary'; version:1; changes:WordChange[] };
export type DictionaryBinding = { accountId:string; root:string };
type Local = { data:DictionaryData; binding?:DictionaryBinding };
export const emptyDictionary = ():DictionaryData => ({ schema:'stromscript/personal-dictionary', version:1, changes:[] });
export function validWord(value:unknown):string {
  if (typeof value !== 'string' || value.length > 128 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*$/u.test(value)) throw Error('Ungültiges Wörterbuchwort (ein einzelnes Wort erwartet).');
  return value.normalize('NFC');
}
export function validateDictionary(value:unknown):DictionaryData {
  const v = value as DictionaryData;
  if (!v || v.schema !== 'stromscript/personal-dictionary' || v.version !== 1 || !Array.isArray(v.changes) || v.changes.length > 100000) throw Error('Ungültige Wörterbuchdatei oder nicht unterstützte Version.');
  const seen = new Set();
  for (const c of v.changes) {
    if (!c || validWord(c.word) !== c.word || seen.has(c.word) || !Number.isSafeInteger(c.counter) || c.counter < 1 || typeof c.deleted !== 'boolean' || typeof c.actor !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(c.actor)) throw Error('Ungültige Wörterbuchänderung.');
    seen.add(c.word);
  }
  return { schema:v.schema, version:1, changes:v.changes.map(c => ({word:c.word,counter:c.counter,actor:c.actor,deleted:c.deleted})) };
}
// Lamport counter then remove-wins on concurrent counters, then stable actor.
// Never discard tombstones: stale/offline copies cannot revive a removal.
export function mergeDictionaries(...values:DictionaryData[]):DictionaryData {
  const all = new Map<string,WordChange>();
  for (const data of values) for (const c of validateDictionary(data).changes) {
    const old = all.get(c.word);
    if (!old || c.counter > old.counter || c.counter === old.counter &&
      (Number(c.deleted) > Number(old.deleted) || c.deleted === old.deleted && c.actor > old.actor)) all.set(c.word,c);
  }
  if (all.size > 100000) throw Error('Wörterbuch zu groß.');
  return {...emptyDictionary(), changes:[...all.values()].sort((a,b) => a.word < b.word ? -1 : a.word > b.word ? 1 : 0)};
}
export const dictionaryWords = (data:DictionaryData) => data.changes.filter(c => !c.deleted).map(c => c.word);
export function editDictionary(data:DictionaryData, words:string[], deleted:boolean, actor:string):DictionaryData {
  let counter = data.changes.reduce((maximum,c) => Math.max(maximum,c.counter),0);
  const changes = words.map(word => ({word:validWord(word), counter:++counter, actor, deleted}));
  // One latest record per spelling, including a deliberate re-learning.
  const map = new Map(data.changes.map(c => [c.word,c]));
  for (const c of changes) map.set(c.word,c);
  return mergeDictionaries({...emptyDictionary(),changes:[...map.values()]});
}
export function importWords(text:string):string[] {
  if (new TextEncoder().encode(text).length > 8_000_000) throw Error('Wörterbuchimport ist zu groß.');
  let value;
  try { value = JSON.parse(text); } catch { throw Error('Wörterbuchimport erwartet eine gültige JSON-Datei.'); }
  if (!value || value.schema !== 'stromscript/personal-words' || value.version !== 1 || !Array.isArray(value.words) || value.words.length > 100000) throw Error('Ungültiges Importformat. Bitte einen persönlichen STROMSCRIPT-Wörterbuchexport verwenden.');
  return [...new Set<string>(value.words.map(validWord))];
}
export function exportWords(data:DictionaryData) {
  return JSON.stringify({schema:'stromscript/personal-words',version:1,locale:'de-DE',words:dictionaryWords(data).sort()},null,2);
}
let current:Local = {data:emptyDictionary()};
const actor = crypto.randomUUID();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('stromscript-personal-dictionary') : undefined;
export const personalWords = () => dictionaryWords(current.data);
export const personalSnapshot = () => structuredClone(current);
function changed() { window.dispatchEvent(new Event('strom-dictionary-changed')); }
export async function readPersonalDictionary() {
  const value = await get<Local>(dictionaryKey);
  const next = value ? {...value,data:validateDictionary(value.data)} : {data:emptyDictionary()};
  const differs = JSON.stringify(next) !== JSON.stringify(current);
  current = next;
  if (differs) changed();
}
channel?.addEventListener('message', () => void readPersonalDictionary().catch(dictionaryStorageError));
export function dictionaryStorageError() {
  window.dispatchEvent(new CustomEvent('strom-dictionary-error', {detail:'Persönliches Wörterbuch konnte nicht dauerhaft gespeichert oder gelesen werden. Bitte erneut versuchen; Datei sichern und Browserspeicher prüfen.'}));
}
async function mutate(fn:(value:Local)=>Local) {
  let committed!:Local, differs = false;
  const before = JSON.stringify(current);
  // idb-keyval update uses ONE readwrite transaction, serial across tabs.
  await update<Local>(dictionaryKey, old => {
    const base = old ? {...old,data:validateDictionary(old.data)} : {data:emptyDictionary()};
    committed = fn(base);
    differs = JSON.stringify(committed) !== JSON.stringify(base);
    return committed;
  });
  current = committed;
  if (before !== JSON.stringify(committed)) changed();
  if (differs) channel?.postMessage('changed');
}
export async function learnWords(words:string[], deleted = false) {
  const validated = words.map(validWord);
  await mutate(old => ({...old,data:editDictionary(old.data,validated,deleted,actor)}));
}
export async function bindDictionary(binding?:DictionaryBinding) {
  await mutate(old => ({...old,binding}));
}
export async function mergePersonalDictionary(data:DictionaryData, binding:DictionaryBinding) {
  await mutate(old => {
    if (JSON.stringify(old.binding) !== JSON.stringify(binding)) throw Error('Wörterbuch-Abgleich gehört inzwischen zu einem anderen Konto oder Speicherort.');
    return {...old,data:mergeDictionaries(old.data,data)};
  });
}
