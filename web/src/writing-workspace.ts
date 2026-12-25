import { holdWritingViewport } from "./zoom-anchor";
import "./navigator-controls.css";

/** Device-only workspace split and compact, optional navigator information. */
export function initializeWritingWorkspace() {
  const root = document.documentElement;
  const aside = document.querySelector<HTMLElement>("aside")!;
  const main = document.querySelector<HTMLElement>("main")!;
  const footer = document.querySelector<HTMLElement>("footer")!;
  const storage = document.querySelector<HTMLElement>("#status")!;
  const sync = document.querySelector<HTMLElement>("#sync-status");
  const panel = document.createElement("section");
  panel.id = "navigator-status";
  panel.setAttribute("aria-label", "Infos zum Skript");
  // Drive connection and storage belong to every area, not only to the script:
  // they stand in the left navigation, and in the header while it is closed.
  const project = document.createElement("section");
  project.id = "project-status";
  project.setAttribute("aria-label", "Google Drive und Sicherung");
  const row = document.createElement("div");
  row.className = "navigator-status-row";
  const account = document.querySelector("#drive-account-status"),
    location = document.querySelector("#project-location");
  if (account) project.append(account);
  project.append(storage);
  const documentStatus = document.createElement("div");
  documentStatus.className = "navigator-document-status";
  if (sync) documentStatus.append(sync);
  const menu = document.createElement("details");
  menu.className = "status-display";
  menu.innerHTML =
    '<summary title="Infos im Statusbereich auswählen">Infos</summary><div class="status-options" role="group" aria-label="Infos im Statusbereich"></div>';
  const stats = document.createElement("div");
  stats.id = "navigator-statistics";
  const choices = {
    page: "Seite und Seitenzahl",
    scene: "Szene und Szenenzahl",
    take: "Take und Takezahl",
    words: "Wortanzahl",
    runtimeTotal: "Spielzeit (experimentelle Schätzung)",
    runtimeScene: "Spielzeit der Szene",
    runtimeCursor: "Zeitposition im Dialog",
  };
  let selected: string[] = [];
  try {
    const saved = JSON.parse(
      localStorage.getItem("stromscript-status-display") ?? "[]",
    );
    if (Array.isArray(saved)) selected = saved.filter((k) => k in choices);
  } catch {}
  let values: Record<string, string> = {};
  const render = () => {
    const text = selected
      .map((k) => values[k])
      .filter(Boolean)
      .join(" · ");
    if (stats.textContent !== text) stats.textContent = text;
    if (stats.hidden !== !text) stats.hidden = !text;
  };
  for (const [key, label] of Object.entries(choices)) {
    const item = document.createElement("label"),
      check = document.createElement("input");
    check.type = "checkbox";
    check.checked = selected.includes(key);
    check.onchange = () => {
      selected = Object.keys(choices).filter((k) =>
        k === key ? check.checked : selected.includes(k),
      );
      localStorage.setItem(
        "stromscript-status-display",
        JSON.stringify(selected),
      );
      render();
      window.dispatchEvent(new Event("strom-display-changed"));
    };
    item.append(check, label);
    menu.lastElementChild!.append(item);
  }
  row.append(menu);
  project.append(documentStatus);
  if (location) project.append(location);
  // Windows-Prototyp: Speicherziel und Änderungszustand der echten Datei.
  const nativeTarget = document.querySelector<HTMLElement>("#native-target");
  if (nativeTarget) project.append(nativeTarget);
  (document.querySelector("#workshop") ?? document.body).append(project);
  panel.append(row, stats);
  aside.append(panel);
  document.querySelector("#timeline")?.remove();
  const hint = document.querySelector<HTMLElement>("#hint");
  if (hint) {
    hint.hidden = true;
    document.body.append(hint);
  }
  footer.remove();
  const fallback = document.createElement("span");
  fallback.id = "workspace-status";
  fallback.role = "status";
  const header = document.querySelector("header")!;
  header.append(fallback);
  const updateStatus = () => {
    const wasHidden = fallback.hidden;
    const texts = [storage.textContent, sync?.textContent].filter(Boolean);
    const error = texts.some((t) =>
      /fehl|fehler|konflikt|nicht gesichert|abgelehnt|verweigert/i.test(t!),
    );
    storage.hidden =
      !error &&
      storage.textContent !== "Datei wird geöffnet …" &&
      // Without a script there is nothing whose storage could be reported.
      (!!sync?.textContent || document.body.dataset.workspace === "empty");
    storage.title = storage.textContent ?? "";
    if (sync) sync.title = sync.textContent ?? "";
    if (location) location.setAttribute("title", location.textContent ?? "");
    const place = nativeTarget && !nativeTarget.hidden ? nativeTarget : location;
    const shown = [account, storage.hidden ? null : storage, sync, place].flatMap(source => source?.textContent
      ? [{ text: source.textContent, good: source.classList.contains("connected") || source.classList.contains("confirmed") }] : []);
    const key = JSON.stringify(shown);
    if (fallback.dataset.content !== key) {
      fallback.dataset.content = key;
      fallback.replaceChildren(...shown.flatMap(({ text, good }, index) => {
        const part = document.createElement("span"); part.textContent = text; part.classList.toggle("good", good);
        return index ? [" · ", part] : [part];
      }));
    }
    fallback.classList.toggle("important", error);
    project.classList.toggle("important", error);
    fallback.title = fallback.textContent ?? "";
    fallback.hidden = document.body.classList.contains("focus") ? !error : !error && document.body.classList.contains("workshop-open");
    if (wasHidden !== fallback.hidden) placeToggle();
  };
  new MutationObserver(updateStatus).observe(project, {
    // The class tells whether a state is confirmed.
    attributes: true, attributeFilter: ["class"],
    childList: true,
    subtree: true,
    characterData: true,
  });
  window.addEventListener("strom-statistics", ((
    e: CustomEvent<Record<string, string>>,
  ) => {
    values = { ...values, ...e.detail };
    render();
  }) as EventListener);
  stats.title = "Spielzeit: lokales, noch nicht empirisch kalibriertes Modell. Spannen sind keine Wahrscheinlichkeitsintervalle; ‚offen‘ bedeutet unbekannte Obergrenze.";
  window.addEventListener("strom-runtime", ((e: CustomEvent<Record<string, string>>) => {
    values = { ...values, ...e.detail }; render();
  }) as EventListener);
  window.dispatchEvent(new Event("strom-statistics-request"));
  const readWidth = (key: string, fallback: number) => {
    try { const raw = localStorage.getItem(key), n = Number(raw); return raw !== null && Number.isFinite(n) && n >= 0 ? n : fallback; } catch { return fallback; }
  };
  const phone = matchMedia("(max-width: 480px)");
  let requestedWidth = phone.matches ? 0 : readWidth("stromscript-navigator-width", 260);
  let lastWidth = readWidth("stromscript-navigator-open-width", requestedWidth > 35 ? requestedWidth : 260);
  let currentWidth = 0, dragging = false, motion = 0;
  let wasFocused = document.body.classList.contains("focus");
  let wasWorkshopOpen = document.body.classList.contains("workshop-open");
  aside.id = "scene-navigator";
  const toggle = document.createElement("button");
  toggle.id = "navigator-toggle"; toggle.setAttribute("aria-controls", aside.id);
  // Pointer use keeps author focus; explicit Tab/Enter focus remains available.
  toggle.onpointerdown = e => { if (e.button === 0) e.preventDefault(); };
  document.body.append(toggle);
  const separator = document.createElement("div");
  separator.id = "workspace-separator"; separator.role = "separator"; separator.tabIndex = 0;
  separator.setAttribute("aria-label", "Breite des Szenennavigators");
  separator.setAttribute("aria-orientation", "vertical");
  document.body.append(separator);
  const available = () => Math.max(0, innerWidth - 6);
  const hold = () => { const dom = main.querySelector<HTMLElement>(".tiptap"); if (dom) holdWritingViewport(dom); };
  const property = (key: string, value: string) => { if (root.style.getPropertyValue(key) !== value) root.style.setProperty(key, value); };
  function placeToggle() {
    const headerLeft = header.getBoundingClientRect().left;
    const targetLeft = innerWidth > 700 && document.body.classList.contains("workshop-open")
      ? document.querySelector("#workshop")?.getBoundingClientRect().width ?? 0 : 0;
    const occupied = [...header.children].flatMap(el => el.tagName === "NAV" ? [...el.querySelectorAll(":scope > details > summary")] : [el]).filter(el => !(el as HTMLElement).hidden)
      .reduce((right, el) => Math.max(right, el.getBoundingClientRect().right - headerLeft + targetLeft), targetLeft + 32);
    // Dock at the outer edge if the panel boundary would cover a menu/status.
    property("--navigator-toggle-edge", (innerWidth - currentWidth - 30 >= occupied + 6 ? currentWidth : 0) + "px");
  }
  function renderWidth() {
    const focused = document.body.classList.contains("focus");
    // On a phone the list opens over the script and closes after a choice.
    const phoneWidth = () => Math.min(innerWidth - 44, 420);
    currentWidth = focused || !requestedWidth ? 0 : phone.matches ? phoneWidth() : Math.min(requestedWidth, available());
    property("--navigator-width", currentWidth + "px");
    property("--navigator-panel-width", (phone.matches ? phoneWidth() : Math.min(requestedWidth > 35 ? requestedWidth : lastWidth, available())) + "px");
    const closed = requestedWidth === 0;
    if (document.body.classList.contains("no-nav") !== closed) document.body.classList.toggle("no-nav", closed);
    const open = currentWidth > 35;
    aside.inert = !open; aside.setAttribute("aria-hidden", String(!open));
    toggle.textContent = open ? "›" : "‹";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Szenenleiste einklappen" : "Szenenleiste öffnen");
    toggle.title = toggle.getAttribute("aria-label")! + " · F6";
    document.querySelector("#nav")?.setAttribute("aria-pressed", String(open));
    for (const [name, value] of [["aria-valuemin", "0"], ["aria-valuemax", String(available())], ["aria-valuenow", String(Math.round(currentWidth))]]) separator.setAttribute(name, value);
    if (focused && fallback.parentElement !== document.body) document.body.append(fallback);
    else if (!focused && fallback.parentElement !== header) header.append(fallback);
    updateStatus(); placeToggle();
  }
  function width(n: number, save = true, remember = true, animate = false) {
    hold(); const token = ++motion;
    if (animate) document.body.classList.add("navigator-moving");
    else document.body.classList.remove("navigator-moving");
    requestedWidth = Math.max(0, n);
    if (remember && requestedWidth > 35) lastWidth = requestedWidth;
    if (save && !phone.matches) try {
      localStorage.setItem("stromscript-navigator-width", String(requestedWidth));
      localStorage.setItem("stromscript-navigator-open-width", String(lastWidth));
    } catch { /* Device view remains usable without storage. */ }
    renderWidth();
    if (animate) requestAnimationFrame(() => {
      void Promise.all(aside.getAnimations().map(animation => animation.finished.catch(() => {}))).then(() => {
        if (token === motion) document.body.classList.remove("navigator-moving");
      });
    });
  }
  phone.addEventListener("change", () => width(phone.matches ? 0 : readWidth("stromscript-navigator-width", 260), false, false));
  // A thought is placed in the script, so the list has to make room for it.
  window.addEventListener("strom-placement-changed", () => {
    if (phone.matches && currentWidth && main.querySelector("[data-note-placement]")) width(0, false, false);
  });
  aside.querySelector("#scenes")?.addEventListener("click", event => {
    if (phone.matches && (event.target as Element).closest("button")) width(0, false, false, true);
  });
  toggle.onclick = () => {
    const focused = document.body.classList.contains("focus");
    hold();
    if (focused) document.body.classList.remove("focus");
    width(focused || currentWidth < 35 ? lastWidth : 0, true, false, true);
  };
  separator.onpointerdown = e => {
    if (e.button !== 0) return;
    // WebKit otherwise extends the author selection during a chrome drag.
    e.preventDefault();
    hold(); dragging = true; ++motion;
    document.body.classList.remove("navigator-moving");
    separator.setPointerCapture(e.pointerId); document.body.classList.add("resizing-workspace");
  };
  separator.onpointermove = e => { if (separator.hasPointerCapture(e.pointerId)) width(innerWidth - e.clientX - 3, false, false); };
  const stopDrag = () => {
    if (!dragging) return; dragging = false;
    document.body.classList.remove("resizing-workspace");
    width(currentWidth < 35 ? 0 : currentWidth);
  };
  separator.onpointerup = e => { separator.releasePointerCapture(e.pointerId); stopDrag(); };
  separator.onpointercancel = stopDrag;
  separator.ondblclick = () => width(currentWidth < 35 ? lastWidth : 0, true, false, true);
  separator.onkeydown = e => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End", "Enter"].includes(e.key)) return;
    e.preventDefault();
    width(e.key === "Home" ? 0 : e.key === "End" ? available() : e.key === "Enter" ? currentWidth < 35 ? lastWidth : 0 : currentWidth + (e.key === "ArrowLeft" ? 10 : -10));
  };
  new MutationObserver(() => {
    const focused = document.body.classList.contains("focus");
    if (focused !== wasFocused) { wasFocused = focused; renderWidth(); }
    const workshopOpen = document.body.classList.contains("workshop-open");
    if (workshopOpen !== wasWorkshopOpen) { wasWorkshopOpen = workshopOpen; updateStatus(); placeToggle(); }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.querySelector("#focus")?.addEventListener("click", hold, true);
  document.addEventListener("keydown", e => { if (e.key === "F11") hold(); }, true);
  renderWidth();
  const chrome = () => {
    const tabsHeight = document.querySelector("#document-tabs")!.getBoundingClientRect().height + "px";
    property("--document-tabs-height", tabsHeight);
    const menuHeight = document.querySelector("header")!.getBoundingClientRect().height + "px";
    if (root.style.getPropertyValue("--menubar-height") !== menuHeight) root.style.setProperty("--menubar-height", menuHeight);
    const top = [
      ...document.querySelectorAll<HTMLElement>(
        "header,.refinement,#document-tabs",
      ),
    ].reduce((n, el) => n + el.getBoundingClientRect().height, 0);
    if (root.style.getPropertyValue("--workspace-top") !== top + "px") root.style.setProperty("--workspace-top", top + "px");
    renderWidth();
  };
  let chromeFrame = 0;
  const scheduleChrome = () => {
    if (!chromeFrame) chromeFrame = requestAnimationFrame(() => { chromeFrame = 0; chrome(); });
  };
  const heights = new WeakMap<Element, number>();
  const resize = new ResizeObserver(entries => {
    let changed = false;
    for (const entry of entries) {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      if (heights.get(entry.target) !== height) { heights.set(entry.target, height); changed = true; }
    }
    // Horizontal shell motion changes widths every frame, not writing geometry.
    // A height update can itself resize the observed chrome (status wrapping,
    // tab activation). Apply it before the next paint, outside RO delivery.
    if (changed) scheduleChrome();
  });
  document
    .querySelectorAll<HTMLElement>("header,.refinement,#document-tabs")
    .forEach((el) => resize.observe(el));
  window.addEventListener("resize", scheduleChrome);
  window.addEventListener("strom-workshop-width", placeToggle);
  chrome();
  main.setAttribute("aria-label", "Skriptarbeitsfläche");
}
