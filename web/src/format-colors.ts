import { presentDialog } from "./window-frame";
import studio from "../../shared/studio.json" with { type: "json" };
import { project } from "./model";
import { updateAuthorLayout } from "./workspace";
import { bindDocumentDialog } from "./document-dialog";

type Colors = Record<string, string>;
type Preset = "standard" | "monochrome" | "custom1" | "custom2";
const choices: readonly [Preset, string][] = [["standard", "Standard"], ["monochrome", "Monochrom"], ["custom1", "Custom 1"], ["custom2", "Custom 2"]];
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const colors = (value: unknown): Colors => record(value) ? { ...value } as Colors : {};
export const standardColors: Readonly<Colors> = Object.freeze({ ...Object.fromEntries(studio.elementColors.map((color, id) => [id, color])), cast: studio.castStyle.color });
const monochrome: Colors = Object.fromEntries(Object.keys(standardColors).map(id => [id, "#000000"]));
const effective = (value: Colors) => ({ ...standardColors, ...value });
const matches = (a: Colors, b: Colors) => Object.keys(standardColors).every(id => a[id]?.toLowerCase() === b[id]?.toLowerCase());

/** Presets are project layout data, like the existing active colors. Merely
 * opening the dialog never changes the project. The first deliberate change
 * backs up all pre-existing color entries into Custom 1 before replacing ink. */
export function colorPresets(layout: Record<string, unknown> = {}) {
  const saved = record(layout.formatColorPresets) ? layout.formatColorPresets : {};
  const current = colors(layout.colors);
  const custom1 = effective(colors(saved.custom1 ?? current)), custom2 = effective(colors(saved.custom2 ?? standardColors));
  const resolved = effective(current), selected = layout.formatColorPreset;
  const active: Preset = choices.some(([id]) => id === selected) ? selected as Preset :
    matches(resolved, standardColors) ? "standard" : matches(resolved, monochrome) ? "monochrome" : "custom1";
  return { saved, active, custom1, custom2, current: resolved };
}
export function selectColorPreset(layout: Record<string, unknown>, preset: Preset) {
  const state = colorPresets(layout);
  const selected = preset === "standard" ? standardColors : preset === "monochrome" ? monochrome : effective(state[preset]);
  return { colors: { ...selected }, formatColorPreset: preset,
    formatColorPresets: { ...state.saved, version: 1, custom1: state.custom1, custom2: state.custom2 } };
}

export function openFormatColors() {
  const dialog = document.createElement("dialog"), scope = bindDocumentDialog(dialog);
  dialog.className = "project-dialog format-colors-dialog";
  const heading = document.createElement("h2"); heading.textContent = "Formatfarben"; dialog.append(heading);
  const presets = document.createElement("fieldset");
  const legend = document.createElement("legend"); legend.textContent = "Farbsatz"; presets.append(legend); dialog.append(presets);
  const inputs = new Map<number, HTMLInputElement>(), radios = new Map<Preset, HTMLInputElement>();
  for (const [id, title] of choices) {
    const label = document.createElement("label"), radio = document.createElement("input");
    radio.type = "radio"; radio.name = "format-color-preset"; radio.value = id;
    if (id === "monochrome") label.title = radio.title = "Alle Skriptelemente schwarz darstellen.";
    label.append(radio, title); presets.append(label); radios.set(id, radio);
    radio.onchange = () => { if (!scope.valid() || !radio.checked) return; updateAuthorLayout(selectColorPreset(project.layout ?? {}, id)); render(); };
  }
  const note = document.createElement("p"); note.textContent = "Die Farbsätze gehören zu diesem Projekt und werden automatisch mitgespeichert. Zum Anpassen Custom 1 oder Custom 2 wählen."; dialog.append(note);
  for (const id of studio.uiKinds.filter(id => id !== 2)) {
    const label = document.createElement("label"), input = document.createElement("input");
    label.textContent = studio.labels[id]; input.type = "color"; label.append(input); dialog.append(label); inputs.set(id, input);
    input.onchange = () => {
      if (!scope.valid()) return;
      const state = colorPresets(project.layout ?? {});
      if (state.active !== "custom1" && state.active !== "custom2") return;
      const selected = { ...state[state.active], [id]: input.value };
      updateAuthorLayout({ colors: effective(selected), formatColorPreset: state.active,
        formatColorPresets: { ...state.saved, version: 1, custom1: state.custom1, custom2: state.custom2, [state.active]: selected } });
      render();
    };
  }
  function render() {
    const state = colorPresets(project.layout ?? {});
    for (const [id, radio] of radios) radio.checked = state.active === id;
    for (const [id, input] of inputs) {
      input.value = /^#[\da-f]{6}$/i.test(state.current[id]) ? state.current[id] : standardColors[id];
      input.disabled = state.active !== "custom1" && state.active !== "custom2";
    }
  }
  const close = document.createElement("button"); close.textContent = "Schließen"; close.onclick = () => dialog.close(); dialog.append(close);
  const refresh = () => { if (scope.valid()) render(); };
  window.addEventListener("strom-project-changed", refresh);
  dialog.onclose = () => { window.removeEventListener("strom-project-changed", refresh); dialog.remove(); };
  render(); document.body.append(dialog); presentDialog(dialog);
}
