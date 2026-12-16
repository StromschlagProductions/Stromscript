import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";
import { lines, runSequence as run } from "./helpers/sharpness";

// Schärfe-Prüfung (B08): Schrift im echten Tauri-Fenster vor und nach Cursorwechseln,
// neu angelegtes Dokument gegen importierte Datei mit gleichem synthetischem Inhalt.
test.skip(!process.env.STROM_TAURI_EXE, "Nur mit echter Tauri-Anwendung");

const scales = (process.env.STROM_SHARP_SCALES ?? "1,1.25,1.5").split(",");
const variants: Record<string, string> = {
  basis: "",
  "ohne-will-change": "#paper{will-change:auto !important}",
  "ebene-translatez":
    "#paper{will-change:auto !important;transform:scale(var(--view-zoom)) translateZ(0) !important}",
  "ebene-backface":
    "#paper{will-change:auto !important;backface-visibility:hidden}",
  "ebene-opacity":
    "#paper{will-change:opacity !important}",
  schattenlos: "#paper,.editor-cover{box-shadow:none !important}",
  "schattenlos-translatez":
    "#paper,.editor-cover{box-shadow:none !important}#paper{will-change:auto !important;transform:scale(var(--view-zoom)) translateZ(0) !important}",
  "zoom-statt-transform":
    "#paper{transform:none !important;will-change:auto !important;zoom:var(--view-zoom) !important}",
};
const only = process.env.STROM_SHARP_VARIANTS?.split(",");
const out = join(process.cwd(), process.env.STROM_SHARP_OUT ?? "perf-sharp");
mkdirSync(out, { recursive: true });
for (const scale of scales)
  for (const [name, css] of Object.entries(variants)) {
    if (only && !only.includes(name)) continue;
    test(`Schärfe · Skala ${scale} · ${name}`, async () => {
      const root = mkdtempSync(
        join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-sharp-"),
      );
      const file = join(root, "Schärfe.stromscript");
      const args = `--force-device-scale-factor=${scale}`;
      // 1. neu angelegtes Dokument, Text getippt/eingefügt
      let app = await launchReal(join(root, "a"), 9340, args);
      try {
        const page = app.page;
        await expect(page.locator("#status")).toHaveText(/Lokal/, {
          timeout: 60000,
        });
        await ensureDocument(page);
        if (css) await page.addStyleTag({ content: css });
        await page.locator(".tiptap").click();
        await page.keyboard.press("Control+a");
        for (const l of lines) {
          await page.keyboard.insertText(l);
          await page.keyboard.press("Enter");
        }
        await run(page, scale, name, "neu", out);
        // als Datei sichern, damit dasselbe Dokument anschließend importiert werden kann
        app.dialogs([file]);
        await page.keyboard.press("Control+s");
        const target = page.getByRole("dialog", { name: "Speichern unter", exact: true });
        await target.getByLabel("Speicherziel", { exact: true }).selectOption("file");
        await target.getByRole("button", { name: "Speichern", exact: true }).click();
        await expect(page.locator("#native-target")).toHaveAttribute(
          "data-state",
          "saved",
          { timeout: 20000 },
        );
      } finally {
        await app.stop();
      }
      // 2. gleicher Inhalt, frisches Programmdatenverzeichnis, über „Öffnen“ importiert
      app = await launchReal(join(root, "b"), 9341, args);
      try {
        const page = app.page;
        await expect(page.locator("#status")).toHaveText(/Lokal/, {
          timeout: 60000,
        });
        if (css) await page.addStyleTag({ content: css });
        app.dialogs([file]);
        await page.locator("summary", { hasText: "Datei" }).first().click();
        await page.locator("#open").click();
        await page.locator('button[data-action="native-open"]').click();
        await expect(page.locator("#native-target")).toHaveAttribute(
          "data-state",
          "saved",
          { timeout: 20000 },
        );
        await run(page, scale, name, "import", out);
      } finally {
        await app.stop();
      }
    });
  }
