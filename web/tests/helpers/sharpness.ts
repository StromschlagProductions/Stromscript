import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "@playwright/test";

export const lines = [
  "ERZÄHLER: Der Nebel liegt über dem Tal und niemand erklärt, warum.",
  "LOTTE: Das hat mir keiner erklärt, und ich frage nicht noch einmal.",
  "ERZÄHLER: Im Dorf brennt noch Licht, obwohl es längst nach Mitternacht ist.",
  "LOTTE: Wir sollten gehen, bevor jemand merkt, dass wir hier waren.",
  "ERZÄHLER: Die Tür knarrt. Draußen wartet der Wagen mit laufendem Motor.",
  "LOTTE: Fahr los. Und sag mir unterwegs, wer das alles erklärt hat.",
];

export async function runSequence(
  page: any,
  scale: string,
  name: string,
  tag: string,
  out: string,
) {
  const measure = () =>
    page.evaluate(() =>
      ([...document.querySelectorAll(".tiptap p")].slice(0, 6) as HTMLElement[]).map(
        (p) => {
          const r = p.getBoundingClientRect();
          return {
            rx: +r.left.toFixed(2),
            ry: +r.top.toFixed(2),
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
    const png = await page.screenshot({ type: "png", caret: "initial", animations: "allow" });
    writeFileSync(join(out, `${scale}-${name}-${tag}-${label}.png`), png);
    const res = await page.evaluate(
      async ([b64, rs]: any) => {
        // Decode the already captured bytes locally. Fetching a data: URL is
        // governed by connect-src and is correctly blocked by native CSP.
        const bytes = Uint8Array.from(atob(b64), character => character.charCodeAt(0));
        const blob = new Blob([bytes], { type: "image/png" });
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
          // erste Zeile/Spalte mit Tinte: verrät Verschiebungen um einzelne Pixel
          let r0 = -1,
            c0 = 1e9;
          for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) {
              const o = (j * w + i) * 4;
              if (0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2] < 140) {
                if (r0 < 0) r0 = j;
                if (i < c0) c0 = i;
              }
            }
          return `${(edge / n).toFixed(1)}/${(chroma / n).toFixed(2)}/${r0},${c0 === 1e9 ? -1 : c0}@${r.rx},${r.ry}`;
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
        const walker = document.createTreeWalker(para, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode())
          if (!(n.parentElement?.closest('[contenteditable="false"],[aria-hidden="true"]')))
            nodes.push(n as Text);
        const text = nodes.map(t => t.data).join("");
        const words = [...text.matchAll(/\S+/g)];
        const word = words[wi];
        if (!word) throw Error(`Synthetic paragraph ${pi} has no word ${wi}: ${text}`);
        let from = word.index!, to = from + Math.min(3, word[0].length);
        const r = document.createRange();
        let offset = 0, started = false;
        for (const t of nodes) {
          if (!started && from <= offset + t.length) {
            r.setStart(t, from - offset); started = true;
          }
          if (started && to <= offset + t.length) { r.setEnd(t, to - offset); break; }
          offset += t.length;
        }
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
    const ink = new Set(e.map((v: string) => v.split("/")[2].split("@")[0]));
    const pos = new Set(e.map((v: string) => v.split("@")[1]));
    return `A${p + 1}:${e.map((v: string) => v.split("@")[0].split("/").slice(0, 2).join("/")).join(">")} tinte=${[...ink].join(";")} pos=${pos.size}`;
  });
  console.log(`SCHAERFE skala=${scale} ${name} ${tag} ${ps.join(" ")}`);
}

