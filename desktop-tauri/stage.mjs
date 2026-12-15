// Legt die gebaute Web-Anwendung (web/dist, Basis /Stromscript/) für Tauri bereit.
// Es wird nichts am Web-Editor geändert: Die Anwendung lädt Stromscript/index.html.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "web", "dist");
if (!existsSync(join(dist, "index.html"))) {
  console.error(
    "web/dist fehlt. Zuerst im Ordner web „npm run build“ ausführen.",
  );
  process.exit(1);
}
const target = join(here, "stage", "Stromscript");
rmSync(join(here, "stage"), { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(dist, target, { recursive: true });
rmSync(join(target, "sw.js"), { force: true }); // Offline-Cache nur im Browser
console.log("Bereitgestellt:", target);
