import type { RuntimeSource, TimeBasis, TimelineContext, TimelineView } from "./contracts";
import { timelineContext } from "./axis";
import { clock, durationText, estimateSeconds, sceneLabels, spanText } from "./format";
import { createTimelineHelp } from "./help";
import "./timeline.css";
export { spanText } from "./format";
function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string) {
  const element = document.createElement(tag); if (text !== undefined) element.textContent = text;
  parent.append(element); return element;
}

/** Actual production work area. No author transactions, global events or second worker. */
export function createTimeline(host: HTMLElement, source: RuntimeSource): TimelineView {
  const root = node("section", host); root.className = "scene-timeline"; root.setAttribute("aria-label", "Szenen-Timeline");
  const heading = node("div", root); heading.className = "timeline-heading";
  node("h1", heading, "Timeline");
  const summary = node("p", heading); summary.className = "timeline-total";
  const controls = node("div", root); controls.className = "timeline-overlay-controls";
  createTimelineHelp(heading, root);
  const status = node("p", root); status.className = "timeline-status"; status.setAttribute("role", "status");
  const scroller = node("div", root); scroller.className = "timeline-chart-scroll";
  scroller.tabIndex = 0; scroller.setAttribute("role", "region"); scroller.setAttribute("aria-label", "Zeitgrafik, horizontal scrollbar");
  const plot = node("div", scroller); plot.className = "timeline-plot";
  const overlays = node("div", plot); overlays.className = "timeline-overlay-host";
  const axis = node("div", plot); axis.className = "timeline-axis"; axis.setAttribute("aria-hidden", "true");
  const bars = node("div", plot); bars.className = "timeline-bars"; bars.setAttribute("role", "list"); bars.setAttribute("aria-label", "Szenen nach geschätzter Spielzeit");
  const detail = node("section", root); detail.className = "timeline-detail"; detail.setAttribute("aria-live", "polite");
  const tableScroll = node("div", root); tableScroll.className = "timeline-table-scroll";
  const table = node("table", tableScroll); table.className = "timeline-table";
  node("caption", table, "Geschätzte Szenenzeiten · Minuten:Sekunden");
  const header = node("tr", node("thead", table));
  for (const text of ["Szene", "Dauer", "Beginn", "Kumuliertes Ende"]) {
    const th = node("th", header, text); th.scope = "col";
  }
  const body = node("tbody", table);
  const calculation = node("details", root); calculation.className = "timeline-calculation";
  node("summary", calculation, "Details zur Spielzeit");
  const totalDetails = node("p", calculation);
  node("p", calculation, "Alle Zeitangaben sind Schätzungen. Auch die Rechenwerte für kurze und lange Ausführungen sind keine zugesicherten Grenzen und keine statistischen Konfidenzintervalle. Der Abgleich mit fertigen Produktionen steht noch aus.");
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
      return;
    }
    summary.textContent = "Geschätzte Spielzeit · —";
    status.textContent = snapshot.status === "empty" ? (snapshot.documentId ? "Noch keine Spielzeit verfügbar." : "Kein Projekt geöffnet.") : snapshot.status === "analyzing"
      ? "Spielzeit wird berechnet …" : snapshot.status === "error" ? "Spielzeit konnte nicht berechnet werden." : "";
    axis.replaceChildren(); bars.replaceChildren(); body.replaceChildren(); detail.replaceChildren();
    scroller.hidden = tableScroll.hidden = calculation.hidden = snapshot.status !== "ready";
    if (snapshot.status === "ready") {
      const { analysis, sceneNames } = snapshot, labels = sceneLabels(analysis.scenes, sceneNames);
      const total = estimateSeconds(analysis.total);
      summary.textContent = `Geschätzte Spielzeit · ${total === null ? "—" : durationText(total)}`;
      totalDetails.textContent = spanText(analysis.total);
      status.textContent = context.axis.endSeconds === null ? "Für die Grafik liegt noch keine positive Dauer vor." : "";
      context.axis.ticks.forEach((tick, index) => {
        const label = node("span", axis, `${tick.label}${index === context.axis.ticks.length - 1 ? " Min." : ""}`); label.style.left = `${tick.percent}%`;
      });
      plot.dataset.axisEnd = String(context.axis.endSeconds ?? "");
      const showDetail = (id: string) => {
        const scene = analysis.scenes.find(s => s.id === id);
        if (!scene) return;
        selectedId = id; detail.replaceChildren();
        node("strong", detail, labels.get(id));
        node("p", detail, `Geschätzte Dauer: ${durationText(estimateSeconds(scene.duration))}. Beginn: ${durationText(estimateSeconds(scene.start))}. Ende: ${durationText(estimateSeconds(scene.end))}.`);
        const ranges = node("details", detail); node("summary", ranges, "Berechnungsdetails zur Szene");
        for (const [name, span] of [["Dauer", scene.duration], ["Beginn", scene.start], ["Ende", scene.end]] as const) node("p", ranges, `${name}: ${spanText(span, name === "Dauer" ? "duration" : "position")}`);
        body.querySelectorAll<HTMLButtonElement>("button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sceneId === id)));
      };
      analysis.scenes.forEach((scene, index) => {
        const name = labels.get(scene.id)!;
        const left = context.axis.percentFor(scene.start?.estimate), end = context.axis.percentFor(scene.end?.estimate);
        const color = ["#78b8cf", "#e7b373", "#aa9ddd", "#7ec7a3", "#db93a4", "#c6c47b"][index % 6];
        if (left !== null && end !== null) {
          const bar = node("span", bars); bar.className = "timeline-bar"; bar.dataset.sceneId = scene.id;
          bar.setAttribute("role", "listitem");
          bar.style.left = `${left}%`; bar.style.width = `${end - left}%`; bar.style.backgroundColor = color;
          bar.title = `${name} · Geschätzte Dauer: ${durationText(estimateSeconds(scene.duration))}`;
          bar.setAttribute("aria-label", bar.title);
          if (end - left > 4) bar.textContent = name;
        }
        const row = node("tr", body), heading = node("th", row); heading.scope = "row";
        const button = node("button", heading, name); button.type = "button";
        button.dataset.sceneId = scene.id; button.style.borderLeftColor = color;
        button.setAttribute("aria-pressed", String(selectedId === scene.id));
        button.onclick = () => showDetail(scene.id);
        for (const span of [scene.duration, scene.start, scene.end]) node("td", row, clock(estimateSeconds(span)));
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
