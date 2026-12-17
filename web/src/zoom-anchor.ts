import type { EditorView } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";

interface Anchor {
  doc: PMNode;
  block: number;
  id: string;
  offset: number;
  height: number;
  current: () => boolean;
}
const anchors = new WeakMap<HTMLElement, ZoomAnchor>();
/** A queued document restore must not overwrite a newer explicit zoom intent. */
export const zoomRevision = (editor: HTMLElement) => anchors.get(editor)?.revision ?? 0;
export const zoomAnchorActive = (editor: HTMLElement) => anchors.get(editor)?.active() ?? false;
export const rememberZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.remember();
export const restoreZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.activate();
export const releaseZoomViewport = (editor: HTMLElement) => anchors.get(editor)?.release();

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
  constructor(private view: EditorView, private viewport: HTMLElement,
    private scope: () => (() => boolean) | undefined, private zoom: () => number) {
    anchors.set(view.dom, this);
    this.page = view.dom.closest<HTMLElement>("#paper")!;
    this.extent = this.page.parentElement!;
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
      this.view.state.doc === a.doc && a.current() &&
      a.doc.nodeAt(a.block)?.attrs.id === a.id;
  }
  private observe() {
    this.resize.observe(this.view.dom); this.resize.observe(this.page);
    this.resize.observe(this.extent); this.resize.observe(this.viewport);
    this.mutations.observe(this.page, { attributes: true, attributeFilter: ["style", "data-pagination", "data-pages"] });
    this.mutations.observe(this.extent, { attributes: true, attributeFilter: ["style"] });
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
      // Probe the visible manuscript, not the current selection (which may be
      // many pages away). Skip real page gaps and non-text decorations.
      for (let y = bounds.top + 8; y < bounds.bottom - 8; y += 12) {
        const x = (left + right) / 2, native = document as Document & {
          caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
          caretRangeFromPoint?: (x: number, y: number) => Range | null;
        };
        const point = native.caretPositionFromPoint?.(x, y), range = point ? null : native.caretRangeFromPoint?.(x, y);
        const node = point?.offsetNode ?? range?.startContainer;
        let offset = point?.offset ?? range?.startOffset;
        // Native hit tests may return the trailing paragraph boundary. Keep an
        // actual character rather than an empty range beyond the final glyph.
        if (node?.nodeType === Node.TEXT_NODE && node.textContent?.length && offset !== undefined) offset = Math.min(offset, node.textContent.length - 1);
        let at = node && offset !== undefined && this.view.dom.contains(node) ? this.view.posAtDOM(node, offset) : -1;
        if (at < 0) at = this.view.posAtCoords({ left: x, top: y })?.pos ?? -1;
        if (at < 0) continue;
        const pos = this.view.state.doc.resolve(at);
        if (!pos.depth || !pos.parent.isTextblock || !pos.parent.textContent || !pos.parent.attrs.id) continue;
        at = Math.min(at, pos.end() - 1);
        const caret = this.textRect(at);
        if (caret.bottom <= bounds.top || caret.top >= bounds.bottom || caret.left < left - 1 || caret.right > right + 1) continue;
        this.anchor = { doc: this.view.state.doc, block: pos.before(), id: pos.parent.attrs.id,
          offset: at - pos.start(), height: caret.top - bounds.top, current };
        break;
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
    const delta = caret.top - bounds.top - a.height;
    // scrollTop is quantized in some engines. Below 3/4 CSS px another write
    // can oscillate between two equally close integer scroll positions.
    if (Math.abs(delta) > .75) {
      const style = getComputedStyle(this.viewport);
      let logicalHeight = parseFloat(style.height);
      if (style.boxSizing !== "border-box") logicalHeight += parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      const units = bounds.height / logicalHeight || 1;
      this.viewport.scrollTop += delta / units; // the browser clamps real limits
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
  private zoomControl(target: EventTarget | null) { return target instanceof Element && !!target.closest("#zoom, label.zoom"); }
  private pointing = (event: PointerEvent) => {
    if (!this.viewport.inert && !this.zoomControl(event.target)) this.navigate();
  };
  private keydown = (event: KeyboardEvent) => {
    if (!this.viewport.inert && !this.zoomControl(event.target) && !["Control", "Shift", "Alt", "Meta"].includes(event.key)) this.navigate();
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
