import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const budgets = JSON.parse(
  readFileSync(new URL("./budgets.json", import.meta.url)),
);
function measurement(kind) {
  const c = {
    pages: 224,
    canonicalPages: 224,
    mode: "pages",
    drive: "off",
    location: 1,
    typeMs: 800,
    visible: true,
    focused: true,
    typedExact: true,
    typedCursorExact: true,
    undoExact: true,
    undoCursorExact: true,
    typed: { visible: true, focused: true },
    blocking: [],
  };
  const keys = Array.from({ length: budgets.typedKeys + 6 }, (_, i) =>
    kind === "web"
      ? { key: String(i), paint: 30, delay: 0 }
      : { key: i, paintMs: 30 },
  );
  c[kind === "web" ? "frameSamples" : "keys"] = keys;
  return {
    schema: 1,
    sourceCommit: "synthetic-source",
    functionalValid: true,
    complete: true,
    expectedCases: 1,
    protocol: {
      typedKeys: budgets.typedKeys,
      keyIntervalMs: budgets.keyIntervalMs,
    },
    results: [c],
  };
}
function evaluate(kind, value, expectedSource = "") {
  const dir = mkdtempSync(join(tmpdir(), "strom-budget-"));
  try {
    const file = join(dir, "measurement.json");
    writeFileSync(file, JSON.stringify(value));
    const result = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("./budget.mjs", import.meta.url)), kind, file],
      { encoding: "utf8", env: { ...process.env, GITHUB_STEP_SUMMARY: "", STROM_PERF_SOURCE: expectedSource, GITHUB_SHA: "" } },
    );
    assert.equal(
      readFileSync(file, "utf8"), JSON.stringify(value),
      "Evaluation preserves the complete measurement even when it fails",
    );
    return result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
for (const kind of ["web", "native"]) {
  test(`${kind}: intact measurements pass; data stays available when a single character exceeds its limit`, () => {
    const m = measurement(kind);
    assert.equal(evaluate(kind, m).status, 0);
    const field = kind === "web" ? "paint" : "paintMs",
      keys = kind === "web" ? "frameSamples" : "keys";
    m.results[0][keys][0][field] = budgets[kind].typingMaxMs + 1;
    const r = evaluate(kind, m);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /längstes Zeichen/);
    assert.equal(m.complete, true);
    assert.equal(m.results[0][keys].length, budgets.typedKeys + 6);
  });
  test(`${kind}: missing Undo proof, cursor loss and partial data fail closed`, () => {
    for (const change of [
      (m) => delete m.results[0].undoExact,
      (m) => (m.results[0].undoCursorExact = false),
      (m) => (m.complete = false),
      (m) => (m.expectedCases = 2),
      (m) => m.protocol.keyIntervalMs++,
      (m) => (m.results[0].typedExact = false),
    ]) {
      const m = measurement(kind);
      change(m);
      assert.equal(evaluate(kind, m).status, 2);
    }
  });
  test(`${kind}: measurements from another commit cannot qualify the current build`, () => {
    assert.equal(evaluate(kind, measurement(kind), "synthetic-source").status, 0);
    assert.equal(evaluate(kind, measurement(kind), "different-source").status, 2);
  });
  test(`${kind}: pooled P95, input stall and command limit use the shared definition`, () => {
    for (const change of [
      (m) =>
        (m.results[0].typeMs =
          budgets.typedKeys * budgets.keyIntervalMs +
          budgets[kind].typingStallMs +
          1),
      (m) => {
        const keys = m.results[0][kind === "web" ? "frameSamples" : "keys"];
        const field = kind === "web" ? "paint" : "paintMs";
        keys
          .slice(0, budgets.typedKeys)
          .forEach((k) => (k[field] = budgets[kind].typingP95Ms + 1));
      },
      (m) => {
        m.results[0][kind === "web" ? "frameSamples" : "keys"][
          budgets.typedKeys
        ][kind === "web" ? "paint" : "paintMs"] =
          budgets[kind].commandMaxMs + 1;
      },
    ]) {
      const m = measurement(kind);
      change(m);
      assert.equal(evaluate(kind, m).status, 1);
    }
  });
}
test("native: failed aggregate functional proof cannot pass through good timings", () => {
  const m = measurement("native");
  m.functionalValid = false;
  assert.equal(evaluate("native", m).status, 2);
});
test("web: event queue and long-task limits are independent of frame time", () => {
  for (const change of [
    (m) =>
      (m.results[0].frameSamples[0].delay = budgets.web.inputDelayMaxMs + 1),
    (m) =>
      (m.results[0].blocking = [{ duration: budgets.web.longTaskMaxMs + 1 }]),
  ]) {
    const m = measurement("web");
    change(m);
    assert.equal(evaluate("web", m).status, 1);
  }
});
