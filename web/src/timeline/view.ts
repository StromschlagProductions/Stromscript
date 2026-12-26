import { heldBy } from "../pointer-hold";
import type { RuntimeSource, TimeBasis, TimelineContext, TimelineView, TimelineNavigation, SceneRequest } from "./contracts";
import { timelineContext } from "./axis";
import { clock, durationText, estimateSeconds, sceneLabels, spanText } from "./format";
import { sceneFacts } from "./analysis";
import { createAnalysisTools } from "./analysis-view";
import { createTimelineHelp } from "./help";
import { showStoryPortraits } from "../story-assistants";
import "./timeline.css";
export { spanText } from "./format";
function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string) {
  const element = document.createElement(tag); if (text !== undefined) element.textContent = text;
  parent.append(element); return element;
}

/** One local projection. Selection never replaces its click target or edits the manuscript. */
export interface TimelineOptions {
  /** Story Forge: the plot is shown for planning even without script scenes. */
  readonly planning?: boolean;
  /** Same component, graphic only (below the idea list). */
  readonly compact?: boolean;
  /** Common Story Forge head; the portraits are shown there instead. */
  readonly headHost?: HTMLElement;
}
export function createTimeline(host: HTMLElement, source: RuntimeSource, navigation?: TimelineNavigation, options: TimelineOptions = {}): TimelineView {
  const root = node("section", host); root.className = "scene-timeline"; root.setAttribute("aria-label", "Szenen-Timeline");
  if (options.compact) root.classList.add("compact");
  if (options.planning) root.classList.add("planning");
  const top = node("div", root); top.className = "timeline-top";
  const heading = node("div", options.headHost ?? top); heading.className = "timeline-heading";
  if(!options.headHost)node("h1", heading, "Timeline");
  const summary = node("p", heading); summary.className = "timeline-total";
  if (!options.headHost) showStoryPortraits(top);
  const controls = node("div", top); controls.className = "timeline-overlay-controls";
  createTimelineHelp(heading, root);
  const status = node("p", root); status.className = "timeline-status"; status.setAttribute("role", "status");
  const toolHost = node("div", root); toolHost.className = "timeline-tools";
  const scroller = node("div", root); scroller.className = "timeline-chart-scroll";
  scroller.setAttribute("role", "region"); scroller.setAttribute("aria-label", "Zeitgrafik");
  const plot = node("div", scroller); plot.className = "timeline-plot";
  const planHost = node("div", plot); planHost.className = "timeline-plan-host";
  const overlays = node("div", plot); overlays.className = "timeline-overlay-host";
  const axis = node("div", plot); axis.className = "timeline-axis"; axis.setAttribute("aria-hidden", "true");
  const bars = node("div", plot); bars.className = "timeline-bars"; bars.setAttribute("role", "list"); bars.setAttribute("aria-label", "Szenen nach geschätzter Spielzeit");
  const endings = node("p", scroller); endings.className = "timeline-ends";
  const detail = node("section", root); detail.className = "timeline-detail"; detail.setAttribute("aria-live", "polite");
  const tableScroll = node("div", root); tableScroll.className = "timeline-table-scroll";
  const table = node("table", tableScroll); table.className = "timeline-table";
  node("caption", table, "Geschätzte Szenenzeiten · Minuten:Sekunden");
  const header = node("tr", node("thead", table));
  for (const text of ["Szene", "Dauer", "Beginn", "Kumuliertes Ende"]) node("th", header, text).scope = "col";
  const body = node("tbody", table);
  const timeHost = node("div", root);
  const calculation = node("details", root); calculation.className = "timeline-calculation";
  node("summary", calculation, "Details zur Spielzeit");
  const totalDetails = node("p", calculation);
  node("p", calculation, "Alle Zeitangaben sind Schätzungen. Auch die Rechenwerte für kurze und lange Ausführungen sind keine zugesicherten Grenzen und keine statistischen Konfidenzintervalle. Der Abgleich mit fertigen Produktionen steht noch aus.");
  const tooltip = node("div", root); tooltip.className = "timeline-tooltip"; tooltip.setAttribute("role", "tooltip"); tooltip.hidden = true;
  let basis: TimeBasis = Object.freeze({ kind: "estimate" });
  let planTarget: number | null = null;
  let context: TimelineContext;
  let disposed = false, selectedId: string | undefined, documentId: string | null = null;
  let labels = new Map<string, string>(), facts: ReturnType<typeof sceneFacts> | undefined;
  let drawn: TimelineContext | undefined;
  const rows = new Map<string, HTMLTableRowElement>();
  const buttons = new Map<string, HTMLButtonElement[]>();
  const listeners = new Set<(context: TimelineContext) => void>(), disposers = new Set<() => void>();
  function highlight() {
    const current = context.runtime.status === "ready" ? context.runtime.cursorSceneId : undefined;
    for (const [id, items] of buttons) for (const button of items) {
      button.setAttribute("aria-pressed", String(id === selectedId)); button.dataset.current = String(id === current);
      if (id === current) button.setAttribute("aria-description", "Aktuelle Schreibszene"); else button.removeAttribute("aria-description");
    }
    for (const [id, row] of rows) { row.dataset.selected = String(id === selectedId); row.dataset.current = String(id === current); }
    root.dataset.selectedScene = selectedId ?? ""; root.dataset.cursorScene = current ?? "";
  }
  function current(request: SceneRequest) {
    const snapshot = context.runtime, now = source.getSnapshot();
    return !disposed && snapshot.status === "ready" && now.status === "ready" && request.documentId === snapshot.documentId && request.documentId === now.documentId &&
      request.contentRevision === snapshot.contentRevision && request.contentRevision === now.contentRevision && now.analysis.scenes.some(scene => scene.id === request.sceneId);
  }
  /** The shown scene, also while newer text of the same script is being timed. */
  function reachable(request: SceneRequest) {
    const now = source.getSnapshot();
    return !disposed && context.runtime.status === "ready" && now.documentId === request.documentId && context.runtime.documentId === request.documentId &&
      (now.status !== "ready" || now.analysis.scenes.some(scene => scene.id === request.sceneId));
  }
  function openScene(request: SceneRequest) {
    if (!current(request)) return;
    if (!navigation?.openScene(request))
      status.textContent = "Die Szene ist in diesem Dokument nicht mehr erreichbar.";
  }
  function showDetail(id: string, reveal = false) {
    if (disposed) return;
    const snapshot = context.runtime;
    if (snapshot.status !== "ready") return;
    const scene = snapshot.analysis.scenes.find(scene => scene.id === id); if (!scene) return;
    selectedId = id; detail.replaceChildren(); tooltip.hidden = true;
    node("strong", detail, labels.get(id));
    if (navigation) { const open = node("button", detail, "Im Skript öffnen"); open.type = "button"; open.onclick = () => openScene({ documentId: snapshot.documentId, contentRevision: snapshot.contentRevision, sceneId: id }); }
    node("p", detail, `Geschätzte Dauer: ${durationText(estimateSeconds(scene.duration))}. Beginn: ${durationText(estimateSeconds(scene.start))}. Ende: ${durationText(estimateSeconds(scene.end))}.`);
    const data = facts?.scenes.get(id), roleNames = facts?.roles.filter(role => data?.roleIds.has(role.id)).map(role => role.label) ?? [];
    node("p", detail, `Sprechrollen: ${roleNames.length ? roleNames.join(", ") : "Keine zugeordneten Sprechrollen"}. Takes: ${data?.takes ?? 0}.${data?.unassigned ? ` ${data.unassigned} Sprechereignis(se) ohne Rollenzuordnung.` : ""}`);
    const ranges = node("details", detail); node("summary", ranges, "Berechnungsdetails zur Szene");
    for (const [name, span] of [["Dauer", scene.duration], ["Beginn", scene.start], ["Ende", scene.end]] as const) node("p", ranges, `${name}: ${spanText(span, name === "Dauer" ? "duration" : "position")}`);
    highlight(); tools.update(context, facts, labels, selectedId, false);
    if (reveal) {
      const row = rows.get(id); if (!row) return;
      const area = tableScroll.getBoundingClientRect(), rect = row.getBoundingClientRect(), head = header.getBoundingClientRect().height;
      if (rect.top < area.top + head) tableScroll.scrollTop += rect.top - area.top - head;
      else if (rect.bottom > area.bottom) tableScroll.scrollTop += rect.bottom - area.bottom;
    }
  }
  const tools = createAnalysisTools(toolHost, plot, timeHost, request => { if (current(request)) showDetail(request.sceneId, true); });
  function connect(button: HTMLButtonElement, id: string, info: string) {
    const snapshot = context.runtime; if (snapshot.status !== "ready") return;
    const request = { documentId: snapshot.documentId, contentRevision: snapshot.contentRevision, sceneId: id };
    button.type = "button"; button.dataset.sceneId = id; button.title = info; button.setAttribute("aria-label", info);
    const own = buttons.get(id) ?? []; own.push(button); buttons.set(id, own);
    button.onclick = () => { if (reachable(request)) showDetail(id, true); }; button.ondblclick = () => openScene(request);
    button.onfocus = () => {
      tooltip.textContent = info; tooltip.hidden = false;
      const box = button.getBoundingClientRect(); tooltip.style.left = `${Math.max(8, Math.min(box.left, innerWidth - 350))}px`;
      tooltip.style.top = `${Math.max(8, Math.min(box.bottom + 5, innerHeight - 130))}px`;
    };
    button.onblur = () => { tooltip.hidden = true; };
  }
  const release = source.acquire();
  const render = () => {
    // Text typed a moment ago redraws every bar; a press on one comes first (B47).
    if (disposed || heldBy(root, render)) return;
    context = timelineContext(source.getSnapshot(), basis, planTarget);
    const snapshot = context.runtime;
    if (snapshot.documentId !== documentId) { documentId = snapshot.documentId; selectedId = undefined; }
    root.dataset.state = snapshot.status; root.dataset.documentId = snapshot.documentId ?? ""; root.dataset.contentRevision = String(snapshot.contentRevision ?? "");
    const old = drawn?.runtime;
    const unchanged = old?.status === "ready" && snapshot.status === "ready" && old.documentId === snapshot.documentId && old.contentRevision === snapshot.contentRevision && old.analysis === snapshot.analysis &&
      old.roleNames === snapshot.roleNames && old.sceneNames === snapshot.sceneNames && drawn?.axis.endSeconds === context.axis.endSeconds &&
      drawn?.planTargetSeconds === context.planTargetSeconds;
    if (unchanged) { highlight(); return; }
    drawn = context; tooltip.hidden = true;
    // The graphic is empty while newer text is being timed. Its place stays, or
    // the page above would move under the author's pointer (B47).
    if (snapshot.status === "analyzing" && old?.documentId === snapshot.documentId) { if (!root.style.minHeight) root.style.minHeight = `${root.getBoundingClientRect().height}px`; }
    else root.style.minHeight = "";
    summary.textContent = "Geschätzte Spielzeit · —";
    status.textContent = snapshot.status === "empty" ? (snapshot.documentId ? (options.planning ? "Noch keine Skriptszenen. Die Grafik zeigt die Planung." : "Noch keine Spielzeit verfügbar.") : "Kein Projekt geöffnet.") : snapshot.status === "analyzing"
      ? "Spielzeit wird berechnet …" : snapshot.status === "error" ? "Spielzeit konnte nicht berechnet werden." : "";
    axis.replaceChildren(); bars.replaceChildren(); body.replaceChildren(); detail.replaceChildren(); buttons.clear(); rows.clear();
    tableScroll.hidden = calculation.hidden = snapshot.status !== "ready";
    scroller.hidden = snapshot.status !== "ready" && !(options.planning && snapshot.documentId);
    facts = undefined; labels = new Map(); endings.textContent = "";
    const drawTicks = () => {
      plot.dataset.relative = String(context.axis.endSeconds === null);
      if (context.axis.endSeconds === null) {
        // Relative planning: neither a target nor script material defines minutes.
        if (options.planning) for (const [label, at] of [["Anfang", 0], ["Mitte", 50], ["Ende", 100]] as const) { const tick = node("span", axis, label); tick.style.left = `${at}%`; }
        return;
      }
      context.axis.ticks.forEach((tick, index) => {
        const label = node("span", axis, `${tick.label}${index === context.axis.ticks.length - 1 ? " Min." : ""}`); label.style.left = `${tick.percent}%`;
      });
    };
    const planEnd = context.planTargetSeconds;
    const markPlanTarget = (actual: number | null, describe = true) => {
      if (planEnd === null) return;
      const at = context.axis.percentFor(planEnd);
      if (at !== null) { const line = node("span", bars); line.className = "timeline-boundary"; line.dataset.kind = "plan-target"; line.style.left = `calc(${at}% - 1px)`; line.title = `Planungsziel ${clock(planEnd)}`; }
      if (describe) endings.textContent = `Planungsziel ${clock(planEnd)}${actual === null ? "" : ` · Geschätztes Szenenende ${clock(actual)}`}`;
    };
    if (snapshot.status !== "ready" && options.planning) { drawTicks(); markPlanTarget(null); plot.dataset.axisEnd = String(context.axis.endSeconds ?? ""); }
    if (snapshot.status === "ready") {
      const { analysis, sceneNames } = snapshot; labels = sceneLabels(analysis.scenes, sceneNames); facts = sceneFacts(analysis, snapshot.roleNames);
      if (selectedId && !analysis.scenes.some(scene => scene.id === selectedId)) selectedId = undefined;
      summary.textContent = `Geschätzte Spielzeit · ${estimateSeconds(analysis.total) === null ? "—" : durationText(estimateSeconds(analysis.total))}`;
      totalDetails.textContent = spanText(analysis.total);
      status.textContent = context.axis.endSeconds === null ? "Für die Grafik liegt noch keine positive Dauer vor. Alle Szenen bleiben in der Tabelle erreichbar." : "";
      drawTicks();
      const actualEnd = estimateSeconds(analysis.total), targetEnd = context.timeBasis.kind === "target" ? context.timeBasis.seconds : null;
      endings.textContent = targetEnd === null ? "" : `Zielzeit ${clock(targetEnd)} · Geschätztes Szenenende ${clock(actualEnd)}`;
      if (targetEnd !== null) for (const [kind, seconds] of [["target", targetEnd], ["actual", actualEnd]] as const) {
        const at = seconds === null ? null : context.axis.percentFor(seconds);
        if (at !== null) { const line = node("span", bars); line.className = "timeline-boundary"; line.dataset.kind = kind; line.style.left = `calc(${at}% - 1px)`; line.title = `${kind === "target" ? "Zielzeit" : "Geschätztes Szenenende"} ${clock(seconds)}`; }
      }
      if (targetEnd === null) markPlanTarget(actualEnd); else if (planEnd !== targetEnd) markPlanTarget(actualEnd, false);
      plot.dataset.axisEnd = String(context.axis.endSeconds ?? "");
      const roleLabels = new Map(facts.roles.map(role => [role.id, role.label]));
      analysis.scenes.forEach((scene, index) => {
        const name = labels.get(scene.id)!;
        const data = facts!.scenes.get(scene.id)!;
        const names = [...data.roleIds].map(id => roleLabels.get(id));
        const info = `${name} · Geschätzte Dauer: ${durationText(estimateSeconds(scene.duration))} · Sprechrollen: ${names.slice(0, 4).join(", ") || "keine zugeordnet"}${names.length > 4 ? ` und ${names.length - 4} weitere` : ""} · ${data.takes} Takes${data.unassigned ? " · Sprechtext ohne Rollenzuordnung" : ""}`;
        const left = context.axis.percentFor(scene.start?.estimate), end = context.axis.percentFor(scene.end?.estimate);
        const color = ["#78b8cf", "#e7b373", "#aa9ddd", "#7ec7a3", "#db93a4", "#c6c47b"][index % 6];
        // Scenes after THE END (Nachspann) lie beyond the story axis: table only.
        if (left !== null && end !== null && left < 100) {
          const item = node("span", bars); item.setAttribute("role", "listitem");
          const bar = node("button", item); bar.className = "timeline-bar"; connect(bar, scene.id, info);
          bar.style.left = `${left}%`; bar.style.width = `${end - left}%`; bar.style.backgroundColor = color;
          if (end - left > 4) bar.textContent = name;
        }
        const row = node("tr", body), heading = node("th", row); heading.scope = "row"; rows.set(scene.id, row); row.dataset.sceneId = scene.id;
        const button = node("button", heading, name); button.style.borderLeftColor = color; connect(button, scene.id, info);
        const request = { documentId: snapshot.documentId, contentRevision: snapshot.contentRevision, sceneId: scene.id };
        row.onclick = event => { if (!(event.target as Element).closest("button") && reachable(request)) showDetail(scene.id, true); };
        for (const span of [scene.duration, scene.start, scene.end]) node("td", row, clock(estimateSeconds(span)));
      });
      if (selectedId) showDetail(selectedId);
    }
    highlight(); tools.update(context, facts, labels, selectedId, true);
    for (const listener of listeners) listener(context);
  };
  const fitTicks = () => {
    const ticks = [...axis.querySelectorAll<HTMLElement>("span")];
    ticks.forEach(t => t.hidden = false);
    const end = ticks.at(-1); if (!end) return;
    let right = end.getBoundingClientRect().left;
    for (let i = ticks.length - 2; i > 0; i--) {
      const r = ticks[i].getBoundingClientRect();
      if (r.right + 12 > right) ticks[i].hidden = true; else right = r.left;
    }
  };
  const axisResize = new ResizeObserver(fitTicks); axisResize.observe(axis);
  const axisMutation = new MutationObserver(fitTicks); axisMutation.observe(axis, { childList: true });
  document.fonts.addEventListener("loadingdone", fitTicks);
  const unsubscribe = source.subscribe(render);
  return {
    overlayHost: overlays, overlayControlsHost: controls, planHost, plotElement: plot,
    setPlanTarget(seconds) {
      const next = seconds !== null && Number.isFinite(seconds) && seconds > 0 ? seconds : null;
      if (disposed || next === planTarget) return;
      planTarget = next; drawn = undefined; render();
    },
    getContext: () => context,
    subscribe(listener) { listeners.add(listener); listener(context); return () => { listeners.delete(listener); }; },
    setTimeBasis(next) {
      if (next.kind === "target" && (!Number.isFinite(next.seconds) || next.seconds <= 0)) throw new RangeError("Positive target duration required");
      if (disposed) return;
      // Qualitative/estimate changes can share an axis; overlays still need their new basis.
      basis = Object.freeze({ ...next }); drawn = undefined; render();
    },
    onDispose(listener) { if (disposed) { listener(); return () => {}; } disposers.add(listener); return () => { disposers.delete(listener); }; },
    dispose() { axisResize.disconnect(); axisMutation.disconnect(); document.fonts.removeEventListener("loadingdone", fitTicks);
      if (disposed) return;
      disposed = true; unsubscribe(); release(); listeners.clear();
      for (const listener of disposers) listener();
      disposers.clear(); root.remove();
    },
  };
}
