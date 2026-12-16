import type { Editor } from "@tiptap/core";
/** B17 integration experiment: paint only. ProseMirror remains the sole owner
 * of edits, selection, history, clipboard, pagination and all saved data. */
export function initializeGdiSurface(editor: Editor) {
  const bridge = (window as any).__TAURI__?.core;
  if (!bridge || !location.search.includes("b17gdi=1")) return;
  const main = document.querySelector<HTMLElement>("main")!;
  const paper = document.querySelector<HTMLElement>("#paper")!;
  const canvas = document.createElement("canvas"); canvas.id = "b17-gdi-surface"; canvas.ariaHidden = "true";
  Object.assign(canvas.style, { position: "fixed", pointerEvents: "none", zIndex: "10" }); document.body.append(canvas);
  const style = document.createElement("style");
  style.textContent = `body.b17-gdi-ready .tiptap p, body.b17-gdi-ready .tiptap p * { -webkit-text-fill-color: transparent; caret-color: black; }
body.b17-gdi-ready .tiptap p::before, body.b17-gdi-ready .tiptap p::after { -webkit-text-fill-color: currentColor; }
@media print { #b17-gdi-surface { display:none!important; } body.b17-gdi-ready .tiptap p,body.b17-gdi-ready .tiptap p * {-webkit-text-fill-color:currentColor;} }`;
  document.head.append(style);
  const context = canvas.getContext("2d")!, measure = document.createElement("canvas").getContext("2d")!;
  let frame = 0, revision = 0, busy = false, rerun = false, destroyed = false;
  const stats = (window as any).__STROM_GDI = { status: "starting", engine: "", renders: 0, stale: 0, lastError: "", lastMs: 0, runCount: 0, paintMs: 0, readyMs: 0, limitation: "Experimental text-node projection; generated decorations still use WebView2. Not B17 acceptance." };
  const reset = () => { document.body.classList.remove("b17-gdi-ready"); context.clearRect(0, 0, canvas.width, canvas.height); };
  const schedule = () => { revision++; if (busy) { rerun = true; return; } if (!frame) frame = requestAnimationFrame(render); };
  async function render() {
    frame = 0; if (destroyed) return;
    const token = revision, doc = editor.state.doc, start = performance.now(), viewport = main.getBoundingClientRect();
    if (document.body.classList.contains("production-area") || document.body.classList.contains("workshop-moving")) { reset(); return; }
    const zoom = paper.getBoundingClientRect().width / paper.offsetWidth, dpr = devicePixelRatio;
    if (!(zoom > 0) || viewport.width < 1 || viewport.height < 1) { reset(); stats.status = "idle"; return; }
    const runs: any[] = [], paragraphs = new Set<HTMLElement>();
    // Hit-test the visible viewport instead of walking every paragraph in a
    // 284-page document. Paragraph boxes cover the writing column.
    const x = Math.max(viewport.left + 2, Math.min(viewport.right - 2, paper.getBoundingClientRect().left + paper.getBoundingClientRect().width / 2));
    for (let y = viewport.top + 2; y < viewport.bottom; y += 6) {
      for (const element of document.elementsFromPoint(x, y)) {
        const p = element.closest<HTMLElement>(".tiptap p"); if (p) { paragraphs.add(p); break; }
      }
    }
    for (const p of paragraphs) {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let node: Node | null;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement!, css = getComputedStyle(parent);
        // A locally imported different face must never be silently substituted.
        if (!css.fontFamily.toLowerCase().includes("courier prime")) { reset(); stats.status = "unsupported-font"; return; }
        const pixels = Number.parseFloat(css.fontSize), points = pixels * .75;
        measure.font = `${css.fontStyle} ${css.fontWeight} ${pixels}px "Courier Prime"`;
        const ascent = measure.measureText("Mg").fontBoundingBoxAscent;
        const colorParts = css.color.match(/[\d.]+/g) ?? ["0", "0", "0"];
        const color = "#" + colorParts.slice(0, 3).map(n => Math.round(Number(n)).toString(16).padStart(2, "0")).join("");
        let offset = 0, current: any;
        for (const character of node.textContent ?? "") {
          const range = document.createRange(); range.setStart(node, offset); offset += character.length; range.setEnd(node, offset);
          const box = range.getBoundingClientRect(); if (!box.width || box.bottom < viewport.top || box.top > viewport.bottom) continue;
          const y = (box.top - viewport.top) / zoom + ascent;
          const text = css.textTransform === "uppercase" ? character.toUpperCase() : character;
          if (current && Math.abs(current.y - y) < .2) current.text += text;
          else { current = { text, x: (box.left - viewport.left) / zoom, y, points, color, bold: Number(css.fontWeight) >= 600, italic: css.fontStyle === "italic", underline: false }; runs.push(current); }
        }
      }
    }
    busy = true; stats.status = "rendering";
    try {
      const reply = await bridge.invoke("native_gdi_render", { request: { width: Math.ceil(viewport.width * dpr), height: Math.ceil(viewport.height * dpr), scale: zoom * dpr, runs } });
      const image = new Image(); image.src = "data:image/png;base64," + reply.png; await image.decode();
      if (destroyed || token !== revision || doc !== editor.state.doc) { stats.stale++; return; }
      if (!reply.engine.includes("QWindowsFontEngine") || reply.points !== 12 || reply.family !== "Courier Prime") throw new Error("GDI not confirmed");
      canvas.width = image.width; canvas.height = image.height;
      Object.assign(canvas.style, { left: viewport.left + "px", top: viewport.top + "px", width: viewport.width + "px", height: viewport.height + "px" });
      context.drawImage(image, 0, 0); document.body.classList.add("b17-gdi-ready");
      Object.assign(stats, { status: "ready", engine: reply.engine, renders: stats.renders + 1, lastMs: performance.now() - start, runCount: runs.length, paintMs: reply.paintMs });
      if (!stats.readyMs) stats.readyMs = performance.now();
      window.dispatchEvent(new Event("strom-gdi-painted"));
    } catch (error) { reset(); stats.status = "failed"; stats.lastError = String(error).slice(0, 160); }
    finally { busy = false; if (rerun) { rerun = false; schedule(); } }
  }
  editor.on("update", schedule);
  main.addEventListener("strom-pagination", schedule);
  main.addEventListener("scroll", () => { reset(); schedule(); }, { passive: true });
  window.addEventListener("resize", () => { reset(); schedule(); });
  window.addEventListener("strom-document-changed", () => { reset(); schedule(); });
  const geometry = new ResizeObserver(schedule); geometry.observe(main); geometry.observe(paper);
  document.querySelector("#workshop")?.addEventListener("transitionend", schedule);
  editor.on("destroy", () => { destroyed = true; revision++; geometry.disconnect(); cancelAnimationFrame(frame); canvas.remove(); style.remove(); });
  document.fonts.ready.then(schedule);
}
