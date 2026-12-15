/** Top-layer menus escape the scrolling main menu; no submenu is clipped by its parent. */
export function initializeMenus() {
  const panels = new Map<HTMLDetailsElement, HTMLElement>();
  function place(owner: HTMLDetailsElement, panel: HTMLElement) {
    const anchor = owner.querySelector("summary")!.getBoundingClientRect();
    const nested = owner.classList.contains("submenu");
    panel.style.maxWidth = Math.max(1, innerWidth - 16) + "px";
    panel.style.maxHeight = Math.max(1, innerHeight - 16) + "px";
    const box = panel.getBoundingClientRect();
    let x = nested ? anchor.right : anchor.left,
      y = nested ? anchor.top : anchor.bottom;
    if (x + box.width > innerWidth - 8) {
      if (nested && anchor.left - box.width >= 8) x = anchor.left - box.width;
      else if (nested) {
        x = anchor.left;
        const above = Math.max(0, anchor.top - 8),
          below = Math.max(0, innerHeight - 8 - anchor.bottom);
        const under = below >= above;
        panel.style.maxHeight = Math.max(1, under ? below : above) + "px";
        const height = panel.getBoundingClientRect().height;
        y = under ? anchor.bottom : anchor.top - height;
      } else x = innerWidth - 8 - box.width;
    }
    const left = Math.max(8, Math.min(x, innerWidth - 8 - box.width)) + "px",
      top =
        Math.max(
          8,
          Math.min(y, innerHeight - 8 - panel.getBoundingClientRect().height),
        ) + "px";
    if (panel.style.left !== left) panel.style.left = left;
    if (panel.style.top !== top) panel.style.top = top;
  }
  function update() {
    for (const owner of document.querySelectorAll<HTMLDetailsElement>(
      "nav details",
    )) {
      const panel = [...owner.children].find(
        (n) =>
          n.classList.contains("menu-items") ||
          n.classList.contains("submenu-items"),
      ) as HTMLElement | undefined;
      if (!panel) continue;
      if (!panels.has(owner)) {
        panels.set(owner, panel);
        panel.setAttribute("popover", "manual");
        panel.classList.add("floating-menu");
        owner.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" && owner.classList.contains("submenu")) {
            e.preventDefault();
            owner.open = true;
            update();
            panel.querySelector<HTMLElement>("button,summary")?.focus();
          }
          if (e.key === "ArrowLeft" && owner.classList.contains("submenu")) {
            e.preventDefault();
            e.stopPropagation();
            owner.open = false;
            update();
            owner.querySelector<HTMLElement>("summary")!.focus();
          }
        });
        panel.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            owner.open = false;
            update();
            owner.querySelector<HTMLElement>("summary")!.focus();
          }
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
            const buttons = [
              ...panel.querySelectorAll<HTMLElement>(
                "button:not([disabled]),summary",
              ),
            ].filter((el) => el.closest(".floating-menu") === panel);
            if (!buttons.length) return;
            e.preventDefault();
            e.stopPropagation();
            const i = buttons.indexOf(document.activeElement as HTMLElement),
              delta = e.key === "ArrowUp" ? -1 : 1;
            buttons[
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? buttons.length - 1
                  : (i + delta + buttons.length) % buttons.length
            ].focus();
          }
        });
      }
      const ancestors = [...panels.keys()].filter(
        (p) => p !== owner && p.contains(owner),
      );
      const ancestorsOpen = ancestors.every((p) => p.open);
      if (!ancestorsOpen && owner.open) owner.open = false;
      const open = owner.open && ancestorsOpen;
      if (open) {
        if (!panel.matches(":popover-open")) panel.showPopover();
        place(owner, panel);
      } else if (panel.matches(":popover-open")) panel.hidePopover();
    }
  }
  const observer = new MutationObserver(update);
  observer.observe(document.querySelector("nav")!, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
    childList: true,
  });
  document.addEventListener("pointerover", (e) => {
    const owner = (e.target as Element).closest<HTMLDetailsElement>(
      "nav details.submenu",
    );
    if (owner && !owner.open) {
      owner.open = true;
      update();
    }
  });
  document.addEventListener("toggle", update, true);
  window.addEventListener("resize", update);
  window.addEventListener("strom-ui-scale", update);
  update();
}
