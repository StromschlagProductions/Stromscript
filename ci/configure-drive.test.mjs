import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const script = resolve(root, "ci/configure-drive.mjs");
const baseline = readFileSync(resolve(root, "shared/drive-v1.json"), "utf8");
test("Build config preserves the shared contract and never prints the supplied key", () => {
  const dir = mkdtempSync(resolve(tmpdir(), "strom051-config-"));
  try {
    const key = "AIza" + "S".repeat(35),
      output = resolve(dir, "drive.json");
    const result = spawnSync(process.execPath, [script, output], {
      encoding: "utf8",
      env: { ...process.env, GOOGLE_PICKER_API_KEY: key, GITHUB_ENV: "" },
    });
    assert.equal(result.status, 0);
    assert.ok(!result.stdout.includes(key) && !result.stderr.includes(key));
    const config = JSON.parse(readFileSync(output, "utf8"));
    assert.equal(config.pickerApiKey, key);
    config.pickerApiKey = "";
    assert.deepEqual(config, JSON.parse(baseline));
    assert.equal(
      readFileSync(resolve(root, "shared/drive-v1.json"), "utf8"),
      baseline,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("Missing or malformed release keys fail without disclosing their value", () => {
  for (const key of ["", "WRONG-PRIVATE-VALUE"]) {
    const result = spawnSync(
      process.execPath,
      [script, resolve(tmpdir(), "strom051-not-written.json")],
      {
        encoding: "utf8",
        env: { ...process.env, GOOGLE_PICKER_API_KEY: key, GITHUB_ENV: "" },
      },
    );
    assert.notEqual(result.status, 0);
    if (key) assert.ok(!result.stderr.includes(key));
  }
});
