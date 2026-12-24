/** Ein Hinweis nennt, was abweicht, und die betroffenen Stellen. */
export type ImportNotice = { text: string; places?: string[]; more?: number };
export const shownPlaces = 5;
export const excerpt = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim(), chars = [...line];
  return chars.length > 70 ? chars.slice(0, 69).join("").trimEnd() + "…" : line;
};
export function notice(text: string, places: string[] = []): ImportNotice {
  return { text, ...(places.length ? { places: places.slice(0, shownPlaces) } : {}),
    ...(places.length > shownPlaces ? { more: places.length - shownPlaces } : {}) };
}
/** Klartextfassung für die Importquelle (Feld `warnings`). */
export const noticeText = (item: ImportNotice) => item.text + (item.places ? " " + item.places.join(" · ") : "") +
  (item.more ? ` · und ${item.more} weitere` : "");
