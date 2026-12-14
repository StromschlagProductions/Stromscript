import { PDFDocument, StandardFonts, type PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { type Document } from "./model";
import studio from "../../shared/studio.json" with { type: "json" };
import { formattedText } from "./workflow";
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
  color?: string;
}
export async function output(
  d: Document,
  profile: Profile,
  headingFont?: ArrayBuffer,
  highlight?: string,
  options: {
    cast?: boolean;
    takePosition?: string;
    colors?: Record<string, string>;
    cover?: boolean;
  } = {},
) {
  if (profile === "compact") {
    if (!headingFont)
      throw Error(
        "KADAITCHA benötigt die lokal importierte Bohemian Typewriter.",
      );
    const f = (fontkit as any).create(new Uint8Array(headingFont));
    if (
      !/bohemian\s*typewriter/i.test(`${f.familyName} ${f.fullName}`) ||
      ![..."ÄÖÜäöüß"].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))
    )
      throw Error("Bohemian Typewriter mit deutschen Umlauten erforderlich.");
  }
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
    (profile === "hybrid" || profile === "compact") && headingFont
      ? await pdf.embedFont(headingFont, { subset: true })
      : profile === "compact"
        ? fonts.regular
        : fonts.bold;
  const layout =
    studio.profiles[profile === "compact" ? 1 : profile === "hybrid" ? 2 : 0];
  const mm = 72 / 25.4,
    W = 210 * mm,
    H = 297 * mm,
    left = layout.left * mm,
    right = W - layout.right * mm,
    top = layout.top * mm,
    bottom = H - layout.bottom * mm;
  const a = analyze(d),
    placements: Placement[] = [];
  let page = 0,
    y = top,
    active = "",
    roleName = "",
    currentColor = "#000000";
  const push = (
    x: number,
    t: string,
    font = "regular",
    size = 12,
    underline = false,
  ) =>
    placements.push({
      page,
      x,
      y,
      text: t,
      font,
      size,
      underline,
      color: currentColor,
    });
  function lines(
    parts: { text: string; font: string; underline?: boolean }[],
    width: number,
    size = 12,
  ) {
    const result: {
      text: string;
      font: string;
      width: number;
      underline?: boolean;
    }[][] = [[]];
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
            result
              .at(-1)!
              .push({
                text: chunk,
                font: part.font,
                width: w,
                underline: part.underline,
              });
            used += w;
          } else
            for (const c of chunk) {
              const cw = fonts[part.font].widthOfTextAtSize(c, size);
              if (used + cw > width) {
                result.push([]);
                used = 0;
              }
              result
                .at(-1)!
                .push({
                  text: c,
                  font: part.font,
                  width: cw,
                  underline: part.underline,
                });
              used += cw;
            }
        }
      }
    }
    return result;
  }
  const castBoxes: {
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }[] = [];
  const prepared = d.blocks.map((b, i) => {
    if (b.kind === 0) active = "";
    if (b.kind === 2) active = b.role ?? "";
    const boldRole = !!highlight && highlight.split("\n").includes(active);
    const l =
      b.kind === 2
        ? layout.role
        : b.kind === 3
          ? layout.dialogLeft
          : b.kind === 4
            ? layout.directionLeft
            : 0;
    const r =
      b.kind === 3
        ? layout.dialogRight
        : b.kind === 4
          ? layout.directionRight
          : 0;
    const size =
      b.kind === 0 && (profile === "compact" || profile === "hybrid") ? 14 : 12;
    const parts: { text: string; font: string; underline?: boolean }[] =
      b.runs.map((run) => ({
        underline: !!run[3],
        text: [0, 2].includes(b.kind) ? run[0].toLocaleUpperCase("de") : run[0],
        font:
          (profile === "hybrid" || profile === "compact") && b.kind === 0
            ? "heading"
            : (run[1] ||
              (b.kind === 0 && profile !== "compact") ||
              (profile === "compact" && b.kind === 2) ||
              boldRole
                ? "bold"
                : "") + (run[2] || b.kind === 4 ? "italic" : "") || "regular",
      }));
    if ([4, 5, 6, 7].includes(b.kind)) {
      const original = parts.map((r) => r.text).join("");
      const formatted = formattedText(b.kind, original);
      if (formatted !== original) {
        if (b.kind === 4) {
          if (!original.startsWith("("))
            parts.unshift({ text: "(", font: "italic" });
          if (!original.endsWith(")"))
            parts.push({ text: ")", font: "italic" });
        } else if (
          !new RegExp(
            `^${({ 5: "Atmo:", 6: "SFX:", 7: "Musik:" } as Record<number, string>)[b.kind]}`,
            "i",
          ).test(original)
        )
          parts.unshift({
            text: (
              { 5: "Atmo: ", 6: "SFX: ", 7: "Musik: " } as Record<
                number,
                string
              >
            )[b.kind],
            font: "regular",
          });
      }
    }
    const content = lines(parts, right - left - (l + r) * mm, size);
    if (!content.length) content.push([]);
    const cast =
      b.kind === 0 && a.cast[i].length && options.cast !== false
        ? lines(
            [{ text: a.cast[i].join(", "), font: "regular" }],
            right - left - 12,
            12,
          )
        : [];
    const space =
      i === 0
        ? 0
        : (b.kind === 0 ? 2 : [1, 2, 5, 6, 7, 10].includes(b.kind) ? 1 : 0) *
          12 *
          1.15;
    return {
      b,
      i,
      l,
      size,
      content,
      cast,
      space,
      height:
        space + content.length * 12 + (cast.length ? cast.length * 12 + 25 : 0),
    };
  });
  for (let k = 0; k < prepared.length; k++) {
    const p = prepared[k];
    currentColor =
      options.colors?.[p.b.kind] ?? studio.elementColors[p.b.kind] ?? "#000000";
    if (p.b.kind === 0) roleName = "";
    if (p.b.kind === 2) roleName = text(p.b).toLocaleUpperCase("de");
    if (profile === "compact" && p.b.kind === 0 && k > 0) {
      page++;
      y = top;
    }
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
        if (p.b.kind === 3 && !first) {
          const old = y;
          y = bottom + 2;
          push(right - 60, "(MEHR)", "regular", 10);
          y = old;
        }
        page++;
        y = top;
        if (p.b.kind === 3 && !first) {
          push(left + p.l * mm, roleName + " (FORTS.)", "regular", 10);
          y += 12;
        }
      }
      if (first) {
        if (p.b.kind === 0) push(left - 12 * mm, String(a.sceneNumber[p.i]));
        if (a.takeNumber[p.i]) {
          const position = options.takePosition ?? layout.takePosition;
          if (position === "left" || position === "both")
            push(left - 12 * mm, String(a.takeNumber[p.i]));
          if (position === "right" || position === "both")
            push(right + 3 * mm, String(a.takeNumber[p.i]));
        }
        first = false;
      }
      let x = left + p.l * mm;
      for (const span of line) {
        push(
          x,
          span.text,
          span.font,
          p.size,
          p.b.kind === 0 || !!span.underline,
        );
        x += span.width;
      }
      y += 12;
    }
    if (p.cast.length) {
      const boxTop = y + 6,
        boxHeight = p.cast.length * 12 + 11;
      castBoxes.push({
        page,
        x: left,
        y: boxTop,
        width: right - left,
        height: boxHeight,
      });
      const oldColor = currentColor;
      currentColor = "#244B9B";
      y = boxTop - 4;
      push(left + 9, "BESETZUNG", "regular", 8);
      y = boxTop + 6;
      for (const line of p.cast) {
        let x = left + 6;
        for (const span of line) {
          push(x, span.text, span.font, 12);
          x += span.width;
        }
        y += 12;
      }
      y = boxTop + boxHeight + 8;
      currentColor = oldColor;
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
  const cover = d.project?.cover;
  const includeCover = !!cover?.enabled && options.cover !== false;
  if (includeCover) {
    const sheet = pdf.insertPage(0, [W, H]);
    for (const item of cover!.items) {
      if (item.type === "image" && item.src) {
        const img = item.src.startsWith("data:image/png;")
          ? await pdf.embedPng(item.src)
          : await pdf.embedJpg(item.src);
        const scale = Math.min(
          (item.width * mm) / img.width,
          (item.height * mm) / img.height,
        );
        sheet.drawImage(img, {
          x: item.x * mm + (item.width * mm - img.width * scale) / 2,
          y:
            H -
            item.y * mm -
            item.height * mm +
            (item.height * mm - img.height * scale) / 2,
          width: img.width * scale,
          height: img.height * scale,
        });
      } else if (item.type === "text") {
        const font =
          item.font === "Helvetica"
            ? await pdf.embedFont(StandardFonts.Helvetica)
            : item.font === "Times Roman"
              ? await pdf.embedFont(StandardFonts.TimesRoman)
              : fonts.regular;
        const size = item.size ?? 12;
        let lineIndex = 0;
        fonts.cover = font;
        const coverLines = lines(
          [{ text: item.text ?? "", font: "cover" }],
          item.width * mm,
          size,
        );
        for (const spans of coverLines) {
          const line = spans.map((span) => span.text).join("");
          const width = font.widthOfTextAtSize(line, size),
            align =
              item.align === "center"
                ? (item.width * mm - width) / 2
                : item.align === "right"
                  ? item.width * mm - width
                  : 0;
          sheet.drawText(line, {
            x: item.x * mm + align,
            y: H - item.y * mm - size - lineIndex++ * size * 1.2,
            font,
            size,
          });
        }
      }
    }
  }
  for (const box of castBoxes) {
    const sheet = pdf.getPage(box.page + (includeCover ? 1 : 0));
    sheet.drawRectangle({
      x: box.x,
      y: H - box.y - box.height,
      width: box.width,
      height: box.height,
      borderWidth: 0.5,
      borderColor: rgb(0.66, 0.7, 0.77),
      color: rgb(1, 1, 1),
    });
    sheet.drawRectangle({
      x: box.x + 6,
      y: H - box.y - 5,
      width: fonts.regular.widthOfTextAtSize("BESETZUNG", 8) + 6,
      height: 10,
      color: rgb(1, 1, 1),
    });
  }
  for (const p of placements) {
    const sheet = pdf.getPage(p.page + (includeCover ? 1 : 0));
    sheet.drawText(p.text, {
      x: p.x,
      y: H - p.y - p.size,
      font: fonts[p.font],
      size: p.size,
      color: rgb(
        ...([1, 3, 5].map(
          (i) => parseInt((p.color ?? "#000000").slice(i, i + 2), 16) / 255,
        ) as [number, number, number]),
      ),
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
  return {
    bytes: await pdf.save(),
    placements,
    pageCount: pageCount + (includeCover ? 1 : 0),
    scriptPageCount: pageCount,
  };
}
