import { normalize } from "./model";
/** Past roles in the current scene, in document order; known roles never assign a speaker. */
export function roleSuggestions(
  prefix: string,
  recent: string[],
  known: string[],
) {
  const typed = normalize(prefix);
  if (!typed) return [];
  const unique = (names: string[]) => {
    const seen = new Set<string>();
    return names
      .map((n) => n.trim().replace(/\s+/g, " "))
      .filter((n) => {
        const k = normalize(n);
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
  };
  const local = unique([...recent].reverse());
  const ordered = local.length > 1 ? [...local.slice(1), local[0]] : local;
  const other = unique(known).sort((a, b) =>
    normalize(a) < normalize(b) ? -1 : normalize(a) > normalize(b) ? 1 : 0,
  );
  if (
    typed &&
    unique([...recent, ...known]).some((n) => normalize(n) === typed)
  )
    return [];
  return unique([...ordered, ...other]).filter(
    (n) => normalize(n).startsWith(typed) && normalize(n) !== typed,
  );
}
