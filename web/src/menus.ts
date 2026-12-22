let updateMenus: () => void = () => {};
export const refreshFloatingMenus = () => updateMenus();

/** Top-layer menus escape the scrolling main menu; no submenu is clipped by its parent. */
export function initializeMenus() {
  const panels = new Map<HTMLDetailsElement, HTMLElement>();
  let keyboardNavigation = false, pointer: { x: number; y: number } | undefined;
  function place(owner: HTMLDetailsElement, panel: HTMLElement) {
    const anchor = owner.querySelector("summary")!.getBoundingClientRect();
    const nested = owner.classList.contains("submenu");
    panel.style.maxWidth = Math.max(1, innerWidth - 16) + "px";
    // A tall main menu must scroll below its summary, leaving the other
    // menu headings available for pointer and keyboard navigation.
    panel.style.maxHeight = Math.max(1, nested ? innerHeight - 16 : innerHeight - 8 - anchor.bottom) + "px";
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
  function closeChildren(panel: HTMLElement, keep?: HTMLDetailsElement) {
    for (const child of panel.querySelectorAll<HTMLDetailsElement>(
      "details.submenu[open]",
    ))
      if (child !== keep && !child.contains(keep ?? panel)) child.open = false;
  }
  function enterItem(target: Element, hover: boolean) {
    const panel = target.closest<HTMLElement>(".floating-menu");
    if (!panel) return;
    const summary = target.closest("summary");
    const owner = summary?.parentElement as HTMLDetailsElement | undefined;
    const keep = owner?.classList.contains("submenu") ? owner : undefined;
    closeChildren(panel, keep);
    if (hover && keep) keep.open = true;
    update();
  }
  const submenuHeading=(target:EventTarget|null)=>target instanceof Element
    ? target.closest<HTMLElement>('.submenu > summary') : null;
  function update() {
    for (const [owner, panel] of panels) if (!owner.isConnected) {
      if (panel.matches(":popover-open")) panel.hidePopover();
      panels.delete(owner);
    }
    for (const owner of document.querySelectorAll<HTMLDetailsElement>(
      "nav details,.context-menu details",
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
            e.stopPropagation();
            closeChildren(owner.parentElement!, owner);
            owner.open = true;
            update();
            panel.querySelector<HTMLElement>("button,summary,select:not([disabled])")?.focus();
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
          // A native selector owns its option keys; menu navigation must not
          // redirect a profile/zoom choice to an unrelated command.
          if ((e.target as Element).closest("select")) return;
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
            const buttons = [
              ...panel.querySelectorAll<HTMLElement>(
                "button:not([disabled]),summary,select:not([disabled])",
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
        if (!panel.matches(":popover-open")) {
          // Lazy lists populate before placement and the caller's first-item
          // focus. A details toggle event arrives too late for keyboard entry.
          owner.dispatchEvent(new Event("strom-menu-opening"));
          panel.showPopover();
        }
        place(owner, panel);
      } else if (panel.matches(":popover-open")) panel.hidePopover();
    }
  }
  updateMenus = update;
  const observer = new MutationObserver(update);
  observer.observe(document.querySelector("nav")!, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
    childList: true,
  });
  document.querySelector("nav")!.addEventListener("keydown", (e) => {
    const event = e as KeyboardEvent;
    const target = event.target as HTMLElement;
    if (!target.matches("nav > details > summary")) return;
    const owner = target.parentElement as HTMLDetailsElement;
    const tops = [
      ...document.querySelectorAll<HTMLDetailsElement>("nav > details"),
    ];
    if (["ArrowRight", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
      const next =
        tops[
          (tops.indexOf(owner) +
            (event.key === "ArrowRight" ? 1 : tops.length - 1)) %
            tops.length
        ];
      const open = tops.some((p) => p.open);
      for (const p of tops) p.open = p === next && open;
      update();
      next.querySelector<HTMLElement>("summary")!.focus();
    } else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      for (const p of tops) p.open = p === owner;
      update();
      const items = [
        ...panels
          .get(owner)!
          .querySelectorAll<HTMLElement>("button:not([disabled]),summary,select:not([disabled])"),
      ].filter((el) => el.closest(".floating-menu") === panels.get(owner));
      (event.key === "ArrowDown" ? items[0] : items.at(-1))?.focus();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Tab" || (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(e.key)
      && (e.target as Element).closest("nav,.context-menu"))) keyboardNavigation = true;
  }, true);
  document.addEventListener("pointerdown", event => {
    keyboardNavigation = false;
    const heading=submenuHeading(event.target);
    if(event.button!==0||!heading?.closest('.floating-menu'))return;
    // A real press owns the submenu before native summary activation. Do not
    // depend on a preceding hover, or let focus scroll the target mid-click.
    event.preventDefault();heading.focus({preventScroll:true});enterItem(heading,true);
  }, true);
  document.addEventListener('click',event=>{
    const heading=submenuHeading(event.target);
    if(!heading?.closest('.floating-menu'))return;
    event.preventDefault();enterItem(heading,true);
  },true);
  document.addEventListener("pointermove", e => {
    const moved = !pointer || pointer.x !== e.clientX || pointer.y !== e.clientY;
    pointer = { x: e.clientX, y: e.clientY };
    if (moved && keyboardNavigation) {
      keyboardNavigation = false;
      enterItem(e.target as Element, true);
    }
  });
  document.addEventListener("pointerover", e => {
    // Opening/repositioning a popover can hit-test the stationary mouse anew.
    // Keyboard focus keeps ownership until an actual pointer move or click.
    if (!keyboardNavigation) enterItem(e.target as Element, true);
  });
  document.addEventListener("focusin", (e) =>
    enterItem(e.target as Element, false),
  );
  document.querySelector("nav")!.addEventListener(
    "click",
    (e) => {
      if (!(e.target as Element).closest("button")) return;
      for (const owner of panels.keys()) owner.open = false;
      update();
    },
    true,
  );
  document.addEventListener("toggle", update, true);
  window.addEventListener("resize", update);
  window.addEventListener("strom-ui-scale", update);
  update();
}
