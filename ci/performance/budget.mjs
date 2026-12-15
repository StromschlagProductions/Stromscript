// Bewertet die vorhandenen Schreibmessungen (writing-performance063.spec.ts
// bzw. ci/performance/native-writing.cpp) gegen ci/performance/budgets.json.
// Aufruf: node ci/performance/budget.mjs <web|native> <messung.json> [grenzen.json]
// Exit 0 = alle Grenzen eingehalten, 1 = Grenzverletzung, 2 = unbrauchbare Messung.
import { readFileSync, appendFileSync } from "node:fs";

const [kind, file, budgetFile] = process.argv.slice(2);
if (!["web", "native"].includes(kind) || !file) {
  console.error(
    "Aufruf: node budget.mjs <web|native> <messung.json> [grenzen.json]",
  );
  process.exit(2);
}
const budgets = JSON.parse(
  readFileSync(
    budgetFile ?? new URL("./budgets.json", import.meta.url),
    "utf8",
  ),
);
const limits = budgets[kind];
const measured = JSON.parse(readFileSync(file, "utf8"));
const cases = measured.results ?? [];
// Acht Zeichen " messbar" mit festem Tastenabstand; die Abstände sind keine
// Rechenzeit und werden von der gemessenen Wandzeit abgezogen.
const TYPED = budgets.typedKeys;
const INTENDED = TYPED * budgets.keyIntervalMs;

const percentile = (values, p) => {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[
    Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)
  ];
};
const max = (values) => (values.length ? Math.max(...values) : 0);
const round = (n) => (Number.isFinite(n) ? Math.round(n) : "–");

const rows = [],
  violations = [],
  pooled = [];
let invalid =
  measured.schema !== 1 ||
  measured.complete !== true ||
  !Number.isInteger(measured.expectedCases) ||
  measured.expectedCases < 1 ||
  measured.expectedCases !== cases.length ||
  measured.protocol?.typedKeys !== TYPED ||
  measured.protocol?.keyIntervalMs !== budgets.keyIntervalMs ||
  (kind === "native" && measured.functionalValid !== true);
const expectedSource = process.env.STROM_PERF_SOURCE || process.env.GITHUB_SHA;
if (expectedSource && measured.sourceCommit !== expectedSource) {
  invalid = true;
  violations.push("Messdatei gehört nicht zum tatsächlich geprüften Quellstand");
}
if (invalid)
  violations.push(
    "Messdatei unvollständig, unerwartete Fallzahl oder abweichendes Messprotokoll",
  );
for (const c of cases) {
  const label =
    kind === "web"
      ? `${c.pages} S. · ${c.mode === "pages" ? "Seiten" : "fortlaufend"} · Drive ${c.drive} · ${c.location}`
      : `${c.canonicalPages ?? c.pages} S. · ${c.continuous ? "fortlaufend" : "Seiten"} · ${["Anfang", "Mitte", "Ende"][c.location] ?? c.location}`;
  const keys =
    kind === "web"
      ? (c.frameSamples ?? []).map((k) => ({
          ms: k.paint,
          delay: k.delay,
          at: k.at,
          key: k.key,
        }))
      : (c.keys ?? []).map((k) => ({ ms: k.paintMs, delay: 0, key: k.key }));
  const typing = keys.slice(0, TYPED),
    commands = keys.slice(TYPED);
  const correct =
    kind === "web"
      ? c.typedExact === true &&
        c.typedCursorExact === true &&
        c.undoExact === true &&
        c.undoCursorExact === true &&
        c.visible &&
        c.focused &&
        c.typed?.visible &&
        c.typed?.focused
      : c.typedExact === true &&
        c.visible &&
        c.focused &&
        c.undoExact === true &&
        c.undoCursorExact === true;
  if (
    typing.length !== TYPED ||
    commands.length < 6 ||
    keys.some(
      (k) =>
        !Number.isFinite(k.ms) ||
        !(k.ms > 0) ||
        !Number.isFinite(k.delay) ||
        k.delay < 0,
    ) ||
    !Number.isFinite(c.typeMs) ||
    c.typeMs < 0 ||
    (c.blocking ?? []).some(
      (t) => !Number.isFinite(t.duration) || t.duration < 0,
    ) ||
    !correct
  ) {
    invalid = true;
    violations.push(
      `${label}: Messung unvollständig oder Schreibstelle/Fokus/Text fehlerhaft`,
    );
  }
  const typingMs = typing.map((k) => k.ms),
    commandMs = commands.map((k) => k.ms).filter((ms) => ms > 0);
  const stall = Math.max(0, c.typeMs - INTENDED);
  // Längste einzelne Main-Thread-Blockade (Long Task ≥ 50 ms) im gesamten
  // Fall: Worteingabe, Befehle und nachlaufende Hintergrundarbeit.
  const longTask =
    kind === "web" ? max((c.blocking ?? []).map((t) => t.duration)) : 0;
  pooled.push(...typingMs);
  const values = {
    median: percentile(typingMs, 50),
    max: max(typingMs),
    stall,
    delay: max(typing.map((k) => k.delay ?? 0)),
    longTask,
    command: max(commandMs),
  };
  const checks = [
    ["max", "typingMaxMs", "längstes Zeichen"],
    ["stall", "typingStallMs", "Eingabestau gesamt"],
    ["delay", "inputDelayMaxMs", "Wartezeit vor Verarbeitung"],
    ["longTask", "longTaskMaxMs", "längste Blockade"],
    ["command", "commandMaxMs", "längster Befehl (Enter/Tab/Undo/Pfeile)"],
  ];
  const failed = [];
  for (const [key, limitKey, name] of checks) {
    const limit = limits[limitKey];
    if (limit === undefined) continue;
    if (values[key] > limit) {
      failed.push(name);
      violations.push(
        `${label}: ${name} ${round(values[key])} ms > Grenze ${limit} ms`,
      );
    }
  }
  rows.push(
    `| ${label} | ${round(values.median)} | ${round(values.max)} | ${round(values.stall)} | ${kind === "web" ? round(values.delay) : "–"} | ${kind === "web" ? round(values.longTask) : "–"} | ${round(values.command)} | ${failed.length ? "❌ " + failed.join(", ") : correct ? "✅" : "❌ Ablauf"} |`,
  );
}
// P95 über alle Zeichen aller Fälle; je Fall entscheidet das längste Zeichen,
// damit ein einzelner Ausreißer nicht im Durchschnitt verschwindet.
const p95 = percentile(pooled, 95);
if (p95 > limits.typingP95Ms)
  violations.push(
    `Alle Fälle: P95 je Zeichen ${round(p95)} ms > Grenze ${limits.typingP95Ms} ms`,
  );
const l = limits;
const report = [
  `### Schreiblatenz ${kind === "web" ? "Web (Chromium)" : "Windows/Qt"}`,
  "",
  `Grenzen (ms): P95 aller Zeichen ≤ ${l.typingP95Ms} (gemessen ${round(p95)} über ${pooled.length} Zeichen) · längstes Zeichen ≤ ${l.typingMaxMs} · Eingabestau ≤ ${l.typingStallMs}` +
    (kind === "web"
      ? ` · Wartezeit ≤ ${l.inputDelayMaxMs} · längste Blockade ≤ ${l.longTaskMaxMs}`
      : "") +
    ` · Befehl ≤ ${l.commandMaxMs}. Eingabestau = Wandzeit der acht Zeichen minus ${INTENDED} ms vorgegebene Tippabstände. Begründung: \`ci/performance/budgets.json\`.`,
  "",
  "| Fall | Median Zeichen | längstes Zeichen | Eingabestau | Wartezeit | längste Blockade | längster Befehl | Ergebnis |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
  ...rows,
  "",
  invalid
    ? "**Messung unvollständig oder fehlerhafter Schreibablauf.**"
    : violations.length
      ? `**${violations.length} Grenzverletzung(en).**`
      : "**Alle Grenzen eingehalten.**",
  "",
].join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
for (const v of violations)
  console.log(`::error title=Schreiblatenz ${kind}::${v}`);
process.exit(invalid ? 2 : violations.length ? 1 : 0);
