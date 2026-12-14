export const afterScene = [5, 6, 7, 10, 2];
export const afterDialogue = [6, 5, 7, 10, 0, 2];
import { tabNext } from "./model";
export function cycle(
  kind: number,
  previous: number | undefined,
  backwards = false,
) {
  if (previous !== 0 && previous !== 3 && !backwards) return tabNext[kind] ?? 2;
  const order =
    previous === 0
      ? afterScene
      : previous === 3
        ? afterDialogue
        : [0, 5, 6, 7, 10, 2, 4, 3];
  const i = order.indexOf(kind);
  return order[(i + (backwards ? -1 : 1) + order.length) % order.length];
}
export const prefixes: Record<number, string> = {
  5: "Atmo:",
  6: "SFX:",
  7: "Musik:",
};
export function formattedText(kind: number, text: string) {
  if (prefixes[kind])
    return (
      prefixes[kind] +
      (text.replace(new RegExp(`^(?:${prefixes[kind]}\\s*)+`, "i"), "").trim()
        ? " " +
          text
            .replace(new RegExp(`^(?:${prefixes[kind]}\\s*)+`, "i"), "")
            .trim()
        : "")
    );
  if (kind === 4) return "(" + text.replace(/^\(+|\)+$/g, "") + ")";
  return text;
}
