// Fasst die Qt-Test-Textausgabe (writing-results.txt) für die Pull-Request-Zusammenfassung zusammen.
// Aufruf: node ci/pr/qt-summary.mjs <writing-results.txt>
import { existsSync, readFileSync, appendFileSync } from "node:fs";
const out = (text) => {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
};
const file = process.argv[2];
if (!file || !existsSync(file)) {
  out("### Qt-Tests (Windows)\n\n❌ Kein Testbericht erzeugt (Build oder Testlauf vorher abgebrochen).\n");
  process.exit(0);
}
const lines = readFileSync(file, "utf8").split(/\r?\n/);
const totals = lines.find((l) => l.startsWith("Totals:")) ?? "Totals: unbekannt";
const failed = [];
lines.forEach((l, i) => {
  if (l.startsWith("FAIL!")) failed.push(`- ${l.replace(/^FAIL!\s*:\s*/, "")}${lines[i + 1]?.includes("Loc:") ? " — " + lines[i + 1].trim() : ""}`);
});
out(
  [
    "### Qt-Tests (Windows, Qt 6.8.3)",
    "",
    `${failed.length ? "❌" : "✅"} ${totals.replace("Totals: ", "")}`,
    ...(failed.length ? ["", ...failed.slice(0, 30), "", "Vollständige Ausgabe im Artefakt **PR-Windows-Diagnose**."] : []),
    "",
  ].join("\n"),
);
