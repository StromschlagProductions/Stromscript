import { pageGeometry, type CustomLayout } from "./custom-layout";
import { paragraphLayout } from "./paragraph-layout";
import { AcousticNames, acousticKind, acousticJoin, acousticRuns, documentVocabulary } from "./acoustic-role-names";
import { outputFontMetricRounding, lineBaselinePixels, type FontMetricRounding } from "./font-metrics";
import { keepPlan, keepPairs } from "./pagination-rules";
import { blockPairs, dualBox, type Column } from "./dual-dialogue/pairs";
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
    customLayout?: CustomLayout;
    colors?: Record<string, string>;
    cover?: boolean;
    originalFonts?: import("./original-fonts").OriginalFont[];
    fontMetricRounding?: FontMetricRounding;
    /** I26: gefilterte Ansicht als Auszug. Block-Indizes beziehen sich auf das
     * vollständige Dokument, daher bleiben Szenen- und Take-Nummern original. */
    excerpt?: { hidden: number[]; cue?: number[]; label: string };
    /** I51: open script notes, printed as gray boxes above the block with this
     * index. Only the author's own export passes them; excluded from excerpts. */
    notes?: { before: number; text: string }[];
    /** Read-only coordinates from this exact output pass; never painted into PDF. */
    overviewChannels?: (string | null)[];
  } = {},
) {
  const layout = pageGeometry(profile, options.customLayout);
  if (layout.bohemian && headingFont) {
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
    (profile === "hybrid" || layout.bohemian) && headingFont
      ? await pdf.embedFont(headingFont, { subset: true })
      : layout.bohemian
        ? fonts.regular
        : fonts.bold;
  metrics.heading=headingFont?(fontkit as any).create(new Uint8Array(headingFont)):(layout.bohemian?metrics.regular:metrics.bold);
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
  const overviewRow = (block: number, offset: number, top: number, height: number, strip = { x: markLeft, width: markRight - markLeft }) => {
    if (!options.overviewChannels) return;
    if (!overview.anchors.some(anchor => anchor.page === page))
      overview.anchors.push({ page, blockId: d.blocks[block].id, offset });
    const channel = options.overviewChannels[block];
    if (!channel) return;
    const last = overview.marks.at(-1);
    if (last?.page === page && last.channel === channel && last.x === strip.x && top <= last.y + last.height + 16) {
      last.height = Math.max(last.height, top + height + 1.5 - last.y);
    } else overview.marks.push({ page, channel, x: strip.x, y: top - 1.5,
      width: strip.width, height: height + 3 });
  };
  const continuedRole = roleFormat(profile, layout);
  const noteSize = 10, notePadding = 6;
  const headingCache = new Map<string, ReturnType<typeof continuationHeading>>();
  const heading = (name: string, column?: Column) => {
    const key = (column ? "dual:" : "") + name;
    if (!headingCache.has(key)) headingCache.set(key,
      continuationHeading(profile, name, column && dualBox(profile, column).width, layout));
    return headingCache.get(key)!;
  };
  let pairStart = { page: 0, y: top };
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
  /** I11: Nebeneinander steht jeder Take in seinem eigenen Streifen. Er reicht
   * von der eigenen Take-Nummer bis zur eigenen Spaltenkante, nie zum Nachbarn. */
  const columnNumber = (column: Column) => takePositions === "both" ? (column === 1 ? "left" : "right") : takePositions;
  const columnStrip = (column: Column) => {
    const box = dualBox(profile, column), side = columnNumber(column);
    const x = left + box.left * mm - (side === "left" ? 12 * mm : 0) - 2.5,
      end = right - box.right * mm + (side === "right" ? 3 * mm + numberWidth : 0) + 2.5;
    return { x, width: end - x };
  };
  let markKey = "";
  /** Verlängert die Markierung des laufenden Takes auf der aktuellen Seite. */
  const markRow = (id: number, rowTop: number, rowBottom: number, strip = { x: markLeft, width: markRight - markLeft }) => {
    const key = `${id}:${page}`, last = marks.at(-1);
    if (key === markKey && last) {
      last.height = Math.max(last.height, rowBottom + 1.5 - last.y);
      return;
    }
    markKey = key;
    marks.push({ page, x: strip.x, y: rowTop - 1.5, width: strip.width, height: rowBottom - rowTop + 3 });
  };
  const acousticNames = new AcousticNames(options.acousticRoleNames ?? documentVocabulary(d));
  let takeSerial = 0;
  // I11: a filtered excerpt shows two columns only when both takes are in it.
  const excerptHidden = new Set(options.excerpt?.hidden ?? []), excerptCue = new Set(options.excerpt?.cue ?? []);
  const columns = new Map<number, { pair: number; column: Column }>();
  for (const [pair, range] of blockPairs(d.blocks).entries()) {
    const indexes = Array.from({ length: range.end - range.start }, (_, n) => range.start + n);
    if (indexes.some(i => excerptHidden.has(i) || excerptCue.has(i))) continue;
    for (const i of indexes) columns.set(i, { pair, column: i < range.second ? 1 : 2 });
  }
  const notes = options.excerpt ? [] : (options.notes ?? []).map(note => {
    // Like the screen, a note never separates the two columns.
    let before = Math.max(0, Math.min(d.blocks.length, note.before));
    const inside = columns.get(before);
    if (inside && columns.get(before - 1)?.pair === inside.pair) while (columns.get(before - 1)?.pair === inside.pair) before--;
    return { before, text: note.text };
  });
  const noteAtStart = notes.some(note => note.before === 0);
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
    const dual = columns.get(i), box = dual && dualBox(profile, dual.column);
    const l = box ? box.left + (b.kind === 4 ? box.direction : 0) :
      b.kind === 2
        ? layout.role
        : b.kind === 3
          ? layout.dialogLeft
          : b.kind === 4
            ? layout.directionLeft
            : own.indentLeft;
    const r = box ? box.right :
      b.kind === 3
        ? layout.dialogRight
        : b.kind === 4
          ? layout.directionRight
          : own.indentRight;
    const size =
      b.kind === 0 && (layout.bohemian || profile === "hybrid") ? 14 : 12;
    const parts: { text: string; font: string; underline?: boolean }[] =
      (acousticKind(b.kind) ? acousticRuns(b.runs, acousticNames) : b.runs).map((run) => ({
        underline: !!run[3],
        text: [0, 2].includes(b.kind) ? run[0].toLocaleUpperCase("de") : run[0],
        font: b.kind === 2 ? continuedRole.font :
          b.kind === 0 && (layout.bohemian || (profile === "hybrid" && headingFont))
            ? "heading"
            : (run[1] ||
              (b.kind === 0 && !layout.bohemian) ||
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
    const leading=b.kind===0&&layout.bohemian?16:12;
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
      i === 0 && !noteAtStart
        ? 0
        : (own.spaceBefore ?? (b.kind === 0 ? 2 : [1, 2, 5, 6, 7, 10].includes(b.kind) ? 1 : 0)) *
          layout.gap;
    return {
      b,
      i,
      mark,
      dual,
      centered: !!box?.centered && b.kind === 2,
      strip: dual ? columnStrip(dual.column) : undefined,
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
  let kept = options.excerpt ? prepared.filter((p) => !excerptHidden.has(p.i)) : prepared;
  // B31 follows the actual visible paragraph sequence, including excerpts.
  // Empty paragraphs retain their own line; scenes and other types break groups.
  for (let i = 1; i < kept.length; i++) if (acousticJoin(kept[i - 1].b.kind, kept[i].b.kind)) {
    kept[i].height -= kept[i].space; kept[i].space = 0;
  }
  if (options.excerpt && kept.length && kept[0].space) { kept[0].height -= kept[0].space; kept[0].space = 0; }
  // I51: a note is its own box between the paragraphs, never part of the script
  // text. Kind -1 has no scene, take, runtime or keep rule of its own.
  const noteBoxes: Mark[] = [];
  if (notes.length) {
    const boxes = notes.map(note => {
      const parts = [{ text: "NOTIZ: ", font: "bold" }, { text: note.text.replace(/\r\n?/g, "\n"), font: "regular" }];
      const content = lines(parts, right - left - 2 * notePadding, noteSize);
      return { before: note.before, entry: { ...prepared[0], b: { id: "", kind: -1, runs: [] } as Document["blocks"][number], i: Math.min(note.before, d.blocks.length - 1),
        mark: 0, dual: undefined, centered: false, strip: undefined, l: 0, r: 0, size: noteSize, leading: 12, content, cast: [],
        space: 10, height: 10 + 2 * notePadding + content.length * 12 } };
    });
    kept = [...kept.flatMap(p => [...boxes.filter(box => box.before === p.i).map(box => box.entry), p]),
      ...boxes.filter(box => box.before >= d.blocks.length).map(box => box.entry)];
    if (kept[0].b.kind === -1) { kept[0].height -= kept[0].space; kept[0].space = 0; }
  }
  const noteGap = (k: number) => kept[k + 1] && !kept[k + 1].space ? 6 : 0;
  const flat = kept.flatMap((p, k) => [
    ...p.content.map((_, j) => ({
      kind: p.b.kind,
      first: j === 0,
      height: p.leading + (j === 0 ? p.space : 0) +
        (p.b.kind === -1 ? (j === 0 ? notePadding : 0) + (j === p.content.length - 1 ? notePadding + noteGap(k) : 0) : 0),
      space: j === 0 ? p.space : 0,
      pair: p.dual?.pair,
      column: p.dual?.column,
    })),
    ...p.cast.map((_, j) => ({
      kind: 0,
      first: false,
      height: 12 + (j === 0 ? studio.castStyle.before : 0) + (j === p.cast.length - 1 ? studio.castStyle.after : 0),
      space: 0,
      pair: undefined,
      column: undefined,
    })),
  ]);
  const starts: number[] = [];
  let offset = 0;
  for (const p of kept) {
    starts.push(offset);
    offset += p.content.length + p.cast.length;
  }
  // Coordinates on an endless page. The second column of a pair begins where
  // the first one did; the text below continues after the longer one.
  const groups = keepPlan(flat), rowTop: number[] = [], rowBottom: number[] = [];
  {
    let at = 0, begin = 0, longest = 0;
    for (const [n, row] of flat.entries()) {
      const before = flat[n - 1];
      if (row.pair !== undefined && row.pair !== before?.pair) { begin = at; longest = 0; }
      else if (row.pair !== undefined && row.column !== before.column) { longest = at; at = begin; }
      rowTop.push(at); at += row.height; rowBottom.push(at);
      if (row.pair !== undefined && flat[n + 1]?.pair !== row.pair) at = Math.max(at, longest);
    }
  }
  const keptPairs = keepPairs(flat, groups, n => rowTop[n] + flat[n].space, n => rowBottom[n], bottom - top);
  const keepHeight = (index: number) => rowBottom[groups[index]] - rowTop[index];
  const paragraph = (k: number, beside = false) => {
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
    // Rounded sums must not divide two columns that just fill a sheet.
    const keptPair = flat[groups[starts[k]]].pair, slack = keptPair !== undefined && keptPairs.has(keptPair) ? 1e-6 : 0;
    if (
      !options.excerpt &&
      !(p.dual && (slack || p.dual.column === 2) && !(p.dual.column === 1 && p.b.kind === 2)) &&
      (p.b.kind === 0 && d.project?.layout?.sceneStartNewPage === true ||
        p.b.pageBreakBefore === true) &&
      k > 0 &&
      y > top
    ) {
      page++;
      y = top;
    }
    const keep = keepHeight(starts[k]), room = bottom - top + (slack ? p.space + slack : 0);
    if (!beside && y + keep > bottom + slack && keep <= room && y > top) {
      page++;
      y = top;
    }
    if (beside) { /* The first role already placed this height. */ }
    else if (y > top) y += p.space;
    if (p.dual?.column === 1 && p.b.kind === 2) pairStart = { page, y };
    if (p.b.kind === -1) y += notePadding;
    let first = true;
    let textOffset = 0;
    for (const [lineIndex, line] of p.content.entries()) {
      const lineText = line.map(span => span.text).join("").trim();
      const source = text(p.b);
      const found = source.indexOf(lineText, textOffset);
      const anchorOffset = found < 0 ? Math.min(textOffset, source.length) : found;
      const remaining = keepHeight(starts[k] + lineIndex);
      if (
        y + p.leading > bottom + slack ||
        (lineIndex > 0 && !slack &&
          y + remaining > bottom &&
          remaining <= bottom - top &&
          y > top)
      ) {
        if (p.b.kind === 3 && !first) {
          const old = y;
          y = bottom + 9;
          push((p.dual ? right - p.r * mm : W-30*mm)-fonts.regular.widthOfTextAtSize("(MEHR)",10), "(MEHR)", "regular", 10);
          y = old;
        }
        page++;
        y = top;
        if (p.b.kind === 3 && !first) {
          const label = heading(roleName, p.dual?.column), oldColor = currentColor;
          const box = p.dual && dualBox(profile, p.dual.column);
          y = label.top; currentColor = continuedRole.color;
          for (const row of label.rows) {
            if (p.mark) markRow(p.mark, y, y + continuedRole.leading, p.strip);
            overviewRow(p.i, anchorOffset, y, continuedRole.leading, p.strip);
            const inset = box ? left + box.left * mm + (box.centered ? Math.max(0, box.width * mm - fonts[continuedRole.font].widthOfTextAtSize(row, continuedRole.size)) / 2 : 0) : continuedRole.left * mm;
            push(inset, row, continuedRole.font, continuedRole.size, false, continuedRole.leading);
            y += continuedRole.leading;
          }
          y = label.dialogueTop; currentColor = oldColor;
        }
      }
      if (p.mark) markRow(p.mark, y, y + p.leading, p.strip);
      if (p.b.kind === -1) {
        const box = noteBoxes.at(-1);
        if (!first && box?.page === page) box.height = y + p.leading + notePadding - box.y;
        else noteBoxes.push({ page, x: left, y: y - notePadding, width: right - left, height: p.leading + 2 * notePadding });
      } else overviewRow(p.i, anchorOffset, y, p.leading, p.strip);
      textOffset = anchorOffset + lineText.length;
      if (first) {
        if (p.b.kind === 0) {
          const bohemian=layout.bohemian&&!!headingFont;
          push(left - 12 * mm, String(a.sceneNumber[p.i]), bohemian?'heading':'regular',bohemian?14:12,false,bohemian?16:12);
        }
        if (p.b.kind !== -1 && a.takeNumber[p.i]) {
          const position = p.dual ? columnNumber(p.dual.column) : options.takePosition ?? layout.takePosition;
          const inner = p.dual && dualBox(profile, p.dual.column);
          if (position === "left" || position === "both")
            push(left + (inner ? inner.left - 12 : layout.takeOffset) * mm, String(a.takeNumber[p.i]), layout.compact ? "bold" : "regular");
          if (position === "right" || position === "both")
            push(right - (inner?.right ?? 0) * mm + 3 * mm, String(a.takeNumber[p.i]));
        }
        first = false;
      }
      const width = right - left - (p.l + p.r) * mm;
      const used = line.reduce((n, span) => n + span.width, 0);
      const alignment = p.b.alignment ?? (p.centered ? "center" : undefined);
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
        p.l * mm + (p.b.kind === -1 ? notePadding : 0) +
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
    if (p.b.kind === -1) {
      // Dialogue has no spacing of its own; keep it clear of the box.
      y += notePadding + noteGap(k);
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
  };
  for (let k = 0; k < kept.length; k++) {
    paragraph(k);
    const pair = kept[k].dual?.pair;
    if (pair === undefined) continue;
    while (kept[k + 1]?.dual?.pair === pair && kept[k + 1].dual!.column === 1) paragraph(++k);
    const first = { page, y };
    page = pairStart.page; y = pairStart.y;
    let beside = true;
    while (kept[k + 1]?.dual?.pair === pair) { paragraph(++k, beside); beside = false; }
    if (first.page > page || first.page === page && first.y > y) { page = first.page; y = first.y; }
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
  for (const m of noteBoxes)
    pdf.getPage(m.page + (includeCover ? 1 : 0)).drawRectangle({
      x: m.x, y: H - m.y - m.height, width: m.width, height: m.height,
      color: rgb(0.925, 0.933, 0.937), borderColor: rgb(0.682, 0.714, 0.737), borderWidth: 0.75,
    });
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
