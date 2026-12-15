import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(
  readFileSync(resolve(root, "shared/drive-v1.json"), "utf8"),
);
const key = process.env.GOOGLE_PICKER_API_KEY?.trim();
const output = process.argv[2];
if (!output || !key) {
  console.error("GOOGLE_PICKER_API_KEY ist für diesen Build nicht verfügbar. Veröffentlichung gestoppt.");
  process.exit(1);
}
if (!/^AIza[A-Za-z0-9_-]{35}$/.test(key)) {
  console.error("GOOGLE_PICKER_API_KEY hat nicht das erwartete Browser-API-Schlüsselformat. Veröffentlichung gestoppt.");
  process.exit(1);
}
config.pickerApiKey = key;
const path = resolve(output);
writeFileSync(path, JSON.stringify(config, null, 2) + "\n", { mode: 0o600 });
if (process.env.GITHUB_ENV)
  appendFileSync(process.env.GITHUB_ENV, `STROMSCRIPT_DRIVE_CONFIG=${path}\n`);
console.log("Gemeinsame Drive-Konfiguration für den Build erstellt.");
