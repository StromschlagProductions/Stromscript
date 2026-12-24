/** Comparison form of names and headings: case, spacing and final sigma. */
export const normalize = (s: string) =>
  s
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("de")
    .replace(/ς/g, "σ")
    .normalize("NFC");
