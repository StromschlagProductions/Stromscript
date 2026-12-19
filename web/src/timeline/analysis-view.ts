import type { SceneRequest, TimelineContext } from "./contracts";
import { sceneFacts, timeBreakdown } from "./analysis";
import { durationText, estimateSeconds } from "./format";
function el<K extends keyof HTMLElementTagNameMap>(tag: K, host: HTMLElement, text?: string) {
  const node = document.createElement(tag); if (text !== undefined) node.textContent = text; host.append(node); return node;
}
type Facts = ReturnType<typeof sceneFacts>;
/** Optional projections only. The existing worker and axis remain authoritative. */
export function createAnalysisTools(host: HTMLElement, plot: HTMLElement, timeHost: HTMLElement, select: (request: SceneRequest) => void) {
  const figures = el("details", host); figures.className = "timeline-figures";
  el("summary", figures, "Figuren");
  el("p", figures, "Markiert sind Szenen mit gesprochenem Text. Das belegt keine durchgehende Anwesenheit oder Sprechzeit.");
  const choices = el("div", figures); choices.className = "timeline-role-choices";
  const legend = el("div", figures); legend.className = "timeline-figure-details";
  const tracks = el("div", plot); tracks.className = "timeline-figure-tracks"; tracks.hidden = true;
  const time = el("details", timeHost); time.className = "timeline-time-analysis";
  el("summary", time, "Spielzeit aufschlüsseln");
  const scopeLabel = el("label", time, "Auswertung ");
  const scope = el("select", scopeLabel); scope.setAttribute("aria-label", "Bereich der Spielzeitanalyse");
  el("option", scope, "Gesamtes Skript").value = "all";
  const sceneOption = el("option", scope, "Ausgewählte Szene"); sceneOption.value = "scene"; sceneOption.disabled = true;
  const timeBody = el("div", time); timeBody.className = "timeline-time-body";
  let context: TimelineContext | undefined, facts: Facts | undefined, labels = new Map<string, string>(), selectedId: string | undefined;
  let documentId: string | null | undefined;
  const selectedRoles = new Set<string>();
  let choicesFor: Facts | undefined;
  let timeFor: unknown, timeKey = "";
  const renderChoices = () => {
    if (!figures.open || choicesFor === facts) return;
    choicesFor = facts; choices.replaceChildren();
    for (const role of facts?.roles ?? []) {
      const label = el("label", choices), check = el("input", label); check.type = "checkbox"; check.value = role.id; check.checked = selectedRoles.has(role.id);
      label.append(document.createTextNode(role.label));
      check.onchange = () => { if (check.checked) selectedRoles.add(role.id); else selectedRoles.delete(role.id); renderTracks(); };
    }
    if (!facts?.roles.length) el("p", choices, "Keine zugeordneten Figuren vorhanden.");
  };
  const markSelection = () => tracks.querySelectorAll<HTMLButtonElement>("button[data-scene-id]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sceneId === selectedId)));
  const renderTracks = () => {
    tracks.hidden = !figures.open; if (!figures.open || context?.runtime.status !== "ready" || !facts) return;
    tracks.replaceChildren(); legend.replaceChildren();
    const snapshot = context.runtime, { analysis } = snapshot, axis = context.axis;
    const choose = (sceneId: string) => select({ sceneId, documentId: snapshot.documentId, contentRevision: snapshot.contentRevision });
    const sceneById = new Map(analysis.scenes.map((scene, index) => [scene.id, { scene, index }]));
    for (const role of facts.roles.filter(role => selectedRoles.has(role.id))) {
      const row = el("section", tracks); row.className = "timeline-figure-row"; row.dataset.roleId = role.id;
      el("strong", row, role.label);
      const lane = el("div", row); lane.className = "timeline-figure-lane";
      const detail = el("details", legend); detail.dataset.roleId = role.id;
      el("summary", detail, `${role.label} · ${role.scenes.length} Sprechszene${role.scenes.length === 1 ? "" : "n"}`);
      if (!role.scenes.length) { el("p", detail, "Kein auswertbarer Sprecheinsatz. Leere Takes und reine Namensnennungen zählen nicht als Sprechszene."); continue; }
      el("p", detail, `Erste Sprechszene: ${labels.get(role.scenes[0])}. Letzte Sprechszene: ${labels.get(role.scenes.at(-1)!)}.`);
      const list = el("ul", detail);
      role.scenes.forEach((id, index) => {
        const current = sceneById.get(id); if (!current) return;
        const { scene } = current;
        const left = axis.percentFor(scene.start.estimate), right = axis.percentFor(scene.end.estimate);
        const boundary = index === 0 && index === role.scenes.length - 1 ? "Erster und letzter Einsatz" : index === 0 ? "Erster Einsatz" : index === role.scenes.length - 1 ? "Letzter Einsatz" : "Sprecheinsatz";
        const info = `${role.label} spricht in ${labels.get(id)} · ${boundary}. Die Markierung bezeichnet die Szene, keine durchgehende Sprechzeit.`;
        const link = el("button", el("li", list), `${labels.get(id)} · ${boundary}${!(scene.duration.estimate > 0) ? " · ohne messbare Dauer" : ""}`);
        link.type = "button"; link.onclick = () => choose(id);
        if (left !== null && right !== null && right > left) {
          const marker = el("button", lane, boundary); marker.type = "button"; marker.className = "timeline-figure-marker";
          marker.dataset.sceneId = id; marker.style.left = `${left}%`; marker.style.width = `${right - left}%`;
          marker.setAttribute("aria-label", info); marker.title = info; marker.onclick = () => choose(id);
          marker.dataset.boundary = String(index === 0 || index === role.scenes.length - 1);
        }
        const previous = index > 0 ? sceneById.get(role.scenes[index - 1]) : undefined;
        if (previous && current.index - previous.index > 1) {
          const missing = current.index - previous.index - 1;
          const message = `${missing} Szene${missing === 1 ? "" : "n"} ohne Sprecheinsatz zwischen ${labels.get(previous.scene.id)} und ${labels.get(id)}.`;
          el("p", detail, message);
          const a = axis.percentFor(previous.scene.end.estimate), b = axis.percentFor(scene.start.estimate);
          if (a !== null && b !== null && b > a) {
            const gap = el("span", lane); gap.className = "timeline-figure-gap"; gap.style.left = `${a}%`; gap.style.width = `${b - a}%`; gap.title = message; gap.setAttribute("aria-label", message);
          }
        }
      });
    }
    if (!selectedRoles.size) el("p", legend, "Eine oder mehrere Figuren auswählen.");
    markSelection();
  };
  const renderTime = () => {
    if (!time.open || context?.runtime.status !== "ready") return;
    const key = `${context.runtime.documentId}/${scope.value}/${scope.value === "scene" ? selectedId ?? "" : ""}/${scope.value === "scene" ? labels.get(selectedId ?? "") ?? "" : ""}`;
    if (timeFor === context.runtime.analysis && timeKey === key) return;
    timeFor = context.runtime.analysis; timeKey = key;
    timeBody.replaceChildren();
    if (scope.value === "scene" && !selectedId) { el("p", timeBody, "Zuerst eine Szene auswählen."); return; }
    const { analysis } = context.runtime;
    const data = timeBreakdown(analysis, scope.value === "scene" ? selectedId : undefined);
    el("strong", timeBody, scope.value === "scene" ? labels.get(selectedId!) : "Gesamtes Skript");
    el("p", timeBody, `Geschätzte Gesamtspielzeit: ${durationText(estimateSeconds(data.total))}`);
    const maximum = Math.max(estimateSeconds(data.total) ?? 0, ...data.rows.map(row => row.seconds ?? 0));
    for (const row of data.rows) {
      const line = el("div", timeBody); line.className = "timeline-category"; line.dataset.category = row.id;
      el("span", line, row.label);
      const chart = el("span", line); chart.className = "timeline-category-track"; chart.setAttribute("aria-hidden", "true");
      const fill = el("span", chart); fill.style.width = `${maximum > 0 && row.seconds !== null ? row.seconds / maximum * 100 : 0}%`;
      el("span", line, !row.events ? "Nicht ausgewiesen" : row.seconds === null ? "Nicht verfügbar" : row.seconds === 0 && row.uncertain ? "Dauer offen" : `≈ ${durationText(row.seconds)}`);
      if (row.missing || row.uncertain) el("small", line, `${row.missing ? `${row.missing} Zeitangabe(n) fehlen. ` : ""}${row.uncertain ? `${row.uncertain} vorläufige oder offene Zeitangabe(n).` : ""}`);
    }
    el("p", timeBody, `${data.overlapping ? "Hier überschneiden sich Zeitspuren. " : "Zeitspuren können sich überschneiden. "}Die Einzelwerte lassen sich nicht zur Gesamtspielzeit addieren.`);
    const explanation = el("details", timeBody); el("summary", explanation, "Einordnung der Werte");
    el("p", explanation, "Erzählertext ist nicht gesondert gekennzeichnet. Daher zeigen wir Dialog und Erzähler gemeinsam als Sprechzeit. Leere Kategorien sind nicht mit null Sekunden gleichgesetzt.");
    el("p", explanation, "Sprechzeit enthält gewöhnliche Satzpausen. Pausen zeigt zusätzlich ausgewiesene Pausen und die bisherigen kurzen Rollen- und Szenenwechsel.");
    el("p", explanation, "Innerhalb einer Kategorie zählt zeitgleiche Belegung nur einmal. Die Gesamtspielzeit folgt dem Hörspieltempo von 122 Wörtern pro Minute; die Kategorien zeigen, wie sich diese Zeit innerhalb der Szenen verteilt. Eine Atmo über der Szene verlängert sie nicht zusätzlich.");
  };
  figures.addEventListener("toggle", () => { renderChoices(); renderTracks(); }); time.addEventListener("toggle", renderTime); scope.onchange = renderTime;
  return {
    update(next: TimelineContext, nextFacts: Facts | undefined, nextLabels: Map<string, string>, selection: string | undefined, rebuild: boolean) {
      if (documentId !== next.runtime.documentId) {
        documentId = next.runtime.documentId; selectedRoles.clear(); figures.open = false; time.open = false; scope.value = "all";
      }
      const changedSelection = selectedId !== selection;
      context = next; labels = nextLabels; selectedId = selection; sceneOption.disabled = !selection;
      host.hidden = next.runtime.status !== "ready";
      time.hidden = next.runtime.status !== "ready";
      if (rebuild) {
        facts = nextFacts; choicesFor = undefined; choices.replaceChildren();
        const available = new Set(facts?.roles.map(role => role.id));
        for (const id of selectedRoles) if (!available.has(id)) selectedRoles.delete(id);
        renderChoices(); renderTracks();
      } else markSelection();
      if (rebuild || changedSelection) renderTime();
    },
  };
}
