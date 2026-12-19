import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { activeEntry } from "./workspace";
import { project, type Document } from "./model";
import { persistWorkspace } from "./workspace";
import { storyPortraitUrl } from "./story-assistants";
import { isNative, ollamaSettings, ollamaStatus, configureOllama, generateOllama, cancelOllama, type OllamaSettings } from "./native-bridge";
import "./guided-development.css";
import reference from "./guides-v3.json";

type Development = NonNullable<NonNullable<Document["project"]>["development"]>;
const add = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, label?: string) => { const e = document.createElement(tag); if (label) e.textContent = label; parent.append(e); return e; };
const fresh = (): Development => ({ guide: "save-cat", messages: [], notes: "", revision: 0 });
type Role = "george" | "steven";
function paragraphs(text: string): string[] {
  return text.replace(/\r/g, "").split(/\n\s*\n/).flatMap(part => part.split("\n"))
    .map(line => line.replace(/^\s{0,3}#{1,6}\s*/, "").replace(/^\s*[-*]\s+/, "• ").replace(/\*/g, "").replace(/__/g, "").trim())
    .filter(line => !/^(Bestätigte Fakten(?: \(Autorenaussage\))?|Meine Deutungen und Vorschläge|Hörspielprüffragen|Frage):?$/i.test(line))
    .filter(Boolean);
}

export function createGuidedDevelopment(host: HTMLElement, editor: Editor) {
  const owner = activeEntry();
  const root = add("section", host); root.className = "guided-development";
  add("h2", root, "Entwicklung mit GEORGE und STEVEN");
  const settingsBar = add("div", root); settingsBar.className = "guided-settings";
  const mode = add("select", settingsBar); mode.setAttribute("aria-label", "Lokale KI");
  for (const [value, name] of [["off", "Aus"], ["onDemand", "Bei Bedarf"], ["automatic", "Automatisch"]]) { const o = add("option", mode, name); o.value = value; }
  const status = add("span", settingsBar, isNative ? "KI-Einstellung wird gelesen …" : "Lokale KI nur in der Desktop-App"); status.setAttribute("role", "status");
  const settingsDetails = add("details", root); settingsDetails.className = "guided-connection";
  add("summary", settingsDetails, "Verbindungseinstellungen");
  const model = add("input", settingsDetails); model.placeholder = "Lokal verfügbares Modell"; model.setAttribute("aria-label", "Ollama-Modell");
  const endpoint = add("input", settingsDetails); endpoint.placeholder = "http://127.0.0.1:11434"; endpoint.setAttribute("aria-label", "Lokaler Ollama-Endpunkt");
  const executable = add("input", settingsDetails); executable.placeholder = "Ollama-Programmpfad (optional)"; executable.setAttribute("aria-label", "Ollama-Programmpfad");
  let settings: OllamaSettings | undefined;
  if (isNative) void ollamaSettings().then(value => { settings = value; mode.value = value.mode; model.value = value.model; endpoint.value = value.endpoint; executable.value = value.executable; status.textContent = value.mode === "off" ? "KI ausgeschaltet" : "Lokale KI noch nicht geprüft"; }).catch(() => { status.textContent = "KI-Einstellung nicht erreichbar"; });
  const refreshStatus = async () => { if (!isNative || !root.isConnected) return; try { const state = await ollamaStatus(); if (root.isConnected && !send.disabled) status.textContent = ({ off: "KI ausgeschaltet", ready: "Lokales Modell bereit", available: "Ollama erreichbar; Modell nicht geladen", unreachable: "Ollama vorübergehend nicht erreichbar", missing: "Ollama ist auf diesem Rechner nicht installiert" })[state.status] + (state.error ? ` · ${state.error}` : ""); } catch { if (root.isConnected) status.textContent = "KI-Status nicht erreichbar"; } };
  if (isNative) void refreshStatus();
  const statusTimer = isNative ? setInterval(refreshStatus, 5000) : undefined;
  let settingsQueue = Promise.resolve();
  const saveSettings = () => { if (!settings) return; settings = { ...settings, mode: mode.value as OllamaSettings["mode"], model: model.value.trim(), endpoint: endpoint.value.trim(), executable: executable.value.trim() }; const snapshot = settings; settingsQueue = settingsQueue.then(() => configureOllama(snapshot)).then(() => { status.textContent = "Geräteeinstellung gespeichert"; }).catch(async e => { status.textContent = String(e); settings = await ollamaSettings(); mode.value = settings.mode; model.value = settings.model; endpoint.value = settings.endpoint; executable.value = settings.executable; }); };
  mode.onchange = saveSettings; model.onchange = saveSettings; endpoint.onchange = saveSettings; executable.onchange = saveSettings;
  const guide = add("select", root); guide.setAttribute("aria-label", "Leitfaden");
  const stc = add("option", guide, "Save the Cat · Arbeitsleitfaden"); stc.value = "save-cat";
  const hero = add("option", guide, "Voglers Heldenreise · Arbeitsleitfaden"); hero.value = "hero";
  const session = add("p", root); session.setAttribute("role", "status");
  const recipients = add("div", root); recipients.className = "guided-recipients"; recipients.setAttribute("role", "group"); recipients.setAttribute("aria-label", "Gesprächspartner");
  let selected: Role = "george";
  const recipientButtons = {} as Record<Role, HTMLButtonElement>;
  for (const role of ["george", "steven"] as const) {
    const button = add("button", recipients); button.type = "button"; button.className = `guided-recipient guided-${role}`;
    button.setAttribute("aria-label", role === "george" ? "GEORGE auswählen" : "STEVEN auswählen");
    const window = add("span", button); window.className = "guided-portrait";
    const image = add("img", window); image.src = storyPortraitUrl; image.alt = ""; image.setAttribute("aria-hidden", "true");
    add("span", button, role.toUpperCase()); recipientButtons[role] = button;
    button.onclick = () => { selected = role; updateRecipient(); };
  }
  const updateRecipient = () => { for (const role of ["george", "steven"] as const) recipientButtons[role].setAttribute("aria-pressed", String(role === selected)); };
  updateRecipient();
  const log = add("div", root); log.className = "guided-dialogue"; log.setAttribute("aria-label", "Entwicklungsgespräch");
  const composer = add("div", root); composer.className = "guided-composer";
  const idea = add("textarea", composer); idea.placeholder = "Schreibe deine Idee oder Antwort …"; idea.setAttribute("aria-label", "Nachricht");
  const actions = add("div", composer);
  const send = add("button", actions, "Senden"); send.type = "button";
  const cancel = add("button", actions, "Antwort abbrechen"); cancel.type = "button"; cancel.disabled = true;
  const notes = add("textarea", root); notes.setAttribute("aria-label", "Eigene Arbeitsnotizen"); notes.placeholder = "Eigene Arbeitsnotizen und Handlungsskizze";
  const derivedHost = add("section", root); derivedHost.setAttribute("aria-label", "Abgeleitete Arbeitsnotizen");
  const read = (): Development => structuredClone((editor.state.doc.attrs.native as Document)?.project?.development ?? fresh());
  const write = (value: Development, save = true) => {
    if (activeEntry() !== owner) return Promise.reject(new Error("Projekt wurde gewechselt"));
    const native = editor.state.doc.attrs.native as Document;
    project.development = structuredClone(value);
    const next = { ...native, project: { ...native.project, development: value } };
    editor.view.dispatch(closeHistory(editor.state.tr).setDocAttribute("native", next));
    return save ? persistWorkspace(false, true) : Promise.resolve();
  };
  const saved = (pending: Promise<void>, label = "Lokal gesichert") => void pending.then(() => { if (root.isConnected) status.textContent = label; }).catch(error => { if (root.isConnected) status.textContent = `Speichern fehlgeschlagen: ${String(error)}`; });
  const render = () => {
    const value = read(); guide.value = value.guide; notes.value = value.notes;
    session.textContent = /reicht für heute[.!]?$/i.test(value.messages.at(-1)?.text.trim() ?? "") && value.messages.at(-1)?.role === "author"
      ? "Runde beendet · Eigene Notizen und gekennzeichnete Vorschläge bleiben im Projektstand; offene Punkte bleiben offen." : "";
    log.replaceChildren();
    for (const m of value.messages) {
      const entry = add("div", log); entry.className = `guided-message guided-message-${m.role}`;
      if (m.role !== "author") { const portrait = add("span", entry); portrait.className = `guided-portrait guided-portrait-${m.role}`; const image = add("img", portrait); image.src = storyPortraitUrl; image.alt = ""; image.setAttribute("aria-hidden", "true"); }
      const body = add("div", entry); body.className = "guided-message-body";
      const heading = add("strong", body, m.role.toUpperCase()); heading.setAttribute("aria-label", m.role);
      for (const part of paragraphs(m.text)) add("p", body, part);
      if (m.role !== "author") { const adopt = add("button", body, "Als Vorschlag notieren"); adopt.type = "button"; adopt.onclick = () => { const next = read(); next.derivedNotes ??= []; next.derivedNotes.push({ id: crypto.randomUUID(), text: m.text, sourceId: m.id, sourceRevision: m.revision, version: 1, state: "candidate" }); next.revision++; saved(write(next)); render(); }; }
    }
    derivedHost.replaceChildren(); add("h3", derivedHost, "Abgeleitete Notizen");
    for (const note of value.derivedNotes ?? []) {
      const line = add("p", derivedHost, `${note.state === "candidate" ? "Vorschlag" : note.state === "confirmed" ? "Vom Autor bestätigt" : note.state === "needs_review" ? "Prüfbedürftig" : "Zurückgenommen"}: ${note.text}`);
      if (note.state !== "retracted") for (const [label, state] of [["Bestätigen", "confirmed"], ["Zurücknehmen", "retracted"]] as const) { const button = add("button", line, label); button.type = "button"; button.onclick = () => { const next = read(); const found = next.derivedNotes?.find(n => n.id === note.id); if (!found) return; found.state = state; found.version++; next.revision++; saved(write(next)); render(); }; }
    }
  };
  guide.onchange = () => { const value = read(); value.guide = guide.value; value.revision++; saved(write(value)); render(); };
  notes.onchange = () => { const value = read(); value.notes = notes.value; value.revision++; saved(write(value)); };

  let generation = 0;
  let sending = false;
  let activeRequest: string | undefined;
  let draftTimer: ReturnType<typeof setTimeout> | undefined;
  const abort = () => {
    const id = activeRequest;
    if (!id) return;
    activeRequest = undefined; generation++; cancel.disabled = true; send.disabled = false;
    status.textContent = "Antwort abgebrochen";
    void cancelOllama(id).catch(() => {});
  };
  cancel.onclick = abort;
  idea.oninput = () => {
    if (!owner || activeEntry() !== owner) return;
    const value = read(); value.draft = idea.value;
    void write(value, false);
    clearTimeout(draftTimer);
    status.textContent = "Entwurf wird lokal gesichert …";
    draftTimer = setTimeout(() => saved(persistWorkspace(false, true), "Entwurf lokal gesichert"), 300);
  };
  idea.onkeydown = event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault(); void sendMessage();
    }
  };
  async function sendMessage() {
    if (!owner || activeEntry() !== owner || activeRequest || sending) return;
    sending = true; send.disabled = true;
    try {
    clearTimeout(draftTimer);
    const text = idea.value.trim();
    if (!text) { status.textContent = "Schreibe zuerst eine Nachricht"; return; }
    const previous = read(), value = structuredClone(previous);
    value.revision++;
    for (const note of value.derivedNotes ?? []) if (note.state !== "retracted") { note.state = "needs_review"; note.version++; }
    value.messages.push({ id: crypto.randomUUID(), role: "author", text, revision: value.revision });
    value.draft = "";
    try { await write(value); }
    catch (error) {
      void write(previous, false);
      status.textContent = "Speichern fehlgeschlagen: " + String(error);
      return;
    }
    idea.value = ""; render();
    if (/reicht für heute[.!]?$/i.test(text)) { status.textContent = "Gespräch lokal gesichert"; return; }
    if (!isNative || !settings || settings.mode === "off") {
      status.textContent = "Nachricht lokal gesichert · keine Modellantwort angefordert";
      return;
    }
    await settingsQueue;
    await ask(selected, value.revision);
    } finally { sending = false; if (!activeRequest) send.disabled = false; }
  }
  send.onclick = () => void sendMessage();
  async function ask(role: Role, revision: number) {
    if (!owner || activeEntry() !== owner || activeRequest) return;
    const token = ++generation;
    status.textContent = role.toUpperCase() + " denkt …";
    send.disabled = true; cancel.disabled = false;
    const requestId = activeRequest = crypto.randomUUID();
    const value = read();
    const guideDefinition = reference.guides.find(guide => guide.id === value.guide)!;
    const prompt = [
      "Du bist " + (role === "george" ? "GEORGE, ein erfahrener dramaturgischer Entwicklungsbegleiter." : "STEVEN, ein Hörspiel-Dramaturg und Regisseur."),
      "Antworte auf Deutsch in zwei bis vier kurzen, gut lesbaren Absätzen. Keine Markdown-Zeichen, Aufzählungszeichen oder wiederkehrenden Formularüberschriften.",
      "Autorenaussagen sind die einzigen bestätigten Fakten. Bei knappen Stichworten benenne die Unsicherheit ausdrücklich. Erfinde keine Figur, Motivation, Szene, Zeitfolge oder Festlegung. Kennzeichne Deutungen und Vorschläge als solche.",
      "Stelle keine automatische Frage nach der Anfangsszene. Wenn eine Frage hilfreich ist, stelle höchstens eine offene Frage zur letzten Autorenaussage. Eine Schlussszene kann zuerst besprochen werden.",
      "Der Leitfaden " + (value.guide === "hero" ? "Voglers Heldenreise" : "Save the Cat") + " ist ein flexibles Fragenangebot, keine auszufüllende Liste: " + guideDefinition.stations.map(s => s.name + ": " + s.summary).join("; "),
      role === "steven" ? "Prüfe bei genügend Material Verständlichkeit ohne Bild, akustische Handlung, Perspektive und Rhythmus." : "Hilf bei Figur, Ziel, Konflikt und Folgen, soweit der Autor dazu Angaben gemacht hat.",
      "Eigene Notizen des Autors: " + value.notes,
      "Abgeleitete Notizen (nur bestätigte sind beschlossen): " + (value.derivedNotes ?? []).filter(n => n.state !== "retracted").map(n => "[" + n.state + "] " + n.text).join("; "),
      "Bisheriger Dialog:\n" + value.messages.slice(-12).map(m => m.role + ": " + m.text).join("\n"),
      "Antworte nur als " + role.toUpperCase() + "."
    ].join("\n");
    try {
      const answer = await generateOllama(prompt, requestId);
      if (token !== generation || activeEntry() !== owner || read().revision !== revision) { status.textContent = "Veraltete Antwort verworfen"; return; }
      const next = read(); next.messages.push({ id: crypto.randomUUID(), role, text: answer, revision });
      await write(next); render(); status.textContent = "Antwort lokal gesichert";
    } catch (error) {
      if (token === generation) status.textContent = "KI momentan nicht verfügbar: " + String(error);
    } finally {
      if (activeRequest === requestId) { activeRequest = undefined; cancel.disabled = true; send.disabled = false; }
    }
  }
  const changed = () => { abort(); generation++; };
  window.addEventListener("strom-document-changed", changed);
  const observer = new MutationObserver(() => { if (!root.isConnected) { abort(); generation++; if (draftTimer) { clearTimeout(draftTimer); void persistWorkspace(false, true).catch(() => {}); } if (statusTimer) clearInterval(statusTimer); window.removeEventListener("strom-document-changed", changed); observer.disconnect(); } });
  observer.observe(host, { childList: true });
  render();
  idea.value = read().draft ?? "";
}
