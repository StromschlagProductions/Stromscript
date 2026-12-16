import type { Span } from "../../../shared/runtime-analysis/index.js";
import type { Immutable, RuntimeSource, TimeBasis, TimelineContext, TimelineView } from "./contracts";
import { timelineContext } from "./axis";
import "./timeline.css";

const clock = (seconds: number) => {
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
};
export const spanText = (span: Immutable<Span>) =>
  `≈ ${clock(span.estimate)} · Modellspanne ${clock(span.low)}–${span.high === null ? "Obergrenze offen" : clock(span.high)}`;
function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string) {
  const element = document.createElement(tag); if (text !== undefined) element.textContent = text;
  parent.append(element); return element;
}

/** Actual production work area. No author transactions, global events or second worker. */
export function createTimeline(host: HTMLElement, source: RuntimeSource): TimelineView {
  const root = node("section", host); root.className = "scene-timeline"; root.setAttribute("aria-label", "Szenen-Timeline");
  node("h1", root, "Timeline");
  const summary = node("p", root); summary.className = "timeline-total";
  const status = node("p", root); status.className = "timeline-status"; status.setAttribute("role", "status");
  node("p", root, "Unkalibrierte Schätzung. Die Modellspannen sind keine statistischen Konfidenzintervalle.").className = "timeline-note";
  const controls = node("div", root); controls.className = "timeline-overlay-controls";
  const scroller = node("div", root); scroller.className = "timeline-chart-scroll";
  scroller.tabIndex = 0; scroller.setAttribute("role", "region"); scroller.setAttribute("aria-label", "Zeitgrafik, horizontal scrollbar");
  const plot = node("div", scroller); plot.className = "timeline-plot";
  // Empty until B connects its real component; never a simulated model selector.
  const overlays = node("div", plot); overlays.className = "timeline-overlay-host";
  const axis = node("div", plot); axis.className = "timeline-axis"; axis.setAttribute("aria-hidden", "true");
  const bars = node("div", plot); bars.className = "timeline-bars"; bars.setAttribute("role", "img");
  const detail = node("p", root); detail.className = "timeline-detail"; detail.setAttribute("aria-live", "polite");
  const tableScroll = node("div", root); tableScroll.className = "timeline-table-scroll";
  const table = node("table", tableScroll); table.className = "timeline-table";
  node("caption", table, "Szenen und geschätzte Zeiten · Minuten:Sekunden");
  const header = node("tr", node("thead", table));
  for (const text of ["Szene", "Dauer", "Beginn", "Kumuliertes Ende"]) {
    const th = node("th", header, text); th.scope = "col";
  }
  const body = node("tbody", table);
  let basis: TimeBasis = Object.freeze({ kind: "estimate" });
  let context: TimelineContext;
  let disposed = false, selectedId: string | undefined;
  const listeners = new Set<(context: TimelineContext) => void>();
  const disposers = new Set<() => void>();
  const release = source.acquire();
  const render = () => {
    if (disposed) return;
    context = timelineContext(source.getSnapshot(), basis);
    const snapshot = context.runtime;
    const previousStatus = root.dataset.state;
    root.dataset.state = snapshot.status;
    root.dataset.documentId = snapshot.documentId ?? "";
    root.dataset.contentRevision = String(snapshot.contentRevision ?? "");
    if (snapshot.status !== "ready" && snapshot.status === previousStatus) {
      for (const listener of listeners) listener(context);
      return; // new pending revision, no chart/table reconstruction on the typing path
    }
    summary.textContent = "Gesamtspielzeit: nicht verfügbar";
    status.textContent = snapshot.status === "empty" ? (snapshot.documentId ? "Noch keine Analysedaten." : "Kein Projekt geöffnet.") : snapshot.status === "analyzing"
      ? "Spielzeit wird berechnet …" : snapshot.status === "error"
      ? "Spielzeit nicht verfügbar. Schreiben bleibt möglich; erneutes Öffnen versucht die Analyse erneut." : "";
    axis.replaceChildren(); bars.replaceChildren(); body.replaceChildren(); detail.textContent = "";
    scroller.hidden = tableScroll.hidden = snapshot.status !== "ready";
    if (snapshot.status === "ready") {
      const { analysis, sceneNames } = snapshot;
      summary.textContent = `Gesamtspielzeit ${spanText(analysis.total)}`;
      status.textContent = context.axis.endSeconds === null ? "Noch keine positive geschätzte Dauer. Nullzeiten bleiben null." :
        `${analysis.scenes.length} ${analysis.scenes.length === 1 ? "Szene" : "Szenen"} · Zeitachse in Minuten`;
      for (const tick of context.axis.ticks) {
        const label = node("span", axis, tick.label); label.style.left = `${tick.percent}%`;
      }
      bars.setAttribute("aria-label", `Zeitproportionale Szenenübersicht. ${analysis.scenes.length} Szenen; alle Namen und Zeiten in der Tabelle darunter.`);
      plot.dataset.axisEnd = String(context.axis.endSeconds ?? "");
      const showDetail = (id: string) => {
        const scene = analysis.scenes.find(s => s.id === id);
        if (!scene) return;
        selectedId = id;
        detail.textContent = `${sceneNames[id]}: Dauer ${spanText(scene.duration)}; Beginn ${spanText(scene.start)}; Ende ${spanText(scene.end)}.`;
        body.querySelectorAll<HTMLButtonElement>("button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sceneId === id)));
      };
      analysis.scenes.forEach((scene, index) => {
        const name = sceneNames[scene.id] ?? `Szene ${index + 1}`;
        const left = context.axis.percentFor(scene.start.estimate), end = context.axis.percentFor(scene.end.estimate);
        const color = ["#78b8cf", "#e7b373", "#aa9ddd", "#7ec7a3", "#db93a4", "#c6c47b"][index % 6];
        if (left !== null && end !== null) {
          const bar = node("span", bars); bar.className = "timeline-bar"; bar.dataset.sceneId = scene.id;
          bar.style.left = `${left}%`; bar.style.width = `${end - left}%`; bar.style.backgroundColor = color;
          bar.title = `${index + 1}. ${name}: ${spanText(scene.duration)}`;
          if (end - left > 4) bar.textContent = `${index + 1}. ${name}`;
        }
        const row = node("tr", body), heading = node("th", row); heading.scope = "row";
        const button = node("button", heading, `${index + 1}. ${name}`); button.type = "button";
        button.dataset.sceneId = scene.id; button.style.borderLeftColor = color;
        button.setAttribute("aria-pressed", String(selectedId === scene.id));
        button.onclick = () => showDetail(scene.id);
        for (const span of [scene.duration, scene.start, scene.end]) {
          const cell = node("td", row, `≈ ${clock(span.estimate)}${span.high === null ? " (offen)" : ""}`);
          cell.title = spanText(span); cell.setAttribute("aria-label", spanText(span));
        }
      });
      if (selectedId) showDetail(selectedId);
    }
    for (const listener of listeners) listener(context);
  };
  const unsubscribe = source.subscribe(render);
  return {
    overlayHost: overlays, overlayControlsHost: controls,
    getContext: () => context,
    subscribe(listener) { listeners.add(listener); listener(context); return () => { listeners.delete(listener); }; },
    setTimeBasis(next) {
      if (next.kind === "target" && (!Number.isFinite(next.seconds) || next.seconds <= 0)) throw new RangeError("Positive target duration required");
      if (disposed) return;
      basis = Object.freeze({ ...next }); render();
    },
    onDispose(listener) {
      if (disposed) { listener(); return () => {}; }
      disposers.add(listener); return () => { disposers.delete(listener); };
    },
    dispose() {
      if (disposed) return;
      disposed = true; unsubscribe(); release(); listeners.clear();
      for (const listener of disposers) listener();
      disposers.clear(); root.remove();
    },
  };
}
