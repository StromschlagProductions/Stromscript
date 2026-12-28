/* I07 – Diktieren: hold a key, speak, and the take stands in the script.
 * Agreed with the author on the draft of 27.12.2026. */
import type { Editor } from "@tiptap/core";
import { activeEntry, type Entry } from "../workspace";
import { button, el } from "../dialog";
import { presentDialog } from "../window-frame";
import { scriptIndex } from "../script-index";
import { addRoleList } from "../role-list";
import { splitRole } from "../roles";
import { personalWords } from "../personal-dictionary";
import { revealPassage } from "../script-tools/reveal";
import { releaseZoomViewport } from "../zoom-anchor";
import { Microphone, Recognizer, joined, modelReady, modelSize, removeModel, roomForModel, secondsOf, unsupported } from "./engine";
import { clean, correctNames, direction, heading, knownNames } from "./names";
import { closePlace, insertTake, liveHost, openPlace, placeOf, removeTake, roleBeforePlace, type DictatedRole, type TakeEdit } from "./position";
import { UnknownWords } from "./unknown-words";
import "./dictation.css";

/** Everything on a fixed key: the scene, the direction for the next take, sounds. */
const fixed: Record<string, { label: string; kind: number }> = {
  I: { label: "Innen", kind: 0 }, E: { label: "Außen", kind: 0 }, "+": { label: "Spielanweisung", kind: 4 },
  A: { label: "Atmo", kind: 5 }, S: { label: "SFX", kind: 6 }, M: { label: "Musik", kind: 7 }, N: { label: "Notiz", kind: -1 },
};
const noteKind = -1;
/** The script notes, as far as dictation needs them. */
export interface DictatedNotes { dictated(position: number, text: string): string | undefined; discard(id: string): void }
const microphoneKey = "stromscript-dictation-microphone";
interface Take {
  key: string; code?: string; order: number; speaker: DictatedRole | number; label: string;
  parts: Float32Array[]; peak: number; pressed: number; seen: number;
  shown: string; result?: string; finish?: () => void; nodes: HTMLElement; body: HTMLElement; header?: HTMLElement;
  /** Only for a direction: the take it belongs to, as soon as that one is spoken. */
  owner?: Take;
}
type Phase = "off" | "starting" | "on" | "ending";

export function initializeDictation(editor: Editor, scriptNotes: DictatedNotes) {
  let phase: Phase = "off", owner: Entry | undefined, active: Take | undefined, pending: Take[] = [], waiting: Take[] = [], order = 0, done: { edit?: TakeEdit; note?: string; order: number; directions: Take[] }[] = [];
  const spokenNotes = new Set<string>();
  let sceneKey = "", cast: string[] = [], follow = true, names: string[] = [], rest: ReturnType<typeof setTimeout> | undefined, side: string | undefined, sideClosed = false, focused = false;
  const casts = new WeakMap<Entry, Map<string, string[]>>();
  // Only the synchronous insertion of an explicitly dictated new scene inherits
  // the current keys. Visiting an existing scene still restores its own choice.
  let sceneInheritance: string[] | undefined;
  const recognizer = new Recognizer(), unknown = new UnknownWords();
  const main = document.querySelector<HTMLElement>("main")!;

  /* ---------- Roles: the project's own list, and who is on the keys ---------- */
  function allRoles(): DictatedRole[] {
    const native = editor.state.doc.attrs.native, registry = (native?.project?.roles ?? {}) as Record<string, { name: string }>;
    const extensions = native?.project?.roleExtensions ?? [], found = new Map<string, string>();
    for (const id of [...(native?.project?.roleOrder ?? []), ...Object.keys(registry)]) if (registry[id]?.name) found.set(id, registry[id].name);
    for (const role of scriptIndex(editor.state.doc).roles) if (!found.has(role.id)) found.set(role.id, splitRole(role.name, extensions).base);
    return [...found].map(([id, name]) => ({ id, name: name.trim().replace(/\s+/g, " ").toLocaleUpperCase("de") }));
  }
  /** The scene around the dictation place, and who spoke before it. */
  function surroundings() {
    const index = scriptIndex(editor.state.doc), pos = placeOf(editor.state) ?? 0;
    let at = index.blocks.findIndex(block => block.pos >= pos); if (at < 0) at = index.blocks.length;
    const number = at ? index.sceneNumber[at - 1] : 0, inScene: string[] = [], spoken: string[] = [], previous: string[] = [];
    index.blocks.forEach((block, i) => {
      const role = block.node.attrs.kind === 2 && block.text.trim() ? block.node.attrs.role as string | null : null;
      if (!role) return;
      if (index.sceneNumber[i] === number) { if (!inScene.includes(role)) inScene.push(role); if (i < at) spoken.push(role); }
      else if (index.sceneNumber[i] === number - 1 && !previous.includes(role)) previous.push(role);
    });
    return { key: index.scenes[number - 1]?.id ?? "start", inScene, spoken, previous };
  }
  function readCast() {
    const { key, inScene } = surroundings();
    if (key === sceneKey) return;
    sceneKey = key;
    const known = new Set(allRoles().map(role => role.id));
    const saved = owner && casts.get(owner)?.get(key);
    cast = [...new Set(saved ?? [...(sceneInheritance ?? []), ...inScene])].filter(id => known.has(id));
    if (saved === undefined && sceneInheritance) keepCast();
  }
  function keepCast() {
    if (!owner) return;
    if (!casts.has(owner)) casts.set(owner, new Map());
    casts.get(owner)!.set(sceneKey, [...cast]);
  }
  /** Usually the one who spoke before the last speaker answers. */
  function nextRole() {
    const { spoken } = surroundings(); let last: string | undefined;
    for (const take of pending) if (typeof take.speaker !== "number") spoken.push(take.speaker.id);
    last = spoken.at(-1);
    const id = [...spoken].reverse().find(role => role !== last && cast.includes(role)) ?? cast.find(role => role !== last) ?? cast[0];
    return id === undefined ? undefined : cast.indexOf(id);
  }

  /* ---------- Bar below the script ---------- */
  const dock = el("section", document.body); dock.id = "dictation-bar"; dock.hidden = true; dock.setAttribute("aria-label", "Diktieren");
  const line = el("div", dock); line.className = "dictation-line";
  const lamp = el("i", line); lamp.className = "dictation-lamp";
  const level = el("span", line); level.className = "dictation-level"; level.setAttribute("aria-hidden", "true"); const bar = el("i", level);
  const status = el("span", line); status.id = "dictation-status"; status.setAttribute("role", "status");
  // First row: who speaks. Second row: everything on a fixed key.
  const tools = el("div", line), roleKeys = el("div", dock), fixedKeys = el("div", dock);
  roleKeys.className = fixedKeys.className = "dictation-keys"; roleKeys.id = "dictation-roles"; fixedKeys.id = "dictation-commands"; tools.className = "dictation-tools";
  const undo = button(tools, "Zurücknehmen · −", takeBack); undo.id = "dictation-undo";
  const finish = button(tools, "Beenden · Leertaste", () => void stop()); finish.id = "dictation-stop";
  // The script keeps its place and the keys keep working after a click.
  dock.addEventListener("pointerdown", event => event.preventDefault());
  const keyButtons = new Map<string, HTMLButtonElement>();
  function keyButton(parent: HTMLElement, key: string, label: string) {
    const b = el("button", parent); b.type = "button"; el("kbd", b, key); el("span", b, label); b.title = label; b.classList.toggle("long", label.length > 7); b.dataset.key = key; keyButtons.set(key, b);
    b.onpointerdown = event => { if (event.button) return; event.preventDefault(); b.setPointerCapture(event.pointerId); begin(key); };
    b.onpointerup = b.onpointercancel = () => void end(key);
    b.oncontextmenu = event => event.preventDefault();
    return b;
  }
  for (const [key, { label }] of Object.entries(fixed)) keyButton(fixedKeys, key, label);
  undo.title = "Den letzten Schritt zurücknehmen: Taste − oder Strg+Z";

  /* ---------- Right sidebar: who is on which key ---------- */
  const panel = el("div", document.querySelector("#roles-panel")!); panel.id = "dictation-cast";
  el("h3", panel, "Auf den Tasten"); const castHint = el("p", panel); const assigned = el("div", panel);
  const asBefore = button(panel, "Wie in der Szene davor", () => { cast = surroundings().previous.filter(id => allRoles().some(role => role.id === id)); changedCast(); });
  el("h3", panel, "Weitere Rollen"); const others = el("div", panel);
  const fresh = el("input", panel); fresh.id = "dictation-new-role"; fresh.placeholder = "Neue Rolle, dann Enter"; fresh.setAttribute("aria-label", "Neue Rolle anlegen"); fresh.autocomplete = "off"; fresh.spellcheck = false;
  fresh.onkeydown = event => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault(); const name = fresh.value.trim().replace(/\s+/g, " ").toLocaleUpperCase("de"); if (!name) return;
    const same = () => allRoles().find(role => role.name === name);
    if (!same()) addRoleList(editor, name);
    const role = same(); if (!role) return;
    fresh.value = ""; if (!cast.includes(role.id)) cast.push(role.id); changedCast();
  };
  const source = el("label", panel, "Mikrofon"); source.className = "dictation-source"; source.hidden = true;
  const devices = el("select", source); devices.id = "dictation-microphone";
  const model = el("p", panel); model.className = "dictation-model";
  function changedCast() { keepCast(); leaveFields(); drawCast(); }
  let drawn = "";
  function drawCast() {
    const roles = allRoles(), byId = new Map(roles.map(role => [role.id, role.name]));
    cast = cast.filter(id => byId.has(id));
    const { previous } = surroundings();
    asBefore.hidden = !!cast.length || !previous.length;
    const shape = JSON.stringify([cast, roles]); if (shape === drawn) { say(); return; } drawn = shape;
    for (const key of [...keyButtons.keys()]) if (/\d/.test(key)) keyButtons.delete(key);
    roleKeys.replaceChildren(); assigned.replaceChildren(); others.replaceChildren();
    cast.forEach((id, i) => {
      const name = byId.get(id)!; if (i < 9) keyButton(roleKeys, String(i + 1), name);
      const row = el("div", assigned); row.className = "dictation-role"; el("kbd", row, i < 9 ? String(i + 1) : "–"); el("span", row, name);
      const up = button(row, "↑", () => { [cast[i - 1], cast[i]] = [cast[i], cast[i - 1]]; changedCast(); }); up.disabled = !i; up.title = "Eine Taste nach vorn"; up.setAttribute("aria-label", `${name} eine Taste nach vorn`);
      const off = button(row, "×", () => { cast.splice(i, 1); changedCast(); }); off.title = "Von der Taste nehmen"; off.setAttribute("aria-label", `${name} von der Taste nehmen`);
    });
    if (!cast.length) el("span", roleKeys, "Noch keine Rolle gewählt");
    for (const { id, name } of roles.filter(role => !cast.includes(role.id))) { const b = button(others, "+ " + name, () => { cast.push(id); changedCast(); }); b.className = "dictation-add"; }
    castHint.textContent = cast.length ? "Wer in der Szene schon spricht, liegt von selbst hier. Deine Rollen selbst ändern sich dadurch nicht." : "Wer kommt in der Szene vor? Klicke die Rollen der Reihe nach an.";
    say();
  }
  async function drawModel() {
    const size = await modelSize().catch(() => 0);
    model.replaceChildren(); if (!size) return;
    model.append(`Die Spracherkennung Whisper belegt auf diesem Rechner rund ${Math.round(size / 1e6)} MB. `);
    const b = button(model, "Whisper entfernen", async () => { await stop(); recognizer.dispose(); await removeModel(); note("Whisper ist von diesem Rechner entfernt. Deine Skripte sind davon nicht betroffen."); }); b.id = "dictation-remove-model";
  }

  /* ---------- What is going on, in one line ---------- */
  const inField = () => { const at = document.activeElement; return !!at && (at === editor.view.dom || at.matches("input, textarea, select, [contenteditable=true]")); };
  const leaveFields = () => { if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur(); };
  function say(text?: string) {
    const next = phase === "on" ? nextRole() : undefined;
    for (const [key, b] of keyButtons) { b.classList.toggle("next", !active && key === String((next ?? -1) + 1)); b.classList.toggle("on", active?.key === key); b.disabled = phase !== "on"; }
    dock.classList.toggle("recording", !!active); undo.disabled = phase !== "on" || !!active || !(done.length || waiting.length || pending.length);
    const direct = !active && waiting.some(take => !take.owner);
    caret.textContent = direct ? "Halte jetzt die Taste der Rolle" : "Hier wird diktiert";
    status.textContent = text ?? (phase === "starting" ? "Spracherkennung wird gestartet …" : phase === "ending" ? "Der letzte Take wird noch erkannt …" : active ? `${active.label}: ${active.speaker === 0 ? "Sprich Ort und Tageszeit" : "Sprich"}, und lass die Taste danach los.`
      : inField() ? "Du verbesserst gerade Text. Mit Esc geht es zurück zum Diktieren."
      : direct ? "Die Spielanweisung wartet. Halte jetzt die Taste der Rolle, zu der sie gehört."
      : next === undefined ? "Wähle rechts die Rollen der Szene, oder halte I oder E für eine neue Szene, A, S oder M für Atmo, SFX und Musik."
      : `Halte eine Taste gedrückt und sprich. Als Nächstes wahrscheinlich ${next + 1} für ${allRoles().find(role => role.id === cast[next])?.name ?? ""}.`);
  }
  function note(text: string) {
    document.getElementById("dictation-notice")?.remove();
    const p = el("p", document.body, text); p.id = "dictation-notice"; p.className = "operation-notice"; p.setAttribute("role", "status"); setTimeout(() => p.remove(), 7000);
  }

  /* ---------- The dictation place stays at one height ---------- */
  const caret = el("div", liveHost, "Hier wird diktiert"); caret.className = "dictation-caret";
  function hold() {
    if (phase === "off" || !follow || !liveHost.isConnected) return;
    releaseZoomViewport(editor.view.dom);
    const box = liveHost.getBoundingClientRect(), frame = main.getBoundingClientRect(), by = box.bottom - frame.top - frame.height * .62;
    if (Math.abs(by) > 1) main.scrollTop += by;
  }
  const browse = () => { follow = false; };
  main.addEventListener("wheel", browse, { passive: true }); main.addEventListener("strom-pagination", hold); window.addEventListener("resize", hold);

  /* ---------- One take ---------- */
  function begin(key: string, code?: string) {
    if (phase !== "on") return;
    // The next key owns the audio immediately, even during the previous tail.
    active?.finish?.();
    if (active) return;
    if (!editor.isEditable) { void stop(); return; }
    leaveFields();
    const sound = fixed[key], role = sound ? undefined : allRoles().find(r => r.id === cast[Number(key) - 1]);
    if (!sound && !role) { say(`Auf der ${key} liegt noch niemand. Klicke rechts eine Rolle an.`); return; }
    let joins: Take[] = [];
    const nodes = document.createElement("div"); nodes.className = "dictation-take"; caret.before(nodes);
    let header: HTMLElement | undefined;
    if (role) {
      // Waiting directions stand between the name and the words of this take.
      const own = [...waiting, ...pending].filter(take => take.speaker === 4 && !take.owner), before = pending.filter(take => take.speaker !== 4 && take.speaker !== noteKind).at(-1)?.speaker;
      const goesOn = !!own.length && (before === undefined ? roleBeforePlace(editor.state) : typeof before !== "number" && before.id) === role.id;
      if (!goesOn) { header = el("div", nodes); header.className = "dictation-take"; const p = el("p", header, role.name); p.dataset.kind = "2"; (own[0]?.nodes ?? nodes).before(header); }
      for (const part of [...own.map(take => take.nodes), nodes]) part.classList.add("joined");
      joins = own;
    }
    const body = el(sound?.kind === noteKind ? "div" : "p", nodes); if (sound?.kind === noteKind) body.className = "dictation-note"; else body.dataset.kind = String(sound?.kind ?? 3); const wait = el("span", body, "hört zu …"); wait.className = "dictation-wait";
    active = { key, code, order: ++order, header, speaker: sound?.kind ?? role!, label: sound?.label ?? role!.name, parts: [...microphone.lead], peak: 0, pressed: performance.now(), seen: 0, shown: "", nodes, body };
    for (const take of joins) take.owner = active;
    pending.push(active); caret.hidden = true; follow = true; hold(); say();
  }
  const microphone = new Microphone((part, peak) => {
    bar.style.width = Math.min(100, Math.sqrt(peak) * 100) + "%";
    const take = active; if (!take) return;
    take.parts.push(part); take.peak = Math.max(take.peak, peak);
    // Words appear while speaking: recognise what is there as soon as the engine is free.
    if (take.finish || !recognizer.idle || take.parts.length < 12 || take.parts.length - take.seen < 4 || take.peak < .01) return;
    take.seen = take.parts.length;
    recognizer.recognize(joined(take.parts), text => { if (text && take.result === undefined) write(take, spelled(take, clean(text))); });
  });
  function spelled(take: Take, text: string) {
    const own = correctNames(text, names, unknown.known);
    return !own ? "" : take.speaker === 0 ? heading(take.key === "I" ? "INT." : "EXT.", own) : take.speaker === 4 ? direction(own, names, unknown.known) : own;
  }
  function write(take: Take, text: string) { if (!text) return; take.shown = text; take.body.textContent = text; hold(); }
  function end(key: string) {
    const take = active;
    if (!take || take.key !== key || take.finish) return;
    const held = performance.now() - take.pressed;
    return new Promise<void>(resolve => {
      const timer = setTimeout(finish, 250);
      function finish() {
        clearTimeout(timer);
        resolve();
        if (active && active === take) finalize(active, held);
      }
      take.finish = finish;
    });
  }
  function finalize(take: Take, held: number) {
    active = undefined;
    // Do not feed the first speaker's last syllables to the next one.
    microphone.lead.length = 0;
    take.finish = undefined;
    if (held < 350 || take.peak < .01) {
      drop(take); say(held < 350 ? "Halte die Taste gedrückt, solange du sprichst." : "Es kam kein Ton an. Ist unten das richtige Mikrofon gewählt?"); return;
    }
    say();
    recognizer.recognize(joined(take.parts), async text => {
      const plain = clean(text ?? "");
      await unknown.look(take.speaker === 4 ? plain + " " + plain.toLocaleLowerCase("de") : plain, personalWords());
      if (!pending.includes(take)) return;
      const final = spelled(take, plain);
      if (!final && take.shown) {
        note("Erkennung unvollständig. Bitte prüfe die übernommene Vorschau für " + take.label + ".");
      } else if (!final && (active || phase === "ending")) {
        note("Der Take für " + take.label + " wurde nicht erkannt. Bitte noch einmal sprechen.");
      }
      take.result = final || take.shown; take.parts = []; settle();
    });
  }
  function drop(take: Take, keep = false) {
    take.nodes.remove(); take.header?.remove(); pending = pending.filter(other => other !== take);
    // Without its take, a direction waits for the next one.
    if (!keep) for (const other of [...waiting, ...pending]) if (other.owner === take) { other.owner = undefined; other.nodes.classList.remove("joined"); }
    caret.hidden = !!active || !!pending.length; hold(); }
  /** Takes enter the script in the order they were spoken. */
  function settle() {
    let message: string | undefined;
    while (pending[0]?.result !== undefined && pending[0] !== active) {
      const take = pending[0];
      if (take.speaker === 4 && take.result && phase !== "off") { pending.shift(); waiting.push(take); write(take, take.result); caret.hidden = !!active || !!pending.length; continue; }
      const directions = waiting.filter(other => other.owner === take); drop(take, !!take.result);
      if (phase === "off" || activeEntry() !== owner) continue;
      if (!take.result) { message = "Das habe ich nicht verstanden. Sprich den Take bitte noch mal."; continue; }
      if (take.speaker === noteKind) {
        const note = scriptNotes.dictated(placeOf(editor.state)!, take.result);
        if (note) { spokenNotes.add(note); done.push({ note, order: take.order, directions: [] }); } else message = "Die Notiz konnte hier nicht angelegt werden.";
        continue;
      }
      let edit: TakeEdit | undefined;
      sceneInheritance = take.speaker === 0 ? [...cast] : undefined;
      try { edit = insertTake(editor, take.speaker, take.result, directions.map(other => other.result).join(", "), spokenNotes); }
      finally { sceneInheritance = undefined; }
      for (const other of directions) other.nodes.remove();
      waiting = waiting.filter(other => !directions.includes(other));
      if (edit) done.push({ edit, order: take.order, directions }); else message = "Der Take konnte hier nicht eingefügt werden.";
    }
    learnNames(); readCast(); drawCast(); hold(); if (!active) say(message);
  }
  /** One step back: a take still being recognised, a waiting direction, or the
   * last finished take. Its direction then waits again. */
  function takeBack() {
    if (phase !== "on" || active) return;
    const last = pending.at(-1), direct = waiting.at(-1), step = done.at(-1);
    if (last) drop(last);
    else if (direct && direct.order > (step?.order ?? 0)) { waiting.pop(); direct.nodes.remove(); }
    else if (step) {
      if (step.edit && !removeTake(editor, step.edit)) {
        say("Die Absatzgrenzen haben sich geändert. Zum Schutz deines Textes wurde nichts gelöscht. Beende das Diktieren und nutze Strg+Z im Skript.");
        return;
      }
      if (step.note) scriptNotes.discard(step.note);
      done.pop();
      for (const take of [...step.directions].reverse()) { take.owner = undefined; take.nodes.classList.remove("joined"); liveHost.prepend(take.nodes); waiting.unshift(take); }
    }
    follow = true; hold(); say();
  }
  function learnNames() { names = knownNames(allRoles().map(role => role.name), scriptIndex(editor.state.doc).scenes.map(scene => scene.title)); }

  /* ---------- Start and end ---------- */
  async function start() {
    if (phase !== "off" || !activeEntry()) return;
    if (!editor.isEditable) { note("Dieses Skript ist gerade in einem anderen Fenster offen."); return; }
    const requested = activeEntry(), token = ++attempt;
    const reason = await unsupported();
    if (token !== attempt || activeEntry() !== requested) return;
    if (reason) { explain(reason); return; }
    const ready = await modelReady().catch(() => false);
    if (token !== attempt || activeEntry() !== requested) return;
    if (ready) void begins(); else explain();
  }
  /** Shown before anything is downloaded, and whenever dictation cannot start. */
  function explain(reason?: string) {
    document.getElementById("dictation-start")?.remove();
    const d = el("dialog", document.body); d.id = "dictation-start"; d.className = "project-dialog"; d.setAttribute("aria-label", "Diktieren"); el("h2", d, "Diktieren");
    d.addEventListener("close", () => {
      if (phase === "starting") cancel(); d.remove();
      // The browser returns the focus but not the cursor.
      if (phase === "off" && document.activeElement === editor.view.dom) editor.view.focus();
    });
    if (reason) { el("p", d, reason); el("p", d, "An deinem Skript ändert sich nichts."); button(d, "Schließen", () => d.close()); presentDialog(d); return; }
    el("p", d, "Halte die Taste einer Rolle gedrückt, sprich und lass los. Dein Text erscheint schon beim Sprechen an der Schreibstelle im Skript.");
    el("p", d, "Dafür wird einmalig die Spracherkennung Whisper auf diesen Rechner geladen, rund 560 MB. Sie bleibt dort, bis du sie im Diktiermodus wieder entfernst. Deine Stimme verlässt den Rechner nicht.");
    const licenses = el("a", el("p", d), "Whisper, Transformers.js: Quellen und Lizenzen"); licenses.href = import.meta.env.BASE_URL + "dictation/LICENSES.txt"; licenses.target = "_blank"; licenses.rel = "noopener";
    const state = el("p", d); state.id = "dictation-progress"; state.setAttribute("role", "status"); const progress = el("progress", d); progress.max = 100; progress.hidden = true;
    const go = button(d, "Laden und starten", async () => {
      go.disabled = true;
      const enough = await roomForModel();
      if (!d.open) return;
      if (!enough) { go.disabled = false; state.textContent = "Auf diesem Rechner ist dafür zu wenig Speicherplatz frei."; return; }
      state.textContent = "Erlaube bitte das Mikrofon, wenn der Browser danach fragt.";
      const problem = await begins(p => {
        if (p === "starting") { progress.hidden = true; state.textContent = "Geladen, wird gestartet …"; return; }
        progress.hidden = false; progress.value = p.loaded / p.total * 100; state.textContent = `Wird geladen: ${Math.round(p.loaded / 1e6)} von ${Math.round(p.total / 1e6)} MB`;
      });
      if (!d.isConnected) return;
      if (problem === undefined) { d.close(); setTimeout(() => { leaveFields(); say(); }); } else { progress.hidden = true; state.textContent = problem; go.disabled = false; }
    });
    go.classList.add("window-primary"); go.id = "dictation-load";
    button(d, "Schließen", () => d.close()); presentDialog(d);
  }
  let attempt = 0;
  /** Returns a sentence for the author if it did not work. */
  async function begins(progress?: Parameters<Recognizer["load"]>[0]): Promise<string | undefined> {
    const mine = ++attempt; clearTimeout(rest); phase = "starting"; owner = activeEntry(); done = []; pending = []; waiting = []; spokenNotes.clear(); sceneKey = "";
    if (!progress) show();
    try {
      let device: string | undefined; try { device = localStorage.getItem(microphoneKey) ?? undefined; } catch { /* the default one */ }
      if (!await microphone.open(device) || mine !== attempt) return;
      await recognizer.load(progress); if (mine !== attempt) { return; }
    } catch (error) {
      if (mine !== attempt) return;
      cancel(); const { name, message } = error as Error;
      const text = name === "NotAllowedError" ? "Das Mikrofon ist nicht freigegeben. Klicke links neben der Adresse auf das Symbol und erlaube es."
        : name === "NotFoundError" ? "Es wurde kein Mikrofon gefunden." : /fetch|network|load failed/i.test(message) ? "Die Spracherkennung konnte nicht vollständig geladen werden. Bitte prüfe die Internetverbindung und versuch es noch einmal."
        : `Diktieren konnte nicht starten: ${message}`;
      if (!progress) explain(text); return text;
    }
    if (dock.hidden) show();
    phase = "on"; await listDevices(); if (mine !== attempt || phase !== "on") return; void unknown.start(); readCast(); drawCast(); void drawModel(); leaveFields(); follow = true; hold(); say();
    return undefined;
  }
  /** Script visible, sidebar on "Rollen", bar below. Restored when it ends. */
  function show() {
    focused = document.body.classList.contains("focus");
    side = document.querySelector(".side-tabs button[aria-pressed=true]")?.id; sideClosed = document.body.classList.contains("no-nav");
    if (document.body.classList.contains("page-overview")) document.getElementById("page-overview-toggle")?.click();
    const { to } = editor.state.selection; revealPassage(editor, to, to);
    openPlace(editor); caret.hidden = false; liveHost.replaceChildren(caret);
    learnNames();
    window.dispatchEvent(new Event("strom-open-roles"));
    document.body.classList.add("dictating"); dock.hidden = false; readCast(); drawn = ""; drawCast(); measure(); leaveFields(); follow = true; hold(); say();
  }
  const measure = () => document.documentElement.style.setProperty("--dictation-height", (dock.hidden ? 0 : dock.offsetHeight) + "px");
  new ResizeObserver(() => { measure(); hold(); }).observe(dock);
  async function listDevices() {
    const list = await microphone.devices().catch(() => []), current = microphone.device;
    devices.replaceChildren(...list.map(d => new Option(d.label || "Mikrofon", d.deviceId, false, d.deviceId === current))); devices.title = devices.selectedOptions[0]?.text ?? ""; source.hidden = !list.length;
  }
  devices.onchange = async () => {
    if (phase !== "on") return;
    const id = devices.value; try { localStorage.setItem(microphoneKey, id); } catch { /* applies to this session */ }
    leaveFields();
    try { if (await microphone.open(id)) { await listDevices(); say(); } } catch { if (phase === "on") say("Dieses Mikrofon lässt sich nicht öffnen."); }
  };
  function cancel() { attempt++; if (phase === "starting") recognizer.dispose(); close(); }
  function close() {
    const shown = !dock.hidden; phase = "off"; active = undefined; pending = []; waiting = []; microphone.close(); unknown.stop(); liveHost.replaceChildren(caret); closePlace(editor);
    dock.hidden = true; document.body.classList.remove("dictating"); measure(); bar.style.width = "0";
    if (shown) { if (side && side !== "side-tab-roles") document.getElementById(side)?.click(); if (sideClosed) document.getElementById("navigator-toggle")?.click(); if (focused) document.body.classList.add("focus"); }
    // The model stays loaded for a quick restart, but not forever.
    clearTimeout(rest); rest = setTimeout(() => recognizer.dispose(), 300000);
  }
  async function stop() {
    if (phase === "starting") { cancel(); return; }
    if (phase !== "on") return;
    phase = "ending";
    if (active) await end(active.key);
    if (phase !== "ending") return;
    microphone.close(); say();
    for (let i = 0; i < 900 && pending.length && (phase as Phase) === "ending"; i++) await new Promise(resolve => setTimeout(resolve, 100));
    if ((phase as Phase) !== "ending") return;
    const same = activeEntry() === owner, lost = pending.length, last = waiting.map(take => take.result).join(", ");
    // "(lacht)" may also end a take; without one it has nowhere to stand.
    const alone = !!last && !(same && roleBeforePlace(editor.state) !== undefined && insertTake(editor, 4, last)); close();
    if (lost) note("Der letzte Take konnte nicht erkannt werden."); else if (alone) note(`Die Spielanweisung „${last}“ hatte noch keine Rolle und steht nicht im Skript.`);
    if (same) { editor.view.focus(); editor.commands.scrollIntoView(); }
  }

  /* ---------- Keyboard ---------- */
  const covered = () => !!document.querySelector("dialog:modal, header nav > details[open]");
  const keydown = (event: KeyboardEvent) => {
    if (phase === "off") {
      if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.code === "KeyM" && !event.repeat && !event.isComposing && !covered() && !command.disabled) { event.preventDefault(); void start(); }
      return;
    }
    if (event.isComposing || covered()) return;
    const eat = () => { event.preventDefault(); event.stopImmediatePropagation(); };
    if (event.altKey && event.code === "KeyM" && !event.ctrlKey) { eat(); if (!event.repeat) void stop(); return; }
    if (inField()) { if (event.key === "Escape") { eat(); leaveFields(); say(); } return; }
    if (event.ctrlKey || event.metaKey) { if (event.key.toLowerCase() === "z" && !event.shiftKey) { eat(); takeBack(); } return; }
    if (event.altKey) return;
    if (event.key === " " || event.key === "Escape") { eat(); if (!event.repeat) void stop(); return; }
    // The number pad counts with and without Num Lock.
    const key = /^Numpad[1-9]$/.test(event.code) ? event.code.at(-1)! : event.key.toUpperCase();
    if (key === "-") { eat(); if (!event.repeat) takeBack(); return; }
    if (/^[1-9]$/.test(key) || Object.hasOwn(fixed, key)) { eat(); if (!event.repeat) begin(key, event.code); }
  };
  const keyup = (event: KeyboardEvent) => { if (active?.code && active.code === event.code) void end(active.key); };
  const blurred = () => { if (active) void end(active.key); };
  window.addEventListener("keydown", keydown, true); window.addEventListener("keyup", keyup, true); window.addEventListener("blur", blurred);
  const focusChanged = () => { if (phase === "on" && !active) queueMicrotask(() => { if (phase === "on" && !active) say(); }); };
  document.addEventListener("focusin", focusChanged); document.addEventListener("focusout", focusChanged);

  /* ---------- Command, and everything that ends dictation ---------- */
  const command = document.createElement("button"); command.id = "dictation"; command.textContent = "Diktieren … · Alt+M";
  const after = document.querySelector<HTMLElement>("#dialog-doctor")!;
  command.onclick = () => { after.closest("details")!.open = false; void start(); }; after.after(command);
  const changed = () => {
    command.disabled = !activeEntry();
    if (phase !== "off" && activeEntry() !== owner) { const spoke = !!pending.length || !!waiting.length; if (phase === "starting") cancel(); else close(); note("Diktieren ist beendet, weil du das Skript gewechselt hast." + (spoke ? " Der letzte Take wurde nicht übernommen." : "")); }
  };
  const area = () => { if (phase === "on" && document.body.dataset.area === "production") void stop(); };
  const replaced = () => { if (phase !== "off") cancel(); };
  const updated = () => { if (phase === "on") { learnNames(); readCast(); drawCast(); } };
  window.addEventListener("strom-document-changed", changed); window.addEventListener("strom-workspace-area", area);
  window.addEventListener("strom-document-replaced", replaced); window.addEventListener("strom-workspace-guest", replaced); editor.on("update", updated); changed();
  editor.on("destroy", () => {
    cancel(); clearTimeout(rest); recognizer.dispose(); editor.off("update", updated);
    window.removeEventListener("keydown", keydown, true); window.removeEventListener("keyup", keyup, true); window.removeEventListener("blur", blurred); window.removeEventListener("resize", hold);
    document.removeEventListener("focusin", focusChanged); document.removeEventListener("focusout", focusChanged);
    window.removeEventListener("strom-document-changed", changed); window.removeEventListener("strom-workspace-area", area);
    window.removeEventListener("strom-document-replaced", replaced); window.removeEventListener("strom-workspace-guest", replaced);
  });
}
