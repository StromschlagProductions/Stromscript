// Fasst einen Playwright-JUnit-Bericht für die Pull-Request-Zusammenfassung zusammen.
// Aufruf: node ci/pr/junit-summary.mjs <Titel> <junit.xml> [Engine] [Diagnoseartefakt]
import { existsSync, readFileSync, appendFileSync } from "node:fs";
const [title, file, engines = "Chromium und WebKit zusammen", diagnostic = "PR-Web-Diagnose"] = process.argv.slice(2);
const out = (text) => {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
};
if (!file || !existsSync(file)) {
  out(`### ${title}\n\n❌ Kein Testbericht erzeugt (Build oder Testlauf vorher abgebrochen).\n`);
  process.exit(0);
}
const xml = readFileSync(file, "utf8");
const attr = (tag, name) => Number(tag.match(new RegExp(`${name}="(\\d+)"`))?.[1] ?? 0);
const root = xml.match(/<testsuites[^>]*>/)?.[0] ?? "";
const tests = attr(root, "tests"),
  failures = attr(root, "failures") + attr(root, "errors"),
  skipped = attr(root, "skipped");
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const failed = [];
for (const suite of xml.split("<testsuite ").slice(1)) {
  const project = suite.match(/hostname="([^"]*)"/)?.[1] ?? "";
  for (const c of suite.split("<testcase ").slice(1)) {
    const body = c.split("</testcase>")[0];
    if (!/<(?:failure|error)[\s>]/.test(body)) continue;
    const name = decode(body.match(/name="([^"]*)"/)?.[1] ?? "?"),
      file = decode(body.match(/classname="([^"]*)"/)?.[1] ?? "?");
    failed.push(`- [${project}] ${file} › ${name}`);
  }
}
out(
  [
    `### ${title}`,
    "",
    `${failures ? "❌" : "✅"} ${tests - failures - skipped} bestanden · ${failures} fehlgeschlagen · ${skipped} übersprungen (${engines})`,
    ...(failed.length ? ["", "Fehlgeschlagen:", ...failed.slice(0, 40)] : []),
    ...(failures ? ["", `Traces, Bildschirmfotos und HTML-Bericht stehen im Artefakt **${diagnostic}**.`] : []),
    "",
  ].join("\n"),
);
