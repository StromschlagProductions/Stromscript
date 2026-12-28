import { heldBy } from "./pointer-hold";
import type { Editor } from "@tiptap/core";
import { activeEntry } from "./workspace";
import { channels, modes } from "./role-solo";
import { collectRoleRows } from "./role-channel-rows";
import { overviewActive, overviewState, overviewSize, setOverviewSize, setOverview } from "./page-overview-state";
import { outputFontMetricRounding } from "./font-metrics";
import { outputOriginalFonts } from "./original-fonts";
import { alignSceneViewport, releaseZoomViewport } from "./zoom-anchor";
import { revealSceneTarget } from "./scene-focus-state";
import { captureOutputRequest, type OutputRequest, type OutputResult } from "./output-host";
import type { OverviewPlan } from "./output";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "./page-overview.css";

/** Render the actual, unfiltered PDF, with a separate non-exportable marker layer.
 * One cancellable output worker and visible-page rasterisation keep work bounded.
 * The live editor, its state, history, filters and decorations survive untouched. */
export function initializePageOverview(editor: Editor, toggle: HTMLButtonElement,
  zoom: HTMLElement, request: () => OutputRequest) {
  const main = document.querySelector<HTMLElement>("main")!;
  const frame = document.querySelector<HTMLElement>("#script-frame")!;
  const grid = document.createElement("section");
  grid.id = "page-overview"; grid.hidden = true; grid.setAttribute("aria-label", "Seitenübersicht");
  const status = document.createElement("p"); status.role = "status";
  const pages = document.createElement("div"); pages.className = "overview-pages";
  grid.append(status, pages); main.append(grid);
  const viewMenu = [...document.querySelectorAll("header nav > details")].find(menu => menu.querySelector("summary")?.textContent === "Ansicht")!;
  const sizes = document.createElement("details"); sizes.className = "submenu"; sizes.id = "overview-size-menu";
  const summary = document.createElement("summary"); summary.textContent = "Seitenübersicht"; summary.setAttribute("aria-haspopup", "menu");
  // Hover already opens a submenu; clicking/tapping its heading must keep it
  // open instead of immediately reversing that pointer-over transition.
  summary.onclick = event => { event.preventDefault(); sizes.open = true; };
  const sizeMenu = document.createElement("div"); sizeMenu.className = "submenu-items";
  sizeMenu.role = "menu"; sizeMenu.setAttribute("aria-label", "Vorschaugröße der Seitenübersicht");
  sizes.append(summary, sizeMenu); viewMenu.querySelector(".menu-items")!.append(sizes);
  const sizeButtons = ([['small', 'Klein'], ['large', 'Groß']] as const).map(([size, label]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    b.id = `overview-size-${size}`; b.role = "menuitemradio"; b.setAttribute("aria-label", label);
    b.onclick = () => setOverviewSize(size); sizeMenu.append(b); return b;
  });
  let generation = 0, worker: Worker | undefined, cancelOutput: (() => void) | undefined;
  let pdf: import("pdfjs-dist").PDFDocumentProxy | undefined;
  let loading: import("pdfjs-dist").PDFDocumentLoadingTask | undefined;
  let observer: IntersectionObserver | undefined;
  let output: OutputResult | undefined, plan: OverviewPlan | undefined;
  let scroll = { top: 0, left: 0 }, owner = activeEntry();
  let stale = true, timer: ReturnType<typeof setTimeout> | undefined;
  let plannedDoc = editor.state.doc, plannedLayout = "";
  const layoutStamp = () => [document.body.dataset.profile, document.body.dataset.layoutGeometry, document.body.dataset.cast, document.body.dataset.castAlignment,
    getComputedStyle(document.documentElement).getPropertyValue("--heading-font"),
    getComputedStyle(document.documentElement).getPropertyValue("--hybrid-font")].join("|");
  const tasks = new Set<import("pdfjs-dist").RenderTask>();
  const visible = new Set<HTMLElement>(), painted = new WeakSet<HTMLElement>();
  let painting = false;
  function applySize() {
    grid.dataset.size = overviewSize();
    sizeButtons.forEach((b, i) => b.setAttribute("aria-checked", String(overviewSize() === (i ? "large" : "small"))));
  }
  function markers() {
    if (!plan) return;
    const rows = collectRoleRows(editor), colors = new Map([...rows.roles, ...rows.sounds].map(row => [row.channel, row.color]));
    const selected = overviewState().selected;
    for (const sheet of pages.querySelectorAll<HTMLElement>(".overview-sheet")) {
      const svg = sheet.querySelector("svg")!; svg.replaceChildren();
      const page = Number(sheet.dataset.page);
      for (const mark of plan.marks) {
        if (mark.page !== page || !selected.has(mark.channel)) continue;
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        for (const key of ["x", "y", "width", "height"] as const) rect.setAttribute(key, String(mark[key]));
        rect.setAttribute("fill", colors.get(mark.channel) ?? "#aaaaaa");
        rect.setAttribute("fill-opacity", ".34"); rect.dataset.channel = mark.channel; svg.append(rect);
      }
    }
  }
  function cancel() {
    generation++; cancelOutput?.(); cancelOutput = undefined; worker?.terminate(); worker = undefined;
    observer?.disconnect(); observer = undefined; visible.clear();
    for (const task of tasks) task.cancel(); tasks.clear();
    void loading?.destroy().catch(() => {}); loading = undefined; pdf = undefined;
  }
  async function paint() {
    if (painting) return;
    painting = true;
    try {
      while (pdf && overviewActive()) {
        const sheet = [...visible].find(sheet => !painted.has(sheet));
        if (!sheet) break;
        painted.add(sheet);
        const ticket = generation, document = pdf;
        const page = await document.getPage(Number(sheet.dataset.pdfPage));
        if (ticket !== generation) continue;
        const canvas = sheet.querySelector("canvas")!, context = canvas.getContext("2d")!;
        // Same pixels in both sizes, enough for a crisp large thumbnail at DPR 2.
        const viewport = page.getViewport({ scale: 540 / page.getViewport({ scale: 1 }).width });
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        const task = page.render({ canvas, canvasContext: context, viewport }); tasks.add(task);
        try { await task.promise; sheet.dataset.rendered = "true"; }
        finally { tasks.delete(task); page.cleanup(); }
      }
    } catch (error) {
      if ((error as Error).name !== "RenderingCancelledException" && overviewActive()) status.textContent = `Vorschau fehlgeschlagen: ${String(error)}`;
    } finally { painting = false; if (pdf && [...visible].some(sheet => !painted.has(sheet))) void paint(); }
  }
  function jump(anchor?: OverviewPlan["anchors"][number]) {
    if (!anchor) { leave(); return; }
    const filtered = modes(editor.state.doc);
    const blocks: { id: string; pos: number; length: number; i: number }[] = [];
    editor.state.doc.forEach((node, pos, i) => blocks.push({ id: node.attrs.id, pos, length: node.content.size, i }));
    const original = blocks.find(block => block.id === anchor.blockId);
    if (!original) return;
    const target = filtered?.[original.i] === "hide"
      ? blocks.find(block => block.i > original.i && filtered[block.i] !== "hide")
        ?? [...blocks].reverse().find(block => block.i < original.i && filtered[block.i] !== "hide") : original;
    leave(false);
    if (!target) { status.textContent = "Das Seitenziel ist durch Solo/Mute ausgeblendet."; return; }
    const pos = target.pos + 1 + (target === original ? Math.min(anchor.offset, target.length) : 0);
    releaseZoomViewport(editor.view.dom);
    editor.chain().command(({ tr, state }) => { revealSceneTarget(state, tr, pos); return true; }).setTextSelection(pos).focus(undefined, { scrollIntoView: false }).run();
    alignSceneViewport(editor.view.dom, pos);
    if (target !== original) {
      const hint = document.querySelector("#hint");
      if (hint) hint.textContent = "Seitenziel durch Solo/Mute ausgeblendet – nächste sichtbare Skriptstelle.";
    }
  }
  async function render() {
    clearTimeout(timer); cancel(); const ticket = generation, entry = activeEntry();
    output = undefined; plan = undefined; pages.replaceChildren(); applySize();
    if (!entry || !overviewActive() || main.inert) { stale = true; return; }
    status.textContent = "Vollständige Seiten werden vorbereitet …"; grid.dataset.ready = "pending";
    stale = false;
    plannedDoc = editor.state.doc; plannedLayout = layoutStamp();
    try {
      const intent = captureOutputRequest(request()); intent.options = { ...intent.options, overviewChannels: [...channels(editor.state.doc)] };
      const [rounding, originals, renderer] = await Promise.all([
        outputFontMetricRounding(), outputOriginalFonts(intent.document, intent.options.originalFonts), import("pdfjs-dist"),
      ]);
      if (ticket !== generation || activeEntry() !== entry) return;
      intent.options = { ...intent.options, fontMetricRounding: rounding, originalFonts: originals };
      renderer.GlobalWorkerOptions.workerSrc = workerUrl;
      output = await new Promise<OutputResult>((resolve, reject) => {
        const current = worker = new Worker(new URL("./output-worker.ts", import.meta.url), { type: "module" });
        const timeout = setTimeout(() => { current.terminate(); reject(Error("Seitenaufbereitung hat zu lange gedauert.")); }, 120000);
        const finish = () => { clearTimeout(timeout); current.terminate(); if (worker === current) worker = undefined; cancelOutput = undefined; };
        cancelOutput = () => { finish(); reject(new DOMException("Ansicht gewechselt", "AbortError")); };
        current.onmessage = ({ data }) => { finish(); data.ok ? resolve(data) : reject(Error(data.message)); };
        current.onerror = () => { finish(); reject(Error("Seitenaufbereitung fehlgeschlagen.")); };
        current.postMessage({ id: ticket, request: intent });
      });
      if (ticket !== generation || activeEntry() !== entry) return;
      plan = output.overview;
      loading = renderer.getDocument({ data: output.bytes, isEvalSupported: false, useWasm: false });
      const loaded = await loading.promise;
      if (ticket !== generation || activeEntry() !== entry) return;
      pdf = loaded;
      const cover = output.pageCount - output.scriptPageCount;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) entry.isIntersecting ? visible.add(entry.target as HTMLElement) : visible.delete(entry.target as HTMLElement);
        void paint();
      }, { root: main, rootMargin: "500px" });
      for (let n = 0; n < output.pageCount; n++) {
        const number = n - cover;
        const b = document.createElement("button"); b.type = "button"; b.className = "overview-page";
        b.setAttribute("aria-label", number < 0 ? "Titelblatt – zurück zum Schreiben" : `Seite ${number + 1} im Skript öffnen`);
        b.onclick = () => { if (entry === activeEntry() && ticket === generation) jump(plan?.anchors.find(a => a.page === number)); };
        const sheet = document.createElement("span"); sheet.className = "overview-sheet";
        sheet.dataset.page = String(number); sheet.dataset.pdfPage = String(n + 1);
        const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 595.2755905511812 841.8897637795277"); svg.setAttribute("aria-hidden", "true");
        sheet.append(canvas, svg);
        const label = document.createElement("span"); label.className = "overview-number"; label.textContent = number < 0 ? "Titelblatt" : String(number + 1);
        b.append(sheet, label); pages.append(b); observer.observe(sheet);
        if (n % 20 === 19) await new Promise(resolve => setTimeout(resolve, 0));
        if (ticket !== generation) return;
      }
      markers(); grid.dataset.ready = "true"; status.textContent = "";
    } catch (error) {
      if (ticket !== generation || (error as Error).name === "AbortError") return;
      stale = true; grid.dataset.ready = "failed"; status.textContent = `Seitenübersicht konnte nicht geladen werden: ${String(error)}`;
    }
  }
  function leave(restore = true) {
    setOverview(false); grid.hidden = true; zoom.hidden = false; frame.inert = false;
    toggle.setAttribute("aria-pressed", "false");
    // Cancel work; retain the selected channels and size, not canvases/PDF buffers.
    cancel(); output = undefined; plan = undefined; stale = true; pages.replaceChildren();
    if (restore) { main.scrollTop = scroll.top; main.scrollLeft = scroll.left; editor.view.focus(); main.scrollTop = scroll.top; main.scrollLeft = scroll.left; }
  }
  toggle.onclick = () => {
    if (overviewActive()) { leave(); return; }
    if (!activeEntry()) return;
    window.dispatchEvent(new Event("strom-open-script"));
    scroll = { top: main.scrollTop, left: main.scrollLeft };
    releaseZoomViewport(editor.view.dom);
    setOverview(true); grid.hidden = false; zoom.hidden = true; frame.inert = true;
    toggle.setAttribute("aria-pressed", "true"); main.scrollTop = main.scrollLeft = 0; applySize(); void render();
  };
  window.addEventListener("strom-overview-highlights", markers);
  window.addEventListener("strom-overview-size", applySize);
  applySize();
  const invalidate = () => {
    if (!stale && plannedDoc === editor.state.doc && plannedLayout === layoutStamp()) return;
    stale = true;
    if (!overviewActive() || main.inert) return;
    clearTimeout(timer); timer = setTimeout(() => { if (!stale || heldBy(pages, invalidate)) return; void render(); }, 120);
  };
  editor.on("update", invalidate);
  window.addEventListener("strom-layout", invalidate);
  window.addEventListener("strom-font-resources", () => { stale = true; invalidate(); });
  window.addEventListener("strom-document-changed", () => {
    if (activeEntry() !== owner) {
      owner = activeEntry(); cancel(); pages.replaceChildren(); applySize();
      if (!owner) leave(false); else if (overviewActive()) void render();
    }
  });
  // Authoring in another main area must not keep rebuilding an invisible PDF.
  // Retain the view choices and rebuild once, with the current document, on return.
  const areaObserver = new MutationObserver(() => {
    if (!overviewActive()) return;
    if (main.inert) { clearTimeout(timer); cancel(); stale = true; }
    else if (stale) void render();
  });
  areaObserver.observe(main, { attributes: true, attributeFilter: ["inert"] });
  editor.on("destroy", () => { areaObserver.disconnect(); cancel(); });
}
