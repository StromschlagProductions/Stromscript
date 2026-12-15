import { test, expect, chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { prepareActivationWorkspace, compareInitialActivation } from "./helpers/activation-sharpness";
import { lines, runSequence } from "./helpers/sharpness";

test.skip(process.platform !== "win32", "Windows/Edge sharpness diagnostic; portable activation protocol is tested separately");

// B08 im Browser (Edge/Chrome unter Windows): gleiche Schreibfolge wie in der Tauri-Prüfung,
// mit und ohne die Darstellungsebene. Nur synthetischer Text. Keine Veröffentlichung.
const scales = (process.env.STROM_SHARP_SCALES ?? "1,1.25").split(",");
const noShadow = "#paper,.editor-cover{box-shadow:none !important}";
const variants: Record<string, string> = {
  basis: "",
  "ohne-will-change": "#paper{will-change:auto !important}",
  // Schatten entfernt: die Ebene hat dann eine vollständig deckende Fläche
  schattenlos: noShadow,
  "schattenlos-translatez": `${noShadow}#paper{will-change:auto !important;transform:scale(var(--view-zoom)) translateZ(0) !important}`,
};
const only = process.env.STROM_SHARP_VARIANTS?.split(",");
const out = join(process.cwd(), process.env.STROM_SHARP_OUT ?? "perf-web-sharp");
mkdirSync(out, { recursive: true });
const EDGE = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

// Edge wird wie die Tauri-Anwendung direkt gestartet (ohne die Standardschalter von Playwright),
// damit die Textglättung des Systems (ClearType) wirkt wie am Arbeitsplatz.
for (const scale of scales)
  for (const [name, css] of Object.entries(variants)) {
    if (only && !only.includes(name)) continue;
    test(`Web-Schärfe · Skala ${scale} · ${name}`, async () => {
      const exe = EDGE.find((p) => existsSync(p))!;
      const port = 9350 + Math.floor(Math.random() * 100);
      const child = spawn(
        exe,
        [
          `--remote-debugging-port=${port}`,
          `--user-data-dir=${mkdtempSync(join(tmpdir(), "edge-"))}`,
          `--force-device-scale-factor=${scale}`,
          "--window-size=1280,900",
          "--no-first-run",
          "--no-default-browser-check",
          "about:blank",
        ],
        { stdio: "ignore" },
      );
      try {
        let browser;
        for (let i = 0; i < 60 && !browser; i++) {
          browser = await chromium
            .connectOverCDP(`http://127.0.0.1:${port}`)
            .catch(() => undefined);
          if (!browser) await new Promise((r) => setTimeout(r, 1000));
        }
        const ctx = browser!.contexts()[0];
        const page = ctx.pages()[0] ?? (await ctx.newPage());
        const url = "http://127.0.0.1:5173/Stromscript/";
        await prepareActivationWorkspace(page);
        await compareInitialActivation(page, join(out, `${scale}-${name}-activation`), css);
        await page.goto(url);
        await expect(page.locator("#status")).toHaveText(/Lokal/, {
          timeout: 60000,
        });
        if (css) await page.addStyleTag({ content: css });
        await page.locator(".tiptap").click();
        await page.keyboard.press("Control+a");
        for (const l of lines) {
          await page.keyboard.insertText(l);
          await page.keyboard.press("Enter");
        }
        await runSequence(page, scale, name, "neu", out);
        await page.reload();
        await expect(page.locator("#status")).toHaveText(/Lokal/, {
          timeout: 60000,
        });
        if (css) await page.addStyleTag({ content: css });
        await runSequence(page, scale, name, "neugeladen", out);
        await browser!.close().catch(() => undefined);
      } finally {
        child.kill();
      }
    });
  }
