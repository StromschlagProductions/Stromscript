import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { type Document } from "./model";
import { analyze, text } from "./production";
export type Profile = "classic" | "compact" | "hybrid";
export const profiles = {
  classic: "CALVARIA Classic",
  compact: "KADAITCHA Compact",
  hybrid: "Hybrid",
};
export interface Placement {
  page: number;
  x: number;
  y: number;
  text: string;
  font: string;
  size: number;
  underline?: boolean;
}
export async function output(
  d: Document,
  profile: Profile,
  headingFont?: ArrayBuffer,
  highlight?: string,
) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle("STROMSCRIPT – Hörspiel");
  const fonts: Record<string, PDFFont> = {};
  for (const [key, file] of Object.entries({
    regular: "Regular",
    bold: "Bold",
    italic: "Italic",
    bolditalic: "BoldItalic",
  })) {
    const r = await fetch(
      `${import.meta.env.BASE_URL}fonts/CourierPrime-${file}.ttf`,
    );
    if (!r.ok) throw Error("Schrift konnte nicht geladen werden.");
    fonts[key] = await pdf.embedFont(await r.arrayBuffer(), { subset: true });
  }
  fonts.heading =
    profile === "hybrid" && headingFont
      ? await pdf.embedFont(headingFont, { subset: true })
      : await pdf.embedFont(StandardFonts.HelveticaBold);
  const mm = 72 / 25.4,
    W = 210 * mm,
    H = 297 * mm,
    left = 29.9 * mm,
    right = W - 29.9 * mm,
    top = 24.8 * mm,
    bottom = H - 22.6 * mm;
  const a = analyze(d),
    placements: Placement[] = [];
  let page = 0,
    y = top,
    active = "";
  const push = (
    x: number,
    t: string,
    font = "regular",
    size = 12,
    underline = false,
  ) => placements.push({ page, x, y, text: t, font, size, underline });
  function lines(
    parts: { text: string; font: string }[],
    width: number,
    size = 12,
  ) {
    const result: { text: string; font: string; width: number }[][] = [[]];
    let used = 0;
    for (const part of parts) {
      for (const token of part.text
        .split(/(\u2028|\n|[^\S\n\u2028]+|[^\s\u2028]+)/u)
        .filter(Boolean)) {
        if (token === "\u2028" || token === "\n") {
          result.push([]);
          used = 0;
          continue;
        }
        for (const chunk of [token]) {
          const w = fonts[part.font].widthOfTextAtSize(chunk, size);
          if (used + w > width && used > 0) {
            result.push([]);
            used = 0;
          }
          if (w <= width) {
            if (!used && !chunk.trim()) continue;
            result.at(-1)!.push({ text: chunk, font: part.font, width: w });
            used += w;
          } else
            for (const c of chunk) {
              const cw = fonts[part.font].widthOfTextAtSize(c, size);
              if (used + cw > width) {
                result.push([]);
                used = 0;
              }
              result.at(-1)!.push({ text: c, font: part.font, width: cw });
              used += cw;
            }
        }
      }
    }
    return result;
  }
  const prepared = d.blocks.map((b, i) => {
    if (b.kind === 0) active = "";
    if (b.kind === 2) active = b.role ?? "";
    const boldRole = !!highlight && active === highlight;
    const l =
      b.kind === 2
        ? profile === "compact"
          ? 0
          : 63.5
        : b.kind === 3
          ? profile === "compact"
            ? 20
            : 33
          : b.kind === 4
            ? profile === "compact"
              ? 20
              : 50
            : 0;
    const r =
      b.kind === 3
        ? profile === "compact"
          ? 0
          : 25.4
        : b.kind === 4
          ? profile === "compact"
            ? 20
            : 30
          : 0;
    const size = 12;
    const parts = b.runs.map((run) => ({
      text: [0, 2].includes(b.kind) ? run[0].toLocaleUpperCase("de") : run[0],
      font:
        profile === "hybrid" && b.kind === 0
          ? "heading"
          : (run[1] ||
            b.kind === 0 ||
            (profile === "compact" && b.kind === 2) ||
            boldRole
              ? "bold"
              : "") + (run[2] || b.kind === 4 ? "italic" : "") || "regular",
    }));
    const content = lines(parts, right - left - (l + r) * mm, size);
    if (!content.length) content.push([]);
    const cast =
      b.kind === 0 && a.cast[i].length
        ? lines(
            [{ text: a.cast[i].join(", "), font: "regular" }],
            right - left,
            9,
          )
        : [];
    const space =
      (b.kind === 0 ? 2 : [1, 2, 5, 6, 7].includes(b.kind) ? 1 : 0) * 12 * 1.15;
    return {
      b,
      i,
      l,
      size,
      content,
      cast,
      space,
      height: space + content.length * 12 + cast.length * 12,
    };
  });
  for (let k = 0; k < prepared.length; k++) {
    const p = prepared[k];
    let keep = p.height;
    if ([0, 2, 4].includes(p.b.kind)) {
      for (let j = k + 1; j < prepared.length; j++) {
        const q = prepared[j];
        keep += q.space + ([2, 4].includes(q.b.kind) ? q.height - q.space : 12);
        if (![2, 4].includes(q.b.kind)) break;
      }
    }
    if (y + Math.min(keep, bottom - top) > bottom && y > top) {
      page++;
      y = top;
    }
    y += p.space;
    let first = true;
    for (const line of p.content) {
      if (y + 12 > bottom) {
        page++;
        y = top;
      }
      if (first) {
        if (p.b.kind === 0) push(left - 12 * mm, String(a.sceneNumber[p.i]));
        if (a.takeNumber[p.i])
          push(
            profile === "compact" ? left - 12 * mm : right + 3 * mm,
            String(a.takeNumber[p.i]),
          );
        first = false;
      }
      let x = left + p.l * mm;
      for (const span of line) {
        push(x, span.text, span.font, p.size, p.b.kind === 0);
        x += span.width;
      }
      y += 12;
    }
    for (const line of p.cast) {
      if (y + 12 > bottom) {
        page++;
        y = top;
      }
      let x = left;
      for (const span of line) {
        push(x, span.text, span.font, 9);
        x += span.width;
      }
      y += 12;
    }
  }
  const pageCount = page + 1;
  for (let n = 0; n < pageCount; n++) {
    placements.push({
      page: n,
      x: right - 20,
      y: 12 * mm,
      text: `${n + 1}.`,
      font: "regular",
      size: 12,
    });
    pdf.addPage([W, H]);
  }
  for (const p of placements) {
    const sheet = pdf.getPage(p.page);
    sheet.drawText(p.text, {
      x: p.x,
      y: H - p.y - p.size,
      font: fonts[p.font],
      size: p.size,
      color: rgb(0, 0, 0),
    });
    if (p.underline)
      sheet.drawLine({
        start: { x: p.x, y: H - p.y - p.size - 1 },
        end: {
          x: p.x + fonts[p.font].widthOfTextAtSize(p.text, p.size),
          y: H - p.y - p.size - 1,
        },
        thickness: 0.5,
      });
  }
  return { bytes: await pdf.save(), placements, pageCount };
}
