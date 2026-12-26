import { heldBy, relabel } from "./pointer-hold";
import type { Ideas } from "./ideas";
import type { TimelineContext, TimelineView } from "./timeline/contracts";
import type { NarrativeModel } from "./narrative-timeline/contracts";
import {activeEntry,currentView} from './workspace';
import {
  categories, categoryLabels, clockText, effectiveCategory, explicitCategory, firstLine, maxTargetSeconds, modelRole,
  placement, positionText, targetSeconds,
} from "./forge-plan-data";
import "./forge-plan.css";
import {modelStations,stationRole} from './model-stations';
import {chooseModelStation} from './model-station-choice';
import {narrativePatch} from './narrative-timeline/library';

/* Story Forge planning: placed thoughts on the shared minute timeline.
   The idea list stays the single source; this module only filters and draws it.
   Every change goes through the idea editor (its own undo history). */

function node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string) {
  const element = document.createElement(tag); if (text !== undefined) element.textContent = text;
  parent.append(element); return element;
}
function button(parent: HTMLElement, text: string, action: () => void) {
  const b = node("button", parent, text); b.type = "button"; b.onclick = action; return b;
}
type Entry = ReturnType<Ideas["entries"]>[number];
const undoKeys = (event: KeyboardEvent, ideas: Ideas) => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return false;
  const key = event.key.toLowerCase();
  if (key === "z") { event.preventDefault(); ideas.history(event.shiftKey ? "redo" : "undo"); return true; }
  if (key === "y") { event.preventDefault(); ideas.history("redo"); return true; }
  return false;
};

/** Span the stored fraction refers to: target, else (relative) the current script length. */
function span(context: TimelineContext | undefined) {
  if (!context) return null;
  if (context.planTargetSeconds !== null) return context.planTargetSeconds;
  const estimate = context.runtime.status === "ready" ? context.runtime.analysis.total.estimate : 0;
  return estimate > 0 ? estimate : null;
}
export function percentFor(at: number, context: TimelineContext | undefined) {
  const seconds = span(context);
  if (seconds !== null && context?.axis.endSeconds) return context.axis.percentFor(at * seconds) ?? at * 100;
  return at * 100;
}
export function fractionFor(percent: number, context: TimelineContext | undefined) {
  const seconds = span(context), clamp = (v: number) => Math.max(0, Math.min(1, v));
  if (seconds !== null && context?.axis.endSeconds) return clamp(percent / 100 * context.axis.endSeconds / seconds);
  return clamp(percent / 100);
}
/** Human description of a planned position, honest about its basis. */
export function describePosition(at: number, context: TimelineContext | undefined, target: number | null) {
  const estimate = context?.runtime.status === "ready" ? context.runtime.analysis.total.estimate : null;
  return `Geplant ${positionText(at, target, estimate)}`;
}

export interface PlanOptions {
  ideas: Ideas;
  /** Row above the graphic: planning target and messages. */
  controlsHost: HTMLElement;
  /** Detail of the selected point, below the graphic. */
  detailHost?: HTMLElement;
  /** Shows the thought in the idea list (same editor). */
  revealInList(id: string): void;
  model(): NarrativeModel | undefined;
}

/** Planning lane inside one timeline view (large or compact). */
export function attachPlanLane(view: TimelineView, options: PlanOptions) {
  const { ideas } = options;
  const owner=activeEntry()?.id;
  let context = view.getContext(), selected: string | undefined, frame = 0, disposed = false;
  // While a point is held, the lane is not rebuilt (the held element must stay).
  let holding = false, deferred = false;
  const lane = node("div", view.planHost); lane.className = "plan-lane"; lane.setAttribute("role", "list"); lane.setAttribute("aria-label", "Planungspunkte auf der Zeitleiste");
  const empty = node("p", view.planHost); empty.className = "plan-lane-empty";
  const controls = node("div", options.controlsHost); controls.className = "plan-controls"; controls.setAttribute("role", "group"); controls.setAttribute("aria-label", "Planung");
  const targetLabel = node("label", controls, "Planungszielzeit ");
  const target = node("input", targetLabel), targetField = target; target.type = "number"; target.min = "1"; target.max = String(maxTargetSeconds / 60); target.step = "any";
  target.placeholder = "relativ"; target.setAttribute("aria-describedby", "plan-target-help");
  node("span", targetLabel, " Min.");
  for (const minutes of [45, 60]) button(controls, `${minutes} Min.`, () => setTarget(minutes * 60)).className = "plan-preset";
  const relative = button(controls, "Relativ planen", () => setTarget(null)); relative.className = "plan-preset";
  const help = node("span", controls); help.id = "plan-target-help"; help.className = "plan-help";
  const message = node("p", options.controlsHost); message.className = "plan-message"; message.setAttribute("role", "status");
  const detail = options.detailHost ? node("section", options.detailHost) : undefined;
  if (detail) { detail.className = "plan-detail"; detail.setAttribute("aria-label", "Ausgewählter Planungspunkt"); }

  function setTarget(seconds: number | null) {
    if(activeEntry()?.id!==owner||!ideas.enabled())return;
    const before = targetSeconds(ideas.plan()), count = ideas.entries().filter(entry => placement(entry.extra) !== null).length;
    if (seconds !== null && (!Number.isFinite(seconds) || seconds <= 0 || seconds > maxTargetSeconds)) {
      message.textContent = "Bitte eine positive Minutenzahl bis 10080 eingeben."; return;
    }
    if (!ideas.setPlan({ targetSeconds: seconds ?? undefined })) return;
    // The stored fractions stay; say what that means in minutes.
    message.textContent = !count ? "" : seconds === null
      ? `Relative Planung: ${count} Punkt(e) behalten ihre Lage zwischen Anfang und Ende.`
      : before === null ? `${count} Punkt(e) werden jetzt in Minuten bezogen auf ${clockText(seconds)} Min. gezeigt; ihre relative Lage bleibt.`
      : `${count} Punkt(e) wurden proportional von ${clockText(before)} auf ${clockText(seconds)} Min. übertragen; ihre relative Lage bleibt.`;
  }
  target.oninput = () => { target.dataset.editing = "true"; };
  target.onblur = () => { delete target.dataset.editing; };
  target.onchange = () => {
    delete target.dataset.editing;
    const value = target.value.trim();
    setTarget(value === "" ? null : Number(value.replace(",", ".")) * 60);
  };

  function place(id: string, at: number) {
    if(activeEntry()?.id!==owner||!ideas.enabled())return;
    ideas.update(id, { plan: { at: Math.round(at * 100000) / 100000 } });
    // Keep the drawn data current at once, so repeated keys build on it.
    const known = latest.get(id); if (known) known.at = Math.round(at * 100000) / 100000;
    select(id);
    message.textContent = describePosition(at, context, targetSeconds(ideas.plan()));
  }
  let placing:{id:string;at:number}|undefined,suppressClick=false;
  const preview=node('div',view.plotElement);preview.className='plan-direct-preview';preview.hidden=true;
  function drawPlacement(){if(!placing)return;preview.hidden=false;preview.style.left=percentFor(placing.at,context)+'%';message.textContent=`${describePosition(placing.at,context,targetSeconds(ideas.plan()))} (Vorschau). Stelle wählen oder mit Pfeiltasten verschieben; Enter bestätigt, Escape bricht ab.`;}
  function cancelPlacement(){placing=undefined;preview.hidden=true;view.plotElement.classList.remove('plan-placing');}
  function beginPlacement(id:string){const entry=ideas.entries().find(e=>e.id===id);if(!entry||!ideas.enabled()||activeEntry()?.id!==owner)return;
    placing={id,at:placement(entry.extra)??.5};view.plotElement.classList.add('plan-placing');view.plotElement.tabIndex=0;drawPlacement();view.plotElement.focus({preventScroll:true});view.plotElement.scrollIntoView({block:'nearest'});
  }
  const directDown=(event:PointerEvent)=>{if(!placing){suppressClick=false;return;}if(event.button!==0)return;event.preventDefault();event.stopImmediatePropagation();};
  const directMove=(event:PointerEvent)=>{if(!placing)return;const rect=view.plotElement.getBoundingClientRect();placing.at=fractionFor((event.clientX-rect.left)/rect.width*100,context);drawPlacement();};
  const directUp=(event:PointerEvent)=>{if(!placing||event.button!==0)return;event.preventDefault();event.stopImmediatePropagation();const rect=view.plotElement.getBoundingClientRect(),id=placing.id,at=fractionFor((event.clientX-rect.left)/rect.width*100,context);cancelPlacement();suppressClick=true;place(id,at);requestAnimationFrame(()=>points.get(id)?.point.focus());};
  const directClick=(event:MouseEvent)=>{if(suppressClick){suppressClick=false;event.preventDefault();event.stopImmediatePropagation();}};
  const directKey=(event:KeyboardEvent)=>{if(!placing||!['Escape','Enter','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(event.key==='Escape'){cancelPlacement();message.textContent='Platzierung abgebrochen.';return;}
    if(event.key==='Enter'){const{id,at}=placing;cancelPlacement();place(id,at);requestAnimationFrame(()=>points.get(id)?.point.focus());return;}
    const target=targetSeconds(ideas.plan()),step=target!==null?(event.shiftKey?60:10)/target:event.shiftKey?.05:.01;
    placing.at=event.key==='Home'?0:event.key==='End'?1:Math.max(0,Math.min(1,placing.at+(event.key==='ArrowLeft'?-step:step)));drawPlacement();
  };
  view.plotElement.addEventListener('pointerdown',directDown,true);view.plotElement.addEventListener('pointermove',directMove,true);view.plotElement.addEventListener('pointerup',directUp,true);view.plotElement.addEventListener('click',directClick,true);view.plotElement.addEventListener('keydown',directKey,true);

  // List entries dropped onto the graphic are placed at the pointer position.
  const releaseDrop = ideas.setDropTarget({
    over(x, y) {
      const rect = view.plotElement.getBoundingClientRect();
      const inside = !view.plotElement.closest("[hidden]") && rect.width > 0 && x >= rect.left && x <= rect.right && y >= rect.top - 24 && y <= rect.bottom;
      view.plotElement.classList.toggle("plan-drop", inside);
      if (inside) message.textContent = `${describePosition(fractionFor((x - rect.left) / rect.width * 100, context), context, targetSeconds(ideas.plan()))} (Vorschau)`;
      return inside;
    },
    drop(id, x) {
      view.plotElement.classList.remove("plan-drop");
      const rect = view.plotElement.getBoundingClientRect();
      place(id, fractionFor((x - rect.left) / rect.width * 100, context));
      return true;
    },
  });

  // A crowded spot's list survives redraws until a point is chosen.
  let crowd: string[] | undefined;
  function select(id: string | undefined) { selected = id; crowd = undefined; schedule(); }

  // Points keep their element across redraws, so focus and a held pointer survive.
  const points = new Map<string, { item: HTMLElement; point: HTMLButtonElement; label: HTMLElement }>();
  const latest = new Map<string, Entry & { at: number }>();
  const morePoints = new Map<HTMLElement, { button: HTMLButtonElement; entries: Entry[] }>();
  function layout(entries: (Entry & { at: number })[]) {
    latest.clear(); for (const entry of entries) latest.set(entry.id, entry);
    for (const [id, item] of points) if (!latest.has(id)) { item.item.remove(); points.delete(id); }
    const width = view.plotElement.getBoundingClientRect().width || 800;
    const rows: number[] = [];
    const overflow = new Map<HTMLElement, (Entry & { at: number })[]>();
    let last: HTMLElement | undefined;
    for (const entry of [...entries].sort((a, b) => a.at - b.at)) {
      const percent = percentFor(entry.at, context), x = percent / 100 * width;
      const text = firstLine(entry.text, 40), estimate = Math.min(190, text.length * 7.6 + 26);
      const flip = x + estimate > width;
      const [from, to] = flip ? [x - estimate, x] : [x, x + estimate];
      let row = rows.findIndex(right => right + 4 <= from);
      if (row < 0 && rows.length < 3) { row = rows.length; rows.push(-Infinity); }
      let held = points.get(entry.id);
      if (row < 0) {
        // Crowded spot: the thought stays reachable through the neighbour's "+n".
        if (held && document.activeElement !== held.point) { held.item.remove(); points.delete(entry.id); held = undefined; }
        if (!held) { if (last) { const list = overflow.get(last) ?? []; list.push(entry); overflow.set(last, list); } continue; }
        row = rows.length - 1;
      }
      rows[row] = Math.max(rows[row], to);
      if (!held) {
        const item = node("span", lane); item.setAttribute("role", "listitem");
        const point = node("button", item); point.type = "button"; point.className = "plan-point"; point.dataset.ideaId = entry.id;
        const label = node("span", point); label.className = "plan-point-label";
        held = { item, point, label }; points.set(entry.id, held); wire(point, entry.id);
      }
      const { point, label } = held;
      const kind = effectiveCategory(entry.extra, entry.text);
      if (kind.category) point.dataset.category = kind.category; else delete point.dataset.category;
      point.dataset.row = String(row);
      if (!point.classList.contains("dragging")) point.style.left = `${percent}%`;
      point.style.top = `${row * 30}px`;
      point.classList.toggle("flip", flip);
      relabel(label, text);
      const where = describePosition(entry.at, context, targetSeconds(ideas.plan()));
      point.title = `${firstLine(entry.text, 200)} · ${where}`;
      point.setAttribute("aria-label", `Planungspunkt: ${firstLine(entry.text, 200)}. ${where}.`);
      point.setAttribute("aria-pressed", String(entry.id === selected));
      last = point;
    }
    // Keep +n controls just like points: removing a pressed button during an
    // async layout update would discard the browser's subsequent click.
    for (const [point, list] of overflow) {
      let group = morePoints.get(point);
      if (!group) {
        const more = node("button", point.parentElement!); more.type = "button"; more.className = "plan-more";
        const held = { button: more, entries: list as Entry[] };
        // The overflow button needs the same redraw barrier as a held point:
        // a resize can otherwise remove its anchor before the native click.
        let pointer: number | undefined;
        more.onpointerdown = event => {
          if (event.button !== 0 || !ideas.enabled() || activeEntry()?.id !== owner) return;
          pointer = event.pointerId; holding = true; more.setPointerCapture(pointer);
        };
        const release = (event: PointerEvent) => {
          if (pointer !== event.pointerId) return;
          pointer = undefined; holding = false;
          if (deferred) schedule();
        };
        more.onpointerup = more.onpointercancel = more.onlostpointercapture = release;
        more.onclick = () => { if (!disposed && activeEntry()?.id === owner) showCrowd(held.entries); };
        morePoints.set(point, held); group = held;
      }
      group.entries = list;
      const more = group.button;
      relabel(more, `+${list.length}`);
      more.style.left = point.style.left; more.style.top = point.style.top;
      more.setAttribute("aria-label", `${list.length} weitere Planungspunkte an dieser Stelle`);
    }
    for (const [point, group] of morePoints) if (!overflow.has(point)) { group.button.remove(); morePoints.delete(point); }
    lane.style.height = `${Math.max(1, rows.length) * 30}px`;
  }
  function wire(point: HTMLButtonElement, id: string) {
    let drag: { pointer: number; x: number; moved: boolean } | undefined;
    const at = () => latest.get(id)?.at ?? 0;
    point.onpointerdown = event => {
      if (event.button !== 0 || !ideas.enabled()) return;
      drag = { pointer: event.pointerId, x: event.clientX, moved: false }; holding = true;
      point.setPointerCapture(event.pointerId);
    };
    point.onpointermove = event => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (!drag.moved && Math.abs(event.clientX - drag.x) < 4) return;
      drag.moved = true; point.classList.add("dragging");
      const rect = view.plotElement.getBoundingClientRect();
      point.style.left = `${Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100))}%`;
      const where = describePosition(fractionFor((event.clientX - rect.left) / rect.width * 100, context), context, targetSeconds(ideas.plan()));
      message.textContent = `${where} (Vorschau)`;
      point.title = `${firstLine(latest.get(id)?.text ?? "")} · ${where}`;
      point.setAttribute("aria-label", point.title);
    };
    const finish = (event: PointerEvent, commit: boolean) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      const moved = drag.moved; drag = undefined; point.classList.remove("dragging");
      holding = false;
      if (!moved) { if (deferred) schedule(); return; }
      point.dataset.dragged = "true";
      const rect = view.plotElement.getBoundingClientRect();
      if (commit) place(id, fractionFor((event.clientX - rect.left) / rect.width * 100, context));
      else { message.textContent = describePosition(at(), context, targetSeconds(ideas.plan())); schedule(); }
    };
    point.onpointerup = event => finish(event, true);
    point.onpointercancel = event => finish(event, false);
    point.onclick = () => { if (point.dataset.dragged) { delete point.dataset.dragged; return; } select(id); };
    point.onkeydown = event => {
      if (undoKeys(event, ideas)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const target = targetSeconds(ideas.plan());
      // Fine steps: 10 s (Shift: 1 min) with a target, otherwise 1 % (Shift: 5 %).
      const step = target !== null ? (event.shiftKey ? 60 : 10) / target : event.shiftKey ? .05 : .01;
      place(id, Math.max(0, Math.min(1, at() + (event.key === "ArrowLeft" ? -step : step))));
    };
  }
  function showCrowd(list: Entry[]) {
    if (!detail) { options.revealInList(list[0].id); return; }
    selected = undefined; crowd = list.map(entry => entry.id);
    drawCrowd(list);
  }
  function drawCrowd(list: Entry[]) {
    if (!detail) return;
    detail.replaceChildren();
    node("h2", detail, "Weitere Punkte an dieser Stelle");
    const items = node("ul", detail);
    for (const entry of list) button(node("li", items), firstLine(entry.text, 80), () => select(entry.id));
  }
  function renderDetail(entries: Entry[]) {
    if (!detail) return;
    detail.replaceChildren();
    const entry = selected ? entries.find(item => item.id === selected) : undefined;
    if (!entry) {
      selected = undefined;
      const list = crowd ? entries.filter(item => crowd!.includes(item.id) && placement(item.extra) !== null) : [];
      if (list.length) drawCrowd(list); else crowd = undefined;
      return;
    }
    const at = placement(entry.extra), target = targetSeconds(ideas.plan());
    node("h2", detail, at === null ? "Gedanke (nicht platziert)" : "Planungspunkt");
    const text = node("p", detail, entry.text || "(leerer Gedanke)"); text.className = "plan-detail-text";
    node("p", detail, at === null ? "Noch nicht auf der Zeitleiste platziert." : describePosition(at, context, target)).className = "plan-detail-where";
    const actions = node("div", detail); actions.className = "plan-detail-actions";
    button(actions, "Im Ideenpool bearbeiten", () => options.revealInList(entry.id));
    button(actions,at===null?'Auf Zeitleiste platzieren …':'Direkt verschieben …',()=>beginPlacement(entry.id));
    if (at !== null) {
      // Removing the assignment never deletes the thought.
      const remove = button(actions, "Zuordnung entfernen", () => { ideas.update(entry.id, { plan: undefined }); message.textContent = "Zeitposition entfernt. Der Gedanke bleibt im Ideenpool; eine vorhandene Modellzuordnung bleibt erhalten."; });
      remove.title = "Nur die Zeitposition entfernen; der Gedanke bleibt erhalten.";
    }
    categorySelect(actions, ideas, entry);
    const model = options.model(), role = modelRole(entry.extra);
    if (modelStations(model).length || role) {
      const roleLabel = node("label", actions, "Modellfunktion "), choice = node("select", roleLabel);
      node("option", choice, "— keine —").value = "";
      for (const station of modelStations(model)) node("option", choice, station.name).value = station.id;
      const known=role?.model===model?.id&&modelStations(model).some(s=>s.id===role?.landmark)&&(!role?.libraryId||role.libraryId===currentView().narrativeLibraryId);
      if (role && !known) node("option", choice, `${role.name??role.landmark} (erhaltene Zuordnung)`).value = "__other";
      choice.value = role ? (known ? role.landmark : "__other") : "";
      choice.onchange = () => {
        if (choice.value === "__other") return;
        const station=modelStations(model).find(s=>s.id===choice.value),patch=narrativePatch(ideas.plan(),currentView().narrativeTimeline);ideas.update(entry.id, { modelRole: station&&model?stationRole(model,station,patch.modelLibrary.id):undefined },patch);
      };
      const chosen = known?modelStations(model).find(station => role?.model === model?.id && station.id === role?.landmark):undefined;
      if (chosen) node("p", detail, `${chosen.name}: ${chosen.explanation} Eine Zeitposition allein bestätigt diese Funktion nicht.`).className = "plan-detail-model";
    }
  }
  function render() {
    frame = 0;
    if (disposed) return;
    if (holding) { deferred = true; return; }
    if (heldBy(detail, schedule)) return;
    deferred = false;
    const entries = ideas.entries(), target = targetSeconds(ideas.plan());
    const placed = entries.flatMap(entry => { const at = placement(entry.extra); return at === null ? [] : [{ ...entry, at }]; });
    // Never overwrite the field while the author types into it.
    if (!targetField.dataset.editing) targetField.value = target === null ? "" : String(Math.round(target / 60 * 100) / 100);
    relative.disabled = target === null;
    help.textContent = target === null ? 'Planung zwischen Anfang und Ende.' : '';
    controls.toggleAttribute("inert", !ideas.enabled());
    view.setPlanTarget(target);
    layout(placed);
    empty.textContent = placed.length ? "" : "Gedanken aus der Liste hierher ziehen oder „Auf Zeitleiste platzieren …“ verwenden.";
    renderDetail(entries);
    if(placing)drawPlacement();
  }
  function schedule() { if (!frame && !disposed) frame = requestAnimationFrame(render); }
  const unsubscribeIdeas = ideas.onChange(schedule);
  const unsubscribeView = view.subscribe(next => { context = next; schedule(); });
  const resize = new ResizeObserver(schedule); resize.observe(view.plotElement);
  options.controlsHost.addEventListener("keydown", event => undoKeys(event, ideas));
  detail?.addEventListener("keydown", event => { if (!(event.target as Element).closest("input,select")) undoKeys(event, ideas); });
  render();
  const handle = {
    /** Re-read outside state (for example the shown narrative model). */
    refresh: () => schedule(),
    select(id: string) { select(id); requestAnimationFrame(() => lane.querySelector<HTMLElement>(`.plan-point[data-idea-id="${id}"]`)?.scrollIntoView({ block: "nearest" })); },
    beginPlacement,
    dispose() {
      if (disposed) return;
      disposed = true; cancelAnimationFrame(frame); unsubscribeIdeas(); unsubscribeView(); resize.disconnect(); releaseDrop();
      points.clear(); morePoints.clear(); lane.remove(); empty.remove(); controls.remove(); message.remove(); detail?.remove();
      preview.remove();view.plotElement.removeEventListener('pointerdown',directDown,true);view.plotElement.removeEventListener('pointermove',directMove,true);view.plotElement.removeEventListener('pointerup',directUp,true);view.plotElement.removeEventListener('click',directClick,true);view.plotElement.removeEventListener('keydown',directKey,true);
    },
  };
  view.onDispose(handle.dispose);
  return handle;
}

/** Optional category: never required, never rewrites the text. */
export function categorySelect(parent: HTMLElement, ideas: Ideas, entry: Entry) {
  const label = node("label", parent, "Kategorie "), choice = node("select", label);
  const kind = effectiveCategory(entry.extra, entry.text), explicit = explicitCategory(entry.extra);
  node("option", choice, kind.suggested ? `Vorschlag: ${categoryLabels[kind.category!]}` : "— keine —").value = "";
  for (const category of categories) node("option", choice, categoryLabels[category]).value = category;
  if (kind.suggested) node("option", choice, "Keine (Vorschlag verwerfen)").value = "keine";
  choice.value = explicit ?? "";
  choice.onchange = () => ideas.update(entry.id, { category: choice.value || undefined });
  return choice;
}

/** Actions for the thought with the caret, above a list host. */
export function attachIdeaActions(host: HTMLElement, ideas: Ideas, options: { place(id: string): void; show?(id: string): void }) {
  const bar = node("div", host); bar.className = "idea-actions"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Aktionen für den aktuellen Gedanken");
  let frame = 0, drawn = "";
  const render = () => {
    frame = 0;
    const id = ideas.currentId(), entry = ideas.entries().find(item => item.id === id);
    const actionOwner=activeEntry()?.id;
    const kind = entry && effectiveCategory(entry.extra, entry.text), at = entry ? placement(entry.extra) : null;
    const wanted = JSON.stringify([actionOwner, id, ideas.enabled(), !entry?.text && ideas.entries().length === 1, kind, entry && explicitCategory(entry.extra),
      at === null ? null : positionText(at, targetSeconds(ideas.plan()), ideas.estimateSeconds())]);
    // Typing and saving report here constantly; redraw only for a visible change (B47).
    if (wanted === drawn || heldBy(bar, render)) return;
    drawn = wanted; bar.replaceChildren();
    if (!entry || !ideas.enabled() || (!entry.text && ideas.entries().length === 1)) return;
    if (at !== null) node("span", bar, `Geplant ${positionText(at, targetSeconds(ideas.plan()), ideas.estimateSeconds())}`).className = "idea-planned-position";
    const place = button(bar, at === null ? "Auf Zeitleiste platzieren …" : "Auf Zeitleiste verschieben …", () => {if(actionOwner===activeEntry()?.id)options.place(entry.id);});
    place.className = "idea-action-place";
    button(bar,'Modellstation zuordnen …',()=>{if(actionOwner===activeEntry()?.id)chooseModelStation(ideas,entry.id);}).className='idea-action-station';
    if (at !== null) button(bar, "Zuordnung entfernen", () => ideas.update(entry.id, { plan: undefined })).title = "Nur die Zeitposition entfernen; Modellzuordnung und Gedanke bleiben erhalten.";
    categorySelect(bar, ideas, entry);
  };
  // Pointer use keeps the caret in the list.
  bar.addEventListener("pointerdown", event => { if ((event.target as Element).closest("button")) event.preventDefault(); });
  bar.addEventListener("keydown", event => { if (!(event.target as Element).closest("select")) undoKeys(event, ideas); });
  // A select the author is using is not replaced under the pointer.
  const unsubscribe = ideas.onChange(() => { if (!frame && !(document.activeElement instanceof HTMLSelectElement && bar.contains(document.activeElement))) frame = requestAnimationFrame(render); });
  render();
  return { dispose() { cancelAnimationFrame(frame); unsubscribe(); bar.remove(); }, element: bar };
}

/** Open the existing full timeline for direct placement, never a percentage form. */
export function requestPlanPlacement(ideas:Ideas,id:string){ideas.flush();window.dispatchEvent(new CustomEvent('strom-open-forge-plan',{detail:{id,place:true,owner:activeEntry()?.id}}));}
