import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";
import { lines } from "./helpers/sharpness";

// B17: Welche Glättung ist im gebauten Tauri-Fenster bei 150 % tatsächlich wirksam?
// Gemessen werden berechneter Stil der Skriptfläche, Farbsäume (ClearType) je sichtbarem Absatz
// und – als Stellvertreter für einen Rechner mit Grafikkarte – derselbe Ablauf mit
// GPU-Rasterung über Software-GL. Nur synthetischer Text. Keine Produktänderung.
test.skip(!process.env.STROM_TAURI_EXE, "Nur mit echter Tauri-Anwendung");

const modes: Record<string, string> = {
  software: "",
  "gpu-raster":
    "--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --enable-gpu-rasterization",
};
const variants: Record<string, string> = {
  basis: "",
  "paper-weiss": "#paper{background:#fff !important}",
  "ohne-transform-ebene": "#paper{will-change:auto !important}",
};
const scale = process.env.STROM_B17_SCALE ?? "1.5";
const out = join(process.cwd(), "perf-b17");
mkdirSync(out, { recursive: true });
const onlyModes = process.env.STROM_B17_MODES?.split(",");
const onlyVars = process.env.STROM_B17_VARIANTS?.split(",");
let port = 9420;

for (const [mode, gpuArgs] of Object.entries(modes))
  for (const [name, css] of Object.entries(variants)) {
    if (onlyModes && !onlyModes.includes(mode)) continue;
    if (onlyVars && !onlyVars.includes(name)) continue;
    test(`B17 · ${mode} · ${name}`, async () => {
      const root = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-b17-"));
      const app = await launchReal(
        join(root, "a"),
        port++,
        `--force-device-scale-factor=${scale} ${gpuArgs}`.trim(),
      );
      try {
        const page = app.page;
        await expect(page.locator("#status")).toHaveText(/Lokal/, { timeout: 60000 });
        // Fenster größer machen, damit bei 150 % mehrere Absätze im Skriptbereich sichtbar sind
        let resized = "nein";
        try {
          const cdp = await page.context().newCDPSession(page);
          const { windowId } = await cdp.send("Browser.getWindowForTarget" as any);
          await cdp.send("Browser.setWindowBounds" as any, {
            windowId,
            bounds: { left: 0, top: 0, width: 1920, height: 1080, windowState: "normal" },
          });
          resized = "ja";
        } catch (e) {
          resized = "Fehler " + String(e).slice(0, 80);
        }
        await ensureDocument(page);
        if (css) await page.addStyleTag({ content: css });
        await page.locator(".tiptap").click();
        await page.keyboard.press("Control+a");
        for (const l of lines) {
          await page.keyboard.insertText(l);
          await page.keyboard.press("Enter");
        }
        await page.waitForTimeout(800);
        const info = await page.evaluate(() => {
          const cs = (sel: string) => {
            const e = document.querySelector<HTMLElement>(sel);
            if (!e) return null;
            const s = getComputedStyle(e);
            return `wc=${s.willChange} tf=${s.transform === "none" ? "none" : "ja"} bg=${s.backgroundColor} contain=${s.contain} opacity=${s.opacity}`;
          };
          let gl = "kein WebGL";
          try {
            const c = document.createElement("canvas");
            const g = c.getContext("webgl");
            const x = g?.getExtension("WEBGL_debug_renderer_info");
            if (g && x) gl = String(g.getParameter(x.UNMASKED_RENDERER_WEBGL));
          } catch {}
          const p = document.querySelector<HTMLElement>(".tiptap p");
          const f = p ? getComputedStyle(p) : null;
          return {
            dpr: devicePixelRatio,
            iw: innerWidth,
            ih: innerHeight,
            zoom: getComputedStyle(document.documentElement).getPropertyValue("--view-zoom"),
            paper: cs("#paper"),
            main: cs("main"),
            frame: cs("#script-frame"),
            p: f && `font=${f.fontFamily} size=${f.fontSize} wt=${f.fontWeight} smooth=${(f as any).webkitFontSmoothing} rendering=${f.textRendering} opacity=${f.opacity}`,
            gl,
          };
        });
        const png = await page.screenshot({ type: "png", caret: "initial", animations: "allow" });
        writeFileSync(join(out, `${mode}-${name}.png`), png);
        const res = await page.evaluate(
          async ([b64]: any) => {
            const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
            const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
            const c = new OffscreenCanvas(bmp.width, bmp.height);
            const g = c.getContext("2d")!;
            g.drawImage(bmp, 0, 0);
            const k = bmp.width / innerWidth;
            const main = document.querySelector<HTMLElement>("main")!.getBoundingClientRect();
            const ps = [...document.querySelectorAll(".tiptap p")].slice(0, 6) as HTMLElement[];
            return ps.map((p) => {
              const r = p.getBoundingClientRect();
              const x0 = Math.max(r.left, main.left), x1 = Math.min(r.right, main.right);
              const y0 = Math.max(r.top, main.top), y1 = Math.min(r.bottom, main.bottom);
              if (x1 - x0 < 5 || y1 - y0 < 5) return "unsichtbar";
              const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
              const d = g.getImageData(Math.round(x0 * k), Math.round(y0 * k), w, h).data;
              let n = 0, chroma = 0, ink = 0;
              for (let i = 0; i < d.length; i += 4) {
                const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
                if (lum < 235) {
                  n++;
                  chroma += Math.abs(d[i] - d[i + 2]);
                  ink += (255 - lum) / 255;
                }
              }
              return n ? `${(chroma / n).toFixed(1)}/${ink.toFixed(0)}/${n}` : "leer";
            });
          },
          [png.toString("base64")],
        );
        console.log(`B17W ${mode} ${name} fenster=${resized} info=${JSON.stringify(info)} absaetze(chroma/tinte/px)=${res.join(" ; ")}`);
      } finally {
        await app.stop();
      }
    });
  }
