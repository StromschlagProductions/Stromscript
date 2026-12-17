import type { AnalysisResult, ScheduledEvent } from "../../../shared/runtime-analysis/index.js";
import type { Immutable } from "./contracts";
import { estimateSeconds } from "./format";

export function sceneFacts(analysis: Immutable<AnalysisResult>, names: Readonly<Record<string, string>> = {}) {
  const scenes = new Map(analysis.scenes.map(scene => [scene.id, { roleIds: new Set<string>(), takes: 0, unassigned: 0 }]));
  const roles = new Map(Object.entries(names));
  const appearances = new Map<string, Set<string>>();
  for (const take of analysis.takes) { const scene = scenes.get(take.sceneId); if (scene) scene.takes++; }
  for (const event of analysis.events) {
    // Only spoken material. Empty role headers, names in directions and cast metadata are not appearances.
    if (event.kind !== "dialogue" || event.words <= 0) continue;
    const scene = scenes.get(event.sceneId); if (!scene) continue;
    if (event.roleId) {
      scene.roleIds.add(event.roleId); if (!roles.has(event.roleId)) roles.set(event.roleId, "Unbenannte Rolle");
      if (!appearances.has(event.roleId)) appearances.set(event.roleId, new Set());
      appearances.get(event.roleId)!.add(event.sceneId);
    }
    else scene.unassigned++;
  }
  const counts = new Map<string, number>();
  for (const name of roles.values()) counts.set(name, (counts.get(name) ?? 0) + 1);
  const duplicates = new Map<string, number>();
  const choices = [...roles].sort(([a], [b]) => a.localeCompare(b)).map(([id, name]) => {
    const ordinal = (duplicates.get(name) ?? 0) + 1; duplicates.set(name, ordinal);
    return { id, name, label: (counts.get(name) ?? 0) > 1 ? `${name} · ${ordinal}` : name,
      scenes: [...appearances.get(id) ?? []] };
  }).sort((a, b) => a.label.localeCompare(b.label, "de"));
  return { scenes, roles: choices };
}

/** Time occupied by a category, not a sum of simultaneous tracks. No new timing model. */
export function occupied(intervals: readonly (readonly [number, number])[]): number {
  const ordered = intervals.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b >= a).sort((a, b) => a[0] - b[0]);
  let end = 0, total = 0;
  for (const [a, b] of ordered) { total += Math.max(0, b - Math.max(a, end)); end = Math.max(end, b); }
  return total;
}
const categories = [
  ["speech", "Sprechzeit · Dialog und Erzähler"], ["music", "Musik"], ["sfx", "Geräusche"],
  ["atmosphere", "Atmo"], ["pause", "Pausen"], ["other", "Weitere / ungeklärte Ereignisse"],
] as const;
export function timeBreakdown(analysis: Immutable<AnalysisResult>, sceneId?: string) {
  const events = analysis.events.filter(event => !sceneId || event.sceneId === sceneId);
  const category = (event: Immutable<ScheduledEvent>) => event.kind === "dialogue" ? "speech" :
    event.kind === "transition" && event.evidence.some(value => value === "scene-gap" || value === "role-gap") ? "pause" :
    ["action", "transition"].includes(event.kind) ? "other" : event.kind;
  const intervals = (events: readonly Immutable<ScheduledEvent>[]) => events.flatMap(event => {
    const start = estimateSeconds(event.start), end = estimateSeconds(event.end);
    return start !== null && end !== null && end >= start ? [[start, end] as const] : [];
  });
  const rows = categories.map(([id, label]) => {
    const own = events.filter(event => category(event) === id);
    const missing = own.filter(event => estimateSeconds(event.duration) === null || estimateSeconds(event.start) === null || estimateSeconds(event.end) === null).length;
    return { id, label, events: own.length, seconds: own.length && missing === own.length ? null : occupied(intervals(own)), missing,
      uncertain: own.filter(event => event.duration?.high == null || (event.placement.mode === "scene" && event.evidence.includes("prior"))).length };
  });
  const total = sceneId ? analysis.scenes.find(scene => scene.id === sceneId)?.duration : analysis.total;
  return { rows, total, overlapping: rows.reduce((sum, row) => sum + (row.seconds ?? 0), 0) > occupied(intervals(events)) + 1e-6 };
}
