import studio from "../../shared/studio.json" with { type: "json" };
import { normalize } from "./model";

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

/**
 * Liefert die Rollen-UUID für einen Namen. Bekannte Namen behalten ihre ID.
 * Ein neuer Name mit Sprechzusatz übernimmt die ID seiner Grundrolle; ein
 * neuer Grundname übernimmt die ID bereits vorhandener Zusatzvarianten, wenn
 * diese eindeutig ist. Mehrdeutige Altbestände erhalten keine Zuordnung.
 */
export function assignRole(
  map: Map<string, string>,
  name: string,
  make: () => string,
  extra: readonly string[] = [],
) {
  const key = normalize(name);
  const existing = map.get(key);
  if (existing) return existing;
  const base = roleBaseKey(name, extra);
  let id = base !== key ? map.get(base) : undefined;
  if (!id && base) {
    const found = new Set<string>();
    for (const [n, v] of map) if (roleBaseKey(n, extra) === base) found.add(v);
    if (found.size === 1) id = [...found][0];
  }
  id ??= make();
  map.set(key, id);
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
