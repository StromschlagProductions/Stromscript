import type { EditorView } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import "./navigation-viewport.css";

interface Anchor {
  doc: PMNode;
  block: number;
  id: string;
  offset: number;
  height: number;
  current: () => boolean;
  center?: {obstruction?:HTMLElement;valid:()=>boolean};
}
const anchors = new WeakMap<HTMLElement, ZoomAnchor>();
/** A queued document restore must not overwrite a newer explicit zoom intent. */
export const zoomRevision = (editor: HTMLElement) => anchors.get(editor)?.revision ?? 0;
export const zoomAnchorActive = (editor: HTMLElement) => anchors.get(editor)?.active() ?? false;
export const rememberZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.remember();
export const restoreZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.activate();
export const releaseZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.release();
/** Hold the viewed text while surrounding device chrome changes size. */
export const holdWritingViewport = (editor: HTMLElement) => { const anchor = anchors.get(editor); anchor?.begin(); anchor?.finish(); };
/** Explicit scene navigation replaces the old read position after selecting it. */
export const alignSceneViewport = (editor: HTMLElement, pos: number) => anchors.get(editor)?.align(pos);
/** Return to a writing place: with the text before it, or in the middle. */
export const contextViewport = (editor: HTMLElement, pos: number, share: number) => anchors.get(editor)?.align(pos, undefined, share);
/** Finding navigation uses this same viewport owner, so pagination/zoom cannot
 * later impose an opposing edge scroll. A movable tool may obscure one part. */
export const centerFindingViewport = (editor:HTMLElement,pos:number,obstruction:HTMLElement,valid:()=>boolean) => anchors.get(editor)?.align(pos,{obstruction,valid});

/** An ephemeral viewport lease, never an editor transaction or saved project field.
 * Geometry comes from the live text/scroll boxes, independent of CSS zoom/transform.
 * Late layout/font replies remain covered until the next deliberate navigation;
 * there is no polling loop or arbitrary "layout must finish within N ms" timeout. */
export class ZoomAnchor {
  revision = 0;
  private anchor?: Anchor;
  private remembered = new WeakMap<PMNode, Omit<Anchor, "current"> & { zoom: number; selection: { anchor: number; head: number } }>();
  private frame = 0;
  private resize: ResizeObserver;
  private mutations: MutationObserver;
  private page: HTMLElement;
  private extent: HTMLElement;
  private reserve: HTMLElement;
  constructor(private view: EditorView, private viewport: HTMLElement,
    private scope: () => (() => boolean) | undefined, private zoom: () => number) {
    anchors.set(view.dom, this);
    this.page = view.dom.closest<HTMLElement>("#paper")!;
    this.extent = this.page.parentElement!;
    this.reserve = document.createElement("div");
    this.reserve.className = "script-scroll-reserve"; this.reserve.setAttribute("aria-hidden", "true");
    viewport.append(this.reserve);
    this.resize = new ResizeObserver(this.changed);
    this.mutations = new MutationObserver(this.changed);
    viewport.addEventListener("scroll", this.changed, { passive: true });
    viewport.addEventListener("strom-pagination", this.changed);
    document.addEventListener("wheel", this.wheel, { passive: true, capture: true });
    document.addEventListener("pointerdown", this.pointing, true);
    viewport.addEventListener("touchmove", this.navigate, { passive: true });
    document.addEventListener("keydown", this.keydown, true);
    window.addEventListener("strom-layout", this.changed);
    document.fonts.addEventListener("loadingdone", this.changed);
    document.fonts.addEventListener("loadingerror", this.changed);
  }
  active() {
    const a = this.anchor;
    return !!a && !this.view.isDestroyed && !this.viewport.inert &&
      this.view.state.doc === a.doc && a.current() && (!a.center||a.center.valid()) &&
      a.doc.nodeAt(a.block)?.attrs.id === a.id;
  }
  private observe() {
    this.resize.observe(this.view.dom); this.resize.observe(this.page);
    this.resize.observe(this.extent); this.resize.observe(this.viewport);
    this.mutations.observe(this.page, { attributes: true, attributeFilter: ["style", "data-pagination", "data-pages"] });
    this.mutations.observe(this.extent, { attributes: true, attributeFilter: ["style"] });
    if(this.anchor?.center?.obstruction){this.resize.observe(this.anchor.center.obstruction);this.mutations.observe(this.anchor.center.obstruction,{attributes:true,attributeFilter:['style','open']});}
  }
  /** Only called on actual area/tab navigation, never on autosave or keystrokes.
   * Weak keys neither retain closed documents nor revive changed revisions. */
  remember() {
    if (!this.active()) this.begin();
    if (this.active()) this.remembered.set(this.view.state.doc, { ...this.anchor!, zoom: this.zoom(), selection: this.view.state.selection });
  }
  activate() {
    if (this.active()) { this.finish(); return; }
    this.cancel();
    const saved = this.remembered.get(this.view.state.doc), current = this.scope();
    if (!saved || saved.zoom === this.zoom() || !current || this.viewport.inert ||
      saved.selection.anchor !== this.view.state.selection.anchor || saved.selection.head !== this.view.state.selection.head) return;
    this.anchor = { ...saved, current };
    if (!this.active()) { this.cancel(); return; }
    this.revision++; this.observe(); this.finish();
  }
  /** Keep the original line through a burst, even before an earlier zoom paints. */
  align(pos: number,center?:Anchor['center'],share=0) {
    this.release();
    const current = this.scope(), point = this.view.state.doc.resolve(pos);
    if (!current || this.viewport.inert || !point.depth || !point.parent.isTextblock || !point.parent.attrs.id) return;
    this.anchor = { doc: this.view.state.doc, block: point.before(), id: point.parent.attrs.id,
      offset: point.parentOffset, height: Math.max(8, this.viewport.getBoundingClientRect().height * share), current,...(center?{center}:{}) };
    this.revision++; this.observe(); this.finish();
  }
  begin() {
    const keep = this.active();
    this.revision++;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!keep) {
      this.anchor = undefined;
      this.resize.disconnect(); this.mutations.disconnect();
      const current = this.scope();
      if (!current || this.viewport.inert) return;
      const bounds = this.viewport.getBoundingClientRect(), box = this.view.dom.getBoundingClientRect();
      const left = Math.max(bounds.left, box.left), right = Math.min(bounds.right, box.right);
      if (right <= left || bounds.height <= 0) return;
      // Native point-to-caret hit testing is inconsistent under scaled page
      // gaps in WebKit. Find an actual glyph by live DOM rectangles instead.
      // Paragraph order and text offsets are monotonic vertically: two binary
      // searches avoid scanning a long manuscript on each zoom gesture.
      const blocks = this.view.dom.children;
      let low = 0, high = blocks.length;
      while (low < high) {
        const middle = (low + high) >>> 1;
        if (blocks[middle].getBoundingClientRect().bottom <= bounds.top + 2) low = middle + 1;
        else high = middle;
      }
      outer: for (let i = low; i < blocks.length; i++) {
        const block = blocks[i], rect = block.getBoundingClientRect();
        if (rect.top >= bounds.bottom) break;
        const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const node = walk.currentNode, length = node.textContent?.length ?? 0;
          if (!length || node.parentElement?.closest('[contenteditable="false"]')) continue;
          const range = document.createRange(); range.selectNodeContents(node);
          const text = range.getBoundingClientRect();
          if (text.bottom <= bounds.top + 2 || text.top >= bounds.bottom || text.right <= left || text.left >= right) continue;
          let from = 0, to = length;
          while (from < to) {
            const middle = (from + to) >>> 1;
            range.setStart(node, middle); range.setEnd(node, middle + 1);
            if (range.getBoundingClientRect().top < bounds.top + 2) from = middle + 1;
            else to = middle;
          }
          for (let offset = from; offset < length; offset++) {
            range.setStart(node, offset); range.setEnd(node, offset + 1);
            const glyph = range.getBoundingClientRect();
            if (glyph.top >= bounds.bottom) break;
            if (!glyph.height || glyph.bottom > bounds.bottom || glyph.right <= left || glyph.left >= right) continue;
            const at = this.view.posAtDOM(node, offset), pos = this.view.state.doc.resolve(at);
            if (!pos.depth || !pos.parent.isTextblock || !pos.parent.attrs.id) continue;
            this.anchor = { doc: this.view.state.doc, block: pos.before(), id: pos.parent.attrs.id,
              offset: pos.parentOffset, height: glyph.top - bounds.top, current };
            break outer;
          }
        }
      }
      if (!this.anchor) return;
    }
    this.observe();
  }
  private textRect(pos: number) {
    const point = this.view.domAtPos(pos, 1);
    if (point.node.nodeType === Node.TEXT_NODE && point.node.textContent?.length) {
      const range = document.createRange(), length = point.node.textContent.length;
      const start = Math.min(point.offset, length - 1);
      range.setStart(point.node, start); range.setEnd(point.node, start + 1);
      const rect = range.getBoundingClientRect(); if (rect.height) return rect;
    }
    return this.view.coordsAtPos(pos);
  }
  restore = () => {
    if (!this.anchor) return;
    if (!this.active()) { this.cancel(); return; }
    const a = this.anchor, bounds = this.viewport.getBoundingClientRect();
    const caret = this.textRect(a.block + 1 + a.offset);
    let height=a.height;
    if(a.center){
      const top=bounds.top+8,bottom=bounds.bottom-8,blocked=a.center.obstruction?.getBoundingClientRect();
      let spans:[[number,number],...Array<[number,number]>]=[[top,bottom]];
      if(blocked&&blocked.left<caret.right+4&&blocked.right>caret.left-4&&blocked.bottom>top&&blocked.top<bottom){
        const available:Array<[number,number]>=[];if(blocked.top-8>top)available.push([top,Math.min(bottom,blocked.top-8)]);if(blocked.bottom+8<bottom)available.push([Math.max(top,blocked.bottom+8),bottom]);
        if(available.length)spans=available as typeof spans;
      }
      const [from,to]=spans.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];height=(from+to)/2-bounds.top-(caret.bottom-caret.top)/2;
    }
    const delta = caret.top - bounds.top - height;
    const centerMaximum=a.center?Math.max(0,this.viewport.scrollHeight-this.viewport.clientHeight-this.reserve.offsetHeight):undefined;
    // scrollTop is quantized in some engines. Below 3/4 CSS px another write
    // can oscillate between two equally close integer scroll positions.
    if (Math.abs(delta) > .75 || centerMaximum!==undefined&&this.viewport.scrollTop>centerMaximum+.5) {
      const style = getComputedStyle(this.viewport);
      let logicalHeight = parseFloat(style.height);
      if (style.boxSizing !== "border-box") logicalHeight += parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      const units = bounds.height / logicalHeight || 1;
      if(a.center){
        // Scene navigation owns a pre-existing view-only tail. Finding jumps
        // respect the actual document extent rather than centering into it.
        const next=Math.max(0,Math.min(centerMaximum!,this.viewport.scrollTop+delta/units));
        if(Math.abs(next-this.viewport.scrollTop)>.5)this.viewport.scrollTop=next;
      }else this.viewport.scrollTop += delta / units; // scene anchors keep their established tail
    }
  };
  private changed = () => {
    if (!this.anchor) return;
    this.restore();
    if (!this.anchor || this.frame) return;
    // One post-layout pass; observers/events cover arbitrarily later responses.
    this.frame = requestAnimationFrame(() => { this.frame = 0; this.restore(); });
  };
  finish() { this.changed(); }
  private pointing = (event: PointerEvent) => {
    if (!this.viewport.inert && event.target instanceof Node && this.viewport.contains(event.target)) this.navigate();
  };
  private keydown = (event: KeyboardEvent) => {
    if (!this.viewport.inert && event.target instanceof Node && this.viewport.contains(event.target) && !["Control", "Shift", "Alt", "Meta"].includes(event.key)) this.navigate();
  };
  private navigate = () => { this.remembered.delete(this.view.state.doc); this.cancel(); };
  release() { this.navigate(); }
  private wheel = (event: WheelEvent) => {
    if (!event.ctrlKey && event.target instanceof Node && this.viewport.contains(event.target)) this.navigate();
  };
  cancel = () => {
    if (!this.anchor && !this.frame) return;
    if (this.anchor) this.revision++;
    this.anchor = undefined;
    cancelAnimationFrame(this.frame); this.frame = 0;
    this.resize.disconnect(); this.mutations.disconnect();
  };
  dispose() {
    this.cancel(); anchors.delete(this.view.dom);
    this.reserve.remove();
    this.viewport.removeEventListener("scroll", this.changed);
    this.viewport.removeEventListener("strom-pagination", this.changed);
    document.removeEventListener("wheel", this.wheel, true);
    document.removeEventListener("pointerdown", this.pointing, true);
    this.viewport.removeEventListener("touchmove", this.navigate);
    document.removeEventListener("keydown", this.keydown, true);
    window.removeEventListener("strom-layout", this.changed);
    document.fonts.removeEventListener("loadingdone", this.changed);
    document.fonts.removeEventListener("loadingerror", this.changed);
  }
}
