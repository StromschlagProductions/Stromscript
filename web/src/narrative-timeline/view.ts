import { phaseLabels } from "./phase-labels";
import type { TimelineContext, TimeBasis } from "../timeline/contracts";
import type { NarrativeComponent, NarrativeOptions, NarrativePreferences, NarrativeModel } from "./contracts";
import { models, getModel, mystery } from "./models";
import { readPreferences, validateCustom } from "./preferences";
import { projectModel, percent } from "./projection";
import { durationText } from "../timeline/format";
import "./narrative.css";
function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string) {
  const n = document.createElement(tag); if (text !== undefined) n.textContent = text; parent.append(n); return n;
}
function input(parent: HTMLElement, label: string, value: string, type = "text") {
  const l = node("label", parent, label), field = node("input", l); field.type = type; field.value = value;
  if (type === "number") { field.min = "0"; field.max = "100"; field.step = "any"; } else field.maxLength = 500;
  return field;
}
function button(parent: HTMLElement, text: string, action: () => void) { const b = node("button", parent, text); b.type = "button"; b.onclick = action; return b; }
/** Pure injected UI. No editor import, global events, runtime subscription or LLM dependency. */
export function createNarrativeComponent(options: NarrativeOptions): NarrativeComponent {
  let preferences: NarrativePreferences = readPreferences(options.preferences), context: TimelineContext | undefined, disposed = false;
  let committedPreferences=structuredClone(preferences),customDirty=false;
  const markDirty=()=>{customDirty=true;options.editingChanged?.(true);};
  const root = node("section", options.controlsHost); root.className = "narrative-controls"; root.setAttribute("aria-label", "Erzählmodell-Werkzeuge");
  const toolbar = node("div", root); toolbar.className = "narrative-toolbar";
  const label = node("label", toolbar, "Erzählmodell "), choice = node("select", label); choice.setAttribute("aria-label", "Erzählmodell");
  const none = node("option", choice, "Ohne Modell"); none.value = "none";
  models.forEach(model => { node("option", choice, model.name).value = model.id; }); choice.value = preferences.modelId;
  const modelOptions = node("div", toolbar); modelOptions.className = "narrative-model-options";
  const basisLabel = node("label", modelOptions, "Zeitbasis "), basis = node("select", basisLabel); basis.setAttribute("aria-label", "Modell-Zeitbasis");
  for (const [value, text] of [["none", "Keine"], ["estimate", "Aktuelle Ist-Schätzung"], ["plan", "Planungszielzeit"], ["target", "Zielspielzeit"]]) node("option", basis, text).value = value;
  basis.value = preferences.basis.kind;
  const target = input(modelOptions, "Zielspielzeit in Minuten ", preferences.basis.kind === "target" ? String(preferences.basis.seconds / 60) : "", "number");
  target.min = "0.01"; target.max = "10080"; target.step = "any"; target.disabled = basis.value !== "target";
  const error = node("p", root); error.className = "narrative-error"; error.setAttribute("role", "alert");
  const settings = node("details", root); settings.className = "narrative-settings"; node("summary", settings, "Modelloptionen und Details");
  const visibilityLabel = node("label", settings), visible = node("input", visibilityLabel); visible.type = "checkbox"; visible.checked = preferences.visible;
  visibilityLabel.append("Schema einblenden");
  const info = node("div", settings); info.className = "narrative-info";
  const heading = node("strong", info);
  const basisInfo = node("p", info); basisInfo.className = "narrative-basis";
  const explanation = node("details", settings); node("summary", explanation, "Phasen, Orientierungspunkte und Herkunft");
  const description = node("p", explanation), timing = node("p", explanation);
  const reference = node("div", explanation);
  const custom = node("details", settings); custom.className = "narrative-custom"; node("summary", custom, "Eigenes / Mystery-Schema bearbeiten");
  custom.addEventListener('input',markDirty);
  node("p", custom, "Freiwillige Ansichtsdefinition für dieses Projekt. Prozentwerte beziehen sich auf die gewählte Zeitbasis; ohne Zeitbasis bleiben sie relative Orientierung. Lücken zwischen Phasen sind erlaubt.");
  const title = input(custom, "Schemaname ", preferences.custom.name); title.maxLength = 100;
  const phaseRows = node("div", custom), markerRows = node("div", custom);
  const customError = node("p", custom); customError.setAttribute("role", "alert"); customError.className = "narrative-error";
  let phaseFields: { id:string;name: HTMLInputElement; start: HTMLInputElement; end: HTMLInputElement; explanation: HTMLInputElement; row: HTMLElement }[] = [];
  let markerFields: { id:string;name: HTMLInputElement; at: HTMLInputElement; explanation: HTMLInputElement; row: HTMLElement }[] = [];
  function addPhase(name = "", start = 0, end = 1, explanation = "",id=crypto.randomUUID() as string) {
    const row = node("fieldset", phaseRows); node("legend", row, "Phase");
    const fields = { id,row, name: input(row, "Name ", name), start: input(row, "Beginn % ", String(start * 100), "number"), end: input(row, "Ende % ", String(end * 100), "number"), explanation: input(row, "Erklärung ", explanation) };
    fields.name.maxLength = 100;
    button(row, "Phase entfernen", () => { row.remove(); phaseFields = phaseFields.filter(f => f !== fields);markDirty(); }); phaseFields.push(fields);
  }
  function addMarker(name = "", at = .5, explanation = "",id=crypto.randomUUID() as string) {
    const row = node("fieldset", markerRows); node("legend", row, "Orientierungspunkt");
    const fields = { id,row, name: input(row, "Name ", name), at: input(row, "Position % ", String(at * 100), "number"), explanation: input(row, "Erklärung ", explanation) };
    fields.name.maxLength = 100;
    button(row, "Punkt entfernen", () => { row.remove(); markerFields = markerFields.filter(f => f !== fields);markDirty(); }); markerFields.push(fields);
  }
  function edit(model: NarrativeModel) {
    phaseRows.replaceChildren(); markerRows.replaceChildren(); phaseFields = []; markerFields = []; title.value = model.name;
    model.phases.forEach(p => addPhase(p.name, p.start, p.end, p.explanation,p.id)); model.landmarks.forEach(p => addMarker(p.name, p.at, p.explanation,p.id)); customError.textContent = "";
  }
  const customActions = node("div", custom); customActions.className = "narrative-toolbar";
  button(customActions, "Phase ergänzen", () => { if (phaseFields.length < 32){addPhase();markDirty();} });
  button(customActions, "Orientierungspunkt ergänzen", () => { if (markerFields.length < 32){addMarker();markDirty();} });
  button(customActions, "Mystery-Vorschlag laden", () => {edit(mystery);markDirty();});
  button(customActions, "Gespeichertes Schema laden", () => {edit(preferences.custom);customDirty=false;options.editingChanged?.(false);});
  const numeric = (field: HTMLInputElement) => field.value.trim() === "" ? NaN : Number(field.value) / 100;
  button(customActions, "Schema übernehmen", () => {
    if (disposed) return;
    try {
      const model = validateCustom({ name: title.value, phases: phaseFields.map(f => ({id:f.id, name: f.name.value, start: numeric(f.start), end: numeric(f.end), explanation: f.explanation.value })), landmarks: markerFields.map(f => ({id:f.id, name: f.name.value, at: numeric(f.at), explanation: f.explanation.value })) });
      preferences = { ...preferences, custom: model, modelId: "custom" }; choice.value = "custom"; customError.textContent = "";if(commit()){customDirty=false;options.editingChanged?.(false);}
    } catch (e) { customError.textContent = (e as Error).message; }
  });
  edit(preferences.custom);
  const bands = node("section", options.bandsHost); bands.className = "narrative-bands"; bands.setAttribute("aria-label", "Relative Modellbereiche auf der Szenenachse");
  const orientation = node("span", bands); orientation.className = "narrative-orientation";
  const phases = node("div", bands); phases.className = "narrative-phases";
  const labels = phaseLabels(phases);
  const markers = node("div", bands); markers.className = "narrative-markers";
  const detail = node("p", root); detail.className = "narrative-detail"; detail.setAttribute("aria-live", "polite");
  let referenceKey = "", graphicKey = "";
  function render() {
    if (disposed) return;
    const model = getModel(preferences.modelId, preferences.custom);
    options.onModel?.(model);
    visible.disabled = !model; custom.hidden = preferences.modelId !== "custom";
    modelOptions.hidden = settings.hidden = error.hidden = !model;
    target.disabled = basis.value !== "target"; target.parentElement!.hidden = target.disabled;
    info.hidden = explanation.hidden = !model;
    orientation.textContent = model ? "Orientierung" : "";
    if (!model) { phases.replaceChildren(); labels.update(); bands.hidden = true; detail.textContent = ""; return; }
    heading.textContent = `${model.name} · ${model.variant}`; description.textContent = model.description; timing.textContent = model.timingNote;
    const seconds = context?.timeBasis.seconds ?? null;
    const basisKind = context?.timeBasis.kind ?? preferences.basis.kind;
    basisInfo.textContent = basisKind === "none" ? "Keine Zeitbasis: qualitative Orientierung ohne Sekundenpositionen."
      : basisKind === "plan" ? (seconds !== null ? `Planungszielzeit: ${durationText(seconds)}. Die Modellanker werden relativ darauf übertragen.` : "Noch keine Planungszielzeit eingestellt: qualitative Orientierung ohne Sekundenpositionen.")
      : basisKind === "target" && seconds !== null
      ? `Zielspielzeit: ${durationText(seconds)}. Das Ziel ist eine Planungsvorgabe; die Ist-Schätzung bleibt separat sichtbar.`
      : seconds !== null ? `Aktuelle Ist-Schätzung: ${durationText(seconds)}. Bei unvollständigem Skript verändert sich diese Referenz mit dem Material.` : "Aktuelle Ist-Schätzung noch nicht positiv verfügbar: qualitative Orientierung ohne Sekundenpositionen.";
    if ((basisKind === "target" || basisKind === "plan") && seconds !== null && context?.runtime.status === "ready" && context.runtime.analysis.total.estimate > seconds) basisInfo.textContent += " Das geschätzte Material reicht über das Ziel hinaus; die gemeinsame Achse zeigt beides.";
    basisInfo.textContent += " Modellanker sind Orientierung, keine nachgewiesenen Grenzen, an denen Zuhörer abschalten.";
    const nextKey = JSON.stringify([model, seconds, basisKind]);
    if (referenceKey !== nextKey) {
      referenceKey = nextKey; reference.replaceChildren();
      const list = node("ol", reference);
      for (const p of model.phases) node("li", list, `${p.name} · ${percent(p.start)}–${percent(p.end)}${seconds === null ? "" : ` · ${durationText(p.start * seconds)}–${durationText(p.end * seconds)}`}: ${p.explanation}`);
      const points = node("ul", reference);
      for (const p of model.landmarks) node("li", points, `${p.name} · ${percent(p.at)}${seconds === null ? "" : ` · ${durationText(p.at * seconds)}`}: ${p.explanation}`);
      node("p", reference, `Herkunft: ${model.source}`);
    }
    bands.hidden = !preferences.visible || !context || seconds === null;
    const nextGraphic = JSON.stringify([model, context?.axis.endSeconds, seconds, preferences.visible]);
    if (graphicKey === nextGraphic) return;
    graphicKey = nextGraphic; phases.replaceChildren(); markers.replaceChildren(); detail.textContent = "";
    if (bands.hidden || !context) { labels.update(); return; }
    const projected = projectModel(model, context);
    projected.phases.forEach(({ phase, start, width, startSeconds, endSeconds }, i) => {
      const p = button(phases, "", () => { if (!disposed) detail.textContent = `${phase.name}: ${phase.explanation} Referenz: ${durationText(startSeconds)}–${durationText(endSeconds)}.`; });
      const title = node("span", p, phase.name); title.className = "narrative-phase-label";
      p.className = "narrative-phase"; p.dataset.phase = phase.id; p.style.left = `${start}%`; p.style.width = `${width}%`; p.style.setProperty("--phase-color", ["#516471", "#5a6873", "#526963", "#646b6d"][i % 4]);
      p.title = `${phase.name}: ${durationText(startSeconds)}–${durationText(endSeconds)}. ${phase.explanation}`; p.setAttribute("aria-label", p.title);

    });
    labels.update();
    projected.landmarks.forEach(({ landmark, at, seconds }, i) => {
      const p = button(markers, String(i + 1), () => { if (!disposed) detail.textContent = `${landmark.name}: ${landmark.explanation} Referenz: ${durationText(seconds)}.`; });
      p.className = "narrative-marker"; p.dataset.landmark = landmark.id; p.style.left = `${at}%`;
      // Edge buttons stay inside the plot; the pin still marks the exact coordinate.
      if (at < 2) { p.style.transform = "none"; p.style.setProperty("--pin", "0%"); }
      else if (at > 98) { p.style.transform = "translateX(-100%)"; p.style.setProperty("--pin", "100%"); } p.title = `${landmark.name} · ${percent(landmark.at)} · ${durationText(seconds)}. ${landmark.explanation}`; p.setAttribute("aria-label", p.title);
    });
  }
  function commit() {
    if (disposed) return false;
    try{options.savePreferences(structuredClone(preferences));committedPreferences=structuredClone(preferences);render();return true;}
    catch(e){preferences=structuredClone(committedPreferences);choice.value=preferences.modelId;basis.value=preferences.basis.kind;error.hidden=false;error.textContent=(e as Error).message;return false;}
  }
  choice.onchange = () => { preferences = { ...preferences, modelId: choice.value }; commit(); };
  visible.onchange = () => { preferences = { ...preferences, visible: visible.checked }; commit(); };
  function changeBasis() {
    if (disposed) return;
    target.disabled = basis.value !== "target"; target.parentElement!.hidden = target.disabled;
    let next: TimeBasis;
    if (basis.value === "target") {
      const seconds = Number(target.value) * 60;
      if (!target.value.trim() || !Number.isFinite(seconds) || seconds <= 0 || seconds > 604800) {
        error.textContent = "Für die Zielzeit bitte eine positive Minutenzahl bis 10080 eingeben. Bis dahin gilt keine Modell-Zeitbasis.";
        options.setTimeBasis({ kind: "none" }); return;
      }
      next = { kind: "target", seconds };
    } else next = { kind: basis.value === "none" ? "none" : basis.value === "plan" ? "plan" : "estimate" };
    error.textContent = ""; preferences = { ...preferences, basis: next }; options.setTimeBasis(next); commit();
  }
  basis.onchange = changeBasis; target.onchange = changeBasis;
  options.setTimeBasis(preferences.basis); render();
  return {setPreferences(value){
      if(disposed)return;const next=readPreferences(value);if(JSON.stringify(next)===JSON.stringify(committedPreferences))return;
      const changedCustom=JSON.stringify(next.custom)!==JSON.stringify(preferences.custom);preferences=next;committedPreferences=structuredClone(next);choice.value=next.modelId;visible.checked=next.visible;basis.value=next.basis.kind;if(next.basis.kind==='target')target.value=String(next.basis.seconds/60);
      if(changedCustom&&!customDirty)edit(next.custom);options.setTimeBasis(next.basis);render();
    },update(next) {
      if (disposed) return;
      const same = context && context.runtime.status === next.runtime.status && context.runtime.documentId === next.runtime.documentId &&
        context.axis.endSeconds === next.axis.endSeconds && context.timeBasis.kind === next.timeBasis.kind && context.timeBasis.seconds === next.timeBasis.seconds &&
        (context.runtime.status !== "ready" || next.runtime.status !== "ready" || context.runtime.analysis === next.runtime.analysis);
      context = next; root.dataset.documentId = next.runtime.documentId ?? ""; root.dataset.revision = String(next.runtime.contentRevision ?? "");
      if (!same) render();
    },
    dispose() { if (disposed) return; disposed = true;options.editingChanged?.(false); labels.dispose(); root.remove(); bands.remove(); } };
}
