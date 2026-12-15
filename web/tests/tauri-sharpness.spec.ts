import { test, expect } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";

// Schärfe-Prüfung (B08): Schrift im echten Tauri-Fenster vor und nach Cursorwechseln.
// Nur synthetischer Text. Ergebnisse: perf-sharp/<skala>-<variante>.json und .png-Standbilder.
test.skip(!process.env.STROM_TAURI_EXE, "Nur mit echter Tauri-Anwendung");

const scales = (process.env.STROM_SHARP_SCALES ?? "1,1.25,1.5").split(",");
const variants: Record<string, string> = {
  basis: "",
  "ohne-will-change": "#paper{will-change:auto !important}",
  "ohne-will-change-contain":
    "#paper{will-change:auto !important}:is(.tiptap,.script-measure) p{contain:none !important}",
  "zoom-statt-transform":
    "#paper{transform:none !important;will-change:auto !important;zoom:var(--view-zoom) !important}",
};
const only = process.env.STROM_SHARP_VARIANTS?.split(",");
const out = join(process.cwd(), process.env.STROM_SHARP_OUT ?? "perf-sharp");
mkdirSync(out, { recursive: true });
const lines = [
  "ERZÄHLER: Der Nebel liegt über dem Tal und niemand erklärt, warum.",
  "LOTTE: Das hat mir keiner erklärt, und ich frage nicht noch einmal.",
  "ERZÄHLER: Im Dorf brennt noch Licht, obwohl es längst nach Mitternacht ist.",
  "LOTTE: Wir sollten gehen, bevor jemand merkt, dass wir hier waren.",
  "ERZÄHLER: Die Tür knarrt. Draußen wartet der Wagen mit laufendem Motor.",
  "LOTTE: Fahr los. Und sag mir unterwegs, wer das alles erklärt hat.",
];

for (const scale of scales)
  for (const [name, css] of Object.entries(variants)) {
    if (only && !only.includes(name)) continue;
    test(`Schärfe · Skala ${scale} · ${name}`, async () => {
      const work = mkdtempSync(
        join(process.env.RUNNER_TEMP ?? tmpdir(), "strom-sharp-"),
      );
      const app = await launchReal(
        work,
        9340 + Math.floor(Math.random() * 400),
        `--force-device-scale-factor=${scale}`,
      );
      try {
        const page = app.page;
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
        await page.waitForTimeout(600);
        const measure = () =>
          page.evaluate(async () => {
            const paras = [...document.querySelectorAll(".tiptap p")].slice(
              0,
              6,
            ) as HTMLElement[];
            const dpr = devicePixelRatio;
            return paras.map((p) => {
              const r = p.getBoundingClientRect();
              return {
                x: Math.max(0, r.left),
                y: Math.max(0, r.top),
                width: Math.max(1, r.width),
                height: Math.max(1, r.height),
                dpr,
              };
            });
          });
        // Ein Standbild des sichtbaren Bereichs, ausgewertet im Browser (Kanten-Energie, dunkle Kerne).
        async function shot(label: string) {
          const rects = await measure();
          const png = await page.screenshot({ type: "png" });
          writeFileSync(join(out, `${scale}-${name}-${label}.png`), png);
          const info = await page.evaluate(() => ({
            sy: Math.round(
              (document.querySelector("#paper")!.parentElement as HTMLElement)
                .scrollTop * 100,
            ) / 100,
            y0: +document.querySelector(".tiptap p")!.getBoundingClientRect().y.toFixed(2),
            iw: innerWidth,
            sw: screen.width,
          }));
          const metrics = await page.evaluate(
            async ([b64, rs]) => {
              const blob = await (
                await fetch("data:image/png;base64," + b64)
              ).blob();
              const bmp = await createImageBitmap(blob);
              const c = new OffscreenCanvas(bmp.width, bmp.height);
              const g = c.getContext("2d")!;
              g.drawImage(bmp, 0, 0);
              const k = bmp.width / innerWidth;
              return (rs as any[]).map((r) => {
                const x = Math.floor(r.x * k),
                  y = Math.floor(r.y * k),
                  w = Math.max(2, Math.floor(r.width * k)),
                  h = Math.max(2, Math.floor(r.height * k));
                const d = g.getImageData(
                  x,
                  y,
                  Math.min(w, bmp.width - x),
                  Math.min(h, bmp.height - y),
                ).data;
                let edge = 0,
                  dark = 0,
                  n = 0,
                  sum = 0;
                const W = Math.min(w, bmp.width - x);
                for (let i = 0; i < d.length; i += 4) {
                  const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
                  sum = (sum * 31 + lum) % 1e9; // Prüfsumme der Pixel
                  if (lum < 80) dark++;
                  if (i >= 4 && (i / 4) % W) {
                    const pl =
                      0.3 * d[i - 4] + 0.59 * d[i - 3] + 0.11 * d[i - 2];
                    edge += Math.abs(lum - pl);
                  }
                  n++;
                }
                return {
                  edge: +(edge / n).toFixed(3),
                  dark: +(dark / n).toFixed(4),
                  hash: Math.round(sum),
                };
              });
            },
            [png.toString("base64"), rects] as const,
          );
          console.log(
            `ZUSTAND skala=${scale} ${name} ${label} y0=${info.y0} iw=${info.iw} sw=${info.sw} edge=` +
              metrics.map((m: any) => m.edge).join(","),
          );
          return metrics;
        }
        const states: Record<string, any> = {};
        states.start = await shot("0-start");
        const clickWord = async (p: number, w: number) => {
          const box = await page.evaluate(
            ([pi, wi]) => {
              const para = document.querySelectorAll(".tiptap p")[pi];
              const t = para.firstChild as Text;
              const words = t.data.split(" ");
              let off = 0;
              for (let i = 0; i < wi; i++) off += words[i].length + 1;
              const r = document.createRange();
              r.setStart(t, off);
              r.setEnd(t, off + Math.min(3, words[wi].length));
              const b = r.getBoundingClientRect();
              return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
            },
            [p, w],
          );
          await page.mouse.click(box.x, box.y);
          await page.waitForTimeout(500);
        };
        await clickWord(1, 3);
        states.klick_absatz2 = await shot("1-klick-absatz2");
        await clickWord(3, 5);
        states.klick_absatz4 = await shot("2-klick-absatz4");
        await clickWord(5, 8);
        states.klick_absatz6 = await shot("3-klick-absatz6");
        for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowLeft");
        await page.waitForTimeout(500);
        states.pfeil_links = await shot("4-pfeil-links");
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("ArrowUp");
        await page.waitForTimeout(500);
        states.pfeil_hoch = await shot("5-pfeil-hoch");
        await clickWord(1, 3);
        states.zurueck_absatz2 = await shot("6-zurueck-absatz2");
        const rects = await measure();
        // Auswertung je Absatz: Streuung der Kantenstärke über alle Zustände, Zustand mit Cursor im Absatz
        const names = Object.keys(states);
        const summary = rects.map((_, p) => {
          const e = names.map((n) => states[n][p].edge);
          const h = new Set(names.map((n) => states[n][p].hash)).size;
          return {
            absatz: p + 1,
            edgeMin: Math.min(...e),
            edgeMax: Math.max(...e),
            abweichungProzent: +(
              ((Math.max(...e) - Math.min(...e)) / Math.max(...e)) *
              100
            ).toFixed(2),
            verschiedenePixelstaende: h,
          };
        });
        const result = { scale, variante: name, dpr: rects[0]?.dpr, summary, states };
        writeFileSync(
          join(out, `${scale}-${name}.json`),
          JSON.stringify(result, null, 1),
        );
        console.log(
          `SCHAERFE skala=${scale} variante=${name} dpr=${result.dpr} ` +
            summary
              .map(
                (s) =>
                  `A${s.absatz}:${s.abweichungProzent}%/${s.verschiedenePixelstaende}`,
              )
              .join(" "),
        );
      } finally {
        await app.stop();
      }
    });
  }
