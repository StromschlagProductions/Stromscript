import type { Span } from "../../../shared/runtime-analysis/index.js";
import type { Immutable } from "./contracts";

/** Presentation only. Missing time is never converted to an actual zero. */
const time = (value: unknown): number | null => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
export const estimateSeconds = (span?: Immutable<Span> | null) => time(span?.estimate);
export function clock(value: unknown): string {
  const seconds = time(value);
  if (seconds === null) return "—";
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}
export function durationText(value: unknown): string {
  const seconds = time(value);
  if (seconds === null) return "nicht verfügbar";
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)} Min. ${String(rounded % 60).padStart(2, "0")} Sek.`;
}
export function spanText(span?: Immutable<Span> | null, kind: "duration" | "position" = "duration"): string {
  const estimate = estimateSeconds(span), low = time(span?.low), high = time(span?.high);
  const label = kind === "duration" ? "Dauer" : "Position";
  const lines = [estimate === null ? `Eine geschätzte ${label} liegt nicht vor.` : `Geschätzte ${label}: ${durationText(estimate)}.`];
  if (low !== null && high !== null) lines.push(`Für kurze und lange Ausführungen rechnet STROMSCRIPT mit einem Bereich von ${durationText(low)} bis ${durationText(high)}.`);
  else {
    if (low !== null) lines.push(`Bei kurzer Ausführung rechnet STROMSCRIPT mit ${kind === "position" ? "dieser Position nach " : ""}${durationText(low)}.`);
    if (high === null) lines.push(kind === "duration" ? "Wie lang die Aufnahme höchstens dauert, lässt sich noch nicht abschätzen." : "Wie spät diese Position höchstens erreicht wird, lässt sich noch nicht abschätzen.");
    else lines.push(`Für eine lange Ausführung liegt ein vorläufiger Rechenwert von ${durationText(high)} vor.`);
  }
  return lines.join(" ");
}
export function sceneLabels(scenes: readonly Readonly<{ id: string; implicit: boolean }>[], names: Readonly<Record<string, string>>) {
  let number = 0;
  return new Map(scenes.map(scene => {
    const name = names[scene.id] || (scene.implicit ? "Vor der ersten Szene" : "Szene ohne Titel");
    const label = scene.implicit ? name : `${String(++number).padStart(2, "0")}. ${name}`;
    return [scene.id, label];
  }));
}
