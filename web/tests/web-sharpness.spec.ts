import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { lines, runSequence } from "./helpers/sharpness";

// B08 im Browser (Edge/Chrome unter Windows): gleiche Schreibfolge wie in der Tauri-Prüfung,
// mit und ohne die Darstellungsebene. Nur synthetischer Text. Keine Veröffentlichung.
const scales = (process.env.STROM_SHARP_SCALES ?? "1,1.25").split(",");
const variants: Record<string, string> = {
  basis: "",
  "ohne-will-change": "#paper{will-change:auto !important}",
  // Ebene auf dem unskalierten Rahmen statt auf dem skalierten Papier
  rahmen:
    "#paper{will-change:auto !important}#script-frame{will-change:transform}",
  translatez:
    "#paper{will-change:auto !important;transform:scale(var(--view-zoom)) translateZ(0) !important}",
};
const only = process.env.STROM_SHARP_VARIANTS?.split(",");
const out = join(process.cwd(), process.env.STROM_SHARP_OUT ?? "perf-web-sharp");
mkdirSync(out, { recursive: true });

for (const scale of scales)
  for (const [name, css] of Object.entries(variants)) {
    if (only && !only.includes(name)) continue;
    test(`Web-Schärfe · Skala ${scale} · ${name}`, async ({ browser }) => {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        deviceScaleFactor: Number(scale),
      });
      const page = await ctx.newPage();
      await page.goto("./");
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
      // Neuladen (wiederhergestellter Arbeitsbereich), wieder mit derselben Ebene
      await page.reload();
      await expect(page.locator("#status")).toHaveText(/Lokal/, {
        timeout: 60000,
      });
      if (css) await page.addStyleTag({ content: css });
      await runSequence(page, scale, name, "neugeladen", out);
      await ctx.close();
    });
  }
