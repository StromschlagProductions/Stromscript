import type { NarrativeModel, NarrativePreferences } from "./contracts";
import { models, mystery } from "./models";
const record = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max: number) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const relative = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
/** Custom view data is untrusted on restore. Never evaluate markup or silently sort author ranges. */
export function validateCustom(value: unknown): NarrativeModel {
  if (!record(value) || !text(value.name, 100) || !Array.isArray(value.phases) || !Array.isArray(value.landmarks) ||
      value.phases.length > 32 || value.landmarks.length > 32 || value.phases.length + value.landmarks.length === 0)
    throw new Error("Bitte einen Namen und mindestens eine Phase oder einen Orientierungspunkt angeben (je höchstens 32).");
  let previous = 0;
  const phases = value.phases.map((p: unknown, i: number) => {
    if (!record(p) || !text(p.name, 100) || !relative(p.start) || !relative(p.end) || p.end <= p.start || p.start < previous || typeof p.explanation !== "string" || p.explanation.length > 500)
      throw new Error(`Phase ${i + 1}: Name, Beginn und Ende zwischen 0 und 100 % prüfen. Phasen müssen aufsteigend sein und dürfen sich nicht überlappen.`);
    previous = p.end;
    return { id: `p${i}`, name: p.name.trim(), start: p.start, end: p.end, explanation: p.explanation.trim() };
  });
  const landmarks = value.landmarks.map((p: unknown, i: number) => {
    if (!record(p) || !text(p.name, 100) || !relative(p.at) || typeof p.explanation !== "string" || p.explanation.length > 500)
      throw new Error(`Orientierungspunkt ${i + 1}: Name und Position zwischen 0 und 100 % prüfen.`);
    return { id: `m${i}`, name: p.name.trim(), at: p.at, explanation: p.explanation.trim() };
  });
  return { id: "custom", name: value.name.trim(), variant: "Eigenes Schema · frei definiert", description: "Frei gewählte Phasen und Orientierungspunkte für dieses Projekt.",
    timingNote: "Alle Positionen sind eigene relative Planungswerte. Sie bezeichnen keine erkannten Ereignisse des Skripts.", source: "Eigene Definition; keine externe Modellvorgabe.", phases, landmarks };
}
export function readPreferences(value: unknown): NarrativePreferences {
  const defaults: NarrativePreferences = { modelId: "none", visible: true, basis: { kind: "estimate" }, custom: structuredClone(mystery) };
  if (!record(value)) return defaults;
  let custom = defaults.custom;
  if (value.custom !== undefined) { try { custom = validateCustom(value.custom); } catch {} }
  const basis = record(value.basis) && value.basis.kind === "target" && Number.isFinite(value.basis.seconds) && value.basis.seconds > 0 && value.basis.seconds <= 604800
    ? { kind: "target" as const, seconds: value.basis.seconds } : value.basis?.kind === "none" ? { kind: "none" as const }
    : value.basis?.kind === "plan" ? { kind: "plan" as const } : { kind: "estimate" as const };
  return { modelId: value.modelId === "none" || models.some(m => m.id === value.modelId) ? value.modelId : "none", visible: value.visible !== false, basis, custom };
}
