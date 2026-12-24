import { paragraphLayout } from "./paragraph-layout";
import { AcousticNames, acousticKind, acousticJoin, acousticRuns, documentVocabulary } from "./acoustic-role-names";
import { outputFontMetricRounding, lineBaselinePixels, type FontMetricRounding } from "./font-metrics";
import { keepPlan } from "./pagination-rules";
import { continuationHeading, roleFormat } from "./role-format";
import {
  PDFDocument,
  type PDFFont,
  rgb,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
} from "pdf-lib";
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
/** B27: Neon-Textmarker-Gelb hinter dem ganzen Take (Sprecher-/Rollen-PDF); auf Wunsch
 * des Hauptanwenders vom 20.12.2026 ein kleines bisschen heller als #FFF700.
 * Hell genug, dass schwarze Schrift auch im Ausdruck klar lesbar bleibt. */
export const markerColor = "#FFF933";
/** Hinterlegte Fläche eines Takes auf einer Seite, in PDF-Punkten von oben. */
export interface Mark { page: number; x: number; y: number; width: number; height: number }
export interface OverviewPlan {
  marks: (Mark & { channel: string })[];
  anchors: { page: number; blockId: string; offset: number }[];
}
export interface Placement {
  page: number;
  x: number;
  y: number;
  text: string;
  font: string;
  size: number;
  underline?: boolean;
  color?: string;
  /** Baseline from the top of the physical page, in PDF points. */
  baseline?: number;
}
export async function output(
  d: Document,
  profile: Profile,
  headingFont?: ArrayBuffer,
  highlight?: string,
  options: {
    /** Read-only display vocabulary, without private role/casting records. */
    acousticRoleNames?: string[];
    cast?: boolean;
    castAlignment?: "left" | "right";
    takePosition?: string;
    colors?: Record<string, string>;
    cover?: boolean;
    originalFonts?: import("./original-fonts").OriginalFont[];
    fontMetricRounding?: FontMetricRounding;
    /** I26: gefilterte Ansicht als Auszug. Block-Indizes beziehen sich auf das
     * vollständige Dokument, daher bleiben Szenen- und Take-Nummern original. */
    excerpt?: { hidden: number[]; cue?: number[]; label: string };
    /** Read-only coordinates from this exact output pass; never painted into PDF. */
    overviewChannels?: (string | null)[];
  } = {},
) {
  if (profile === "compact" && headingFont) {
    const f = (fontkit as any).create(new Uint8Array(headingFont));
    if (
      !/bohemian\s*typewriter/i.test(`${f.familyName} ${f.fullName}`) ||
      ![..."ÄÖÜäöüß"].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))
    )
      throw Error("Bohemian Typewriter mit deutschen Umlauten erforderlich.");
  }
  const fontMetricRounding=options.fontMetricRounding??(typeof document==='undefined'?'round':await outputFontMetricRounding());
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle("STROMSCRIPT – Hörspiel");
  const fonts: Record<string, PDFFont> = {};
  const metrics: Record<string,{ascent:number;descent:number;unitsPerEm:number;underlinePosition:number;underlineThickness:number}> = {};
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
    const bytes=await r.arrayBuffer();fonts[key] = await pdf.embedFont(bytes, { subset: true });
    metrics[key]=(fontkit as any).create(new Uint8Array(bytes));
  }
  fonts.heading =
    (profile === "hybrid" || profile === "compact") && headingFont
      ? await pdf.embedFont(headingFont, { subset: true })
      : profile === "compact"
        ? fonts.regular
        : fonts.bold;
  metrics.heading=headingFont?(fontkit as any).create(new Uint8Array(headingFont)):(profile==="compact"?metrics.regular:metrics.bold);
  // CSS uses the original face's ascent/descent in a fixed line box. Using
  // point size itself as baseline had shifted all PDF text down by ~3 pt.
  const baselineOffset=(font:string,size:number,lineHeight?:number)=>{
    const m=metrics[font]??metrics.regular, px=size/.75;
    // Use the engine policy captured before worker delivery, not an OS/UA
    // assumption or a global offset. Windows keeps nearest metrics even with
    // precise advances; FreeType may ceil signed coordinates instead.
    const ascent=(fontMetricRounding==='ceil'?Math.floor:Math.round)(m.ascent/m.unitsPerEm*px),
      descent=(fontMetricRounding==='ceil'?Math.ceil:Math.round)(-m.descent/m.unitsPerEm*px);
    return .75*lineBaselinePixels(ascent,descent,lineHeight===undefined?undefined:lineHeight/.75);
  };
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
  const overview: OverviewPlan = { marks: [], anchors: [] };
  const overviewRow = (block: number, offset: number, top: number, height: number) => {
    if (!options.overviewChannels) return;
    if (!overview.anchors.some(anchor => anchor.page === page))
      overview.anchors.push({ page, blockId: d.blocks[block].id, offset });
    const channel = options.overviewChannels[block];
    if (!channel) return;
    const last = overview.marks.at(-1);
    if (last?.page === page && last.channel === channel && top <= last.y + last.height + 16) {
      last.height = Math.max(last.height, top + height + 1.5 - last.y);
    } else overview.marks.push({ page, channel, x: markLeft, y: top - 1.5,
      width: markRight - markLeft, height: height + 3 });
  };
  const continuedRole = roleFormat(profile);
  const headingCache = new Map<string, ReturnType<typeof continuationHeading>>();
  const heading = (name: string) => {
    if (!headingCache.has(name)) headingCache.set(name,
      continuationHeading(profile, name));
    return headingCache.get(name)!;
  };
  let page = 0,
    y = top,
    active = "",
    take = 0,
    roleName = "",
    currentColor = "#000000";
  const push = (
    x: number,
    t: string,
    font = "regular",
    size = 12,
    underline = false,
    lineHeight=12,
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
      baseline:y+baselineOffset(font,size,lineHeight),
    });
  function lines(
    parts: { text: string; font: string; underline?: boolean }[],
    width: number,
    size = 12,
    keepLeading = false,
  ) {
    const result: {
      text: string;
      font: string;
      width: number;
      underline?: boolean;
    }[][] = [[]];
    let used = 0;
    // One word may consist of several runs: "Wort" in italics and the closing
    // bracket behind it stay together, exactly as on the screen (B44).
    let word: { text: string; font: string; width: number; underline?: boolean }[] = [];
    const newLine = () => { result.push([]); used = 0; };
    const place = () => {
      const total = word.reduce((sum, piece) => sum + piece.width, 0);
      if (used > 0 && used + total > width) newLine();
      for (const piece of word) {
        if (total <= width) { result.at(-1)!.push(piece); used += piece.width; continue; }
        for (const text of piece.text) {
          const w = fonts[piece.font].widthOfTextAtSize(text, size);
          if (used + w > width) newLine();
          result.at(-1)!.push({ ...piece, text, width: w });
          used += w;
        }
      }
      word = [];
    };
    for (const part of parts) {
      for (const token of part.text
        .split(/(\u2028|\n|[^\S\n\u2028]+|[^\s\u2028]+)/u)
        .filter(Boolean)
        // Like the editor (UAX 14), a line may also end after a dash or an
        // ellipsis inside a word: "Grafit-|Motor", "Moment…|warte".
        .flatMap(text => text.split(/(?<=[\p{L}\p{N})"“”’][-–—…]+)(?=\p{L})/u))) {
        if (token === "\u2028" || token === "\n") { place(); newLine(); continue; }
        const piece = { text: token, font: part.font, width: fonts[part.font].widthOfTextAtSize(token, size), underline: part.underline };
        if (!token.trim()) {
          place();
          if (!used && !keepLeading) continue;
          // A space at the full line end takes no room and starts no new line.
          if (used + piece.width > width) used = width + 1;
          else { result.at(-1)!.push(piece); used += piece.width; }
          continue;
        }
        word.push(piece);
        if (/[\p{L}\p{N})"“”’][-–—…]+$/u.test(token)) place();
      }
    }
    place();
    if (!keepLeading) for (const line of result) while (line.length > 1 && !line.at(-1)!.text.trim()) line.pop();
    return result;
  }
  const marked = new Set(highlight ? highlight.split("\n").filter(Boolean) : []);
  const marks: Mark[] = [];
  const takePositions = options.takePosition ?? layout.takePosition;
  const numberWidth = fonts.regular.widthOfTextAtSize(String(Math.max(1, a.takes.length)), 12);
  // Ein gleichmäßiger Streifen je Profil: von der linken Take-Nummer (oder dem
  // Texteinzug) bis zur rechten Take-Nummer (oder dem rechten Texteinzug).
  const markLeft = (takePositions === "left" || takePositions === "both"
      ? left - 12 * mm
      : left + Math.min(layout.role, layout.dialogLeft, layout.directionLeft) * mm) - 2.5,
    markRight = (takePositions === "right" || takePositions === "both"
      ? right + 3 * mm + numberWidth
      : right - Math.min(layout.dialogRight, layout.directionRight) * mm) + 2.5;
  let markKey = "";
  /** Verlängert die Markierung des laufenden Takes auf der aktuellen Seite. */
  const markRow = (id: number, rowTop: number, rowBottom: number) => {
    const key = `${id}:${page}`, last = marks.at(-1);
    if (key === markKey && last) {
      last.height = Math.max(last.height, rowBottom + 1.5 - last.y);
      return;
    }
    markKey = key;
    marks.push({ page, x: markLeft, y: rowTop - 1.5, width: markRight - markLeft, height: rowBottom - rowTop + 3 });
  };
  const acousticNames = new AcousticNames(options.acousticRoleNames ?? documentVocabulary(d));
  let takeSerial = 0;
  const prepared = d.blocks.map((b, i) => {
    if (b.kind === 0) active = "";
    if (b.kind === 2) active = b.role ?? "";
    // B27: Ein Take ist die Rolle mit unmittelbar folgendem Dialog und
    // Spielanweisungen. Jedes andere Element beendet ihn. Die Schrift bleibt
    // unverändert; markiert wird nur die Fläche hinter dem Take.
    if (b.kind === 2) take = marked.has(active) ? take + 1 : 0;
    else if (b.kind !== 3 && b.kind !== 4) take = 0;
    if (b.kind === 2 && take) takeSerial++;
    const mark = take ? takeSerial : 0;
    const own = paragraphLayout(b.kind, b);
    const l =
      b.kind === 2
        ? layout.role
        : b.kind === 3
          ? layout.dialogLeft
          : b.kind === 4
            ? layout.directionLeft
            : own.indentLeft;
    const r =
      b.kind === 3
        ? layout.dialogRight
        : b.kind === 4
          ? layout.directionRight
          : own.indentRight;
    const size =
      b.kind === 0 && (profile === "compact" || profile === "hybrid") ? 14 : 12;
    const parts: { text: string; font: string; underline?: boolean }[] =
      (acousticKind(b.kind) ? acousticRuns(b.runs, acousticNames) : b.runs).map((run) => ({
        underline: !!run[3],
        text: [0, 2].includes(b.kind) ? run[0].toLocaleUpperCase("de") : run[0],
        font: b.kind === 2 ? continuedRole.font :
          (profile === "hybrid" || profile === "compact") && b.kind === 0 && headingFont
            ? "heading"
            : (run[1] ||
              (b.kind === 0 && profile !== "compact") ||
              b.kind === 2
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
    const leading=b.kind===0&&profile==="compact"?16:12;
    const content = lines(parts, right - left - (l + r) * mm, size);
    if (!content.length) content.push([]);
    const cast =
      b.kind === 0 && a.cast[i].length && options.cast !== false && !options.excerpt
        ? lines(
            [
              { text: studio.castStyle.label + " ", font: "regular" },
              { text: a.cast[i].join(", "), font: "regular" },
            ],
            right - left,
            12,
          )
        : [];
    const space =
      i === 0
        ? 0
        : (own.spaceBefore ?? (b.kind === 0 ? 2 : [1, 2, 5, 6, 7, 10].includes(b.kind) ? 1 : 0)) *
          12 *
          1.15;
    return {
      b,
      i,
      mark,
      l,
      r,
      size,
      leading,
      content,
      cast,
      space,
      height:
        space + content.length * leading + (cast.length ? cast.length * 12 + studio.castStyle.before + studio.castStyle.after : 0),
    };
  });
  // I26: Im Auszug fallen ausgeblendete Absätze weg; der erste verbleibende
  // beginnt ohne Abstand wie sonst der erste Absatz.
  const excerptHidden = new Set(options.excerpt?.hidden ?? []), excerptCue = new Set(options.excerpt?.cue ?? []);
  const kept = options.excerpt ? prepared.filter((p) => !excerptHidden.has(p.i)) : prepared;
  // B31 follows the actual visible paragraph sequence, including excerpts.
  // Empty paragraphs retain their own line; scenes and other types break groups.
  for (let i = 1; i < kept.length; i++) if (acousticJoin(kept[i - 1].b.kind, kept[i].b.kind)) {
    kept[i].height -= kept[i].space; kept[i].space = 0;
  }
  if (options.excerpt && kept.length && kept[0].space) { kept[0].height -= kept[0].space; kept[0].space = 0; }
  const flat = kept.flatMap((p) => [
    ...p.content.map((_, j) => ({
      kind: p.b.kind,
      first: j === 0,
      height: p.leading + (j === 0 ? p.space : 0),
    })),
    ...p.cast.map((_, j) => ({
      kind: 0,
      first: false,
      height: 12 + (j === 0 ? studio.castStyle.before : 0) + (j === p.cast.length - 1 ? studio.castStyle.after : 0),
    })),
  ]);
  const starts: number[] = [];
  let offset = 0;
  for (const p of kept) {
    starts.push(offset);
    offset += p.content.length + p.cast.length;
  }
  const groups = keepPlan(flat), heights = [0];
  for (const row of flat) heights.push(heights.at(-1)! + row.height);
  const keepHeight = (index: number) => heights[groups[index] + 1] - heights[index];
  for (let k = 0; k < kept.length; k++) {
    const p = kept[k];
    currentColor = excerptCue.has(p.i) ? "#9A9A9A" :
      p.b.kind === 2
        ? "#000000"
        : ((d.project?.layout?.formatColorPreset === "monochrome" ? undefined : paragraphLayout(p.b.kind, p.b).textColor) ??
          options.colors?.[p.b.kind] ??
          studio.elementColors[p.b.kind] ??
          "#000000");
    if (p.b.kind === 0) roleName = "";
    if (p.b.kind === 2) roleName = text(p.b).toLocaleUpperCase("de");
    if (
      !options.excerpt &&
      (p.b.kind === 0 && d.project?.layout?.sceneStartNewPage === true ||
        p.b.pageBreakBefore === true) &&
      k > 0 &&
      y > top
    ) {
      page++;
      y = top;
    }
    const keep = keepHeight(starts[k]);
    if (y + keep > bottom && keep <= bottom - top && y > top) {
      page++;
      y = top;
    }
    if (y > top) y += p.space;
    let first = true;
    let textOffset = 0;
    for (const [lineIndex, line] of p.content.entries()) {
      const lineText = line.map(span => span.text).join("").trim();
      const source = text(p.b);
      const found = source.indexOf(lineText, textOffset);
      const anchorOffset = found < 0 ? Math.min(textOffset, source.length) : found;
      const remaining = keepHeight(starts[k] + lineIndex);
      if (
        y + p.leading > bottom ||
        (lineIndex > 0 &&
          y + remaining > bottom &&
          remaining <= bottom - top &&
          y > top)
      ) {
        if (p.b.kind === 3 && !first) {
          const old = y;
          y = bottom + 9;
          push(W-30*mm-fonts.regular.widthOfTextAtSize("(MEHR)",10), "(MEHR)", "regular", 10);
          y = old;
        }
        page++;
        y = top;
        if (p.b.kind === 3 && !first) {
          const label = heading(roleName), oldColor = currentColor;
          y = label.top; currentColor = continuedRole.color;
          for (const row of label.rows) {
            if (p.mark) markRow(p.mark, y, y + continuedRole.leading);
            overviewRow(p.i, anchorOffset, y, continuedRole.leading);
            push(continuedRole.left * mm, row, continuedRole.font, continuedRole.size, false, continuedRole.leading);
            y += continuedRole.leading;
          }
          y = label.dialogueTop; currentColor = oldColor;
        }
      }
      if (p.mark) markRow(p.mark, y, y + p.leading);
      overviewRow(p.i, anchorOffset, y, p.leading);
      textOffset = anchorOffset + lineText.length;
      if (first) {
        if (p.b.kind === 0) {
          const bohemian=profile==='compact'&&!!headingFont;
          push(left - 12 * mm, String(a.sceneNumber[p.i]), bohemian?'heading':'regular',bohemian?14:12,false,bohemian?16:12);
        }
        if (a.takeNumber[p.i]) {
          const position = options.takePosition ?? layout.takePosition;
          if (position === "left" || position === "both")
            push(left - 12 * mm, String(a.takeNumber[p.i]), profile === "compact" ? "bold" : "regular");
          if (position === "right" || position === "both")
            push(right + 3 * mm, String(a.takeNumber[p.i]));
        }
        first = false;
      }
      const width = right - left - (p.l + p.r) * mm;
      const used = line.reduce((n, span) => n + span.width, 0);
      const alignment = p.b.alignment;
      const spaces = line.reduce(
        (n, span) => n + (span.text.match(/ /g)?.length ?? 0),
        0,
      );
      const extra =
        alignment === "justify" && line !== p.content.at(-1) && spaces > 0
          ? Math.max(0, width - used) / spaces
          : 0;
      let x =
        left +
        p.l * mm +
        (alignment === "center"
          ? (width - used) / 2
          : alignment === "right"
            ? width - used
            : 0);
      for (const span of line) {
        push(
          x,
          span.text,
          span.font,
          p.size,
          p.b.kind === 0 || !!span.underline,
          p.leading,
        );
        x += span.width + extra * (span.text.match(/ /g)?.length ?? 0);
      }
      y += p.leading;
    }
    if (p.cast.length) {
      const color = currentColor;
      currentColor = options.colors?.cast ?? studio.castStyle.color;
      y += studio.castStyle.before;
      for (const line of p.cast) {
        if (y + 12 > bottom) {
          page++;
          y = top;
        }
        const aligned = options.castAlignment ?? d.project?.layout?.castAlignment;
        let x = aligned === "right" ? right-line.reduce((sum,span)=>sum+span.width,0) : left;
        for (const span of line) {
          push(x, span.text, span.font, 12);
          x += span.width;
        }
        y += 12;
      }
      y += studio.castStyle.after;
      currentColor = color;
    }
  }
  const pageCount = page + 1;
  // I26: deutlicher Vermerk auf jeder Seite eines gefilterten Auszugs.
  if (options.excerpt) {
    const room = right - left - fonts.regular.widthOfTextAtSize(`${pageCount}.`, 12) - 18;
    let label = options.excerpt.label;
    while (label.length > 12 && fonts.bold.widthOfTextAtSize(label, 12) > room) label = label.slice(0, -2).trimEnd() + "…";
    for (let n = 0; n < pageCount; n++)
      placements.push({ page: n, x: left, y: 12 * mm, text: label, font: "bold", size: 12, color: "#000000",
        baseline: 12 * mm + baselineOffset("bold", 12) });
  }
  for (let n = 0; n < pageCount; n++) {
    placements.push({
      page: n,
      x: right-fonts.regular.widthOfTextAtSize(`${n+1}.`,12),
      y: 12 * mm,
      text: `${n + 1}.`,
      font: "regular",
      size: 12,
      baseline:12*mm+baselineOffset("regular",12),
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
        const style = item.bold
          ? item.italic
            ? "bolditalic"
            : "bold"
          : item.italic
            ? "italic"
            : "regular";
        const family = item.font ?? "Courier Prime";
        const actualFamily=["Helvetica","Sans Serif"].includes(family)?"Arial":["Times Roman","Serif"].includes(family)?"Times New Roman":family;
        let font=fonts[style],fontMetrics=metrics[style];
        if(actualFamily!=="Courier Prime"){
          const original=options.originalFonts?.find(f=>f.family===actualFamily&&f.style===style);
          if(!original)throw Error(`Originalschrift „${actualFamily}“ für das Titelblatt fehlt; keine Ersatzschrift verwendet.`);
          fontMetrics=(fontkit as any).create(new Uint8Array(original.bytes));
          const rights=(fontMetrics as any)['OS/2']?.fsType;
          if(rights?.noEmbedding||rights?.bitmapOnly)throw Error(`Die Originalschrift „${actualFamily}“ erlaubt keine PDF-Einbettung.`);
          font=await pdf.embedFont(original.bytes,{subset:!rights?.noSubsetting});
        }
        const hex = /^#[0-9a-f]{6}$/i.test(item.color ?? "")
          ? item.color!
          : "#000000";
        const ink = rgb(
          parseInt(hex.slice(1, 3), 16) / 255,
          parseInt(hex.slice(3, 5), 16) / 255,
          parseInt(hex.slice(5, 7), 16) / 255,
        );
        const size = item.size ?? 12;
        let lineIndex = 0;
        fonts.cover = font;metrics.cover=fontMetrics;
        const imported = typeof item.lineHeight === "number" && item.lineHeight >= 0.5 && item.lineHeight <= 4;
        const leading = size * (imported ? item.lineHeight! : 1.2);
        // Same rule as the editor: tight imported lines are not cut at the box.
        const bleed = imported ? size / 2 : 0;
        const coverBaseline=baselineOffset("cover",size,leading);
        const coverLines = lines(
          [{ text: item.text ?? "", font: "cover" }],
          item.width * mm,
          size,
          true,
        );
        sheet.pushOperators(
          pushGraphicsState(),
          rectangle(
            item.x * mm - bleed,
            H - (item.y + item.height) * mm - bleed,
            item.width * mm + 2 * bleed,
            item.height * mm + 2 * bleed,
          ),
          clip(),
          endPath(),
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
            y: H - item.y * mm - coverBaseline - lineIndex++ * leading,
            font,
            size,
            color: ink,
          });
          if (item.underline)
            sheet.drawLine({
              start: {
                x: item.x * mm + align,
                y: H - item.y * mm - coverBaseline - (lineIndex - 1) * leading - 1,
              },
              end: {
                x: item.x * mm + align + width,
                y: H - item.y * mm - coverBaseline - (lineIndex - 1) * leading - 1,
              },
              color: ink,
              thickness: 0.5,
            });
        }
        sheet.pushOperators(popGraphicsState());
      }
    }
  }
  // Markierungen liegen unter der Schrift: zuerst Flächen, dann Text.
  const [mr, mg, mb] = [1, 3, 5].map((i) => parseInt(markerColor.slice(i, i + 2), 16) / 255);
  for (const m of marks)
    pdf.getPage(m.page + (includeCover ? 1 : 0)).drawRectangle({
      x: m.x, y: H - m.y - m.height, width: m.width, height: m.height,
      color: rgb(mr, mg, mb), borderWidth: 0,
    });
  for (const p of placements) {
    const sheet = pdf.getPage(p.page + (includeCover ? 1 : 0));
    sheet.drawText(p.text, {
      x: p.x,
      y: H - (p.baseline??p.y+p.size),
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
        start: { x: p.x, y: H - (p.baseline??p.y+p.size) - 1 },
        end: {
          x: p.x + fonts[p.font].widthOfTextAtSize(p.text, p.size),
          y: H - (p.baseline??p.y+p.size) - 1,
        },
        thickness: 0.5,
        color:rgb(...([1,3,5].map(i=>parseInt((p.color??'#000000').slice(i,i+2),16)/255) as [number,number,number])),
      });
  }
  return {
    bytes: await pdf.save(),
    placements,
    marks,
    pageCount: pageCount + (includeCover ? 1 : 0),
    scriptPageCount: pageCount,
    overview: options.overviewChannels ? overview : undefined,
  };
}
