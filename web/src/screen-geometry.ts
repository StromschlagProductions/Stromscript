import { pageGeometry, type Geometry, type CustomLayout } from "./custom-layout";

let current = pageGeometry("classic");
export const screenGeometry = () => current;

export function layoutVariables(el: HTMLElement, g: Geometry) {
  const values = {
    "role-left": g.role, "dialog-left": g.dialogLeft, "dialog-right": g.dialogRight,
    "direction-left": g.directionLeft, "direction-right": g.directionRight,
    "take-offset": g.takeOffset,
  };
  for (const [key, value] of Object.entries(values)) el.style.setProperty("--" + key, value + "mm");
  el.style.setProperty("--role-weight", g.roleBold ? "700" : "400");
  el.style.setProperty("--script-gap", g.gap + "pt");
  el.dataset.sceneFont = g.bohemian ? "bohemian" : "courier";
}

export function applyGeometry(geometry: Geometry, custom?: CustomLayout) {
  current = geometry;
  layoutVariables(document.body, geometry);
  document.body.dataset.layoutGeometry = custom ? JSON.stringify(custom) : "";
}
