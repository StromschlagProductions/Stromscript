import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { RuntimeWorkerClient } from "../../shared/runtime-analysis/worker-client.js";
import { applyTempo, type TempoResult } from "../../shared/runtime-analysis/tempo.js";
import type { AnalysisDocument, AnalysisResult, Span } from "../../shared/runtime-analysis/index.js";
import { cursorIndex } from "./runtime-cursor";
import { activeEntry, workspace, type Entry } from "./workspace";
import type { RuntimeSnapshot, RuntimeSource } from "./timeline/contracts";
import type { Project } from "./model";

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
export function initializeRuntime(editor: Editor): RuntimeSource & { dispose(): void } {
  type Cache = { content: PMNode["content"]; timeline: AnalysisResult; names: Readonly<Record<string, string>>; scenes: Map<string, Span>; locate: ReturnType<typeof cursorIndex>;
    rolesReference?: Project["roles"]; roleNames?: Readonly<Record<string, string>>; blockRoles?: Record<string, string>; roleBlocks(): Record<string, string> };
  const cache = new Map<Entry, Cache>();
  const paragraphs = new WeakMap<PMNode, AnalysisDocument["blocks"][number]>();
  let client: RuntimeWorkerClient | undefined, timer: ReturnType<typeof setTimeout> | undefined;
  let owner: Entry | undefined, content: PMNode["content"] | undefined, epoch = 0, revision = 0, lastDisplay = "";
  let footerVisible = enabled(), disposed = false;
  const consumers = new Set<symbol>(), listeners = new Set<(snapshot: RuntimeSnapshot) => void>();
  let state: RuntimeSnapshot = Object.freeze({ status: "empty", documentId: null, contentRevision: null });
  const visible = () => footerVisible || consumers.size > 0;
  const publish = (next: RuntimeSnapshot) => {
    state = Object.freeze(next);
    for (const listener of listeners) listener(state);
  };
  const ready = (result: Cache) => {
    const roles: Project["roles"] = editor.state.doc.attrs.native?.project?.roles;
    if (consumers.size && (!result.roleNames || result.rolesReference !== roles)) {
      result.rolesReference = roles;
      result.blockRoles ??= result.roleBlocks();
      result.roleNames = Object.freeze({ ...result.blockRoles, ...Object.fromEntries(Object.entries(roles ?? {}).map(([id, role]) => [id, role.name])) });
    }
    let cursorSceneId: string | undefined;
    if (consumers.size) { try { cursorSceneId = result.locate(position()).sceneId; } catch { /* No matching paragraph. */ } }
    if (owner && (state.status !== "ready" || state.analysis !== result.timeline || state.documentId !== owner.id ||
        state.roleNames !== result.roleNames || state.cursorSceneId !== cursorSceneId))
      publish({ status: "ready", documentId: owner.id, contentRevision: revision, analysis: result.timeline, sceneNames: result.names, roleNames: result.roleNames, cursorSceneId });
    if (footerVisible) render(result);
  };
  const emit = (values: Record<string, string>) => {
    const stamp = JSON.stringify(values);
    if (stamp === lastDisplay) return;
    lastDisplay = stamp;
    window.dispatchEvent(new CustomEvent("strom-runtime", { detail: values }));
  };
  const unavailable = (message: string) => emit(Object.fromEntries(runtimeKeys.map(key => [key, message])));
  const position = () => {
    const from = editor.state.selection.$head;
    return { blockId: from.parent.attrs.id as string, offset: from.parentOffset };
  };
  const render = (result: Cache) => {
    try {
      const location = result.locate(position());
      const scene = result.scenes.get(location.sceneId);
      const after = (result.timeline as unknown as TempoResult).afterStory;
      emit({ runtimeTotal: `Spielzeit ${seconds(result.timeline.total)}${after ? ` · Nachspann ≈ ${Math.floor(Math.round(after.seconds) / 60)}:${String(Math.round(after.seconds) % 60).padStart(2, "0")}` : ""}`,
        runtimeScene: scene ? `Szenenzeit ${seconds(scene)}` : "Szenenzeit nicht verfügbar",
        runtimeCursor: location.available ? `Dialogposition ${seconds(location.position)}` : "Dialogposition nicht verfügbar" });
    } catch { unavailable("Spielzeitposition nicht verfügbar"); }
  };
  const stop = () => { clearTimeout(timer); timer = undefined; client?.dispose(); client = undefined; };
  const update = () => {
    if (disposed || !visible()) return;
    const entry = activeEntry(), nextContent = editor.state.doc.content;
    if (!entry) {
      ++epoch; owner = undefined; content = undefined; stop(); cache.clear(); unavailable("");
      if (state.status !== "empty" || state.documentId !== null) publish({ status: "empty", documentId: null, contentRevision: null });
      return;
    }
    if (owner !== entry) { ++epoch; stop(); owner = entry; content = undefined; }
    if (content === nextContent) {
      const result = cache.get(entry);
      if (result?.content === nextContent) ready(result);
      return;
    }
    content = nextContent;
    const ticket = ++epoch, known = cache.get(entry);
    ++revision;
    const contentRevision = revision;
    clearTimeout(timer);
    if (known?.content === nextContent) { ready(known); return; }
    cache.delete(entry);
    if (footerVisible) unavailable("Spielzeit wird berechnet …");
    publish({ status: "analyzing", documentId: entry.id, contentRevision });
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
      void client.analyze({ documentId: entry.id, contentRevision, document: snapshot }).then(outcome => {
        if (outcome.status !== "ready" || ticket !== epoch || activeEntry() !== entry || workspace.documents[entry.id] !== entry ||
            editor.state.doc.content !== nextContent || !visible()) return;
        // Normal display: frozen core result re-timed by the Hörspieltempo layer
        // (hoerspieltempo/1). The optional model comparison keeps the core unchanged.
        const timeline = applyTempo(snapshot, outcome.result.timeline) as unknown as AnalysisResult;
        const after = new Set((timeline as unknown as TempoResult).afterStory?.sceneIds ?? []);
        // Freeze once on delivery; all views share the same immutable result, never a second engine.
        const freeze = (value: object) => {
          for (const child of Object.values(value)) if (child && typeof child === "object" && !Object.isFrozen(child)) freeze(child);
          Object.freeze(value);
        };
        freeze(timeline);
        const headings = new Map(blocks.filter(block => block.kind === 0).map(block => [block.id, block.runs.map(run => run[0]).join("").trim()]));
        const names = Object.freeze(Object.fromEntries(timeline.scenes.map(scene => [scene.id,
          `${scene.implicit ? "Vor der ersten Szene" : headings.get(scene.id) || "Szene ohne Titel"}${after.has(scene.id) ? " · Nachspann" : ""}`])));
        const roleBlocks = () => Object.fromEntries(blocks.filter(block => block.kind === 2 && block.role).map(block => [block.role!, block.runs.map(run => run[0]).join("").trim()]));
        const result = { content: nextContent, timeline, names, roleBlocks,
          scenes: new Map(timeline.scenes.map(scene => [scene.id, scene.duration])), locate: cursorIndex(snapshot, timeline) };
        cache.set(entry, result); ready(result);
      }).catch(() => {
        if (ticket === epoch && activeEntry() === entry && visible()) {
          if (footerVisible) unavailable("Spielzeit nicht verfügbar · Schreiben bleibt möglich");
          publish({ status: "error", documentId: entry.id, contentRevision });
        }
      });
    }, 180);
  };
  const documentChanged = () => {
    for (const known of cache.keys()) if (workspace.documents[known.id] !== known || !workspace.order.includes(known.id)) cache.delete(known);
    if (!visible() && state.documentId !== (activeEntry()?.id ?? null))
      publish({ status: "empty", documentId: activeEntry()?.id ?? null, contentRevision: null });
    update();
  };
  const suspend = () => {
    ++epoch; owner = undefined; content = undefined; stop(); cache.clear();
    publish({ status: "empty", documentId: activeEntry()?.id ?? null, contentRevision: null });
  };
  const displayChanged = () => {
    const next = enabled();
    footerVisible = next;
    if (!visible()) { suspend(); unavailable(""); }
    update();
  };
  editor.on("transaction", update);
  window.addEventListener("strom-document-changed", documentChanged);
  window.addEventListener("strom-display-changed", displayChanged);
  const dispose = () => {
    disposed = true;
    ++epoch; stop(); cache.clear(); listeners.clear(); consumers.clear();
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
  return {
    getSnapshot: () => state,
    subscribe(listener) { listeners.add(listener); listener(state); return () => { listeners.delete(listener); }; },
    acquire() {
      if (disposed) return () => {};
      const consumer = Symbol(); consumers.add(consumer); update();
      return () => { consumers.delete(consumer); if (!visible()) suspend(); };
    },
    dispose,
  };
}
