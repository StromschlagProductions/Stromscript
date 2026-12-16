// B17: Stellt die Qt-Schreibmessungen GDI gegen FreeType gegenüber. Gleiche Formeln wie
// ci/performance/budget.mjs (native), gleiche Grenzwerte aus budgets.json; nur Darstellung.
import { readFileSync, existsSync } from "node:fs";
const budgets = JSON.parse(readFileSync(new URL("../performance/budgets.json", import.meta.url), "utf8"));
const L = budgets.native, TYPED = budgets.typedKeys, INTENDED = TYPED * budgets.keyIntervalMs;
const [dir, ...runs] = process.argv.slice(2);
const pct = (v, p) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)]; };
const r = (n) => (Number.isFinite(n) ? Math.round(n) : "–");
const out = ["| Schriftausgabe | Zoom (gemessen) | Engine-Klasse | Seiten | P95 Zeichen (≤ " + L.typingP95Ms + ") | längstes Zeichen (≤ " + L.typingMaxMs + ") | Eingabestau (≤ " + L.typingStallMs + ") | längster Befehl (≤ " + L.commandMaxMs + ") | Funktion | Grenzwerte |", "|---|---|---|---|---|---|---|---|---|---|"];
for (const run of runs) {
  const [engine, zoom, code] = run.split(":");
  const f = `${dir}/writing-${engine}-${zoom}.json`;
  if (!existsSync(f)) { out.push(`| ${engine} | ${zoom} % | – | – | – | – | – | – | Messung fehlt | nicht bewertet |`); continue; }
  const m = JSON.parse(readFileSync(f, "utf8"));
  const typing = [], maxes = [], stalls = [], cmds = [];
  for (const c of m.results ?? []) {
    const k = (c.keys ?? []).map((x) => x.paintMs);
    typing.push(...k.slice(0, TYPED)); maxes.push(Math.max(...k.slice(0, TYPED)));
    stalls.push(Math.max(0, c.typeMs - INTENDED)); cmds.push(Math.max(...k.slice(TYPED)));
  }
  const p = m.fontProbe ?? {};
  out.push(`| ${engine} | ${m.zoomPercent} % (Skala ${Number(m.viewScale).toFixed(2)}) | ${p.engineClass ?? "–"} | ${m.results?.[0]?.canonicalPages ?? "–"} | ${r(pct(typing, 95))} | ${r(Math.max(...maxes))} | ${r(Math.max(...stalls))} | ${r(Math.max(...cmds))} | ${m.functionalValid && m.complete ? "gültig" : "UNGÜLTIG"} | ${code === "0" ? "eingehalten" : code === "1" ? "ÜBERSCHRITTEN" : "Messung unbrauchbar"} |`);
}
console.log(out.join("\n"));
