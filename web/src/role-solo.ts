import { acousticJoin, acousticKind } from "./acoustic-role-names";
import { focusedScene, sceneFocusKey } from "./scene-focus-state";
import { Extension } from "@tiptap/core";
import type { Node as PMNode, Fragment } from "@tiptap/pm/model";
import { Plugin, PluginKey, type EditorState, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { isHistoryTransaction } from "@tiptap/pm/history";

/* I26 – Rollen-Solo und -Mute in der Skriptansicht (19.12.2026).
 * Kanäle wie im Mischpult: eine Rolle je Rollen-UUID (ohne UUID: je Name) sowie
 * Atmo, SFX und Musik. Ist irgendwo Solo gedrückt, sind nur die Solo-Kanäle
 * sichtbar und Mute wirkt nicht; ohne Solo ist alles außer den stummgeschalteten
 * Kanälen sichtbar. Der Zustand gilt nur für die laufende Sitzung und wird nie in
 * der Projektdatei gespeichert. Dieselben Absätze desselben Editors werden nur
 * ausgeblendet; nichts wird kopiert. */

export type Channel = string;
export const soundChannels = [
  { key: "atmo", kind: 5, label: "ATMO" },
  { key: "sfx", kind: 6, label: "SFX" },
  { key: "musik", kind: 7, label: "MUSIK" },
] as const;
const soundByKind: Record<number, Channel> = { 5: "atmo", 6: "sfx", 7: "musik" };

/** Sichtbarkeit je Absatz. */
export type Mode = "show" | "hide" | "divider" | "cue";

const solo = new Set<Channel>(), mute = new Set<Channel>();
const labels = new Map<Channel, string>();
let cueEnabled = false;
try { cueEnabled = localStorage.getItem("stromscript-solo-cue") === "true"; } catch { /* Geräteeinstellung optional */ }
let revision = 0;

export const roleChannel = (id: unknown, name: string) =>
  typeof id === "string" && id ? `role:${id}` : `name:${name.trim().replace(/\s+/g, " ").toLocaleUpperCase("de")}`;

/** Kanal jedes Absatzes: Rolle, Dialog und Spielanweisung gehören zum Take. */
const channelCache = new WeakMap<Fragment, (Channel | null)[]>();
export function channels(doc: PMNode) {
  let cached = channelCache.get(doc.content);
  if (cached) return cached;
  cached = [];
  let take: Channel | null = null;
  doc.forEach(node => {
    const kind = node.attrs.kind as number;
    if (kind === 2) take = node.textContent.trim() ? roleChannel(node.attrs.role, node.textContent) : null;
    else if (kind !== 3 && kind !== 4) take = null;
    cached!.push(kind === 2 || kind === 3 || kind === 4 ? take : soundByKind[kind] ?? null);
  });
  channelCache.set(doc.content, cached);
  return cached;
}

export const filterActive = () => solo.size > 0 || mute.size > 0;
export const filterKey = () => filterActive()
  ? `${[...solo].sort().join(",")}|${[...mute].sort().join(",")}|${cueEnabled ? 1 : 0}` : "";
export const soloState = () => ({ solo: new Set(solo), mute: new Set(mute), cue: cueEnabled });
const visible = (channel: Channel | null) =>
  solo.size ? !!channel && solo.has(channel) : !(channel && mute.has(channel));

const modeCache = new WeakMap<Fragment, { key: string; modes: Mode[] }>();
/** null, solange nichts gefiltert ist. */
export function modes(doc: PMNode): Mode[] | null {
  if (!filterActive()) return null;
  const key = filterKey();
  const cached = modeCache.get(doc.content);
  if (cached?.key === key) return cached.modes;
  const ch = channels(doc), kinds: number[] = [];
  doc.forEach(node => kinds.push(node.attrs.kind));
  const result: Mode[] = kinds.map((kind, i) => kind === 0 ? "hide" : visible(ch[i]) ? "show" : "hide");
  // Optional „mit Stichwort“: vor einem sichtbaren Take blass die Zeile, auf die
  // er antwortet – Rolle und letzte Dialogzeile des vorigen, ausgeblendeten Takes
  // derselben Szene.
  if (cueEnabled) {
    for (let i = 0; i < kinds.length; i++) {
      if (kinds[i] !== 2 || result[i] !== "show") continue;
      let role = -1, line = -1;
      for (let j = i - 1; j >= 0 && kinds[j] !== 0; j--) {
        if (kinds[j] === 2) {
          if (result[j] === "show") break;
          role = j;
          for (let k = j + 1; k < i && (kinds[k] === 3 || kinds[k] === 4); k++) if (kinds[k] === 3) line = k;
          break;
        }
      }
      if (role >= 0 && line >= 0 && result[line] === "hide") { result[role] = "cue"; result[line] = "cue"; }
    }
  }
  // Szenenüberschriften bleiben als schmale, blasse Trennzeile, wenn die Szene
  // sichtbaren Inhalt hat; Szenen ohne sichtbaren Inhalt fallen weg.
  let head = -1;
  for (let i = 0; i < kinds.length; i++) {
    if (kinds[i] === 0) head = i;
    else if (head >= 0 && result[i] === "show") { result[head] = "divider"; head = -1; }
  }
  modeCache.set(doc.content, { key, modes: result });
  return result;
}

/** Klartext der Wirkung, etwa „Solo: DARIUS, MARA“ bzw. „Ausgeblendet: ERZÄHLER, SFX“. */
export function describe() {
  const names = (set: Set<Channel>) => [...set].map(c => labels.get(c) ?? c.replace(/^name:/, "")).join(", ");
  if (solo.size) return { kind: "solo" as const, text: `Solo: ${names(solo)}`, excerpt: `Auszug: nur ${names(solo)}` };
  if (mute.size) return { kind: "mute" as const, text: `Ausgeblendet: ${names(mute)}`, excerpt: `Auszug: ohne ${names(mute)}` };
  return undefined;
}
export function setLabel(channel: Channel, label: string) { labels.set(channel, label); }

const listeners = new Set<() => void>();
export function onSoloChange(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); }
function changed() { revision++; listeners.forEach(listener => listener()); }

export function toggle(set: "solo" | "mute", channel: Channel) {
  const target = set === "solo" ? solo : mute;
  if (target.has(channel)) target.delete(channel); else target.add(channel);
  changed();
}
export function clearFilter() {
  if (!filterActive()) return;
  solo.clear(); mute.clear(); changed();
}
export function setCue(value: boolean) {
  cueEnabled = value;
  try { localStorage.setItem("stromscript-solo-cue", String(value)); } catch { /* Geräteeinstellung optional */ }
  changed();
}
/** Kanäle, die es im aktuellen Dokument nicht mehr gibt, wirken nicht weiter. */
export function retain(existing: Set<Channel>) {
  let removed = false;
  for (const set of [solo, mute]) for (const channel of set) if (!existing.has(channel)) { set.delete(channel); removed = true; }
  if (removed) changed();
}
export const soloRevision = () => revision;

/** Block-Indizes für das gefilterte PDF. */
export function excerptPlan(doc: PMNode) {
  const m = modes(doc), text = describe();
  if (!m || !text) return undefined;
  const hidden: number[] = [], cue: number[] = [];
  m.forEach((mode, i) => { if (mode === "hide") hidden.push(i); else if (mode === "cue") cue.push(i); });
  return { hidden, cue, label: text.excerpt };
}

export const soloKey = new PluginKey<{ key: string; decorations: DecorationSet }>("roleSolo");
function decorate(doc: PMNode) {
  const m = modes(doc);
  if (!m) return DecorationSet.empty;
  const decorations: Decoration[] = [];
  // Der erste sichtbare Absatz beginnt wie sonst der erste ohne Abstand oben;
  // die Seitenberechnung misst ihn ebenso (pagination.ts).
  const first = m.findIndex(mode => mode !== "hide");
  let i = 0, previousKind: number | undefined;
  doc.forEach((node, pos) => {
    const index = i, mode = m[i++];
    const classes = [mode === "show" ? "" : `solo-${mode === "hide" ? "hidden" : mode}`, index === first ? "solo-first" : ""].filter(Boolean);
    if (mode !== "hide") {
      if (acousticKind(node.attrs.kind)) classes.push(acousticJoin(previousKind, node.attrs.kind) ? "solo-sound-joined" : "solo-sound-separated");
      previousKind = node.attrs.kind;
    }
    if (classes.length) decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: classes.join(" ") }));
  });
  return DecorationSet.create(doc, decorations);
}
const identity = new WeakMap<Fragment, Map<string, number>>();
function kindsById(doc: PMNode) {
  let map = identity.get(doc.content);
  if (!map) {
    map = new Map();
    doc.forEach(node => map!.set(String(node.attrs.id), node.attrs.kind));
    identity.set(doc.content, map);
  }
  return map;
}
/** Im gefilterten Zustand nur vorhandene Zeilen bearbeiten: keine neuen,
 * zusammengeführten oder umformatierten Absätze, damit nichts unsichtbar landet. */
export function structureChanged(before: PMNode, after: PMNode) {
  if (before.childCount !== after.childCount) return true;
  const old = kindsById(before);
  let differs = false;
  after.forEach(node => { if (!differs && old.get(String(node.attrs.id)) !== node.attrs.kind) differs = true; });
  return differs;
}
let refusedNotice: (() => void) | undefined;
export function onRefusedEdit(handler: () => void) { refusedNotice = handler; }

export function refuseFilteredEdit() {
  refusedNotice?.();
  return true;
}

/** Visible text may be edited. A hidden paragraph (including an old selection
 * in an empty projection) must never be touched by an ordinary editor command. */
function touchesHidden(state: EditorState, after: PMNode) {
  const before = state.doc;
  if (before.content === after.content) return false;
  const visibility = modes(before), scene = focusedScene(state);
  let hidden = false;
  before.forEach((node, _, i) => {
    if (node !== after.child(i) &&
        (visibility?.[i] === "hide" || (scene && (i < scene.first || i >= scene.after)))) hidden = true;
  });
  return hidden;
}

export const roleSolo = Extension.create({
  name: "roleSolo",
  addProseMirrorPlugins() {
    return [new Plugin({
      key: soloKey,
      state: {
        init: (_, state) => ({ key: filterKey(), decorations: decorate(state.doc) }),
        apply(tr, old, _previous, state: EditorState) {
          const key = filterKey();
          if (!tr.docChanged && key === old.key && !tr.getMeta(soloKey)) return old;
          return { key, decorations: decorate(state.doc) };
        },
      },
      props: { decorations: state => soloKey.getState(state)?.decorations },
      filterTransaction(tr: Transaction, state: EditorState) {
        // Rückgängig/Wiederholen und programmgesteuerte Korrekturen ohne eigenen
        // Verlaufsschritt bleiben unberührt; gesperrt wird nur neue Struktur.
        if (!tr.docChanged || !filterActive() || isHistoryTransaction(tr) || tr.getMeta("addToHistory") === false ||
          tr.getMeta(soloKey) === "allow") return true;
        if (!structureChanged(state.doc, tr.doc) &&
            (tr.getMeta(soloKey) === "replace-script" || tr.getMeta(sceneFocusKey)?.action === "role-rename" ||
             !touchesHidden(state, tr.doc))) return true;
        refusedNotice?.();
        return false;
      },
    })];
  },
});
