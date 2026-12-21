import { zoomRevision, zoomAnchorActive, rememberZoomViewport, restoreZoomViewport } from "./zoom-anchor";
import { createNarrativeComponent } from "./narrative-timeline/view";
import type { Editor } from "@tiptap/core";
import { currentView, saveView, activeEntry } from "./workspace";
import { casting } from "./management";
import { castingText } from "./casting-text";
import { el, button } from "./dialog";
import { flushDocumentControls } from "./edit-leases";
import "./workshop.css";
import { createTimeline } from "./timeline/view";
import type { RuntimeSource, TimelineView } from "./timeline/contracts";
import { jumpToScene } from "./script-navigation";
import { shortToggle, type Ideas } from "./ideas";
import { showStoryPortraits } from "./story-assistants";
import { mountConsultationAccess } from './consultation/ui';
import { attachIdeaActions, attachPlanLane, requestPlanPlacement } from "./forge-plan";
import { getModel } from "./narrative-timeline/models";
import { readPreferences } from "./narrative-timeline/preferences";
import type { NarrativeModel } from "./narrative-timeline/contracts";
import { placement } from "./forge-plan-data";

const sections = ["Skript", "Rollen & Besetzung", "Casting & Besetzung", "Aufnahmestand", "Castingtexte", "Unterlagen & Berichte", "Story Forge"];
/** Device navigation owns no document data. Existing entry-bound author forms
 * are presented in the main work area; the live editor and its history survive. */
type ForgeView = "ideas" | "timeline";
const forgeKey = "stromscript-forge-view";
function forgeView(): ForgeView {
  try { return localStorage.getItem(forgeKey) === "ideas" ? "ideas" : "timeline"; } catch { return "timeline"; }
}
const compactKey = "stromscript-forge-compact-timeline";
const compactShown = () => { try { return localStorage.getItem(compactKey) === "true"; } catch { return false; } };
const filterKey = "stromscript-forge-plan-filter";
export function initializeWorkshop(editor: Editor, persist: () => unknown, openReports: (type?: string, host?: HTMLElement) => unknown, runtime: RuntimeSource,
  forge?: { ideas: Ideas; returnToSide: () => void }) {
  const heading = el("div", document.body); heading.id = "workshop-heading";
  const toggle = button(heading, "‹", () => setOpen(!open, true));
  toggle.id = "workshop-toggle"; toggle.setAttribute("aria-controls", "workshop");
  const panel = el("section", document.body); panel.id = "workshop";
  panel.setAttribute("aria-label", "Projektbereiche");
  const brand = el("div", panel); brand.id = "workshop-brand";
  const logo = el("img", brand); logo.src = "/Stromscript/branding/stromscript-white/emblem-256.png"; logo.srcset = "/Stromscript/branding/stromscript-white/emblem-256.png 1x, /Stromscript/branding/stromscript-white/emblem-512.png 2x"; logo.alt = "STROMSCRIPT-Emblem";
  const wordmark = el("strong", brand);
  const wordmarkImage = el("img", wordmark); wordmarkImage.src = import.meta.env.BASE_URL + "branding/startscreen/stromscript-wordmark-segoe-white.png"; wordmarkImage.alt = "STROMSCRIPT"; wordmarkImage.width = 1585; wordmarkImage.height = 330;
  const nav = el("nav", panel); nav.setAttribute("aria-label", "Projektbereich auswählen");
  const content = el("section", document.body); content.id = "workshop-content";
  content.setAttribute("aria-label", "Projektarbeitsbereich"); content.hidden = true;
  let selected = 0, generation = 0;
  let timeline: TimelineView | undefined;
  let lane: ReturnType<typeof attachPlanLane> | undefined;
  let cleanup: (() => void)[] = [];
  let motionEnd: ReturnType<typeof setTimeout> | undefined;
  let owner = activeEntry();
  let open = localStorage.getItem("stromscript-workshop-open") === null
    ? innerWidth >= 1200 : localStorage.getItem("stromscript-workshop-open") === "true";
  const main = document.querySelector<HTMLElement>("main")!;
  // Presentation order is independent of the existing stable section IDs.
  const order = [0, 6, 1, 4, 5];
  const buttons = sections.map((label, index) => {
    const b = button(nav, label, () => select(index));
    b.id = `workshop-section-${index}`; b.setAttribute("aria-controls", index ? content.id : main.id || "script-frame");
    return b;
  });
  nav.replaceChildren(...order.map(id => buttons[id]));
  const navigation = order.map(id => buttons[id]);
  nav.onkeydown = event => {
    const i = navigation.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0 || !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? navigation.length - 1 : (i + (event.key === "ArrowDown" ? 1 : -1) + navigation.length) % navigation.length;
    // Keyboard exploration follows the same order as the visible navigation.
    navigation.forEach((b, n) => b.tabIndex = n === next ? 0 : -1);
    navigation[next].focus();
  };
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); if (innerWidth <= 700) setOpen(false, true); select(0); }
  });
  function preserveScroll(action: () => void, horizontal = true) {
    const token = generation, zoom = zoomRevision(editor.view.dom);
    const current = activeEntry(), top = main.scrollTop, left = main.scrollLeft;
    action(); main.scrollTop = top; if (horizontal) main.scrollLeft = left;
    const afterTop = main.scrollTop, afterLeft = main.scrollLeft;
    requestAnimationFrame(() => {
      if (!zoomAnchorActive(editor.view.dom) && generation === token && zoomRevision(editor.view.dom) === zoom && activeEntry() === current && main.scrollTop === afterTop && main.scrollLeft === afterLeft) {
        main.scrollTop = top; if (horizontal) main.scrollLeft = left;
      }
    });
  }
  function select(index: number, sceneId?: string, focusIdeas = false) {
    const token = ++generation;
    timeline?.dispose(); timeline = undefined; lane = undefined;
    for (const done of cleanup.splice(0)) done();
    flushDocumentControls();
    content.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(d => d.close());
    // The one idea list returns to "Ideenpool" whenever Story Forge does not show it.
    if (forge && index !== 6) forge.returnToSide();
    content.replaceChildren(); selected = index;
    buttons.forEach((b, i) => { b.setAttribute("aria-current", String(i === selected)); b.tabIndex = i === selected ? 0 : -1; });
    const producing = index !== 0 && (!!activeEntry() || index === 6);
    if (producing && !main.inert) rememberZoomViewport(editor.view.dom);
    const transition = () => {
      document.body.classList.toggle("production-area", producing);
      main.inert = producing; main.setAttribute("aria-hidden", String(producing)); content.hidden = !producing;
    };
    if (sceneId) transition(); else preserveScroll(transition);
    if (!producing) {
      if (sceneId) jumpToScene(editor, sceneId);
      else { preserveScroll(() => editor.view.focus()); restoreZoomViewport(editor.view.dom); }
      return;
    }
    content.setAttribute("aria-labelledby", buttons[index].id);
    if (open && innerWidth <= 700) setOpen(false, true);
    if (index <= 3) casting(editor, persist, (index - 1) as 0 | 1 | 2, content);
    else if (index === 5) openReports(undefined, content);
    else if (index === 4) castingText(editor, persist, content);
    else if (index === 6 && forge) storyForge(token, focusIdeas);
    const dialog = content.querySelector("dialog");
    dialog?.addEventListener("close", () => { if (generation === token) select(0); }, { once: true });
    // The existing dialog's title is contextual when embedded in this area.
    if (index <= 3) dialog?.querySelector("h2")?.replaceChildren(document.createTextNode(sections[index]));
  }
  /** Story Forge: one area, one head, two views of the same thoughts. */
  function storyForge(token: number, focusIdeas: boolean) {
    if (!forge) return;
    const { ideas } = forge;
    const current = forgeView();
    const root = el("div", content); root.className = "forge"; root.dataset.view = current;
    const head = el("div", root); head.className = "forge-head"; head.setAttribute("role", "group"); head.setAttribute("aria-label", "Story Forge");
    const headMain = el("div", head); headMain.className = "forge-head-main";
    const views = el("div", headMain); views.className = "forge-views"; views.setAttribute("role", "group"); views.setAttribute("aria-label", "Story-Forge-Ansicht");
    for (const [value, label] of [["ideas", "Ideenpool"], ["timeline", "Zeitleiste"]] as const) {
      const b = button(views, label, () => {
        if (forgeView() === value) return;
        try { localStorage.setItem(forgeKey, value); } catch { /* device preference only */ }
        select(6);
        content.querySelector<HTMLButtonElement>(`#forge-view-${value}`)?.focus();
      });
      b.id = `forge-view-${value}`; b.setAttribute("aria-pressed", String(value === current));
    }
    showStoryPortraits(head);
    mountConsultationAccess(head,ideas);
    const entry = activeEntry();
    let model: NarrativeModel | undefined;
    try { const preferences = readPreferences(currentView().narrativeTimeline); model = getModel(preferences.modelId, preferences.custom); } catch { model = undefined; }
    const navigation = { openScene(request: { documentId: string; contentRevision: number; sceneId: string }) {
      flushDocumentControls();
      const now = runtime.getSnapshot();
      if (generation !== token || activeEntry() !== entry || now.status !== "ready" || now.documentId !== request.documentId ||
          now.contentRevision !== request.contentRevision || !now.analysis.scenes.some(scene => scene.id === request.sceneId)) return false;
      select(0, request.sceneId); return true;
    } };
    if (current === "ideas") {
      el("h1", headMain).textContent = "Ideenpool";
      const section = el("section", root); section.className = "forge-ideas"; section.setAttribute("aria-label", "Ideenpool");
      const bar = el("div", section); bar.className = "forge-ideas-bar";
      const actions = el("div", section); actions.className = "forge-idea-actions";
      const area = el("div", section); area.className = "forge-ideas-list";
      const hints = el("p", section); hints.className = "ideas-hints";
      hints.textContent = "Enter: neuer Gedanke · Umschalt+Enter: neue Zeile · Rückschritt am Anfang: mit vorherigem verbinden · Alt+↑↓: verschieben";
      ideas.mount("forge", area, content, focusIdeas);
      shortToggle(ideas, "forge", bar);
      const compactToggle = button(bar, "Zeitleiste darunter", () => {
        const next = !compactShown();
        try { localStorage.setItem(compactKey, String(next)); } catch { /* device preference only */ }
        showCompact(next);
      });
      compactToggle.className = "ideas-short-toggle forge-compact-toggle";
      compactToggle.innerHTML = '<span class="switch" aria-hidden="true"></span><span>Zeitleiste darunter</span>';
      compactToggle.onpointerdown = event => { if (event.button === 0) event.preventDefault(); };
      const compactHost = el("div", root); compactHost.className = "forge-compact";
      const ideaActions = attachIdeaActions(actions, ideas, { place: id => requestPlanPlacement(ideas,id) });
      cleanup.push(() => ideaActions.dispose());
      // Showing or hiding the graphic never re-mounts the list: text and caret stay.
      function showCompact(on: boolean) {
        compactToggle.setAttribute("aria-pressed", String(on));
        timeline?.dispose(); timeline = undefined; lane = undefined; compactHost.replaceChildren();
        if (!on) return;
        const view = timeline = createTimeline(compactHost, runtime, navigation, { planning: true, compact: true });
        const controls = el("div", compactHost); controls.className = "forge-compact-controls";
        compactHost.prepend(controls);
        lane = attachPlanLane(view, { ideas, controlsHost: controls, revealInList: id => ideas.reveal(id), model: () => model });
      }
      showCompact(compactShown());
      return;
    }
    const view = timeline = createTimeline(root, runtime, navigation, { planning: true, headHost: headMain });
    const timelineRoot = root.querySelector<HTMLElement>(".scene-timeline")!;
    const planRow = el("div", timelineRoot); planRow.className = "forge-plan-row";
    timelineRoot.querySelector(".timeline-status")?.before(planRow);
    const planDetail = el("div", timelineRoot); planDetail.className = "forge-plan-detail";
    timelineRoot.querySelector(".timeline-chart-scroll")?.after(planDetail);
    // The same thoughts below the graphic, filtered (one list, no copy).
    const thoughts = el("section", timelineRoot); thoughts.className = "forge-plan-ideas"; thoughts.setAttribute("aria-label", "Gedanken zur Planung");
    planDetail.after(thoughts);
    const thoughtsHead = el("div", thoughts); thoughtsHead.className = "forge-plan-ideas-head";
    el("h2", thoughtsHead).textContent = "Gedanken";
    let filter: { placed: "all" | "placed" | "open"; category: string } = { placed: "open", category: "all" };
    try { const saved = JSON.parse(localStorage.getItem(filterKey) ?? "null"); if (saved && ["all", "placed", "open"].includes(saved.placed)) filter = { placed: saved.placed, category: typeof saved.category === "string" ? saved.category : "all" }; } catch { /* device preference only */ }
    const placedLabel = el("label", thoughtsHead); placedLabel.textContent = "Zeigen ";
    const placedChoice = el("select", placedLabel);
    for (const [value, text] of [["open", "Nicht platzierte"], ["placed", "Platzierte"], ["all", "Alle"]]) { const option = el("option", placedChoice); option.value = value; option.textContent = text; }
    const categoryLabel = el("label", thoughtsHead); categoryLabel.textContent = "Kategorie ";
    const categoryChoice = el("select", categoryLabel);
    for (const [value, text] of [["all", "Alle"], ["handlung", "Handlung"], ["klang", "Klang/Musik"], ["dialog", "Dialog"], ["notiz", "Notiz/Frage"], ["none", "Ohne Kategorie"]]) { const option = el("option", categoryChoice); option.value = value; option.textContent = text; }
    const applyFilter = () => {
      placedChoice.value = filter.placed; categoryChoice.value = filter.category; ideas.setFilter(filter);
      try { localStorage.setItem(filterKey, JSON.stringify(filter)); } catch { /* device preference only */ }
    };
    placedChoice.onchange = () => { filter = { ...filter, placed: placedChoice.value as typeof filter.placed }; applyFilter(); };
    categoryChoice.onchange = () => { filter = { ...filter, category: categoryChoice.value }; applyFilter(); };
    const actions = el("div", thoughts); actions.className = "forge-idea-actions";
    const area = el("div", thoughts); area.className = "forge-ideas-list";
    const hints = el("p", thoughts); hints.className = "ideas-hints";
    hints.textContent = "Ziehen am Griff ⋮⋮ auf die Grafik platziert einen Gedanken · Enter: neuer Gedanke · Alt+↑↓: verschieben";
    ideas.mount("forge", area, content, focusIdeas);
    applyFilter();
    const revealInList = (id: string) => {
      const item = ideas.entries().find(candidate => candidate.id === id);
      const placed = item ? placement(item.extra) !== null : false;
      if ((filter.placed === "open" && placed) || (filter.placed === "placed" && !placed) || filter.category !== "all") { filter = { placed: "all", category: "all" }; applyFilter(); }
      ideas.reveal(id);
    };
    const ideaActions = attachIdeaActions(actions, ideas, {
      place: id => lane?.beginPlacement(id),
      show: id => lane?.select(id),
    });
    cleanup.push(() => ideaActions.dispose());
    const overlay = createNarrativeComponent({
      controlsHost: view.overlayControlsHost, bandsHost: view.overlayHost,
      preferences: currentView().narrativeTimeline,
      setTimeBasis: basis => view.setTimeBasis(basis),
      savePreferences: preferences => {
        if (activeEntry() === entry && generation === token)
          saveView({ ...currentView(), narrativeTimeline: preferences });
      },
      onModel: next => { if (next !== model) { model = next; lane?.refresh(); } },
    });
    const unsubscribe = view.subscribe(context => overlay.update(context));
    view.onDispose(() => { unsubscribe(); overlay.dispose(); });
    lane = attachPlanLane(view, { ideas, controlsHost: planRow, detailHost: planDetail, revealInList, model: () => model });
  }
  function setOpen(value: boolean, save = false) {
    if (save) {
      clearTimeout(motionEnd);
      const animated = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.body.classList.toggle("workshop-moving", animated);
      if (animated) motionEnd = setTimeout(() => document.body.classList.remove("workshop-moving"), 620);
    }
    preserveScroll(() => {
      open = value; panel.inert = !open; panel.setAttribute("aria-hidden", String(!open));
      toggle.textContent = open ? "‹" : "›";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Projektbereiche einklappen" : "Projektbereiche öffnen");
      toggle.title = open ? "Projektbereiche einklappen" : "Projektbereiche öffnen";
      document.body.classList.toggle("workshop-open", open);
      if (save) { localStorage.setItem("stromscript-workshop-open", String(open)); toggle.focus({ preventScroll: true }); }
    }, false);
  }
  window.addEventListener("strom-document-changed", () => {
    const next = activeEntry();
    if (next !== owner) { owner = next; select(selected >= 1 && selected <= 3 ? 0 : selected); }
  });
  window.addEventListener("strom-document-replaced", () => { if (selected && selected !== 6) select(0); });
  window.addEventListener("strom-open-forge-ideas", () => {
    try { localStorage.setItem(forgeKey, "ideas"); } catch { /* device preference only */ }
    select(6, undefined, true);
  });
  // "In Planung zeigen" from the script sidebar: the large timeline with that thought.
  window.addEventListener("strom-open-forge-plan", event => {
    const request=(event as CustomEvent<string|{id:string;place?:boolean;owner?:string}>).detail;
    if(request&&typeof request!=='string'&&request.owner!==activeEntry()?.id)return;
    const id=typeof request==='string'?request:request?.id;
    const requestOwner=activeEntry();
    try { localStorage.setItem(forgeKey, "timeline"); } catch { /* device preference only */ }
    select(6);
    const requestedLane=lane;
    if(id)requestAnimationFrame(()=>{if(activeEntry()!==requestOwner||lane!==requestedLane)return;if(typeof request!=='string'&&request.place)lane?.beginPlacement(id);else lane?.select(id);});
  });
  window.addEventListener("strom-open-script", () => { if (selected !== 0) select(0); });
  window.addEventListener("strom-open-casting", () => { if (activeEntry()) select(1); });
  window.addEventListener("strom-open-reports", () => { if (activeEntry()) select(5); });
  const narrow = matchMedia("(max-width: 700px)");
  narrow.addEventListener("change", event => { if (event.matches && open) setOpen(false); });
  // Center the fixed-size sheet within a continuously changing viewport, even
  // when it is wider than that viewport. Manual horizontal panning stays relative
  // to the center; author data, vertical scrolling and pagination are untouched.
  let center = 0, written = main.scrollLeft, pan = 0;
  main.addEventListener("scroll", () => {
    if (!document.body.classList.contains("workshop-moving") && Math.abs(main.scrollLeft - written) > 1) { pan = main.scrollLeft - center; written = main.scrollLeft; }
  }, { passive: true });
  const widths = new WeakMap<Element, number>();
  const centering = new ResizeObserver(entries => {
    let changed = false;
    for (const entry of entries) {
      const width = entry.contentRect.width;
      if (widths.get(entry.target) !== width) { widths.set(entry.target, width); changed = true; }
    }
    if (!changed) return;
    const maximum = Math.max(0, main.scrollWidth - main.clientWidth);
    center = maximum / 2;
    written = Math.max(0, Math.min(maximum, center + pan));
    // A redundant scroll setter can invalidate scrollbar geometry in WebKit
    // while ResizeObserver is delivering. Most desktop frames need no pan.
    if (Math.abs(main.scrollLeft - written) > .5) main.scrollLeft = written;
  });
  centering.observe(main); centering.observe(document.querySelector("#script-frame")!);
  editor.on("destroy", () => { timeline?.dispose(); centering.disconnect(); clearTimeout(motionEnd); });
  setOpen(open);
  buttons[0].setAttribute("aria-current", "true"); buttons.slice(1).forEach(b => b.tabIndex = -1);
}
