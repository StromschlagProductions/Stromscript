/* Story Forge planning data. Everything here is project information attached to
   existing idea entries (by their stable UUID): never script text, never output.
   A position is a fraction (0..1) of the chosen planning span. With a target time
   the span is that target; without one the position is relative (Anfang–Ende).
   Changing the script estimate therefore never moves a planned point; changing
   the target transfers the relative arrangement proportionally. */

export type Category = "handlung" | "klang" | "dialog" | "notiz";
export const categories: readonly Category[] = ["handlung", "klang", "dialog", "notiz"];
export const categoryLabels: Readonly<Record<Category, string>> = { handlung: "Handlung", klang: "Klang/Musik", dialog: "Dialog", notiz: "Notiz/Frage" };
/** Upper bound shared with the narrative target (one week). */
export const maxTargetSeconds = 604800;

export interface ForgePlan { [field: string]: unknown; targetSeconds?: number }
type Extra = Record<string, unknown> | null | undefined;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Valid planning target in seconds or null (relative planning). */
export function targetSeconds(plan: unknown): number | null {
  const value = record(plan) ? plan.targetSeconds : undefined;
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= maxTargetSeconds ? value : null;
}
/** Planned fraction of the planning span, or null when not placed (or invalid). */
export function placement(extra: Extra): number | null {
  const plan = record(extra) ? extra.plan : undefined;
  const at = record(plan) ? plan.at : undefined;
  return typeof at === "number" && Number.isFinite(at) && at >= 0 && at <= 1 ? at : null;
}
export function explicitCategory(extra: Extra): Category | "keine" | undefined {
  const value = record(extra) ? extra.category : undefined;
  return value === "keine" || categories.includes(value as Category) ? value as Category | "keine" : undefined;
}
/** Only unambiguous, explicitly written prefixes. No meaning recognition. */
const prefixes: readonly [RegExp, Category][] = [
  [/^\s*(musik|atmo|sfx|geräusch|geräusche|sound|klang)\s*:/iu, "klang"],
  [/^\s*dialog\s*:/iu, "dialog"],
  [/^\s*(frage|offen|notiz)\s*:/iu, "notiz"],
  [/^\s*handlung\s*:/iu, "handlung"],
];
export function suggestedCategory(text: string): Category | undefined {
  return prefixes.find(([pattern]) => pattern.test(text))?.[1];
}
/** Explicit choice wins; "keine" dismisses a suggestion. */
export function effectiveCategory(extra: Extra, text: string): { category?: Category; suggested: boolean } {
  const explicit = explicitCategory(extra);
  if (explicit === "keine") return { suggested: false };
  if (explicit) return { category: explicit, suggested: false };
  const suggested = suggestedCategory(text);
  return suggested ? { category: suggested, suggested: true } : { suggested: false };
}
export interface ModelRole { model: string; landmark: string;name?:string;modelName?:string;libraryId?:string }
export function modelRole(extra: Extra): ModelRole | undefined {
  const value = record(extra) ? extra.modelRole : undefined;
  return record(value) && typeof value.model === "string" && typeof value.landmark === "string" && value.model.length <= 100 && value.landmark.length <= 100
    ? { model: value.model, landmark: value.landmark,...(typeof value.name==='string'?{name:value.name}:{}),...(typeof value.modelName==='string'?{modelName:value.modelName}:{}),...(typeof value.libraryId==='string'?{libraryId:value.libraryId}:{}) } : undefined;
}

export function clockText(seconds: number) {
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
}
export const percentText = (fraction: number) => `${(fraction * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`;
/** Position as the author planned it: minutes with a target, otherwise relative. */
export function positionText(at: number, target: number | null, estimate: number | null = null) {
  if (target !== null) return `bei ca. ${clockText(at * target)} min`;
  return estimate !== null && Number.isFinite(estimate) && estimate > 0
    ? `bei ca. ${clockText(at * estimate)} min`
    : `bei ${percentText(at)}`;
}
/** First text line, shortened for labels. No invented summary. */
export function firstLine(text: string, max = 60) {
  const line = (text.split("\n").find(part => part.trim()) ?? "").trim();
  if (!line) return "(leerer Gedanke)";
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}
/** "12:00", "12", "12,5", "12.5 min" (with target) or "30 %" (always). Returns a fraction. */
export function parsePosition(input: string, target: number | null): number | Error {
  const value = input.trim().toLowerCase().replace(/\s+/g, " ");
  const percent = value.match(/^(\d+(?:[.,]\d+)?) ?%$/);
  if (percent) {
    const fraction = Number(percent[1].replace(",", ".")) / 100;
    return fraction >= 0 && fraction <= 1 ? fraction : Error("Bitte einen Anteil zwischen 0 und 100 % angeben.");
  }
  if (target === null) return Error("Ohne Zielzeit bitte einen Anteil wie „30 %“ angeben oder zuerst eine Zielzeit einstellen.");
  const clock = value.match(/^(\d+):([0-5]\d)(?: ?min\.?)?$/);
  const minutes = value.match(/^(\d+(?:[.,]\d+)?)(?: ?(?:min\.?|minuten))?$/);
  const seconds = clock ? Number(clock[1]) * 60 + Number(clock[2]) : minutes ? Number(minutes[1].replace(",", ".")) * 60 : NaN;
  if (!Number.isFinite(seconds)) return Error("Bitte eine Zeit wie „12:00“, „12“ oder einen Anteil wie „30 %“ eingeben.");
  if (seconds > target) return Error(`Die Planung reicht bis zur Zielzeit ${clockText(target)} Min.`);
  return seconds / target;
}
