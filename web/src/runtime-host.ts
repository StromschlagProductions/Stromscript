import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { RuntimeWorkerClient } from "../../shared/runtime-analysis/worker-client.js";
import type { AnalysisDocument, AnalysisResult, Span } from "../../shared/runtime-analysis/index.js";
import { cursorIndex } from "./runtime-cursor";
import { activeEntry, workspace, type Entry } from "./workspace";

const runtimeKeys = ["runtimeTotal", "runtimeScene", "runtimeCursor"];
function enabled() {
  try { return JSON.parse(localStorage.getItem("stromscript-status-display") ?? "[]").some((key: string) => runtimeKeys.includes(key)); }
  catch { return false; }
}
function seconds(span: Span) {
  const clock = (value: number) => `${Math.floor(Math.round(value) / 60)}:${String(Math.round(value) % 60).padStart(2, "0")}`;
  return `≈ ${clock(span.estimate)} (${clock(span.low)}–${span.high === null ? "offen" : clock(span.high)})`;
}
/** Local, optional projection. Never dispatches an author transaction or save.
 * One worker, one newest analysis request, one result per open document. */
export function initializeRuntime(editor: Editor) {
  type Cache = { content: PMNode["content"]; timeline: AnalysisResult; scenes: Map<string, Span>; locate: ReturnType<typeof cursorIndex> };
  const cache = new Map<Entry, Cache>();
  const paragraphs = new WeakMap<PMNode, AnalysisDocument["blocks"][number]>();
  let client: RuntimeWorkerClient | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  let owner: Entry | undefined, content: PMNode["content"] | undefined, epoch = 0, revision = 0, lastDisplay = "";
  let visible = enabled();
  const emit = (values: Record<string, string>) => {
    const stamp = JSON.stringify(values);
    if (stamp === lastDisplay) return;
    lastDisplay = stamp;
    window.dispatchEvent(new CustomEvent("strom-runtime", { detail: values }));
  };
  const unavailable = (message: string) => emit(Object.fromEntries(runtimeKeys.map(key => [key, message])));
  const position = () => {
    const from = editor.state.selection.$from;
    return { blockId: from.parent.attrs.id as string, offset: from.parentOffset };
  };
  const render = (result: Cache) => {
    try {
      const location = result.locate(position());
      const scene = result.scenes.get(location.sceneId);
      emit({ runtimeTotal: `Spielzeit ${seconds(result.timeline.total)}`,
        runtimeScene: scene ? `Szenenzeit ${seconds(scene)}` : "Szenenzeit nicht verfügbar",
        runtimeCursor: location.available ? `Dialogposition ${seconds(location.position)}` : "Dialogposition nicht verfügbar" });
    } catch { unavailable("Spielzeitposition nicht verfügbar"); }
  };
  const stop = () => { clearTimeout(timer); timer = undefined; client?.dispose(); client = undefined; };
  const update = () => {
    if (!visible) return;
    const entry = activeEntry(), nextContent = editor.state.doc.content;
    if (!entry) {
      ++epoch; owner = undefined; content = undefined; stop(); cache.clear(); unavailable(""); return;
    }
    if (owner !== entry) { ++epoch; stop(); owner = entry; content = undefined; }
    if (content === nextContent) {
      const result = cache.get(entry);
      if (result?.content === nextContent) render(result);
      return;
    }
    content = nextContent;
    const ticket = ++epoch, known = cache.get(entry);
    clearTimeout(timer);
    if (known?.content === nextContent) { render(known); return; }
    cache.delete(entry);
    unavailable("Spielzeit wird berechnet …");
    const doc = editor.state.doc;
    timer = setTimeout(() => {
      timer = undefined;
      if (ticket !== epoch || activeEntry() !== entry || editor.state.doc.content !== nextContent) return;
      // Only consumed fields, after quiet time. Paragraph projection is reused
      // by immutable PM node identity; private project/import data stay outside.
      const blocks: AnalysisDocument["blocks"] = [];
      doc.forEach(node => {
        let block = paragraphs.get(node);
        if (!block) {
          const runs: AnalysisDocument["blocks"][number]["runs"] = [];
          node.forEach(child => runs.push([child.type.name === "hardBreak" ? "\u2028" : child.text ?? "",
            child.marks.some(mark => mark.type.name === "bold"), child.marks.some(mark => mark.type.name === "italic"),
            child.marks.some(mark => mark.type.name === "underline")]));
          block = { id: node.attrs.id, kind: node.attrs.kind, ...(node.attrs.role ? { role: node.attrs.role } : {}), runs };
          paragraphs.set(node, block);
        }
        blocks.push(block);
      });
      const snapshot: AnalysisDocument = { format: "stromscript", version: 2, blocks };
      client ??= new RuntimeWorkerClient({ debounceMs: 0,
        workerFactory: () => new Worker(new URL("./runtime-worker.ts", import.meta.url), { type: "module" }) });
      void client.analyze({ documentId: entry.id, contentRevision: ++revision, document: snapshot }).then(outcome => {
        if (outcome.status !== "ready" || ticket !== epoch || activeEntry() !== entry || workspace.documents[entry.id] !== entry ||
            editor.state.doc.content !== nextContent || !visible) return;
        const result = { content: nextContent, timeline: outcome.result.timeline,
          scenes: new Map(outcome.result.timeline.scenes.map(scene => [scene.id, scene.duration])), locate: cursorIndex(snapshot, outcome.result.timeline) };
        cache.set(entry, result); render(result);
      }).catch(() => {
        if (ticket === epoch && activeEntry() === entry && visible) unavailable("Spielzeit nicht verfügbar · Schreiben bleibt möglich");
      });
    }, 180);
  };
  const documentChanged = () => {
    for (const known of cache.keys()) if (workspace.documents[known.id] !== known || !workspace.order.includes(known.id)) cache.delete(known);
    update();
  };
  const suspend = () => { ++epoch; owner = undefined; content = undefined; stop(); cache.clear(); };
  const displayChanged = () => {
    const next = enabled();
    if (visible && !next) { suspend(); unavailable(""); }
    visible = next; update();
  };
  editor.on("transaction", update);
  window.addEventListener("strom-document-changed", documentChanged);
  window.addEventListener("strom-display-changed", displayChanged);
  const dispose = () => {
    ++epoch; stop(); cache.clear();
    editor.off("transaction", update);
    editor.off("destroy", dispose);
    window.removeEventListener("strom-document-changed", documentChanged);
    window.removeEventListener("strom-display-changed", displayChanged);
    window.removeEventListener("pagehide", suspend);
    window.removeEventListener("pageshow", update);
  };
  editor.on("destroy", dispose);
  window.addEventListener("pagehide", suspend);
  window.addEventListener("pageshow", update);
  update();
  return dispose;
}
