import { refreshFloatingMenus } from "./menus";

/** The only offered values. 100 % is the standard. */
export const uiScales = [85, 90, 95, 100, 105, 110, 115, 120, 125];

export function initializeUiScale() {
  const key = "stromscript-ui-scale";
  let value = 100;
  try {
    value = Number(localStorage.getItem(key)) || 100;
  } catch {}
  const label = document.createElement("label"), select = document.createElement("select");
  select.id = "ui-scale-select";
  select.setAttribute("aria-label", "Oberflächenskalierung");
  label.append("Oberflächenskalierung ", select);
  /** Earlier versions allowed 75–250 %. Such a device value stays in force and
   * is shown truthfully until one of the offered values is chosen. */
  const show = () => {
    const earlier = uiScales.includes(value) ? [] : [new Option(`${value} % (bisher)`, String(value))];
    select.replaceChildren(...earlier, ...uiScales.map((n) => new Option(`${n} %`, String(n))));
    select.value = String(value);
  };
  const apply = (n: number) => {
    value = Math.max(75, Math.min(250, Math.round(Number.isFinite(n) ? n : 100)));
    document.documentElement.style.setProperty("--ui-scale", String(value / 100));
    document.documentElement.dataset.uiScale = String(value);
    try {
      localStorage.setItem(key, String(value));
    } catch {}
    show();
    window.dispatchEvent(new Event("strom-layout"));
    refreshFloatingMenus();
  };
  select.onchange = () => apply(Number(select.value));
  apply(value);
  [...document.querySelectorAll("nav > details")].find(
    (d) => d.querySelector("summary")?.textContent === "Ansicht",
  )?.append(label);
}
