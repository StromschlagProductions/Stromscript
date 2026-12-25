import type { Editor } from "@tiptap/core";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Transaction } from "@tiptap/pm/state";
import { presentDialog } from "../window-frame";
import { activeEntry } from "../workspace";
import { toolKey } from "../script-tools/decorations";
import { revealPassage, scriptToolOpened } from "../script-tools/reveal";
import { centerFindingViewport } from "../zoom-anchor";
import { clock } from "../production";
import { acceptedHints, acceptHint } from "./accepted";
import { defaultSeconds, type Area, type DoctorBlock, type examine, type Hint, type Place } from "./analyze";
import "./panel.css";

type Result = ReturnType<typeof examine>;
const areas: Array<{ id: Area; label: string; none: string }> = [
  { id: "names", label: "Wer spricht?", none: "Bei allen Figuren fällt der Name bald nach dem ersten Auftritt." },
  { id: "repeats", label: "Wiederholungen", none: "Keine auffälligen Wiederholungen gefunden." },
  { id: "speeches", label: "Lange Reden", none: "Keine Rede ist so lang." },
  { id: "exposition", label: "Erklärstellen", none: "Keine Stelle mit den typischen Anzeichen gefunden." },
];
const secondsKey = "stromscript-dialog-doctor-seconds", choices = [15, 20, 25, 30, 45, 60, 90];

/** Dialogdoktor (I48): started by the author, changes no text by itself. */
export function initializeDialogDoctor(editor: Editor) {
  let panel: HTMLDialogElement | undefined, owner = activeEntry(), area: Area = "names", showAccepted = false;
  let result: Result | undefined, resultDoc = editor.state.doc, ticket = 0, pending = false, follow = false;
  let worker: Worker | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  const current: Partial<Record<Area, string>> = {}, last: Partial<Record<Area, number>> = {};
  let seconds = defaultSeconds;
  try { const saved = Number(localStorage.getItem(secondsKey)); if (choices.includes(saved)) seconds = saved; } catch { /* default */ }
  let parts: { tabs: Map<Area, HTMLButtonElement>; body: HTMLElement; previous: HTMLButtonElement; next: HTMLButtonElement; accept: HTMLButtonElement; status: HTMLElement; notice: HTMLElement };

  const valid = () => !!panel?.isConnected && panel.open && !!owner && activeEntry() === owner;
  const fresh = () => valid() && !pending && !!result && resultDoc.content === editor.state.doc.content;
  const hints = (which = area) => {
    const accepted = acceptedHints(editor), all = result?.hints[which] ?? [];
    return showAccepted ? all : all.filter(hint => !accepted.has(hint.key));
  };
  const selected = () => {
    const all = hints(); if (!all.length) return undefined;
    const found = all.find(hint => hint.key === current[area]) ?? all[Math.min(last[area] ?? 0, all.length - 1)];
    current[area] = found.key; last[area] = all.indexOf(found);
    return found;
  };
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text = "", className = "") => {
    const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; parent.append(node); return node;
  };
  const control = (parent: HTMLElement, label: string, work: () => void) => {
    const button = make("button", parent, label); button.type = "button"; button.onclick = () => { if (valid()) work(); }; return button;
  };

  function positions() { const at = new Map<string, number>(); editor.state.doc.forEach((node, pos) => at.set(node.attrs.id, pos)); return at; }
  function paint() {
    if (!fresh()) return;
    const hint = selected(), marks: Decoration[] = [], at = positions();
    let color = "blue"; try { if (localStorage.getItem("stromscript-error-mark-color") === "orange") color = "orange"; } catch { /* default */ }
    document.documentElement.style.setProperty("--script-error-fill", color === "orange" ? "#ffa64d" : "#b9ddff");
    const mark = (id: string, from?: number, to?: number) => {
      const pos = at.get(id), node = pos === undefined ? null : editor.state.doc.nodeAt(pos); if (!node?.content.size) return;
      marks.push(Decoration.inline(pos! + 1 + (from ?? 0), pos! + 1 + Math.min(to ?? node.content.size, node.content.size), { class: `script-check-hit dialog-doctor-hit error-mark-${color}` }));
    };
    if (hint) { if (hint.marks) for (const id of hint.marks) mark(id); else for (const spot of hint.places) mark(spot.blockId, spot.from, spot.to); }
    editor.view.dispatch(editor.state.tr.setMeta(toolKey, DecorationSet.create(editor.state.doc, marks)).setMeta("addToHistory", false));
  }
  function visit(place: Place) {
    if (!fresh()) return;
    const pos = positions().get(place.blockId); if (pos === undefined) return;
    const from = pos + 1 + (place.from ?? 0), node = editor.state.doc.nodeAt(pos)!;
    parts.notice.textContent = revealPassage(editor, from, from, pos + 1 + Math.min(place.to ?? 0, node.content.size) || from, false);
    const expected = panel, selection = editor.state.selection;
    centerFindingViewport(editor.view.dom, from, panel!, () => valid() && panel === expected && editor.state.selection.eq(selection));
  }
  function show(go: boolean) {
    if (!valid()) return;
    const accepted = acceptedHints(editor);
    for (const { id, label } of areas) {
      const tab = parts.tabs.get(id)!, open = result ? result.hints[id].filter(hint => !accepted.has(hint.key)).length : undefined;
      tab.textContent = open === undefined ? label : `${label} (${open})`;
      tab.setAttribute("aria-selected", String(id === area)); tab.tabIndex = id === area ? 0 : -1;
      if (id === area) parts.body.setAttribute("aria-labelledby", tab.id);
    }
    const all = hints(), hint = selected(), body = parts.body; body.replaceChildren();
    if (area === "speeches") {
      const label = make("label", body, "Hinweis ab", "doctor-limit"), choice = make("select", label); choice.setAttribute("aria-label", "Lange Reden ab");
      for (const value of choices) { const option = make("option", choice, `${value} Sekunden`); option.value = String(value); }
      choice.value = String(seconds);
      choice.onchange = () => { if (!valid()) return; seconds = Number(choice.value); try { localStorage.setItem(secondsKey, choice.value); } catch { /* this session only */ } schedule(0); };
    }
    if (area === "exposition" && result?.overview.scenes) {
      const { narratorScenes, scenes, narratorShare } = result.overview;
      make("p", body, narratorScenes ? `Der Erzähler spricht in ${narratorScenes} von ${scenes} Szenen, das sind ${narratorShare < .01 ? "unter 1" : Math.round(narratorShare * 100)} % der Sprechzeit.` : "Dieses Skript hat keinen Erzähler.", "doctor-overview");
    }
    const hidden = (result?.hints[area].length ?? 0) - all.length;
    parts.status.textContent = pending && !result ? "Das Skript wird durchgesehen …" : hint ? `Hinweis ${all.indexOf(hint) + 1} von ${all.length}` : hidden ? "Alle Hinweise sind abgehakt." : areas.find(a => a.id === area)!.none;
    parts.previous.disabled = parts.next.disabled = all.length < 2;
    parts.accept.hidden = !hint;
    if (hint) {
      const done = accepted.has(hint.key);
      parts.accept.textContent = done ? "Wieder anzeigen" : hint.area === "repeats" && !hint.key.startsWith("repeats:*") ? "Gehört zur Figur" : "Gewollt";
      details(body, hint, done);
    }
    paint(); if (go && hint) visit(hint.places[0]);
  }
  function details(body: HTMLElement, hint: Hint, done: boolean) {
    make("h3", body, hint.title + (done ? " ✓" : "")); make("p", body, hint.detail, "doctor-detail");
    if (hint.places.length > 1) {
      const row = make("div", body, "", "doctor-places"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Stellen im Skript");
      for (const spot of hint.places.slice(0, 40)) { const go = control(row, `Take ${spot.take}`, () => visit(spot)); go.setAttribute("aria-label", `Zu Take ${spot.take} springen`); }
    }
    if (hint.scene && hint.scene.shares.length > 1) {
      make("p", body, `Redezeit in „${hint.scene.title}“`, "doctor-caption");
      const chart = make("ul", body, "", "doctor-shares"), top = hint.scene.shares[0].seconds;
      for (const share of hint.scene.shares.slice(0, 6)) {
        const row = make("li", chart); make("span", row, share.name); const bar = make("span", row, "", "doctor-bar"); bar.setAttribute("aria-hidden", "true"); make("i", bar).style.width = `${Math.max(2, share.seconds / top * 100)}%`; make("span", row, clock(share.seconds));
      }
    }
    make("p", body, "Deine Möglichkeiten", "doctor-caption");
    const ideas = make("ul", body, "", "doctor-ideas"); for (const idea of hint.ideas) make("li", ideas, idea);
  }
  function step(direction: number) {
    const all = hints(), hint = selected(); if (!hint || !fresh()) return;
    current[area] = all[(all.indexOf(hint) + direction + all.length) % all.length].key; show(true);
  }

  function schedule(delay = 450) {
    if (!valid()) return;
    const own = ++ticket; pending = true; clearTimeout(timer);
    timer = setTimeout(() => {
      if (!valid() || own !== ticket) return;
      const doc = editor.state.doc, blocks: DoctorBlock[] = [], extensions = doc.attrs.native?.project?.roleExtensions;
      doc.forEach(node => blocks.push({ id: node.attrs.id, kind: node.attrs.kind, ...(node.attrs.role ? { role: node.attrs.role } : {}), text: node.textBetween(0, node.content.size, "", "\u2028") }));
      const options = { seconds, extensions: Array.isArray(extensions) ? extensions.filter(x => typeof x === "string") : [] };
      const deliver = (value: Result) => { if (!valid() || own !== ticket) return; result = value; resultDoc = doc; pending = false; const go = follow; follow = false; show(go); };
      const failed = () => { worker?.terminate(); worker = undefined; if (valid() && own === ticket) void import("./analyze").then(module => deliver(module.examine(blocks, options))); };
      try {
        worker ??= new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
        worker.onmessage = event => { if (event.data.ticket === own) deliver(event.data.result); };
        worker.onerror = event => { event.preventDefault(); failed(); };
        worker.postMessage({ ticket: own, blocks, options });
      } catch { failed(); }
    }, delay);
  }
  function close(focus = false) {
    if (!panel) return;
    const old = panel; panel = undefined; ticket++; clearTimeout(timer); worker?.terminate(); worker = undefined; result = undefined; old.close(); old.remove();
    editor.view.dispatch(editor.state.tr.setMeta(toolKey, DecorationSet.empty).setMeta("addToHistory", false));
    if (focus && owner === activeEntry()) editor.view.focus();
  }
  function open() {
    if (!activeEntry() || document.querySelector("dialog:modal")) return;
    if (valid()) { panel!.focus(); return; }
    close(); owner = activeEntry(); showAccepted = false; follow = true; pending = true;
    for (const { id } of areas) { delete current[id]; delete last[id]; }
    const p = panel = document.createElement("dialog"); p.className = "script-tool dialog-doctor"; p.tabIndex = -1;
    p.setAttribute("aria-modal", "false"); p.setAttribute("aria-label", "Dialogdoktor"); make("h2", p, "Dialogdoktor");
    const tablist = make("div", p, "", "doctor-tabs"); tablist.setAttribute("role", "tablist"); tablist.setAttribute("aria-label", "Bereiche");
    const tabs = new Map<Area, HTMLButtonElement>();
    for (const { id, label } of areas) {
      const tab = control(tablist, label, () => { area = id; show(!!result); }); tab.id = `dialog-doctor-${id}`; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", "dialog-doctor-body"); tabs.set(id, tab);
    }
    tablist.onkeydown = event => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (!direction) return;
      event.preventDefault(); area = areas[(areas.findIndex(a => a.id === area) + direction + areas.length) % areas.length].id; show(!!result); tabs.get(area)!.focus();
    };
    const status = make("p", p, "", "tool-status"); status.setAttribute("role", "status");
    const actions = make("div", p, "", "tool-actions");
    const previous = control(actions, "Vorherige", () => step(-1)), next = control(actions, "Nächste", () => step(1));
    const accept = control(actions, "Gewollt", () => {
      const hint = selected(); if (!hint || !fresh()) return;
      const done = acceptedHints(editor).has(hint.key);
      if (!acceptHint(editor, hint.key, !done)) { parts.notice.textContent = "Dieses Projekt enthält Angaben einer neueren Programmfassung. Bitte STROMSCRIPT aktualisieren."; return; }
      if (!showAccepted) delete current[area];
      show(!done && !showAccepted);
    });
    const shown = make("label", actions), toggle = make("input", shown); toggle.type = "checkbox"; shown.append("Abgehakte zeigen");
    toggle.onchange = () => { if (valid()) { showAccepted = toggle.checked; show(false); } };
    const notice = make("p", p, "", "tool-notice"); notice.setAttribute("aria-live", "polite");
    const body = make("div", p, "", "doctor-body"); body.id = "dialog-doctor-body"; body.setAttribute("role", "tabpanel");
    make("p", p, "Der Dialogdoktor zählt und vergleicht nur. Ob eine Stelle gut ist, entscheidest du.", "doctor-foot");
    control(p, "Schließen", () => close(true));
    parts = { tabs, body, previous, next, accept, status, notice };
    window.dispatchEvent(new CustomEvent(scriptToolOpened, { detail: "doctor" }));
    document.body.append(p); presentDialog(p, { modal: false });
    p.addEventListener("cancel", event => { event.preventDefault(); close(true); });
    p.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && ["z", "y"].includes(event.key.toLowerCase())) { event.preventDefault(); editor.commands[event.key.toLowerCase() === "y" || event.shiftKey ? "redo" : "undo"](); }
      else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(true); }
    });
    show(false); schedule(0); tabs.get(area)!.focus();
  }

  const transaction = ({ transaction: tr }: { transaction: Transaction }) => {
    if (!valid() || !tr.docChanged) return;
    // „Gewollt“ and its undo change only project data, not the script.
    if (resultDoc.content === editor.state.doc.content) { if (result && !pending) queueMicrotask(() => { if (fresh()) show(false); }); }
    else schedule();
  };
  editor.on("transaction", transaction);
  const command = document.createElement("button"); command.id = "dialog-doctor"; command.textContent = "Dialogdoktor …";
  const tools = document.querySelector<HTMLElement>("#find-errors")!;
  command.onclick = () => { open(); tools.closest("details")!.open = false; }; tools.after(command);
  const changed = () => { command.disabled = !activeEntry(); if (panel && activeEntry() !== owner) close(); };
  const other = (event: Event) => { if ((event as CustomEvent).detail !== "doctor") close(); };
  const replaced = () => close();
  const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !event.defaultPrevented && valid() && !document.querySelector("dialog:modal")) { event.preventDefault(); close(true); } };
  window.addEventListener("strom-document-changed", changed); window.addEventListener("strom-document-replaced", replaced);
  window.addEventListener(scriptToolOpened, other); document.addEventListener("keydown", escape); changed();
  editor.on("destroy", () => {
    close(); editor.off("transaction", transaction); document.removeEventListener("keydown", escape); window.removeEventListener(scriptToolOpened, other);
    window.removeEventListener("strom-document-changed", changed); window.removeEventListener("strom-document-replaced", replaced);
  });
}
