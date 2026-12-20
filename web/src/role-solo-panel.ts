import type { Editor } from "@tiptap/core";
import type { Fragment } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import { DEFAULT_TEMPO } from "../../shared/runtime-analysis/tempo.js";
import studio from "../../shared/studio.json" with { type: "json" };
import { scriptIndex } from "./script-index";
import { activeEntry } from "./workspace";
import {
  channels, clearFilter, describe, filterActive, modes, onRefusedEdit, onSoloChange, retain,
  roleChannel, setCue, setLabel, soloKey, soloState, soundChannels, toggle, type Channel,
} from "./role-solo";
import "./role-solo.css";

/* I26 – Reiter „Rollen“ (Kanalliste mit S/M), Hinweis über der Seite und
   Rückkehr an dieselbe Stelle. Keine Regler, keine Farbwahl, keine gespeicherten
   Mischungen; der Zustand gilt nur für die laufende Sitzung. */

const palette = ["#e0a33a", "#5fa8d3", "#7cc47c", "#d97a9e", "#a98bd8", "#e07b53", "#4fb7a8", "#c9b458", "#8fa3b8", "#d1665a"];
interface RoleRow { channel: Channel; name: string; takes: number; words: number; scenes: Set<number>; color: string }
interface SoundRow { channel: Channel; name: string; count: number; scenes: Set<number>; color: string }

const rowCache = new WeakMap<Fragment, { roles: RoleRow[]; sounds: SoundRow[] }>();
function collect(editor: Editor) {
  const doc = editor.state.doc;
  const cached = rowCache.get(doc.content);
  if (cached) return cached;
  const index = scriptIndex(doc), ch = channels(doc);
  const info = (doc.attrs.native?.project?.roles ?? {}) as Record<string, { color?: string }>;
  const layoutColors = (doc.attrs.native?.project?.layout?.colors ?? {}) as Record<number, string>;
  const roles = new Map<Channel, RoleRow>();
  const sounds = new Map<Channel, SoundRow>(soundChannels.map(s => [s.key, {
    channel: s.key, name: s.label, count: 0, scenes: new Set<number>(),
    color: layoutColors[s.kind] ?? (studio.elementColors as unknown as Record<number, string>)[s.kind] ?? "#888",
  }]));
  let current: RoleRow | undefined;
  index.blocks.forEach((block, i) => {
    const kind = block.node.attrs.kind as number, channel = ch[i];
    if (kind === 2) {
      current = undefined;
      if (!channel) return;
      let row = roles.get(channel);
      if (!row) {
        const id = block.node.attrs.role as string | null;
        const own = id && /^#[0-9a-f]{6}$/i.test(info[id]?.color ?? "") ? info[id]!.color! : palette[roles.size % palette.length];
        row = { channel, name: block.text.trim().replace(/\s+/g, " ").toLocaleUpperCase("de"), takes: 0, words: 0, scenes: new Set(), color: own };
        roles.set(channel, row);
      }
      row.takes++; row.scenes.add(index.sceneNumber[i]); current = row;
    } else if (kind === 3 && current && channel === current.channel) current.words += block.words;
    else if (kind !== 4) current = undefined;
    const sound = channel ? sounds.get(channel) : undefined;
    if (sound && block.text.trim()) { sound.count++; sound.scenes.add(index.sceneNumber[i]); }
  });
  const result = { roles: [...roles.values()], sounds: [...sounds.values()] };
  for (const row of [...result.roles, ...result.sounds]) setLabel(row.channel, row.name);
  rowCache.set(doc.content, result);
  return result;
}
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** Geschätzte Sprechzeit nach dem Hörspieltempo (hoerspieltempo/1). */
export function speechEstimate(words: number) {
  const seconds = Math.round(words * 60 / DEFAULT_TEMPO.wordsPerMinute);
  return `≈ ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function mountRolePanel(editor: Editor, panel: HTMLElement) {
  panel.id = "roles-panel";
  panel.setAttribute("aria-label", "Rollen – Solo und Mute");
  const list = document.createElement("div");
  list.className = "solo-list";
  const foot = document.createElement("div");
  foot.className = "solo-foot";
  const cueLabel = document.createElement("label");
  const cue = document.createElement("input");
  cue.type = "checkbox"; cue.id = "solo-cue";
  cueLabel.title = "Vor jedem sichtbaren Take blass die Zeile zeigen, auf die er antwortet";
  cueLabel.append(cue, document.createTextNode("mit Stichwort"));
  const buttons = document.createElement("div");
  buttons.className = "solo-foot-buttons";
  const all = document.createElement("button");
  all.type = "button"; all.id = "solo-show-all"; all.textContent = "Alle zeigen";
  const castingButton = document.createElement("button");
  castingButton.type = "button"; castingButton.id = "solo-open-casting"; castingButton.textContent = "Rollen & Casting …";
  castingButton.onclick = () => window.dispatchEvent(new Event("strom-open-casting"));
  buttons.append(all, castingButton);
  const hint = document.createElement("p");
  hint.className = "solo-hint";
  hint.textContent = "Gefiltert lassen sich nur vorhandene Zeilen bearbeiten.";
  foot.append(cueLabel, buttons, hint);
  panel.append(list, foot);

  // Hinweis über der Seite.
  const main = document.querySelector<HTMLElement>("main")!;
  const bar = document.createElement("div");
  bar.id = "solo-bar"; bar.hidden = true; bar.setAttribute("role", "status");
  const barText = document.createElement("span");
  barText.className = "solo-bar-text";
  const note = document.createElement("span");
  note.className = "solo-bar-note"; note.hidden = true;
  const barAll = document.createElement("button");
  barAll.type = "button"; barAll.id = "solo-bar-show-all"; barAll.textContent = "Alle zeigen";
  bar.append(barText, note, barAll);
  document.body.append(bar);
  // Rechts in der Leiste der Dokumenttabs, direkt über der Seite.
  const tabs = document.querySelector<HTMLElement>("#document-tabs");
  const placeBar = () => {
    if (!tabs || bar.hidden) return;
    const box = tabs.getBoundingClientRect();
    bar.style.top = box.top + 2 + "px";
    bar.style.height = Math.max(20, box.height - 4) + "px";
    bar.style.right = Math.max(4, innerWidth - box.right + 8) + "px";
  };
  if (tabs) new ResizeObserver(placeBar).observe(tabs);
  window.addEventListener("resize", placeBar);
  let noteTimer: ReturnType<typeof setTimeout> | undefined;
  onRefusedEdit(() => {
    note.textContent = "Gefiltert nur vorhandene Zeilen bearbeiten";
    note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.hidden = true; }, 3500);
  });

  const keepFocus = (b: HTMLElement) => { b.onpointerdown = e => { if (e.button === 0) e.preventDefault(); }; };
  [all, barAll].forEach(keepFocus);
  let key = "";
  function render() {
    const { roles, sounds } = collect(editor);
    const state = soloState();
    const silent = (channel: Channel) => state.solo.size ? !state.solo.has(channel) : state.mute.has(channel);
    const nextKey = JSON.stringify([roles.map(r => [r.channel, r.name, r.color, r.takes, r.words, r.scenes.size]),
      sounds.map(s => [s.count, s.scenes.size, s.color]), [...state.solo], [...state.mute]]);
    if (nextKey === key) return;
    key = nextKey;
    const row = (channel: Channel, name: string, color: string, metrics: string, title: string) => {
      const r = document.createElement("div");
      r.className = "solo-row"; r.dataset.channel = channel;
      r.dataset.state = silent(channel) ? "silent" : "audible";
      const dot = document.createElement("span");
      dot.className = "solo-dot"; dot.style.background = color;
      const label = document.createElement("span");
      label.className = "solo-name"; label.textContent = name;
      const s = document.createElement("button"), m = document.createElement("button");
      s.type = m.type = "button";
      s.className = "solo-s"; s.textContent = "S"; s.title = `Solo ${name}`; s.setAttribute("aria-label", `Solo ${name}`);
      m.className = "solo-m"; m.textContent = "M"; m.title = `Mute ${name}`; m.setAttribute("aria-label", `Mute ${name}`);
      s.setAttribute("aria-pressed", String(state.solo.has(channel)));
      m.setAttribute("aria-pressed", String(state.mute.has(channel)));
      keepFocus(s); keepFocus(m);
      s.onclick = () => transition(() => toggle("solo", channel));
      m.onclick = () => transition(() => toggle("mute", channel));
      const info = document.createElement("span");
      info.className = "solo-metrics"; info.textContent = metrics; info.title = title;
      r.append(dot, label, s, m, info);
      return r;
    };
    const nodes: HTMLElement[] = [];
    const group = (text: string) => { const h = document.createElement("div"); h.className = "solo-group"; h.textContent = text; return h; };
    nodes.push(group("Rollen"));
    if (!roles.length) {
      const empty = document.createElement("p");
      empty.className = "solo-empty"; empty.textContent = "Noch keine Rollen im Skript.";
      nodes.push(empty);
    }
    for (const r of roles)
      nodes.push(row(r.channel, r.name, r.color,
        `${speechEstimate(r.words)} · ${plural(r.takes, "Take", "Takes")} · ${plural(r.scenes.size, "Szene", "Szenen")}`,
        `Geschätzte Sprechzeit (Schätzung nach Hörspieltempo hoerspieltempo/1, ${DEFAULT_TEMPO.wordsPerMinute} Wörter/min), Takes und Szenen`));
    nodes.push(group("Geräusche und Musik"));
    for (const s of sounds)
      nodes.push(row(s.channel, s.name, s.color,
        s.count ? `${plural(s.count, "Eintrag", "Einträge")} · ${plural(s.scenes.size, "Szene", "Szenen")}` : "keine Einträge",
        "Einträge und Szenen"));
    const scroll = list.scrollTop;
    list.replaceChildren(...nodes);
    list.scrollTop = scroll;
  }
  function renderState() {
    const active = filterActive(), text = describe();
    document.body.dataset.solo = active ? "active" : "";
    all.disabled = !active;
    cue.checked = soloState().cue;
    bar.hidden = !active;
    placeBar();
    if (text) {
      const [label, names] = text.text.split(": ");
      const strong = document.createElement("strong");
      strong.textContent = label + ":";
      barText.replaceChildren(strong, document.createTextNode(" " + names + (soloState().cue ? " · mit Stichwort" : "")));
      bar.title = text.text;
    }
    render();
  }

  /** Wechsel der Filterwirkung mit derselben Stelle auf dem Bildschirm.
   * Folgen mehrere Wechsel schneller aufeinander, als die Seiten neu geplant
   * werden, bleibt die zuerst gemessene, ruhige Lage maßgeblich. */
  let anchor: { target: number; desired: number } | undefined;
  let anchorTimer: ReturnType<typeof setTimeout> | undefined;
  const paper = document.querySelector<HTMLElement>("#paper");
  const nodeAt = (i: number) => {
    let pos = -1;
    editor.view.state.doc.forEach((_n, p, n) => { if (n === i) pos = p; });
    return pos < 0 ? null : editor.view.nodeDOM(pos) as HTMLElement | null;
  };
  const shown = (el: HTMLElement | null) => !!el && el.getClientRects().length > 0;
  function place() {
    if (!anchor) return;
    const { target, desired } = anchor;
    anchor = undefined; clearTimeout(anchorTimer);
    const el = nodeAt(target);
    const before = main.scrollTop, top = el ? el.getBoundingClientRect().top - main.getBoundingClientRect().top : NaN;
    if (shown(el)) main.scrollTop += el!.getBoundingClientRect().top - main.getBoundingClientRect().top - desired;
    debug({ event: "place", target, desired, top, before, after: main.scrollTop, height: main.scrollHeight, client: main.clientHeight, shown: shown(el) });
  }
  // Vorübergehende Diagnose (nur mit gesetztem Gerätewert), Entfernung nach Klärung.
  function debug(entry: object) {
    try { if (localStorage.getItem("stromscript-solo-debug") !== "1") return; } catch { return; }
    ((window as unknown as { __soloDebug?: object[] }).__soloDebug ??= []).push({ ...entry, t: Math.round(performance.now()) });
  }
  main.addEventListener("strom-pagination", place);
  function transition(change: () => void) {
    const view = editor.view;
    const caret = view.state.selection.$head.index(0);
    const old = nodeAt(caret), oldTop = !anchor && shown(old) ? old!.getBoundingClientRect().top - main.getBoundingClientRect().top : undefined;
    inTransition = true;
    try { change(); } finally { inTransition = false; }
    const m = modes(view.state.doc);
    let target = caret;
    if (m && m[caret] === "hide") {
      target = m.findIndex((mode, i) => i > caret && mode !== "hide");
      if (target < 0) for (let i = caret - 1; i >= 0; i--) if (m[i] !== "hide") { target = i; break; }
      if (target < 0) target = caret;
    }
    const tr = view.state.tr.setMeta(soloKey, "refresh").setMeta("addToHistory", false);
    if (target !== caret) {
      let pos = 0;
      view.state.doc.forEach((_n, p, n) => { if (n === target) pos = p; });
      tr.setSelection(TextSelection.near(tr.doc.resolve(pos + 1)));
    }
    view.dispatch(tr);
    anchor = { target, desired: anchor ? anchor.desired : target === caret && oldTop !== undefined ? oldTop : 80 };
    debug({ event: "transition", caret, target, oldTop, desired: anchor.desired, scroll: main.scrollTop, text: view.state.doc.child(caret).textContent.slice(0, 30), pagination: paper?.dataset.pagination });
    clearTimeout(anchorTimer);
    anchorTimer = setTimeout(place, 3000);
    window.dispatchEvent(new Event("strom-layout"));
    // Ohne neue Seitenplanung (fortlaufende Ansicht oder unveränderter Plan)
    // nach dem nächsten Bild ausrichten.
    requestAnimationFrame(() => {
      if (document.body.dataset.view === "continuous" || paper?.dataset.pagination === "ready") place();
    });
    renderState();
    view.focus();
  }
  all.onclick = barAll.onclick = () => transition(clearFilter);
  cue.onchange = () => transition(() => setCue(cue.checked));
  let inTransition = false;
  // Änderungen außerhalb eines Wechsels (Dokumentwechsel, entfallene Rolle)
  // erneuern Ansicht und Seiten ebenfalls.
  onSoloChange(() => {
    if (inTransition) return;
    editor.view.dispatch(editor.state.tr.setMeta(soloKey, "refresh").setMeta("addToHistory", false));
    window.dispatchEvent(new Event("strom-layout"));
    renderState();
  });

  let owner = activeEntry()?.id;
  let frame = 0;
  const refreshRows = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const doc = editor.state.doc, existing = new Set<Channel>(soundChannels.map(s => s.key));
      doc.forEach(node => { if (node.attrs.kind === 2 && node.textContent.trim()) existing.add(roleChannel(node.attrs.role, node.textContent)); });
      retain(existing);
      render();
    });
  };
  editor.on("update", refreshRows);
  window.addEventListener("strom-document-changed", () => {
    // Solo/Mute gehört zur laufenden Sitzung des jeweiligen Dokuments.
    if (activeEntry()?.id !== owner) { owner = activeEntry()?.id; clearFilter(); }
    key = ""; refreshRows();
  });
  renderState();
  return { render };
}
