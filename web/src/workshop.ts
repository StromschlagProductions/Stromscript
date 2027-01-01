import { sortableNavigation } from "./navigation-order";
import {coreEnabled,watchCore} from './extensions/core';
import {extensionContributions,watchContributions,mountExtensionView,type OwnedContribution} from './extensions/registry';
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
import { shortToggle, switchMark, type Ideas } from "./ideas";
import { showStoryPortraits } from "./story-assistants";
import { mountConsultationAccess } from './consultation/ui';
import { attachIdeaActions, attachPlanLane } from "./forge-plan";
import { getModel } from "./narrative-timeline/models";
import { readPreferences } from "./narrative-timeline/preferences";
import type { NarrativeModel } from "./narrative-timeline/contracts";
import { mountLab } from './idea-lab/view';
import {attachModelStations} from './forge-stations';
import {narrativePatch} from './narrative-timeline/library';
import {projectNarrative} from './narrative-timeline/library';
import {holdDocumentEdit} from './edit-leases';
import { paneSplitter } from './pane-splitter';
import { holdWritingViewport } from './zoom-anchor';

const sections = ["Skript", "Rollen & Besetzung", "Casting & Besetzung", "Aufnahmestand", "Castingtexte", "Unterlagen & Berichte", "Story Forge", "Idea Lab"];
/** Device navigation owns no document data. Existing entry-bound author forms
 * are presented in the main work area; the live editor and its history survive. */
const compactKey = "stromscript-forge-compact-timeline";
const compactShown = () => { try { return localStorage.getItem(compactKey) === "true"; } catch { return false; } };

export function initializeWorkshop(editor: Editor, persist: () => unknown, openReports: (type?: string, host?: HTMLElement) => unknown, runtime: RuntimeSource,
  forge?: { ideas: Ideas; returnToSide: () => void }) {
  const heading = el("div", document.body); heading.id = "workshop-heading";
  const toggle = button(heading, "‹", () => setOpen(!open, true));
  toggle.id = "workshop-toggle"; toggle.setAttribute("aria-controls", "workshop");
  const main = document.querySelector<HTMLElement>("main")!;
  const panel = el("section", document.body); panel.id = "workshop";
  panel.setAttribute("aria-label", "Projektbereiche");
  const brand = el("div", panel); brand.id = "workshop-brand";
  const logo = el("img", brand); logo.src = "/Stromscript/branding/stromscript-white/emblem-256.png"; logo.srcset = "/Stromscript/branding/stromscript-white/emblem-256.png 1x, /Stromscript/branding/stromscript-white/emblem-512.png 2x"; logo.alt = "STROMSCRIPT-Emblem";
  const wordmark = el("strong", brand);
  const wordmarkImage = el("img", wordmark); wordmarkImage.src = import.meta.env.BASE_URL + "branding/startscreen/stromscript-wordmark-segoe-white.png"; wordmarkImage.alt = "STROMSCRIPT"; wordmarkImage.width = 1585; wordmarkImage.height = 330;
  const nav = el("nav", panel); nav.setAttribute("aria-label", "Projektbereich auswählen");
  // Width of this navigation only. Text, icons and logo keep their size.
  const uiScale = () => Number(getComputedStyle(document.documentElement).getPropertyValue("--ui-scale")) || 1;
  const divider = paneSplitter({
    parent: panel, label: "Breite der Hauptnavigation", key: "stromscript-workshop-width",
    width: () => panel.getBoundingClientRect().width,
    bounds: () => {
      const least = 172 * uiScale();
      if (innerWidth <= 700) return [least, innerWidth - 32];
      const right = document.body.classList.contains("production-area") ? 0 : parseFloat(document.documentElement.style.getPropertyValue("--navigator-width")) || 0;
      return [least, Math.min(480 * uiScale(), innerWidth - right - 6 - 360)];
    },
    apply: width => {
      if (width === undefined) document.documentElement.style.removeProperty("--workshop-width");
      else document.documentElement.style.setProperty("--workshop-width", width + "px");
    },
    before: () => { if (!main.inert) holdWritingViewport(editor.view.dom); },
    after: () => window.dispatchEvent(new Event("strom-workshop-width")),
  });
  const content = el("section", document.body); content.id = "workshop-content";
  content.setAttribute("aria-label", "Projektarbeitsbereich"); content.hidden = true;
  let selected = 0, generation = 0;
  let managementTab: 0 | 1 | 2 = 0;
  let timeline: TimelineView | undefined;
  let lane: ReturnType<typeof attachPlanLane> | undefined;
  let cleanup: (() => void)[] = [];
  let motionEnd: ReturnType<typeof setTimeout> | undefined;
  let owner = activeEntry();
  let open = localStorage.getItem("stromscript-workshop-open") === null
    ? innerWidth >= 1200 : localStorage.getItem("stromscript-workshop-open") === "true";
  // Presentation order is independent of the existing stable section IDs.
  const order = [7, 0, 6, 1, 4, 5];
  const symbols:Record<number,string>={
    7:'M9 3h6m-5 0v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3M8 14h8',
    0:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
    6:'M12 3a6 6 0 0 0-4 10.5c1.5 1 1.5 2 1.5 3.5h5c0-1.5 0-2.5 1.5-3.5A6 6 0 0 0 12 3zM10 21h4',
    1:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M18 8a3 3 0 0 1 0 6m1 3a4 4 0 0 1 3 4',
    4:'M5 4h14v16H5zM8 8h8m-8 4h8m-8 4h5',
    5:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h8',
  };
  const buttons = sections.map((label, index) => {
    const b = button(nav, label, () => select(index));
    if(symbols[index]){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',symbols[index]);svg.append(path);b.prepend(svg);}
    b.id = `workshop-section-${index}`; b.setAttribute("aria-controls", index ? content.id : main.id || "script-frame");
    return b;
  });
  nav.replaceChildren(...order.map(id => buttons[id]));
  let navigation = order.map(id => buttons[id]);
  const sortNavigation=sortableNavigation(nav,navigation,rows=>{navigation=rows;});
  let external:OwnedContribution[]=[];
  const allowed=(index:number)=>index===7?coreEnabled("idea-lab"):index===6?coreEnabled("forge"):index<100||!!external[index-100];
  function updateNavigation(){
    if(!allowed(selected)||selected>=100)select(0);
    for(const id of order)buttons[id].hidden=false;
    nav.replaceChildren(...order.filter(allowed).map(id=>buttons[id]));
    external=extensionContributions().filter(c=>c.kind==="navigation");
    nav.querySelectorAll("[data-extension-nav]").forEach(n=>n.remove());
    const added=external.map((c,i)=>{const b=button(nav,c.label,()=>select(100+i));b.dataset.extensionNav=c.plugin+":"+c.id;b.id="extension-nav-"+i;return b;});
    for(const [i,c]of external.entries())if(c.after==='forge'){const anchor=coreEnabled('forge')?buttons[6]:buttons[0];anchor.after(added[i]);if(c.icon==='archive'){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M4 3h16v18H4zM4 9h16M4 15h16M10 6h4m-4 6h4m-4 6h4');svg.append(path);added[i].prepend(svg);}}sortNavigation();
  }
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
  function select(index: number, sceneId?: string, focusIdeas = false, retainManagementTab = false) {
    if(!allowed(index))return;
    const priorTab = content.querySelector<HTMLDialogElement>(".management-dialog")?.dataset.activeTab;
    if (priorTab !== undefined) managementTab = Number(priorTab) as 0 | 1 | 2;
    const token = ++generation;
    timeline?.dispose(); timeline = undefined; lane = undefined;
    for (const done of cleanup.splice(0)) done();
    flushDocumentControls();
    content.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(d => d.close());
    // The one idea list returns to "Ideenpool" whenever Story Forge does not show it.
    if (forge && index !== 6) forge.returnToSide();
    content.replaceChildren(); selected = index;
    buttons.forEach((b, i) => { b.setAttribute("aria-current", String(i === selected)); b.tabIndex = i === selected ? 0 : -1; });
    nav.querySelectorAll<HTMLButtonElement>('[data-extension-nav]').forEach(b=>{const chosen=index>=100&&b.dataset.extensionNav===external[index-100]?.plugin+':'+external[index-100]?.id;b.setAttribute('aria-current',String(chosen));b.tabIndex=chosen?0:-1;});
    const producing = index !== 0 && (!!activeEntry() || index === 6 || index === 7 || index >= 100);
    document.body.classList.toggle('idea-lab-active',index===7);document.body.classList.toggle('plugin-library-active',index>=100&&external[index-100]?.view?.type==='library');
    document.body.dataset.area=producing?'production':'script';
    window.dispatchEvent(new Event('strom-workspace-area'));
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
    content.setAttribute("aria-labelledby", index>=100?"extension-nav-"+(index-100):buttons[index].id);
    if (open && innerWidth <= 700) setOpen(false, true);
    if (index <= 3) {
      // Explicit navigation keeps its established Roles entry. Only project
      // transitions and resumed author forms retain the currently chosen tab.
      const tab = index === 1 ? retainManagementTab ? managementTab : 0 : (index - 1) as 0 | 1 | 2;
      managementTab = tab;
      casting(editor, persist, tab, content, next => { managementTab = next; });
    }
    else if (index === 5) openReports(undefined, content);
    else if (index === 4) castingText(editor, persist, content);
    else if (index === 6 && forge) storyForge(token, focusIdeas);
    else if (index === 7 && forge) cleanup.push(mountLab(content,forge.ideas));
    else if(index>=100){const c=external[index-100];if(c){cleanup.push(mountExtensionView(content,c));c.invoke();}}
    const dialog = content.querySelector("dialog");

    // The existing dialog's title is contextual when embedded in this area.
    if (index <= 3) dialog?.querySelector("h2")?.replaceChildren(document.createTextNode(sections[index]));
  }
  /** Story Forge: one area, one head, two views of the same thoughts. */
  function storyForge(token: number, focusIdeas: boolean) {
    if (!forge) return;
    const { ideas } = forge;
    const root = el("div", content); root.className = "forge"; root.dataset.view = "common";
    const head = el("div", root); head.className = "forge-head"; head.setAttribute("role", "group"); head.setAttribute("aria-label", "Story Forge");
    const headMain = el("div", head); headMain.className = "forge-head-main";
    if(coreEnabled("assistants")){showStoryPortraits(head);mountConsultationAccess(head,ideas);}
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
    el("h1", headMain).textContent = "Story Forge";
    const section = el("section", root); section.className = "forge-ideas"; section.setAttribute("aria-label", "Ideenpool");
    const bar = el("div", section); bar.className = "forge-ideas-bar";
    shortToggle(ideas, "forge", bar);
    const area = el("div", section); area.className = "forge-ideas-list";
    ideas.mount("forge", area, content, focusIdeas);
    const graphicToggle = button(bar, "Zeitleiste darunter", () => showGraphic(!compactShown(), true));
    graphicToggle.className = "ideas-short-toggle forge-compact-toggle";
    graphicToggle.prepend(switchMark());
    graphicToggle.onpointerdown = event => { if (event.button === 0) event.preventDefault(); };
    const actions = el("div", section); actions.className = "forge-idea-actions";
    section.insertBefore(actions,area);
    const ideaActions = attachIdeaActions(actions, ideas, { place: id => {showGraphic(true,true);lane?.beginPlacement(id);} });
    cleanup.push(() => ideaActions.dispose());
    const modelHost=el('div',section);modelHost.className='forge-model-controls';actions.before(modelHost);
    const stations=attachModelStations(section,area,bar,ideas,()=>model);cleanup.push(()=>stations.dispose());
    const view = timeline = createTimeline(root, runtime, navigation, { planning: true, headHost: headMain });
    const timelineRoot = root.querySelector<HTMLElement>(".scene-timeline")!;
    const planRow = el("div", timelineRoot); planRow.className = "forge-plan-row";
    timelineRoot.querySelector(".timeline-status")?.before(planRow);
    const planDetail = el("div", timelineRoot); planDetail.className = "forge-plan-detail";
    timelineRoot.querySelector(".timeline-chart-scroll")?.after(planDetail);
    const scenes = el("details", timelineRoot); scenes.className = "forge-scene-times";
    el("summary", scenes,"Szenenzeiten");
    const table=timelineRoot.querySelector(".timeline-table-scroll")!;table.before(scenes);scenes.append(table);
    function showGraphic(on:boolean,save=false){
      graphicToggle.setAttribute("aria-pressed",String(on));
      root.classList.toggle("forge-timeline-off",!on);
      if(save)try{localStorage.setItem(compactKey,String(on));}catch{/* Device preference. */}
    }
    showGraphic(compactShown());
    const revealInList = (id:string) => ideas.reveal(id);
    let editingModel=false;const releaseModelEdit=entry?holdDocumentEdit(entry,()=>editingModel&&activeEntry()===entry&&generation===token):()=>{};
    cleanup.push(releaseModelEdit);
    const overlay = createNarrativeComponent({
      controlsHost: modelHost, bandsHost: view.overlayHost,
      preferences: currentView().narrativeTimeline,
      setTimeBasis: basis => view.setTimeBasis(basis),
      savePreferences: preferences => {
        if (activeEntry() === entry && generation === token)
          {ideas.setPlan(narrativePatch(ideas.plan(),preferences));ideas.flush();window.dispatchEvent(new Event('strom-narrative-model'));stations.refresh();}
      },
      onModel: next => { if (next !== model) { model = next; lane?.refresh();stations.refresh(); } },
      editingChanged:value=>{editingModel=value;},
    });
    const syncModel=ideas.onChange(()=>overlay.setPreferences(projectNarrative(ideas.plan())??currentView().narrativeTimeline));
    const unsubscribe = view.subscribe(context => overlay.update(context));
    view.onDispose(() => { unsubscribe();syncModel(); overlay.dispose(); });
    lane = attachPlanLane(view, { ideas, controlsHost: planRow, detailHost: planDetail, revealInList, model: () => model });
  }
  function setOpen(value: boolean, save = false, focusToggle = true) {
    if (save) {
      clearTimeout(motionEnd);
      const animated = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.body.classList.toggle("workshop-moving", animated);
      if (animated) {
        const motion = getComputedStyle(document.documentElement).getPropertyValue("--workshop-motion").trim();
        const duration = parseFloat(motion) * (motion.endsWith("ms") ? 1 : 1000);
        motionEnd = setTimeout(() => {
          // A delayed rendering tick must not extend the declared shell motion.
          // Finish only transitions owned by the left navigation. A concurrent
          // right-navigation width transition keeps its own lifecycle.
          for (const element of document.querySelectorAll<HTMLElement>("#workshop,header,.refinement,#document-tabs,main,#workshop-heading,#workshop-content")) {
            for (const animation of element.getAnimations()) {
              const property = (animation as CSSTransition).transitionProperty;
              const owned = element === panel ? property === "transform"
                : element.matches("header,.refinement,#document-tabs") ? ["margin-left", "width"].includes(property)
                : property === "left" || (element === main && property === "width" && !document.body.classList.contains("navigator-moving"));
              if (owned) animation.finish();
            }
          }
          document.body.classList.remove("workshop-moving");
        }, Number.isFinite(duration) ? duration : 500);
      }
    }
    divider.cancel();
    preserveScroll(() => {
      open = value; panel.inert = !open; panel.setAttribute("aria-hidden", String(!open));
      toggle.textContent = open ? "‹" : "›";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Projektbereiche einklappen" : "Projektbereiche öffnen");
      toggle.title = (open ? "Projektbereiche einklappen" : "Projektbereiche öffnen")+" · Umschalt+F6";
      document.body.classList.toggle("workshop-open", open);
      if (save) { localStorage.setItem("stromscript-workshop-open", String(open)); if(focusToggle)toggle.focus({ preventScroll: true }); }
    }, false);
  }
  window.addEventListener("strom-document-changed", () => {
    const next = activeEntry();
    if (next !== owner) { owner = next; if(selected!==7&&!(selected>=100&&external[selected-100]?.view?.type==='library'))select(selected, undefined, false, true); }
  });
  window.addEventListener("strom-document-replaced", () => { if (selected && selected !== 6 && selected !== 7 && !(selected>=100&&external[selected-100]?.view?.type==='library')) select(selected, undefined, false, true); });
  window.addEventListener("strom-close-resumed", () => {
    // Closing a project first releases its author forms. If the save question
    // is cancelled (or saving fails), the same project/area is still active.
    // Rebuild its own form without reviving any retired form's callbacks.
    if (selected >= 1 && selected <= 5 && activeEntry() && !content.querySelector('.workspace-dialog[open]')) select(selected, undefined, false, true);
  });
  window.addEventListener("strom-open-forge-ideas", () => {

    select(6, undefined, true);
  });
  // "In Planung zeigen" from the script sidebar: the large timeline with that thought.
  window.addEventListener("strom-open-forge-plan", event => {
    if(!coreEnabled("forge"))return;
    const request=(event as CustomEvent<string|{id:string;place?:boolean;owner?:string}>).detail;
    if(request&&typeof request!=='string'&&request.owner!==activeEntry()?.id)return;
    const id=typeof request==='string'?request:request?.id;
    const requestOwner=activeEntry();
    try { localStorage.setItem(compactKey, "true"); } catch { /* device preference only */ }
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
  function centerText() {
    if (!document.body.classList.contains('fit-text') || !main.clientWidth) return false;
    const frame = document.querySelector<HTMLElement>('#script-frame')!;
    const rect = frame.getBoundingClientRect();
    if (!rect.width) return false;
    pan = 0;
    center = written = Math.max(0, rect.left - main.getBoundingClientRect().left + main.scrollLeft + (rect.width - main.clientWidth) / 2);
    if (Math.abs(main.scrollLeft - written) > .5) main.scrollLeft = written;
    return true;
  }
  const recenter = () => { if (document.body.classList.contains('fit-text')) requestAnimationFrame(centerText); };
  window.addEventListener('strom-layout', recenter);
  editor.on('destroy', () => window.removeEventListener('strom-layout', recenter));
  const centering = new ResizeObserver(entries => {
    let changed = false;
    for (const entry of entries) {
      const width = entry.contentRect.width;
      if (widths.get(entry.target) !== width) { widths.set(entry.target, width); changed = true; }
    }
    if (!changed || centerText()) return;
    const maximum = Math.max(0, main.scrollWidth - main.clientWidth);
    // A phone shows the script lines from their beginning, not the paper middle.
    const text = matchMedia("(max-width: 480px)").matches ? main.querySelector<HTMLElement>(".tiptap") : null;
    center = text ? Math.max(0, Math.min(maximum, text.getBoundingClientRect().left - main.getBoundingClientRect().left + main.scrollLeft
      + parseFloat(getComputedStyle(text).paddingLeft || "0") - 12)) : maximum / 2;
    written = Math.max(0, Math.min(maximum, center + pan));
    // A redundant scroll setter can invalidate scrollbar geometry in WebKit
    // while ResizeObserver is delivering. Most desktop frames need no pan.
    if (Math.abs(main.scrollLeft - written) > .5) main.scrollLeft = written;
  });
  centering.observe(main); centering.observe(document.querySelector("#script-frame")!);
  editor.on("destroy", () => { timeline?.dispose(); centering.disconnect(); clearTimeout(motionEnd); divider.dispose(); });
  window.addEventListener('strom-toggle-left-sidebar',()=>{if(!document.querySelector('dialog:modal'))setOpen(!open,true,false);});
  watchCore(()=>{updateNavigation();if(selected===6)select(6);});
  watchContributions(updateNavigation);updateNavigation();
  setOpen(open);
  buttons[0].setAttribute("aria-current", "true"); buttons.slice(1).forEach(b => b.tabIndex = -1);
}
