import { test, expect } from "@playwright/test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchReal } from "./helpers/native-app";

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

async function runSequence(page: any, scale: string, name: string, tag: string) {
  const measure = () =>
    page.evaluate(() =>
      ([...document.querySelectorAll(".tiptap p")].slice(0, 6) as HTMLElement[]).map(
        (p) => {
          const r = p.getBoundingClientRect();
          return {
            x: Math.max(0, r.left),
            y: Math.max(0, r.top),
            width: Math.max(1, r.width),
            height: Math.max(1, r.height),
          };
        },
      ),
    );
  async function shot(label: string) {
    const rects = await measure();
    const png = await page.screenshot({ type: "png" });
    writeFileSync(join(out, `${scale}-${name}-${tag}-${label}.png`), png);
    const res = await page.evaluate(
      async ([b64, rs]: any) => {
        const blob = await (await fetch("data:image/png;base64," + b64)).blob();
        const bmp = await createImageBitmap(blob);
        const c = new OffscreenCanvas(bmp.width, bmp.height);
        const g = c.getContext("2d")!;
        g.drawImage(bmp, 0, 0);
        const k = bmp.width / innerWidth;
        // ASCII-Ausschnitt von Absatz 2 (linke obere Ecke) zur Sichtprüfung im Protokoll
        const r1 = rs[1];
        const ax = Math.floor(r1.x * k) + 2,
          ay = Math.floor(r1.y * k),
          aw = 56,
          ah = Math.ceil(14 * k);
        const ad = g.getImageData(ax, ay, aw, ah).data;
        const ramp = " .:-=+*#%@";
        const rows: string[] = [];
        for (let j = 0; j < ah; j++) {
          let row = "";
          for (let i = 0; i < aw; i++) {
            const o = (j * aw + i) * 4;
            const l = 0.3 * ad[o] + 0.59 * ad[o + 1] + 0.11 * ad[o + 2];
            row += ramp[Math.min(9, Math.floor((255 - l) / 25.6))];
          }
          rows.push(row);
        }
        const edges = rs.map((r: any) => {
          const x = Math.floor(r.x * k),
            y = Math.floor(r.y * k),
            w = Math.min(Math.max(2, Math.floor(r.width * k)), bmp.width - x),
            h = Math.min(Math.max(2, Math.floor(r.height * k)), bmp.height - y);
          const d = g.getImageData(x, y, w, h).data;
          let edge = 0,
            chroma = 0,
            n = 0;
          for (let i = 4; i < d.length; i += 4) {
            chroma += Math.abs(d[i] - d[i + 2]);
            if ((i / 4) % w) {
              const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
              const pl = 0.3 * d[i - 4] + 0.59 * d[i - 3] + 0.11 * d[i - 2];
              edge += Math.abs(l - pl);
            }
            n++;
          }
          return `${(edge / n).toFixed(1)}/${(chroma / n).toFixed(2)}`;
        });
        return {
          edges,
          ascii: rows.join("\n"),
          dpr: devicePixelRatio,
          iw: innerWidth,
          zoom: getComputedStyle(document.documentElement).getPropertyValue(
            "--view-zoom",
          ),
          wc: getComputedStyle(document.querySelector("#paper")!).willChange,
          font: [...document.fonts]
            .filter((f) => f.status === "loaded")
            .map((f) => f.family)
            .join("|"),
        };
      },
      [png.toString("base64"), rects],
    );
    console.log(
      `ZUSTAND skala=${scale} ${name} ${tag} ${label} dpr=${res.dpr} iw=${res.iw} zoom=${res.zoom} wc=${res.wc} edge=${res.edges.join(",")}`,
    );
    if (process.env.STROM_SHARP_ASCII)
      console.log(`ASCII ${scale} ${name} ${tag} ${label}\n${res.ascii}`);
    if (label === "0-start") console.log(`SCHRIFTEN ${res.font}`);
    // Abnahmeprüfung (Fehler B08): Überall dieselbe Glättung. Sichtbare Absätze (Kantenstärke > 2)
    // müssen Farbsäume der ClearType-Glättung zeigen, nicht nur dort, wo der Cursor war.
    if (process.env.STROM_SHARP_ASSERT)
      res.edges.forEach((v: string, i: number) => {
        const [e, c] = v.split("/").map(Number);
        if (e > 2)
          expect(
            c,
            `Absatz ${i + 1} im Zustand ${label} (${tag}) hat keine ClearType-Glättung (weiche Schrift)`,
          ).toBeGreaterThanOrEqual(3);
      });
    return res.edges as any;
  }
  const clickWord = async (p: number, w: number) => {
    const box = await page.evaluate(
      ([pi, wi]: number[]) => {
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
  await page.waitForTimeout(600);
  const s: Record<string, any[]> = {};
  s.start = await shot("0-start");
  await clickWord(1, 3);
  s.k2 = await shot("1-klick-absatz2");
  await clickWord(3, 5);
  s.k4 = await shot("2-klick-absatz4");
  await clickWord(5, 8);
  s.k6 = await shot("3-klick-absatz6");
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(500);
  s.links = await shot("4-pfeil-links");
  await clickWord(1, 3);
  s.zurueck = await shot("5-zurueck-absatz2");
  const ps = [0, 1, 2, 3, 4, 5].map((p) => {
    const e = Object.values(s).map((v) => v[p]);
    return `A${p + 1}:${e.join(">")}`;
  });
  console.log(`SCHAERFE skala=${scale} ${name} ${tag} ${ps.join(" ")}`);
}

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
        if (css) await page.addStyleTag({ content: css });
        await page.locator(".tiptap").click();
        await page.keyboard.press("Control+a");
        for (const l of lines) {
          await page.keyboard.insertText(l);
          await page.keyboard.press("Enter");
        }
        await runSequence(page, scale, name, "neu");
        // als Datei sichern, damit dasselbe Dokument anschließend importiert werden kann
        app.dialogs([file]);
        await page.keyboard.press("Control+s");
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
        await runSequence(page, scale, name, "import");
      } finally {
        await app.stop();
      }
    });
  }
