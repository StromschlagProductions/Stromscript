import { heldBy, relabel } from "../pointer-hold";
import type { Editor } from "@tiptap/core";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Transaction } from "@tiptap/pm/state";
import { growWindow, presentDialog } from "../window-frame";
import { activeEntry } from "../workspace";
import { toolKey } from "../script-tools/decorations";
import { revealPassage, scriptToolOpened } from "../script-tools/reveal";
import { centerFindingViewport } from "../zoom-anchor";
import { clock } from "../production";
import { acceptedHints, acceptHint, setVoiceNote, voiceNote } from "./accepted";
import { defaultSeconds, type Area as HintArea, type DoctorBlock, type Hint as ScriptHint, type Place } from "./analyze";
import type { diagnose } from "./diagnose";
import { blindRound, type BlindQuestion, type Voice, type VoiceTake } from "./voice";
import "./panel.css";

type Result = ReturnType<typeof diagnose>;
type Area = HintArea | "voice";
type Hint = Omit<ScriptHint, "area"> & { area: Area; take?: VoiceTake };
type Blind = { round: BlindQuestion[]; at: number; answers: string[] };
const areas: Array<{ id: Area; label: string; none: string }> = [
  { id: "names", label: "Wer spricht?", none: "Bei allen Figuren fällt der Name bald nach dem ersten Auftritt." },
  { id: "repeats", label: "Wiederholungen", none: "Keine auffälligen Wiederholungen gefunden." },
  { id: "speeches", label: "Lange Reden", none: "Keine Rede ist so lang." },
  { id: "exposition", label: "Erklärstellen", none: "Keine Stelle mit den typischen Anzeichen gefunden." },
  { id: "voice", label: "Sprachduktus", none: "Dafür braucht eine Figur mindestens fünf Takes." },
];
const newer = "Dieses Projekt enthält Angaben einer neueren Programmfassung. Bitte STROMSCRIPT aktualisieren.";
const secondsKey = "stromscript-dialog-doctor-seconds", choices = [15, 20, 25, 30, 45, 60, 90];

/** Dialogdoktor (I48, I49): started by the author, changes no text by itself. */
export function initializeDialogDoctor(editor: Editor) {
  let panel: HTMLDialogElement | undefined, owner = activeEntry(), area: Area = "names", showAccepted = false;
  let result: Result | undefined, resultDoc = editor.state.doc, ticket = 0, pending = false, follow = false;
  let worker: Worker | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  const current: Partial<Record<Area, string>> = {}, last: Partial<Record<Area, number>> = {};
  let seconds = defaultSeconds;
  try { const saved = Number(localStorage.getItem(secondsKey)); if (choices.includes(saved)) seconds = saved; } catch { /* default */ }
  let parts: { tabs: Map<Area, HTMLButtonElement>; body: HTMLElement; previous: HTMLButtonElement; next: HTMLButtonElement; accept: HTMLButtonElement; status: HTMLElement; notice: HTMLElement; actions: HTMLElement; voice: HTMLElement; role: HTMLSelectElement; note: HTMLTextAreaElement; numbers: HTMLElement; blind: HTMLButtonElement; };
  let role = "", blind: Blind | "choose" | undefined, done = "", doneTimer: ReturnType<typeof setTimeout> | undefined, noteTimer: ReturnType<typeof setTimeout> | undefined;

  const valid = () => !!panel?.isConnected && panel.open && !!owner && activeEntry() === owner;
  const fresh = () => valid() && !pending && !!result && resultDoc.content === editor.state.doc.content;
  const voice = (): Voice | undefined => result?.voices.find(item => item.role === role) ?? result?.voices[0];
  const hints = (which: Area = area): Hint[] => {
    const accepted = acceptedHints(editor), all: Hint[] = which === "voice" ? (voice()?.takes ?? []).map(take => ({ key: take.key, area: "voice" as const, title: `Klingt das nach ${voice()!.name}?`, detail: take.text, ideas: [], places: [{ blockId: take.line, take: take.number, role }], marks: take.lines, take })) : result?.hints[which] ?? [];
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
    const hint = blind && area === "voice" ? undefined : selected(), marks: Decoration[] = [], at = positions();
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
      const tab = parts.tabs.get(id)!, open = result && id !== "voice" ? result.hints[id].filter(hint => !accepted.has(hint.key)).length : undefined;
      relabel(tab, tab.dataset.label = open === undefined ? label : `${label} (${open})`);
      tab.setAttribute("aria-selected", String(id === area)); tab.tabIndex = id === area ? 0 : -1;
      if (id === area) parts.body.setAttribute("aria-labelledby", tab.id);
    }
    const body = parts.body; body.replaceChildren(); parts.voice.hidden = area !== "voice" || !result?.voices.length;
    if (area === "voice") voiceHead();
    const testing = area === "voice" && !!blind; parts.actions.hidden = testing;
    if (testing) { blindTest(body); paint(); grow(); return; }
    const all = hints(), hint = selected();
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
    const hidden = (area === "voice" ? voice()?.takes.length ?? 0 : result?.hints[area].length ?? 0) - all.length;
    parts.status.textContent = pending && !result ? "Das Skript wird durchgesehen …" : hint ? `${area === "voice" ? "Stelle" : "Hinweis"} ${all.findIndex(item => item.key === hint.key) + 1} von ${all.length}` : hidden ? area === "voice" ? `Alle Takes von ${voice()!.name} sind abgehakt.` : "Alle Hinweise sind abgehakt." : areas.find(a => a.id === area)!.none;
    if (done) { const note = document.createElement("span"); note.className = "doctor-done"; note.textContent = done; parts.status.prepend(note, " "); }
    parts.previous.disabled = parts.next.disabled = all.length < 2;
    parts.accept.hidden = !hint;
    if (hint) {
      const checked = accepted.has(hint.key);
      face(parts.accept, checked ? "" : "✓", checked ? "Wieder anzeigen" : "So lassen"); parts.accept.classList.toggle("doctor-accept", !checked);
      details(body, hint, checked);
    }
    paint(); grow(); if (go && hint) visit(hint.places[0]);
  }
  /** All areas stay in one row, whatever the system font measures. */
  function grow() {
    const row = parts.tabs.get("names")!.parentElement!, gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    growWindow(panel!, [...parts.tabs.values()].reduce((sum, tab) => sum + tab.getBoundingClientRect().width + gap, 0));
  }
  /** A sign beside the label is decoration, not part of the button's name. */
  function face(button: HTMLButtonElement, before: string, label: string, after = "") {
    // Saving a note while pressing a button redraws the window. Replacing the
    // pressed label would make WebKit drop the author's click.
    const wanted = [before, label, after].join("\n"); if (button.dataset.face === wanted) return; button.dataset.face = wanted;
    const sign = (text: string) => { const node = document.createElement("span"); node.textContent = text; node.setAttribute("aria-hidden", "true"); return node; };
    button.replaceChildren(...(before ? [sign(before), " "] : []), label, ...(after ? [" ", sign(after)] : []));
  }
  function voiceHead() {
    const now = voice(); if (!now) return;
    const list = result!.voices, wanted = list.map(item => `${item.role}\n${item.name}`).join("\n");
    if (parts.role.dataset.roles !== wanted) { parts.role.replaceChildren(...list.map(item => new Option(item.name, item.role))); parts.role.dataset.roles = wanted; }
    if (parts.note.dataset.role !== now.role) { saveNote(); parts.note.dataset.role = now.role; parts.note.value = voiceNote(editor, now.role); }
    else if (document.activeElement !== parts.note) parts.note.value = voiceNote(editor, now.role);
    role = now.role; parts.role.value = role;
    parts.numbers.textContent = `${now.takes.length} Takes · ${now.perSentence.toLocaleString("de", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Wörter pro Satz · ${now.questions} % Fragen · ${now.open} % offene Sätze mit „…“`;
    face(parts.blind, "", blind ? "Blindtest beenden" : "Blindtest …");
  }
  function saveNote() {
    clearTimeout(noteTimer); const { note } = parts;
    if (!note.dataset.role || !panel || activeEntry() !== owner) return;
    if (!setVoiceNote(editor, note.dataset.role, note.value)) parts.notice.textContent = newer;
  }
  function blindTest(body: HTMLElement) {
    const list = result!.voices;
    if (blind === "choose") {
      parts.status.textContent = "Blindtest";
      make("h3", body, "Wen möchtest du auseinanderhalten?");
      make("p", body, "Du bekommst Sätze ohne Namen und rätst, wer sie spricht. Am besten passen Figuren, die viel miteinander reden.", "doctor-detail");
      const row = make("div", body, "", "doctor-choice"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Figuren für den Blindtest");
      const boxes = list.slice(0, 12).map((item, i) => { const label = make("label", row), box = make("input", label); box.type = "checkbox"; box.value = item.role; box.checked = i < 3; label.append(item.name); return box; });
      const problem = make("p", body, "", "tool-notice"); problem.setAttribute("role", "status");
      const go = control(body, "Los geht’s", () => {
        const chosen = boxes.filter(box => box.checked).map(box => box.value);
        if (chosen.length < 2) { problem.textContent = "Wähle mindestens zwei Figuren."; return; }
        const round = blindRound(result!.voices, chosen);
        if (!round.length) { problem.textContent = "Für diese Figuren gibt es zu wenige passende Sätze. Sie müssen 6 bis 30 Wörter lang sein und dürfen keine Figur aus der Liste nennen."; return; }
        blind = { round, at: 0, answers: [] }; show(false); focusBody();
      }); go.className = "doctor-accept";
      return;
    }
    const { round, at, answers } = blind as Blind;
    if (at >= round.length) {
      const right = round.filter((question, i) => answers[i] === question.role).length;
      parts.status.textContent = "Blindtest beendet"; make("h3", body, `${right} von ${round.length} erkannt`);
      make("p", body, "Das ist keine Note. Viele Sätze beschreiben nur, was passiert, und könnten von jedem kommen. Interessant sind die Stellen, an denen du sicher warst und falsch lagst.", "doctor-detail");
      const wrong = round.map((question, i) => ({ question, answer: answers[i] })).filter(item => item.answer !== item.question.role);
      if (wrong.length) {
        const rows = make("ul", body, "", "doctor-wrong");
        for (const { question, answer } of wrong) { const item = make("li", rows, `„${question.text}“ – ${question.name}, nicht ${list.find(v => v.role === answer)?.name ?? "die andere Figur"}. `); const go = control(item, `Take ${question.take}`, () => visit({ blockId: question.line, take: question.take, role: question.role })); go.setAttribute("aria-label", `Zu Take ${question.take} springen`); }
      }
      control(body, "Noch einmal", () => { blind = "choose"; show(false); focusBody(); });
      return;
    }
    const question = round[at], given = answers[at];
    parts.status.textContent = `Blindtest · Satz ${at + 1} von ${round.length}`;
    make("h3", body, "Wer sagt das?"); make("blockquote", body, `„${question.text}“`);
    const row = make("div", body, "", "doctor-choice"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Antwort");
    for (const { role: key, name } of list.filter(item => round.some(q => q.role === item.role))) {
      const answer = control(row, name, () => { answers[at] = key; show(false); focusBody(); }); answer.disabled = given !== undefined;
    }
    if (given === undefined) return;
    const verdict = make("p", body, given === question.role ? `Richtig, das ist ${question.name} in Take ${question.take}.` : `Das ist ${question.name} in Take ${question.take}.`, given === question.role ? "doctor-verdict right" : "doctor-verdict"); verdict.setAttribute("role", "status");
    const next = control(body, at + 1 < round.length ? "Weiter" : "Ergebnis", () => { (blind as Blind).at++; show(false); focusBody(); }); next.className = "doctor-accept";
  }
  const focusBody = () => parts.body.querySelector<HTMLElement>("button:not(:disabled),input")?.focus({ preventScroll: true });
  function details(body: HTMLElement, hint: Hint, checked: boolean) {
    make("h3", body, hint.title + (checked ? " ✓" : ""));
    if (hint.take) { make("blockquote", body, hint.detail); make("p", body, `Take ${hint.take.number} · ${hint.take.scene}`, "doctor-overview"); return; }
    make("p", body, hint.detail, "doctor-detail");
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
    current[area] = all[(all.findIndex(item => item.key === hint.key) + direction + all.length) % all.length].key; show(true);
  }

  function schedule(delay = 450) {
    if (!valid()) return;
    const own = ++ticket; pending = true; clearTimeout(timer);
    timer = setTimeout(() => {
      if (!valid() || own !== ticket) return;
      const doc = editor.state.doc, blocks: DoctorBlock[] = [], extensions = doc.attrs.native?.project?.roleExtensions;
      doc.forEach(node => blocks.push({ id: node.attrs.id, kind: node.attrs.kind, ...(node.attrs.role ? { role: node.attrs.role } : {}), text: node.textBetween(0, node.content.size, "", "\u2028") }));
      const options = { seconds, extensions: Array.isArray(extensions) ? extensions.filter(x => typeof x === "string") : [] };
      const deliver = (value: Result) => { if (!valid() || own !== ticket) return; result = value; resultDoc = doc; pending = false; const go = follow; follow = false;
        const present = () => { if (valid() && own === ticket) show(go); }; if (!heldBy(parts.body, present)) present(); };
      const failed = () => { worker?.terminate(); worker = undefined; if (valid() && own === ticket) void import("./diagnose").then(module => deliver(module.diagnose(blocks, options))); };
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
    saveNote(); clearTimeout(doneTimer);
    const old = panel; panel = undefined; ticket++; clearTimeout(timer); worker?.terminate(); worker = undefined; result = undefined; old.close(); old.remove();
    editor.view.dispatch(editor.state.tr.setMeta(toolKey, DecorationSet.empty).setMeta("addToHistory", false));
    if (focus && owner === activeEntry()) editor.view.focus();
  }
  function open() {
    if (!activeEntry() || document.querySelector("dialog:modal")) return;
    if (valid()) { panel!.focus(); return; }
    close(); owner = activeEntry(); showAccepted = false; follow = true; pending = true; blind = undefined; done = ""; role = "";
    for (const { id } of areas) { delete current[id]; delete last[id]; }
    const p = panel = document.createElement("dialog"); p.className = "script-tool dialog-doctor"; p.tabIndex = -1;
    p.setAttribute("aria-modal", "false"); p.setAttribute("aria-label", "Dialogdoktor"); make("h2", p, "Dialogdoktor");
    make("p", p, "Was soll untersucht werden?", "doctor-question").id = "dialog-doctor-question";
    const tablist = make("div", p, "", "doctor-tabs"); tablist.setAttribute("role", "tablist"); tablist.setAttribute("aria-labelledby", "dialog-doctor-question");
    const tabs = new Map<Area, HTMLButtonElement>();
    for (const { id, label } of areas) {
      const tab = control(tablist, label, () => { blind = undefined; area = id; show(!!result); }); tab.id = `dialog-doctor-${id}`; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", "dialog-doctor-body"); tabs.set(id, tab);
    }
    tablist.onkeydown = event => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (!direction) return;
      event.preventDefault(); blind = undefined; area = areas[(areas.findIndex(a => a.id === area) + direction + areas.length) % areas.length].id; show(!!result); tabs.get(area)!.focus();
    };
    const box = make("div", p, "", "doctor-voice"); box.hidden = true;
    const roleLabel = make("label", box, "Figur"), roleChoice = make("select", roleLabel);
    roleChoice.onchange = () => { if (!valid()) return; saveNote(); role = roleChoice.value; delete current.voice; delete last.voice; blind = undefined; show(true); };
    const noteLabel = make("label", box, "Merksatz"), note = make("textarea", noteLabel); note.rows = 2; note.maxLength = 300; note.placeholder = "Wie redet diese Figur? Zum Beispiel: trocken, winkt ab, kurze Sätze";
    note.oninput = () => { clearTimeout(noteTimer); noteTimer = setTimeout(() => { if (valid()) saveNote(); }, 1200); }; note.onchange = () => { if (valid()) saveNote(); };
    note.addEventListener("keydown", event => { if (event.key !== "Escape") event.stopPropagation(); });
    roleChoice.setAttribute("aria-label", "Figur"); note.setAttribute("aria-label", "Merksatz");
    const numbers = make("p", box, "", "doctor-numbers"), blindButton = control(box, "Blindtest …", () => { blind = blind ? undefined : "choose"; show(false); if (blind) focusBody(); });
    const status = make("p", p, "", "tool-status"); status.setAttribute("role", "status");
    const actions = make("div", p, "", "tool-actions");
    const previous = control(actions, "", () => step(-1)), next = control(actions, "", () => step(1));
    face(previous, "‹", "Vorherige"); face(next, "", "Nächste", "›");
    const accept = control(actions, "So lassen", () => {
      const hint = selected(); if (!hint || !fresh()) return;
      const checked = acceptedHints(editor).has(hint.key);
      if (!acceptHint(editor, hint.key, !checked)) { parts.notice.textContent = newer; return; }
      if (!showAccepted) delete current[area];
      clearTimeout(doneTimer); done = checked ? "" : "✓ Abgehakt"; doneTimer = setTimeout(() => { done = ""; parts.status.querySelector(".doctor-done")?.remove(); }, 2000);
      show(!checked && !showAccepted);
    });
    const shown = make("label", actions), toggle = make("input", shown); toggle.type = "checkbox"; shown.append("Abgehakte zeigen");
    toggle.onchange = () => { if (valid()) { showAccepted = toggle.checked; show(false); } };
    const notice = make("p", p, "", "tool-notice"); notice.setAttribute("aria-live", "polite");
    const body = make("div", p, "", "doctor-body"); body.id = "dialog-doctor-body"; body.setAttribute("role", "tabpanel");
    make("p", p, "Der Dialogdoktor zählt und vergleicht nur. Ob eine Stelle gut ist, entscheidest du.", "doctor-foot");
    control(p, "Schließen", () => close(true));
    parts = { tabs, body, previous, next, accept, status, notice, actions, voice: box, role: roleChoice, note, numbers, blind: blindButton };
    window.dispatchEvent(new CustomEvent(scriptToolOpened, { detail: "doctor" }));
    document.body.append(p); presentDialog(p, { modal: false, remember: "dialog-doctor" });
    p.addEventListener("cancel", event => { event.preventDefault(); close(true); });
    p.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && ["z", "y"].includes(event.key.toLowerCase())) { event.preventDefault(); editor.commands[event.key.toLowerCase() === "y" || event.shiftKey ? "redo" : "undo"](); }
      else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(true); }
    });
    show(false); schedule(0); tabs.get(area)!.focus();
  }

  const transaction = ({ transaction: tr }: { transaction: Transaction }) => {
    if (!valid() || !tr.docChanged) return;
    // „So lassen“, a note and their undo change only project data, not the script.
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
