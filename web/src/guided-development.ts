import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { activeEntry } from "./workspace";
import { project, type Document } from "./model";
import { isNative, ollamaSettings, ollamaStatus, configureOllama, generateOllama, cancelOllama, type OllamaSettings } from "./native-bridge";
import "./guided-development.css";
import reference from "./guides-v3.json";

type Development = NonNullable<NonNullable<Document["project"]>["development"]>;
const add = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, label?: string) => { const e = document.createElement(tag); if (label) e.textContent = label; parent.append(e); return e; };
const fresh = (): Development => ({ guide: "save-cat", messages: [], notes: "", revision: 0 });

export function createGuidedDevelopment(host: HTMLElement, editor: Editor, persist: () => unknown) {
  const owner = activeEntry();
  const root = add("section", host); root.className = "guided-development";
  add("h2", root, "Entwicklung mit GEORGE und STEVEN");
  const settingsBar = add("div", root);
  const mode = add("select", settingsBar); mode.setAttribute("aria-label", "Lokale KI");
  for (const [value, name] of [["off", "Aus"], ["onDemand", "Bei Bedarf"], ["automatic", "Automatisch"]]) { const o = add("option", mode, name); o.value = value; }
  const model = add("input", settingsBar); model.placeholder = "Lokal verfügbares Modell"; model.setAttribute("aria-label", "Ollama-Modell");
  const endpoint = add("input", settingsBar); endpoint.placeholder = "http://127.0.0.1:11434"; endpoint.setAttribute("aria-label", "Lokaler Ollama-Endpunkt");
  const executable = add("input", settingsBar); executable.placeholder = "Ollama-Programmpfad (optional)"; executable.setAttribute("aria-label", "Ollama-Programmpfad");
  const status = add("span", settingsBar, isNative ? "KI-Einstellung wird gelesen …" : "Lokale KI nur in der Desktop-App"); status.setAttribute("role", "status");
  let settings: OllamaSettings | undefined;
  if (isNative) void ollamaSettings().then(value => { settings = value; mode.value = value.mode; model.value = value.model; endpoint.value = value.endpoint; executable.value = value.executable; status.textContent = value.mode === "off" ? "KI ausgeschaltet" : "Lokale KI noch nicht geprüft"; }).catch(() => { status.textContent = "KI-Einstellung nicht erreichbar"; });
  const refreshStatus = async () => { if (!isNative || !root.isConnected) return; try { const state = await ollamaStatus(); if (root.isConnected && !george.disabled) status.textContent = ({ off: "KI ausgeschaltet", ready: "Lokales Modell bereit", available: "Ollama erreichbar; Modell nicht geladen", unreachable: "Ollama vorübergehend nicht erreichbar", missing: "Ollama ist auf diesem Rechner nicht installiert" })[state.status] + (state.error ? ` · ${state.error}` : ""); } catch { if (root.isConnected) status.textContent = "KI-Status nicht erreichbar"; } };
  if (isNative) void refreshStatus();
  const statusTimer = isNative ? setInterval(refreshStatus, 5000) : undefined;
  let settingsQueue = Promise.resolve();
  const saveSettings = () => { if (!settings) return; settings = { ...settings, mode: mode.value as OllamaSettings["mode"], model: model.value.trim(), endpoint: endpoint.value.trim(), executable: executable.value.trim() }; const snapshot = settings; settingsQueue = settingsQueue.then(() => configureOllama(snapshot)).then(() => { status.textContent = "Geräteeinstellung gespeichert"; }).catch(async e => { status.textContent = String(e); settings = await ollamaSettings(); mode.value = settings.mode; model.value = settings.model; endpoint.value = settings.endpoint; executable.value = settings.executable; }); };
  mode.onchange = saveSettings; model.onchange = saveSettings; endpoint.onchange = saveSettings; executable.onchange = saveSettings;
  const guide = add("select", root); guide.setAttribute("aria-label", "Leitfaden");
  const stc = add("option", guide, "Save the Cat · Arbeitsleitfaden"); stc.value = "save-cat";
  const hero = add("option", guide, "Voglers Heldenreise · Arbeitsleitfaden"); hero.value = "hero";
  const session = add("p", root); session.setAttribute("role", "status");
  const log = add("div", root); log.className = "guided-dialogue"; log.setAttribute("aria-label", "Entwicklungsgespräch");
  const idea = add("textarea", root); idea.placeholder = "Schreibe deine Idee frei auf. Eine Schlussszene ist ebenso ein guter Anfang."; idea.setAttribute("aria-label", "Idee oder Antwort");
  const actions = add("div", root);
  const keep = add("button", actions, "Idee festhalten"); keep.type = "button";
  const george = add("button", actions, "GEORGE antworten lassen"); george.type = "button";
  const steven = add("button", actions, "STEVEN hinzuziehen"); steven.type = "button";
  const cancel = add("button", actions, "Antwort abbrechen"); cancel.type = "button"; cancel.disabled = true;
  const notes = add("textarea", root); notes.setAttribute("aria-label", "Eigene Arbeitsnotizen"); notes.placeholder = "Eigene Arbeitsnotizen und Handlungsskizze";
  const derivedHost = add("section", root); derivedHost.setAttribute("aria-label", "Abgeleitete Arbeitsnotizen");
  const read = (): Development => structuredClone((editor.state.doc.attrs.native as Document)?.project?.development ?? fresh());
  const write = (value: Development) => {
    if (activeEntry() !== owner) return;
    const native = editor.state.doc.attrs.native as Document;
    project.development = structuredClone(value);
    const next = { ...native, project: { ...native.project, development: value } };
    editor.view.dispatch(closeHistory(editor.state.tr).setDocAttribute("native", next));
    void persist();
  };
  const render = () => {
    const value = read(); guide.value = value.guide; notes.value = value.notes;
    session.textContent = /reicht für heute[.!]?$/i.test(value.messages.at(-1)?.text.trim() ?? "") && value.messages.at(-1)?.role === "author"
      ? "Runde beendet · Eigene Notizen und gekennzeichnete Vorschläge sind gespeichert; offene Punkte bleiben offen." : "";
    log.replaceChildren();
    for (const m of value.messages) {
      const p = add("p", log); const strong = add("strong", p, `${m.role.toUpperCase()}: `); strong.setAttribute("aria-label", m.role); p.append(document.createTextNode(m.text));
      if (m.role !== "author") { const adopt = add("button", p, "Als Vorschlag notieren"); adopt.type = "button"; adopt.onclick = () => { const next = read(); next.derivedNotes ??= []; next.derivedNotes.push({ id: crypto.randomUUID(), text: m.text, sourceId: m.id, sourceRevision: m.revision, version: 1, state: "candidate" }); next.revision++; write(next); render(); }; }
    }
    derivedHost.replaceChildren(); add("h3", derivedHost, "Abgeleitete Notizen");
    for (const note of value.derivedNotes ?? []) {
      const line = add("p", derivedHost, `${note.state === "candidate" ? "Vorschlag" : note.state === "confirmed" ? "Vom Autor bestätigt" : note.state === "needs_review" ? "Prüfbedürftig" : "Zurückgenommen"}: ${note.text}`);
      if (note.state !== "retracted") for (const [label, state] of [["Bestätigen", "confirmed"], ["Zurücknehmen", "retracted"]] as const) { const button = add("button", line, label); button.type = "button"; button.onclick = () => { const next = read(); const found = next.derivedNotes?.find(n => n.id === note.id); if (!found) return; found.state = state; found.version++; next.revision++; write(next); render(); }; }
    }
  };
  guide.onchange = () => { const value = read(); value.guide = guide.value; value.revision++; write(value); render(); };
  notes.onchange = () => { const value = read(); value.notes = notes.value; value.revision++; write(value); };
  let generation = 0;
  let activeRequest: string | undefined;
  const abort = () => { const id = activeRequest; if (!id) return; activeRequest = undefined; generation++; cancel.disabled = true; george.disabled = steven.disabled = false; status.textContent = "Antwort abgebrochen"; void cancelOllama(id).catch(() => {}); };
  cancel.onclick = abort;
  const saveIdea = () => {
    const text = idea.value.trim();
    if (!text || !owner || activeEntry() !== owner) return;
    const value = read(); value.revision++;
    for (const note of value.derivedNotes ?? []) if (note.state !== "retracted") { note.state = "needs_review"; note.version++; }
    value.messages.push({ id: crypto.randomUUID(), role: "author", text, revision: value.revision });
    write(value); idea.value = ""; render();
  };
  keep.onclick = saveIdea;
  let ideaTimer: ReturnType<typeof setTimeout> | undefined;
  idea.onblur = () => { ideaTimer = setTimeout(saveIdea, 0); };
  async function ask(role: "george" | "steven") {
    if (!owner || activeEntry() !== owner) return;
    saveIdea();
    const value = read();
    if (!value.messages.some(m => m.role === "author")) { status.textContent = "Schreibe zuerst eine Idee"; return; }
    if (session.textContent) return;
    if (!isNative) { status.textContent = "Lokale KI ist hier nicht verfügbar"; return; }
    const token = ++generation, revision = value.revision;
    status.textContent = `${role.toUpperCase()} denkt …`; george.disabled = steven.disabled = true;
    cancel.disabled = false;
    const requestId = activeRequest = crypto.randomUUID();
    const stations = reference.guides.find(guide => guide.id === value.guide)!.stations;
    const prompt = `Du bist ${role === "george" ? "GEORGE, ein erfahrener dramaturgischer Entwicklungsbegleiter" : "STEVEN, ein Hörspiel-Dramaturg und Regisseur"}. Antworte auf Deutsch, konkret und knapp. Autorenaussagen sind Fakten des Entwurfs; deine Deutungen und Vorschläge kennzeichne ausdrücklich. Erfinde keine bestätigten Tatsachen. Zurückgenommene Vorschläge dürfen nicht wieder als gültige Annahme erscheinen. Frage höchstens eine wichtige Frage. Keine Pflichtstationen. Wenn der Autor eine Handlungsskizze verlangt, gib eine zusammenhängende, als vorläufig gekennzeichnete Skizze aus bestätigten Angaben und ausdrücklich markierten Vorschlägen. ${value.guide === "hero" ? "Voglers Heldenreise" : "Save the Cat"} dient als flexibler Leitfaden. Funktionen und mögliche Fragen:\n${stations.map(s => `${s.name}: ${s.summary} Frage: ${role === "george" ? s.questions[0] : s.audioQuestion}`).join("\n")}\n${role === "george" ? `Optionale Storytyp-Lesarten, nur mit Begründung und ohne Festlegung: ${reference.storyTypes.map(t => `${t.name}: ${t.summary}`).join("; ")}` : `Hörspielprüffragen, keine gemessenen Tatsachen: ${reference.stevenChecks.map(c => c.question).join("; ")}`}\nSuche nach kausalen Lücken, Figurenentscheidungen und Folgen; eine bekannte Schlussszene darf zuerst besprochen werden. ${role === "steven" ? "Prüfe Verständlichkeit ohne Bild, akustische Handlung, Perspektive, Atmosphäre und Rhythmus." : "Hilf bei Figur, Ziel, Konflikt, Ursachen, Wendungen und Schluss."}\nEigene Arbeitsnotizen des Autors: ${value.notes}\nAbgeleitete Notizen (nur bestätigte sind beschlossen): ${(value.derivedNotes ?? []).filter(n => n.state !== "retracted").map(n => `[${n.state}] ${n.text}`).join("; ")}\nBisheriger Dialog:\n${value.messages.slice(-12).map(m => `${m.role}: ${m.text}`).join("\n")}\nAntworte nur als ${role.toUpperCase()}.`;
    try { const answer = await generateOllama(prompt, requestId); if (token !== generation || activeEntry() !== owner || read().revision !== revision) { status.textContent = "Veraltete Antwort verworfen"; return; } const next = read(); next.messages.push({ id: crypto.randomUUID(), role, text: answer, revision }); write(next); render(); status.textContent = "Antwort gespeichert"; }
    catch (e) { if (token === generation) status.textContent = `KI momentan nicht verfügbar: ${String(e)}`; }
    finally { if (activeRequest === requestId) { activeRequest = undefined; cancel.disabled = true; george.disabled = steven.disabled = false; } }
  }
  george.onclick = () => void ask("george"); steven.onclick = () => void ask("steven");
  const changed = () => { abort(); generation++; };
  window.addEventListener("strom-document-changed", changed);
  const observer = new MutationObserver(() => { if (!root.isConnected) { abort(); generation++; clearTimeout(ideaTimer); if (statusTimer) clearInterval(statusTimer); window.removeEventListener("strom-document-changed", changed); observer.disconnect(); } });
  observer.observe(host, { childList: true });
  render();
}
