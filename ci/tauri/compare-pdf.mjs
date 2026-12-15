// Vergleicht zwei PDFs desselben synthetischen Dokuments (Windows/WebView2 gegen
// Chromium auf Linux): Seitenzahl, Seitengröße, Schriften und die Lage jedes Wortes.
// Aufruf: node compare-pdf.mjs <windows.pdf> <referenz.pdf>
// Benötigt poppler-utils (pdfinfo, pdffonts, pdftotext). Exit 0 = gleich, 1 = Unterschiede.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const [left, right] = process.argv.slice(2);
if (!left || !right) {
  console.error("Aufruf: node compare-pdf.mjs <windows.pdf> <referenz.pdf>");
  process.exit(2);
}
const run = (cmd, args) =>
  execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28 });
const info = (f) => {
  const text = run("pdfinfo", [f]);
  const pick = (k) =>
    new RegExp(`^${k}:\\s*(.*)$`, "m").exec(text)?.[1]?.trim();
  return {
    pages: pick("Pages"),
    size: pick("Page size"),
    version: pick("PDF version"),
  };
};
const fonts = (f) =>
  run("pdffonts", [f])
    .split("\n")
    .slice(2)
    .map((l) => l.trim().split(/\s+/))
    .filter((c) => c[0])
    .map(
      (c) =>
        `${c[0].replace(/^[A-Z]{6}\+/, "").replace(/-\d+$/, "")} ${c[1]} ${c[2]} emb=${c[4]}`,
    )
    .sort();
const words = (f) => {
  const xml = run("pdftotext", ["-bbox", f, "-"]);
  const out = [];
  let page = 0;
  for (const m of xml.matchAll(
    /<page\b|<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g,
  )) {
    if (m[0] === "<page") page++;
    else out.push({ page, x: +m[1], y: +m[2], x2: +m[3], y2: +m[4], t: m[5] });
  }
  return out;
};
const a = { info: info(left), fonts: fonts(left), words: words(left) };
const b = { info: info(right), fonts: fonts(right), words: words(right) };
const rows = [];
const row = (name, same, detail) => rows.push({ name, same, detail });
row(
  "Seitenzahl",
  a.info.pages === b.info.pages,
  `${a.info.pages} / ${b.info.pages}`,
);
row(
  "Seitengröße",
  a.info.size === b.info.size,
  `${a.info.size} / ${b.info.size}`,
);
row(
  "Schriften",
  JSON.stringify(a.fonts) === JSON.stringify(b.fonts),
  `${a.fonts.join("; ")} | ${b.fonts.join("; ")}`,
);
row(
  "Wortanzahl",
  a.words.length === b.words.length,
  `${a.words.length} / ${b.words.length}`,
);
let textDiffs = 0,
  maxShift = 0,
  pageDiffs = 0,
  first;
for (let i = 0; i < Math.min(a.words.length, b.words.length); i++) {
  const p = a.words[i],
    q = b.words[i];
  if (p.t !== q.t || p.page !== q.page) {
    textDiffs++;
    first ??= `Wort ${i}: "${p.t}" S.${p.page} gegen "${q.t}" S.${q.page}`;
    continue;
  }
  const shift = Math.max(
    Math.abs(p.x - q.x),
    Math.abs(p.y - q.y),
    Math.abs(p.x2 - q.x2),
    Math.abs(p.y2 - q.y2),
  );
  maxShift = Math.max(maxShift, shift);
  if (shift > 0.05) pageDiffs++;
}
row(
  "Text und Seitenzuordnung je Wort",
  textDiffs === 0,
  textDiffs ? `${textDiffs} Abweichungen, z. B. ${first}` : "identisch",
);
row(
  "Wortlage (größte Verschiebung)",
  maxShift <= 0.05,
  `${maxShift.toFixed(3)} pt, ${pageDiffs} Wörter über 0,05 pt`,
);
const sha = (f) =>
  createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 12);
const md = [
  "### PDF-Vergleich Windows (WebView2) gegen Chromium",
  "",
  "| Prüfung | Ergebnis | Werte |",
  "|---|---|---|",
  ...rows.map(
    (r) =>
      `| ${r.name} | ${r.same ? "gleich" : "**ABWEICHUNG**"} | ${r.detail.replaceAll("|", "/")} |`,
  ),
  "",
  `Dateiprüfsummen (nur zur Information, PDF enthält Zeitstempel): ${sha(left)} / ${sha(right)}`,
  "",
].join("\n");
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
process.exit(rows.every((r) => r.same) ? 0 : 1);
