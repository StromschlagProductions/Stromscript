import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { browseToAuthorParagraph } from "./author-scroll";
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
  const records: any[] = [];
  const measure = () =>
    page.evaluate(() => {
      const main = document.querySelector<HTMLElement>("main"), box = main?.getBoundingClientRect();
      const left = Math.max(0, box ? box.left + main!.clientLeft : 0),
        top = Math.max(0, box ? box.top + main!.clientTop : 0),
        right = Math.min(innerWidth, box ? box.left + main!.clientLeft + main!.clientWidth : innerWidth),
        bottom = Math.min(innerHeight, box ? box.top + main!.clientTop + main!.clientHeight : innerHeight);
      return ([...document.querySelectorAll(".tiptap p")].slice(0, 6) as HTMLElement[]).map(
        (p) => {
          const r = p.getBoundingClientRect();
          const x = Math.max(left, r.left), y = Math.max(top, r.top),
            width = Math.max(0, Math.min(right, r.right) - x), height = Math.max(0, Math.min(bottom, r.bottom) - y);
          return {
            // Logical positions exclude intentional viewport scrolling. The
            // sampled rectangle is strictly its intersection with the editor,
            // never toolbar/sidebar pixels from a clipped-away paragraph.
            rx: +(r.left + (main?.scrollLeft ?? 0)).toFixed(2),
            ry: +(r.top + (main?.scrollTop ?? 0)).toFixed(2),
            x, y, width, height, visible: width > 1 && height > 1,
            clipped: x !== r.left || y !== r.top || width !== r.width || height !== r.height,
          };
        },
      );
    });
  async function shot(label: string) {
    const rects = await measure();
    // Observe original black glyphs, not red spellcheck decoration below them.
    const glyphs = await page.evaluate(() => {
      const main=document.querySelector('main')!.getBoundingClientRect();
      return [...document.querySelectorAll('.tiptap p')].slice(0,6).map(p=>{
        const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
        while(walker.nextNode()){
          const node=walker.currentNode, parent=node.parentElement;
          if(!parent||parent.closest('[contenteditable="false"],[aria-hidden="true"]')||getComputedStyle(parent).color!=='rgb(0, 0, 0)')continue;
          for(const match of (node.textContent??'').matchAll(/[A-ZÄÖÜa-zäöüß]{3,}/g)){
            const range=document.createRange();range.setStart(node,match.index!);range.setEnd(node,match.index!+3);
            const r=range.getBoundingClientRect();
            if(r.left>=Math.max(0,main.left)+1&&r.right<=Math.min(innerWidth,main.right)-1&&r.top>=main.top+1&&r.bottom<=Math.min(innerHeight,main.bottom)-1)
              return {text:match[0].slice(0,3),x:r.x,y:r.y,width:r.width,height:r.height*.65};
          }
        }return null;
      });
    });
    const png = await page.screenshot({ type: "png", caret: "initial", animations: "allow" });
    writeFileSync(join(out, `${scale}-${name}-${tag}-${label}.png`), png);
    const res = await page.evaluate(
      async ([b64, rs, gs]: any) => {
        // Decode the already captured bytes locally. Fetching a data: URL is
        // governed by connect-src and is correctly blocked by native CSP.
        const bytes = Uint8Array.from(atob(b64), character => character.charCodeAt(0));
        const blob = new Blob([bytes], { type: "image/png" });
        const bmp = await createImageBitmap(blob);
        const c = new OffscreenCanvas(bmp.width, bmp.height);
        const g = c.getContext("2d")!;
        g.drawImage(bmp, 0, 0);
        const k = bmp.width / innerWidth;
        // ASCII excerpt from the first actually visible region.
        const r1 = rs.find((r: any) => r.visible) ?? { x: 0, y: 0 };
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
          if (!r.visible) return `0.0/0.00/-1,-1@${r.rx},${r.ry}`;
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
          glyphBands: gs.map((r:any)=>{
            if(!r)return null;
            const x=Math.floor(r.x*k),y=Math.floor(r.y*k),w=Math.max(2,Math.floor(r.width*k)),h=Math.max(2,Math.floor(r.height*k));
            const d=g.getImageData(x,y,w,h).data;let chroma=0,ink=0;
            for(let i=0;i<d.length;i+=4){chroma+=Math.abs(d[i]-d[i+2]);if(Math.max(d[i],d[i+1],d[i+2])<180)ink++;}
            return {...r,chroma:chroma/(w*h),ink};
          }),
          regions: rs.map((r: any) => ({ visible: r.visible, clipped: r.clipped, x: r.x, y: r.y, width: r.width, height: r.height })),
          ascii: rows.join("\n"),
          dpr: devicePixelRatio,
          iw: innerWidth,
          zoom: getComputedStyle(document.documentElement).getPropertyValue(
            "--view-zoom",
          ),
          wc: getComputedStyle(document.querySelector("#paper")!).willChange,
          transform: getComputedStyle(document.querySelector("#paper")!).transform,
          paperZoom: getComputedStyle(document.querySelector("#paper")!).zoom,
          textRendering: getComputedStyle(document.querySelector("#paper")!).textRendering,
          scriptFont: getComputedStyle(document.querySelector(".tiptap")!).font,
          paragraphs: rs.length,
          font: [...document.fonts]
            .filter((f) => f.status === "loaded")
            .map((f) => f.family)
            .join("|"),
        };
      },
      [png.toString("base64"), rects, glyphs],
    );
    records.push({ label, ...res });
    writeFileSync(join(out, `${scale}-${name}-${tag}-${label}.json`), JSON.stringify({ scale, variant:name, documentKind:tag, label, screenshot:`${scale}-${name}-${tag}-${label}.png`, ...res }, null, 2));
    if (process.env.STROM_SHARP_EXPECT_WC) expect(res.wc).toBe(process.env.STROM_SHARP_EXPECT_WC);
    console.log(
      `ZUSTAND skala=${scale} ${name} ${tag} ${label} dpr=${res.dpr} iw=${res.iw} zoom=${res.zoom} wc=${res.wc} edge=${res.edges.join(",")} regions=${JSON.stringify(res.regions)}`,
    );
    if (process.env.STROM_SHARP_ASCII)
      console.log(`ASCII ${scale} ${name} ${tag} ${label}\n${res.ascii}`);
    if (label === "0-start") console.log(`SCHRIFTEN ${res.font}`);
    // Keep the existing diagnostic criterion. This is not personal B08
    // acceptance; grayscale/colored text and viewport coverage remain limits.
    if (process.env.STROM_SHARP_ASSERT) {
      expect(res.regions.some((region: any) => region.visible), "No paragraph is in the script viewport; sharpness is unmeasured").toBe(true);
      if(process.env.STROM_SHARP_TABS){
        expect(res.glyphBands.some((g:any)=>g&&g.ink>3),'Actual visible original black glyphs must be measured independently of underlines').toBe(true);
        for(const glyph of res.glyphBands)if(glyph&&glyph.ink>3)expect(glyph.chroma,`Actual black glyph ${glyph.text} in ${label}`).toBeGreaterThanOrEqual(3);
      }
      res.edges.forEach((v: string, i: number) => {
        const [e, c] = v.split("/").map(Number);
        if (e > 2)
          expect(
            c,
            `Sichtbare Probe ${i + 1} im Zustand ${label} (${tag}) unterschreitet das bisherige Farbkriterium; manuelle B08-Abnahme offen`,
          ).toBeGreaterThanOrEqual(3);
      });
    }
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
        const main = document.querySelector<HTMLElement>("main")!;
        const viewport = main.getBoundingClientRect(), left = Math.max(0, viewport.left + main.clientLeft),
          top = Math.max(0, viewport.top + main.clientTop),
          right = Math.min(innerWidth, viewport.left + main.clientLeft + main.clientWidth),
          bottom = Math.min(innerHeight, viewport.top + main.clientTop + main.clientHeight);
        let b = r.getBoundingClientRect();
        const dx = b.left < left ? b.left - left - 2 : b.right > right ? b.right - right + 2 : 0;
        const dy = b.top < top ? b.top - top - 2 : b.bottom > bottom ? b.bottom - bottom + 2 : 0;
        main.scrollLeft += dx; main.scrollTop += dy;
        b = r.getBoundingClientRect();
        if (b.left < left - 1 || b.right > right + 1 || b.top < top - 1 || b.bottom > bottom + 1)
          throw Error("Synthetic word is outside the script viewport; no toolbar/sidebar click permitted");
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
  const original = process.env.STROM_SHARP_TABS ? await page.evaluate(() => JSON.stringify((document.querySelector('.tiptap') as any).editor.getJSON())) : undefined;
  if (process.env.STROM_SHARP_TABS) {
    await browseToAuthorParagraph(page, page.locator('.tiptap p').nth(5));
    await shot('0-before-first-click-bottom');
    await browseToAuthorParagraph(page, page.locator('.tiptap p').first());
    await shot('0-before-first-click-top');
    for (let p = 0; p < 6; p++) expect(records.some(r => r.label.startsWith('0-') && Number(r.edges[p].split('/')[0]) > 2), `Original paragraph ${p+1} must be visibly measured before the first glyph click`).toBe(true);
  }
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
  if (process.env.STROM_SHARP_TABS) {
    const index = await page.getByRole('tab', { selected:true }).evaluate((el: Element) => [...document.querySelectorAll('[role=tab]')].indexOf(el));
    await page.locator('#quick-new').click();
    await page.getByRole('tab').nth(index).click();
    await expect(page.locator('#paper')).toHaveAttribute('data-pagination','ready');
    await shot('6-returned-tab');
    await clickWord(1,3);
    await shot('7-click-after-tab');
    expect(await page.evaluate(() => JSON.stringify((document.querySelector('.tiptap') as any).editor.getJSON()))).toBe(original);
  }
  const ps = [0, 1, 2, 3, 4, 5].map((p) => {
    const e = Object.values(s).map((v) => v[p]);
    const ink = new Set(e.map((v: string) => v.split("/")[2].split("@")[0]));
    const pos = new Set(e.map((v: string) => v.split("@")[1]));
    return `A${p + 1}:${e.map((v: string) => v.split("@")[0].split("/").slice(0, 2).join("/")).join(">")} tinte=${[...ink].join(";")} pos=${pos.size}`;
  });
  console.log(`SCHAERFE skala=${scale} ${name} ${tag} ${ps.join(" ")}`);
  return records;
}

