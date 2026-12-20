// Test-only DOM Range reader; no drawing or native IPC.
/** DOM geometry belongs to the existing editor. Cache line boundaries and only
 * revisit changed text/format; no paragraph or document is written here. */
export interface InkRun { text: string; x: number; y: number; points: number; family: string; color: string; bold: boolean; italic: boolean; underline: boolean }
export interface InkLine { slot?:string; runs: InkRun[]; x: number; y: number; width: number; height: number }
interface Fragment { start: number; end: number; x: number; top: number; width: number; height: number; run: InkRun }
interface NodeLayout { text: string; style: string; width: number; fragments: Fragment[] }
export interface LayoutCounters { rangeReads: number; layoutHits: number; layoutMisses: number; styleReads: number }
const hex = (color: string) => "#" + (color.match(/[\d.]+/g) ?? ["0","0","0"]).slice(0,3).map(n => Math.round(+n).toString(16).padStart(2,"0")).join("");
// CSS keyword serialization is lowercase in Blink; the Canvas enum uses
// camel case. Passing the CSS string directly silently keeps Canvas on auto.
const canvasModes:Record<string,CanvasTextRendering>={geometricprecision:'geometricPrecision',optimizelegibility:'optimizeLegibility',optimizespeed:'optimizeSpeed'};
const canvasRendering=(value:string):CanvasTextRendering=>canvasModes[value.toLowerCase()]??'auto';
const quoted = (content: string) => content === "none" || content === "normal" ? "" : content.replace(/^['"]|['"]$/g, "");
export class ScreenGeometry {
  private nodes = new WeakMap<Text, NodeLayout>();
  private styles = new WeakMap<Element, { signature: string; run: Omit<InkRun, "x"|"y"|"text">; ascent: number; baseline:number; advance: number }>();
  private metric = document.createElement("canvas").getContext("2d")!;
  constructor(public counters: LayoutCounters) {}
  invalidate() { this.nodes = new WeakMap(); this.styles = new WeakMap(); }
  private style(el: Element, dirty: boolean, pseudo?: string) {
    if (!dirty && !pseudo && this.styles.has(el)) return this.styles.get(el)!;
    this.counters.styleReads++;
    const css = getComputedStyle(el, pseudo), pixels = parseFloat(css.fontSize);
    // Spelling waves are transient diagnostics, never an author's underline
    // in the PDF. Still inspect every ancestor for actual document formatting.
    let underlined = (!!pseudo || !el.matches("span.spelling-error")) && css.textDecorationLine.includes("underline");
    if (!pseudo) for (let parent = el.parentElement; parent && !parent.matches(".tiptap,#paper"); parent = parent.parentElement)
      if (!parent.matches("span.spelling-error") && getComputedStyle(parent).textDecorationLine.includes("underline")) { underlined = true; break; }
    const run = { points: Math.round(pixels * .75 * 1000)/1000, family: css.fontFamily.split(/,(?![^\"]*\")/)[0].replace(/["']/g, "").trim(), color: hex(css.color), bold: +css.fontWeight >= 600, italic: css.fontStyle === "italic", underline: underlined };
    this.metric.font = `${css.fontStyle} ${css.fontWeight} ${pixels}px ${css.fontFamily}`;
    this.metric.textRendering = canvasRendering(css.textRendering);
    const measured=this.metric.measureText("Mg"),lineHeight=parseFloat(css.lineHeight);
    const baseline=measured.fontBoundingBoxAscent+(Number.isFinite(lineHeight)?Math.floor((lineHeight-measured.fontBoundingBoxAscent-measured.fontBoundingBoxDescent)/2):0);
    const value = { baseline, signature: JSON.stringify([run,css.lineHeight,css.textTransform,css.textAlign,css.letterSpacing,css.textRendering]), run, ascent: this.metric.measureText("Mg").fontBoundingBoxAscent, advance: this.metric.measureText("M").width };
    if (!pseudo) this.styles.set(el, value);
    return value;
  }
  private rect(node: Text, start: number, end = Math.min(node.length, start + 1)) {
    this.counters.rangeReads++;
    const range = document.createRange(); range.setStart(node, Math.min(start,node.length)); range.setEnd(node, Math.min(end,node.length));
    return range.getBoundingClientRect();
  }
  read(container: HTMLElement, texts: Text[], bounds: DOMRect, scale: number, clipTop: number, clipBottom: number, dirty: boolean, geometry: boolean): InkLine[] {
    const pieces: Fragment[] = [], width = bounds.width / scale;
    let coverBaseline: number | undefined, coverFirst = 0, coverLineHeight = 0;
    if(container.dataset.coverText && texts[0]){
      // Only the noneditable title page: an empty zero-size inline block has
      // its bottom edge exactly on the actual CSS baseline. Canvas font bounds
      // plus a DOM glyph rectangle are not that baseline on every engine.
      // Never insert probes in the editable ProseMirror document.
      coverLineHeight=parseFloat(getComputedStyle(container).lineHeight);
      const probe=document.createElement('span');
      probe.style.cssText='display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline';
      (texts[0].parentElement??container).prepend(probe);
      coverBaseline=(probe.getBoundingClientRect().top-bounds.top)/scale;
      probe.remove();
      coverFirst=this.rect(texts[0],0).top;
      const after=container.getBoundingClientRect();
      if(Math.abs(after.height-bounds.height)>.001||Math.abs(after.width-bounds.width)>.001)
        throw Error('Baseline probe changed title-page geometry');
    }
    // Text-node positions are monotonic within a paragraph, including the
    // existing page spacers. Binary search avoids scanning a huge paragraph.
    let lo = 0, hi = texts.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1, n = texts[mid], r = this.rect(n, Math.max(0,n.length - 1), n.length); if (r.bottom < clipTop) lo = mid + 1; else hi = mid; }
    for (let i = lo; i < texts.length; i++) {
      const node = texts[i]; if (!node.length) continue;
      const first = this.rect(node, 0); if (first.top > clipBottom) break;
      const parent = node.parentElement!, font = this.style(parent, dirty), old = this.nodes.get(node), text = node.data;
      const covered = old && (!old.fragments.length || ((old.fragments[0].start === 0 || bounds.top+old.fragments[0].top*scale <= clipTop) && (old.fragments.at(-1)!.end === text.length || bounds.top+(old.fragments.at(-1)!.top+old.fragments.at(-1)!.height)*scale >= clipBottom)));
      if (old && covered && old.text === text && old.style === font.signature && old.width === width && !geometry) {
        pieces.push(...old.fragments.filter(f => bounds.top + (f.top + f.height) * scale >= clipTop && bounds.top + f.top * scale <= clipBottom)); this.counters.layoutHits++; continue;
      }
      this.counters.layoutMisses++;
      const fragments: Fragment[] = [];
      let start = 0;
      if (old && !geometry && old.style === font.signature && old.width === width && (old.fragments[0]?.start === 0 || !old.fragments.length || bounds.top + old.fragments[0].top * scale <= clipTop)) {
        let prefix = 0; while (prefix < Math.min(old.text.length,text.length) && old.text.charCodeAt(prefix) === text.charCodeAt(prefix)) prefix++;
        const affectedTop=old.fragments.find(f=>f.end>=prefix)?.top??Infinity;
        for (const f of old.fragments) { if (f.top>=affectedTop-.5) break; fragments.push(f); start = f.end; }
      }
      // For a text node spanning many lines, jump directly to the viewport.
      if (text.length > 2048 && this.rect(node,start).bottom < clipTop) {
        let a = start, b = text.length;
        while (a < b) { const mid = (a + b) >>> 1; if (this.rect(node, mid).bottom < clipTop) a = mid + 1; else b = mid; }
        start = a; const y = this.rect(node,start).top; a = 0; b = start;
        while (a < b) { const mid = (a + b) >>> 1; if (this.rect(node,mid).top < y - .5) a = mid + 1; else b = mid; } start = a;
      }
      while (start < text.length) {
        const initial = this.rect(node, start); if (initial.top > clipBottom) break;
        let a = start + 1, b = text.length;
        while (a < b) { const mid = (a + b) >>> 1; if (this.rect(node,mid).top <= initial.top + .5) a = mid + 1; else b = mid; }
        let end = a; if (end < text.length && /[\uD800-\uDBFF]/.test(text[end-1]) && /[\uDC00-\uDFFF]/.test(text[end])) end++;
        const box = this.rect(node,start,end), raw = text.slice(start,end).replace(/[\r\n\u2028]/g, "");
        const transform = getComputedStyle(parent).textTransform;
        const label = transform === "uppercase" ? raw.toLocaleUpperCase("de") : raw;
        const make=(from:number,to:number,rect:DOMRect,label:string):Fragment=>({start:from,end:to,x:(rect.left-bounds.left)/scale,top:(initial.top-bounds.top)/scale,width:rect.width/scale,height:initial.height/scale,
          run:{...font.run,text:label,x:(rect.left-bounds.left)/scale,y:coverBaseline===undefined?(initial.top-bounds.top)/scale+font.ascent:coverBaseline+Math.round((initial.top-coverFirst)/scale/coverLineHeight)*coverLineHeight}});
        if(getComputedStyle(parent).textAlign==="justify"||raw.includes("\t")){
          let offset=start;for(const match of text.slice(start,end).matchAll(/\S+|[ \t]+/g)){const chunk=match[0],from=start+match.index!,to=from+chunk.length;if(chunk.trim())fragments.push(make(from,to,this.rect(node,from,to),transform==="uppercase"?chunk.toLocaleUpperCase("de"):chunk));offset=to;}
          if(offset<end)fragments.push(make(offset,end,this.rect(node,offset,end),text.slice(offset,end)));
        }else fragments.push(make(start,end,box,label));start=end;
        // Stop once the unchanged suffix has the same line boundary. Positions
        // may shift vertically, but text and native raster remain reusable.
        if (old && old.style === font.signature && old.width === width) {
          const delta = text.length - old.text.length, match = old.fragments.find((q,index) => (index===0||old.fragments[index-1].top<q.top-.5)&&q.start + delta === start && old.text.slice(q.start) === text.slice(start));
          if (match && Math.abs((this.rect(node,start).left-bounds.left)/scale-match.x)<.01) {
            const anchor = this.rect(node,start), dx = (anchor.left - bounds.left) / scale - match.x, dy = (anchor.top - bounds.top) / scale - match.top;
            for (const q of old.fragments.filter(q => q.start >= match.start)) fragments.push({ ...q, start: q.start + delta, end: q.end + delta, x: q.x + dx, top: q.top + dy, run: { ...q.run, x: q.run.x + dx, y: q.run.y + dy } });
            break;
          }
        }
      }
      const kept = fragments.filter(f=>bounds.top+(f.top+f.height)*scale >= clipTop-250 && bounds.top+f.top*scale <= clipBottom+250);
      this.nodes.set(node, { text, style: font.signature, width, fragments:kept });
      pieces.push(...fragments.filter(f => bounds.top + (f.top + f.height) * scale >= clipTop && bounds.top + f.top * scale <= clipBottom));
    }
    const lines: InkLine[] = [];
    for (const piece of pieces) {
      if (!piece.run.text) continue;
      let line = lines.find(line => Math.abs(line.runs[0].y - piece.run.y) < .5);
      if (!line) { line = { slot:"text:"+Math.round(piece.run.y*64), runs: [], x: piece.x, y: piece.top, width: piece.width, height: piece.height }; lines.push(line); }
      const right = Math.max(line.x + line.width, piece.x + piece.width), bottom = Math.max(line.y + line.height,piece.top + piece.height);
      line.x = Math.min(line.x,piece.x); line.y = Math.min(line.y,piece.top); line.width = right - line.x; line.height = bottom - line.y; line.runs.push(piece.run);
    }
    // Pseudo labels are part of the existing layout, not new author text.
    for (const side of ["::before", "::after"]) {
      const css = getComputedStyle(container,side), value = quoted(css.content); if (!value || css.display === "none") continue;
      const font = this.style(container,true,side), parentFont = this.style(container,dirty);
      this.metric.font = `${css.fontStyle} ${css.fontWeight} ${parseFloat(css.fontSize)}px ${css.fontFamily}`;
      this.metric.textRendering = canvasRendering(css.textRendering);
      const w = this.metric.measureText(value).width;
      const absolute = css.position === "absolute", first = lines[0], last = lines.at(-1);
      let x = absolute ? parseFloat(css.left) : side === "::before" ? (first?.x ?? 0) - w : (last ? last.x + last.width : 0);
      if (!Number.isFinite(x)) x = 0;
      const leading = parseFloat(css.top) || 0;
      const baseline = absolute ? leading + font.baseline : (side === "::before" ? first : last)?.runs[0]?.y ?? parentFont.ascent;
      const top = baseline - font.ascent;
      if (bounds.top + (top + parseFloat(css.fontSize)) * scale < clipTop || bounds.top + top * scale > clipBottom) continue;
      const run={ ...font.run, text: value, x, y: baseline };
      const neighbour=lines.find(line=>Math.abs(line.runs[0].y-baseline)<.5 && x+w>=line.x-6 && x<=line.x+line.width+6);
      if(neighbour){const right=Math.max(neighbour.x+neighbour.width,x+w);neighbour.x=Math.min(neighbour.x,x);neighbour.width=right-neighbour.x;neighbour.y=Math.min(neighbour.y,top);neighbour.height=Math.max(neighbour.height,top+parseFloat(css.fontSize)*1.4-neighbour.y);neighbour.runs.push(run);}
      else lines.push({ slot:side, x, y: top, width: w, height: parseFloat(css.fontSize) * 1.4, runs: [run] });
    }
    return lines;
  }
}
