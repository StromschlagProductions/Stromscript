import { arrange } from "./pointer-hold";
import type { Editor } from "@tiptap/core";
import { collectRoleRows as collect } from "./role-channel-rows";
import { overviewActive, overviewState, toggleHighlight } from "./page-overview-state";
import { TextSelection } from "@tiptap/pm/state";
import { DEFAULT_TEMPO } from "../../shared/runtime-analysis/tempo.js";
import { activeEntry } from "./workspace";
import {
  clearFilter, describe, filterActive, onRefusedEdit, onSoloChange, retain,
  roleChannel, setCue, setLabel, soloKey, soloState, soundChannels, toggle, type Channel,
} from "./role-solo";
import { screenModes } from "./screen-projection";
import "./role-solo.css";

/* I26 – Reiter „Rollen“ (Kanalliste mit S/M), Hinweis über der Seite und
   Rückkehr an dieselbe Stelle. Keine Regler, keine Farbwahl, keine gespeicherten
   Mischungen; der Zustand gilt nur für die laufende Sitzung. */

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
  castingButton.type = "button"; castingButton.id = "solo-open-casting"; castingButton.textContent = "Rollen & Besetzung";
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
  const rows = new Map<Channel, { root: HTMLElement; shape: string; owner: ReturnType<typeof activeEntry> }>();
  function render() {
    const { roles, sounds } = collect(editor);
    const rowOwner = activeEntry();
    const state = soloState(), overview = overviewActive(), highlights = overviewState().selected;
    const silent = (channel: Channel) => state.solo.size ? !state.solo.has(channel) : state.mute.has(channel);
    const nextKey = JSON.stringify([roles.map(r => [r.channel, r.name, r.color, r.takes, r.words, r.scenes.size]),
      sounds.map(s => [s.count, s.scenes.size, s.color]), [...state.solo], [...state.mute], overview, [...highlights]]);
    if (nextKey === key) return;
    key = nextKey;
    const row = (channel: Channel, name: string, color: string, metrics: string, title: string) => {
      // Numbers change while writing; the row and its buttons stay (B47).
      const shape = JSON.stringify([name, overview]), kept = rows.get(channel);
      if (kept && kept.owner === rowOwner && kept.shape === shape) {
        kept.root.dataset.state = !overview && silent(channel) ? "silent" : "audible";
        kept.root.querySelector<HTMLElement>(".solo-dot")!.style.background = color;
        const info = kept.root.querySelector<HTMLElement>(".solo-metrics")!; if (info.textContent !== metrics) info.textContent = metrics;
        kept.root.querySelector(".solo-s")?.setAttribute("aria-pressed", String(state.solo.has(channel)));
        kept.root.querySelector(".solo-m")?.setAttribute("aria-pressed", String(state.mute.has(channel)));
        const check = kept.root.querySelector("input"); if (check) check.checked = highlights.has(channel);
        return kept.root;
      }
      const r = document.createElement("div"); rows.set(channel, { root: r, shape, owner: rowOwner });
      r.className = "solo-row"; if (soundChannels.some(sound => sound.key === channel)) r.classList.add("solo-sound"); r.dataset.channel = channel;
      r.dataset.state = !overview && silent(channel) ? "silent" : "audible";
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
      if (overview) {
        const check = document.createElement("input"); check.type = "checkbox";
        check.setAttribute("aria-label", `Hervorheben ${name}`); check.checked = highlights.has(channel);
        check.onchange = () => { if (activeEntry() === rowOwner && overviewActive()) toggleHighlight(channel); };
        r.append(dot, label, check, info);
      } else r.append(dot, label, s, m, info);
      return r;
    };
    const nodes: HTMLElement[] = [];
    const group = (text: string) => { const h = document.createElement("div"); h.className = "solo-group"; h.textContent = text; return h; };
    nodes.push(group(overview ? "Hervorheben" : "Rollen"));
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
    const focusChannel = list.contains(document.activeElement) ? (document.activeElement?.closest<HTMLElement>("[data-channel]")?.dataset.channel) : undefined;
    const scroll = list.scrollTop;
    arrange(list, nodes);
    for (const [channel, { root }] of rows) if (!root.isConnected) rows.delete(channel);
    list.scrollTop = scroll;
    if (focusChannel) [...list.querySelectorAll<HTMLElement>("[data-channel]")].find(row => row.dataset.channel === focusChannel)?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
  }
  function renderState() {
    const active = filterActive(), text = describe();
    document.body.dataset.solo = active ? "active" : "";
    all.disabled = !active;
    cue.checked = soloState().cue;
    bar.hidden = !active || overviewActive();
    cueLabel.hidden = all.hidden = hint.hidden = overviewActive();
    panel.setAttribute("aria-label", overviewActive() ? "Rollen – Hervorheben" : "Rollen – Solo und Mute");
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
    if (shown(el)) main.scrollTop += el!.getBoundingClientRect().top - main.getBoundingClientRect().top - desired;
  }
  main.addEventListener("strom-pagination", place);
  function transition(change: () => void) {
    const view = editor.view;
    const caret = view.state.selection.$head.index(0);
    const old = nodeAt(caret), oldTop = !anchor && shown(old) ? old!.getBoundingClientRect().top - main.getBoundingClientRect().top : undefined;
    inTransition = true;
    try { change(); } finally { inTransition = false; }
    const m = screenModes(view.state);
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
  // Schreiben hat Vorrang: Die Liste wird erst nach einer kurzen Schreibpause
  // erneuert und nur, solange der Reiter sichtbar ist oder ein Filter wirkt.
  let timer: ReturnType<typeof setTimeout> | undefined, stale = false;
  const visible = () => !panel.hidden && !panel.closest("[inert]");
  const update = () => {
    clearTimeout(timer); stale = false;
    if (filterActive()) {
      const existing = new Set<Channel>(soundChannels.map(s => s.key));
      editor.state.doc.forEach(node => { if (node.attrs.kind === 2 && node.textContent.trim()) existing.add(roleChannel(node.attrs.role, node.textContent)); });
      retain(existing);
    }
    render();
  };
  const refreshRows = () => {
    clearTimeout(timer);
    if (!visible() && !filterActive()) { stale = true; return; }
    timer = setTimeout(update, 400);
  };
  const reveal = () => { if (stale && visible()) update(); };
  new MutationObserver(reveal).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  if (panel.parentElement) new MutationObserver(reveal).observe(panel.parentElement, { attributes: true, attributeFilter: ["inert"] });
  editor.on("update", refreshRows);
  window.addEventListener("strom-document-changed", () => {
    // Solo/Mute gehört zur laufenden Sitzung des jeweiligen Dokuments.
    if (activeEntry()?.id !== owner) { owner = activeEntry()?.id; clearFilter(); }
    key = "";
    if (overviewActive()) { update(); renderState(); } else refreshRows();
  });
  window.addEventListener("strom-overview", renderState);
  window.addEventListener("strom-overview-highlights", renderState);
  renderState();
  return { render };
}
