import { test } from "@playwright/test";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

// B17: Strichstärke derselben Schriftdatei (Courier Prime Regular 3.018) in GDI/GDI+ und Chromium.
// Gemessen werden Tintenmenge einer Textprobe und Stammbreite (16 große I) bei 24 px Schriftgrad.
// Nur synthetischer Text. Kein Ersatz für den Fade-In-Vergleich am Anwenderrechner.
const FONT = process.env.B17_FONT!;
const GDI_DIR = process.env.B17_GDI_DIR!;
const EDGE = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const SAMPLES: Record<string, string> = {
  text: "Hamburgefonstiv Hamburgefonstiv",
  stems: "I".repeat(16),
};

async function measure(page: any, b64: string, kind: string) {
  return page.evaluate(
    async ([data, k]: string[]) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let ink = 0,
        chroma = 0,
        top = 1e9,
        bottom = -1,
        left = 1e9,
        right = -1;
      const rowInk: number[] = new Array(c.height).fill(0);
      for (let y = 0; y < c.height; y++)
        for (let x = 0; x < c.width; x++) {
          const o = (y * c.width + x) * 4;
          const lum = 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2];
          const dark = (255 - lum) / 255;
          if (dark > 0.02) {
            ink += dark;
            rowInk[y] += dark;
            chroma += Math.abs(d[o] - d[o + 2]);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
            left = Math.min(left, x);
            right = Math.max(right, x);
          }
        }
      const mid = Math.round((top + bottom) / 2);
      // Stammbreite: Tinte der mittleren Pixelzeile (nur Stämme) geteilt durch 16 Zeichen
      const stem = k === "stems" ? +(rowInk[mid] / 16).toFixed(3) : null;
      const maxRow = Math.max(...rowInk);
      return {
        ink: +ink.toFixed(1),
        stem,
        chroma: +(chroma / Math.max(1, ink)).toFixed(2),
        height: bottom - top + 1,
        width: right - left + 1,
        maxRow: +maxRow.toFixed(2),
      };
    },
    [b64, kind],
  );
}

test("B17 Schriftzeichnung: GDI/GDI+ gegen Chromium", async () => {
  const results: string[] = [];
  const fontB64 = readFileSync(FONT).toString("base64");
  const exe = EDGE.find((p) => existsSync(p))!;
  async function withEdge(scale: number, fn: (page: any) => Promise<void>, extra: string[] = []) {
    const port = 9600 + Math.floor(Math.random() * 300);
    const child = spawn(
      exe,
      [
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${mkdtempSync(join(tmpdir(), "edge-"))}`,
        `--force-device-scale-factor=${scale}`,
        "--window-size=900,500",
        ...extra,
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
      await fn(page);
      await browser!.close().catch(() => undefined);
    } finally {
      child.kill();
    }
  }
  // 1. GDI/GDI+ (Bilder aus PowerShell), gemessen in einer beliebigen Seite
  await withEdge(1, async (page) => {
    await page.setContent("<body></body>");
    for (const f of readdirSync(GDI_DIR).filter((n) => n.endsWith(".png"))) {
      const kind = f.includes("stems") ? "stems" : "text";
      const m = await measure(
        page,
        readFileSync(join(GDI_DIR, f)).toString("base64"),
        kind,
      );
      results.push(`B17 ${f.replace(".png", "")} ${JSON.stringify(m)}`);
    }
  });
  // 2. Chromium (Edge): gleiche Datei, 24 px Schriftgrad auf drei Wegen
  const css = (extra: string, size: string) => `
    @font-face{font-family:"CP";src:url(data:font/ttf;base64,${fontB64})}
    body{margin:0;background:#fff;color:#000}
    .s{font:${size}/36px "CP";padding:8px 4px;width:560px;height:60px;box-sizing:border-box;white-space:nowrap;${extra}}`;
  const variants: [string, number, string, string][] = [
    ["chromium-24px-dpr1", 1, "24px", ""],
    ["chromium-16px-dpr1.5", 1.5, "16px", ""],
    ["chromium-16px-scale1.5-dpr1", 1, "16px", "transform:scale(1.5);transform-origin:0 0;"],
    ["chromium-16px-scale1.5-willchange-dpr1", 1, "16px", "transform:scale(1.5);transform-origin:0 0;will-change:transform;"],
  ];
  const flagged: [string, number, string, string][] = [
    ["chromium-ohne-subpixelpositionierung-24px-dpr1", 1, "24px", ""],
    ["chromium-ohne-subpixelpositionierung-16px-dpr1.5", 1.5, "16px", ""],
    ["chromium-ohne-subpixelpositionierung-16px-scale1.5", 1, "16px", "transform:scale(1.5);transform-origin:0 0;"],
  ];
  for (const [name, scale, size, extra] of [...variants, ...flagged])
    await withEdge(scale, async (page) => {
      await page.setContent(
        `<style>${css(extra, size)}</style><div id="w" style="width:900px;height:200px;overflow:hidden"><div class="s" id="text">${SAMPLES.text}</div></div><div id="w2" style="width:900px;height:200px;overflow:hidden"><div class="s" id="stems">${SAMPLES.stems}</div></div>`,
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      for (const kind of ["text", "stems"]) {
        const png = await page.locator(`#w${kind === "stems" ? "2" : ""}`).screenshot({ type: "png" });
        const m = await measure(page, png.toString("base64"), kind);
        results.push(`B17 ${name}-${kind} ${JSON.stringify(m)}`);
      }
    }, name.includes("ohne-subpixel") ? ["--disable-font-subpixel-positioning"] : []);
  console.log(results.join("\n"));
});
