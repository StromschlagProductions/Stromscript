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
  panel.setAttribute("aria-label", "Speicherstatus und Anzeige");
  const row = document.createElement("div");
  row.className = "navigator-status-row";
  row.append(storage);
  const account = document.querySelector("#drive-account-status"),
    location = document.querySelector("#project-location");
  if (account) row.append(account);
  const documentStatus = document.createElement("div");
  documentStatus.className = "navigator-document-status";
  if (sync) documentStatus.append(sync);
  const menu = document.createElement("details");
  menu.className = "status-display";
  menu.innerHTML =
    '<summary>Anzeige</summary><div class="status-options"></div>';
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
  panel.append(row, documentStatus);
  if (location) panel.append(location);
  // Windows-Prototyp: Speicherziel und Änderungszustand der echten Datei.
  const nativeTarget = document.querySelector<HTMLElement>("#native-target");
  if (nativeTarget) panel.append(nativeTarget);
  panel.append(stats);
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
  document.querySelector("header")!.append(fallback);
  const updateStatus = () => {
    const texts = [storage.textContent, sync?.textContent].filter(Boolean);
    storage.title = storage.textContent ?? "";
    if (sync) sync.title = sync.textContent ?? "";
    if (location) location.setAttribute("title", location.textContent ?? "");
    fallback.textContent = [
      account?.textContent,
      ...texts,
      nativeTarget && !nativeTarget.hidden ? nativeTarget.textContent : location?.textContent,
    ]
      .filter(Boolean)
      .join(" · ");
    const error = texts.some((t) =>
      /fehl|fehler|konflikt|nicht gesichert|abgelehnt|verweigert/i.test(t!),
    );
    storage.hidden =
      !error &&
      storage.textContent !== "Datei wird geöffnet …" &&
      !!sync?.textContent;
    fallback.classList.toggle("important", error);
    panel.classList.toggle("important", error);
    fallback.hidden =
      !error &&
      !document.body.classList.contains("no-nav") &&
      currentWidth > 35;
  };
  new MutationObserver(updateStatus).observe(panel, {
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
  let currentWidth = 0,
    lastWidth = 260;
  const separator = document.createElement("div");
  separator.id = "workspace-separator";
  separator.role = "separator";
  separator.tabIndex = 0;
  separator.setAttribute("aria-label", "Breite des Szenennavigators");
  separator.setAttribute("aria-orientation", "vertical");
  document.body.append(separator);
  const available = () => Math.max(0, innerWidth - 6);
  function width(n: number, save = true) {
    currentWidth = Math.max(0, Math.min(available(), n));
    if (currentWidth > 35) lastWidth = currentWidth;
    const hidden =
      document.body.classList.contains("no-nav") ||
      document.body.classList.contains("focus");
    const value = (hidden ? 0 : currentWidth) + "px";
    if (root.style.getPropertyValue("--navigator-width") !== value) root.style.setProperty("--navigator-width", value);
    for (const [name, value] of [["aria-valuemin", "0"], ["aria-valuemax", String(available())], ["aria-valuenow", String(Math.round(currentWidth))]])
      if (separator.getAttribute(name) !== value) separator.setAttribute(name, value);
    if (save)
      localStorage.setItem("stromscript-navigator-width", String(currentWidth));
    updateStatus();
  }
  width(
    Number(localStorage.getItem("stromscript-navigator-width") ?? 260),
    false,
  );
  separator.onpointerdown = (e) => {
    document.body.classList.remove("no-nav");
    separator.setPointerCapture(e.pointerId);
    document.body.classList.add("resizing-workspace");
  };
  separator.onpointermove = (e) => {
    if (separator.hasPointerCapture(e.pointerId))
      width(innerWidth - e.clientX - 3);
  };
  separator.onpointerup = (e) => {
    separator.releasePointerCapture(e.pointerId);
    document.body.classList.remove("resizing-workspace");
  };
  separator.onpointercancel = () =>
    document.body.classList.remove("resizing-workspace");
  separator.ondblclick = () => {
    document.body.classList.remove("no-nav");
    width(currentWidth < 35 ? Math.min(lastWidth, available()) : 0);
  };
  separator.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End", "Enter"].includes(e.key)) {
      e.preventDefault();
      document.body.classList.remove("no-nav");
      width(
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? available()
            : e.key === "Enter"
              ? currentWidth < 35
                ? lastWidth
                : 0
              : currentWidth + (e.key === "ArrowLeft" ? 10 : -10),
      );
    }
  };
  new MutationObserver(() => width(currentWidth, false)).observe(
    document.body,
    { attributes: true, attributeFilter: ["class"] },
  );
  const chrome = () => {
    const menuHeight = document.querySelector("header")!.getBoundingClientRect().height + "px";
    if (root.style.getPropertyValue("--menubar-height") !== menuHeight) root.style.setProperty("--menubar-height", menuHeight);
    const top = [
      ...document.querySelectorAll<HTMLElement>(
        "header,.refinement,#document-tabs",
      ),
    ].reduce((n, el) => n + el.getBoundingClientRect().height, 0);
    if (root.style.getPropertyValue("--workspace-top") !== top + "px") root.style.setProperty("--workspace-top", top + "px");
    width(currentWidth, false);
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
  chrome();
  // Reopening via F6 restores a completely collapsed navigator as well.
  document.querySelector("#nav")?.addEventListener("click", () => {
    if (!document.body.classList.contains("no-nav") && currentWidth < 35)
      width(lastWidth);
  });
  main.setAttribute("aria-label", "Skriptarbeitsfläche");
}
