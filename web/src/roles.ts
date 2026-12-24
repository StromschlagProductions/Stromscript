import studio from "../../shared/studio.json" with { type: "json" };
import { normalize } from "./text-normalize";

// Sprechzusätze wie (TELEFON), (V.O.) oder (CONT'D) gehören zum Auftritt,
// nicht zur Rollenidentität. Nur bekannte Zusätze werden abgetrennt; andere
// Klammern wie (JUNG) oder (ALT) bleiben Teil des Rollennamens.
const compact = (s: string) =>
  s
    .normalize("NFC")
    .replace(/^\(|\)$/g, "")
    .toLocaleUpperCase("de")
    .replace(/[\s.'’`´]/g, "");

const clean = (extra: unknown): string[] =>
  Array.isArray(extra) ? extra.filter((x) => typeof x === "string") : [];

export function extensionSet(extra: readonly string[] = []) {
  return new Set(
    [...(studio.roleExtensions as string[]), ...clean(extra)]
      .map(compact)
      .filter(Boolean),
  );
}

let defaults: Set<string> | undefined;
const cached = new Map<string, Set<string>>();
function known(extra: readonly string[]) {
  const list = clean(extra);
  if (!list.length) return (defaults ??= extensionSet());
  const id = list.join("\u0000");
  if (!cached.has(id)) {
    if (cached.size > 16) cached.clear();
    cached.set(id, extensionSet(list));
  }
  return cached.get(id)!;
}

/** Trennt bekannte Sprechzusätze am Ende eines Rollennamens ab. */
export function splitRole(name: string, extra: readonly string[] = []) {
  const set = known(extra);
  let base = name.replace(/\s*\^\s*$/, ""),
    extension = name.slice(base.length);
  for (;;) {
    const m = base.match(/^(.*\S)\s*(\([^()]*\))\s*$/);
    if (!m || !set.has(compact(m[2]))) break;
    extension = base.slice(m[1].length) + extension;
    base = m[1];
  }
  return { base, extension };
}

export const roleBaseKey = (name: string, extra: readonly string[] = []) =>
  normalize(splitRole(name, extra).base);

/** A label is a search key, never a unique identity. Keep every candidate. */
export type RoleCandidates = Map<string, Set<string>>;
export function addRole(map: RoleCandidates, name: string, id: string) {
  const key = normalize(name);
  if (!key) return;
  if (!map.has(key)) map.set(key, new Set());
  map.get(key)!.add(id);
}

/** Exact aliases and known suffix variants must agree before automatic reuse. */
export function matchingRoles(map: RoleCandidates, name: string, extra: readonly string[] = []) {
  const base = roleBaseKey(name, extra), found = new Set<string>();
  for (const [key, ids] of map)
    if (roleBaseKey(key, extra) === base) for (const id of ids) found.add(id);
  return found;
}

export function assignRole(
  map: RoleCandidates,
  name: string,
  make: () => string,
  extra: readonly string[] = [],
) {
  // An exact unique label (or explicit unique base role for a new suffix)
  // remains selectable. A collision at either level is never bypassed by
  // falling through to a different alias or by choosing the first UUID.
  const found = map.get(normalize(name)) ?? map.get(roleBaseKey(name, extra)) ?? matchingRoles(map, name, extra);
  const id = found.size === 1 ? [...found][0] : make();
  addRole(map, name, id);
  return id;
}

/** Anzeigename einer Rolle: bevorzugt einen Auftritt ohne Sprechzusatz. */
export function registryName(
  names: readonly string[],
  extra: readonly string[] = [],
) {
  return (
    names.find((n) => splitRole(n, extra).extension === "") ?? names[0] ?? ""
  );
}
