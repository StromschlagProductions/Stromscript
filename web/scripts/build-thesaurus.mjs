/* I50: prepares the shipped synonym list from the unchanged OpenThesaurus file
 * for LibreOffice. Usage: node scripts/build-thesaurus.mjs <th_de_DE_v2.dat>
 * Result: one meaning per line, words separated by "|". */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
const source = readFileSync(process.argv[2]), hash = bytes => createHash("sha256").update(bytes).digest("hex");
const lines = source.toString("utf8").split(/\r?\n/);
if (lines[0] !== "UTF-8") throw Error("Unerwartetes Quellformat.");
const clean = term => term.replace(/\(([^()]*)\)/g, (_all, inner) => {
  // "Hauptform" and "variabel" are editing notes of the source, no usage hints.
  const kept = inner.split(",").map(part => part.trim()).filter(part => part && part !== "Hauptform" && part !== "variabel");
  return kept.length ? `(${kept.join(", ")})` : "";
}).replace(/\s+/g, " ").trim();
const meanings = new Set();
for (const line of lines.slice(1)) {
  if (!line.startsWith("-|")) continue;
  // Broader terms ("Oberbegriff") are no synonyms and only lengthen the list.
  const terms = [...new Set(line.slice(2).split("|").filter(term => !term.includes("(Oberbegriff)")).map(clean).filter(Boolean))];
  if (terms.length > 1) meanings.add(terms.join("|"));
}
const text = [...meanings].sort().join("\n") + "\n", packed = gzipSync(text, { level: 9 });
packed[9] = 255; // Same bytes on every build system.
writeFileSync(new URL("../public/thesaurus/openthesaurus-de.txt.gz", import.meta.url), packed);
console.log(JSON.stringify({ sourceSha256: hash(source), meanings: meanings.size, textSha256: hash(text), bytes: packed.length }));
