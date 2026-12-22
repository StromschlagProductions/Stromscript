import { presentDialog } from "./window-frame";
const presets = [100, 110, 125, 150, 175, 200];
export function initializeUiScale() {
  const key = "stromscript-ui-scale";
  let value = 100;
  try {
    value = Number(localStorage.getItem(key)) || 100;
  } catch {}
  const apply = (n: number) => {
    value = Math.max(
      75,
      Math.min(250, Math.round(Number.isFinite(n) ? n : 100)),
    );
    document.documentElement.style.setProperty(
      "--ui-scale",
      String(value / 100),
    );
    document.documentElement.dataset.uiScale = String(value);
    try {
      localStorage.setItem(key, String(value));
    } catch {}
    window.dispatchEvent(new Event("strom-layout"));
  };
  apply(value);
  const view = [...document.querySelectorAll("nav > details")].find(
    (d) => d.querySelector("summary")?.textContent === "Ansicht",
  );
  const button = document.createElement("button");
  button.id = "ui-scale-settings";
  button.textContent = "Oberflächenskalierung …";
  button.onclick = () => {
    const d = document.createElement("dialog");
    d.className = "ui-scale-dialog";
    d.setAttribute("aria-label", "Oberflächenskalierung");
    d.innerHTML = `<h2>Oberflächenskalierung</h2><p>Menüs und Verwaltung skalieren unabhängig vom Skriptzoom. Seitengröße, Druck und PDF bleiben unverändert.</p><div class="scale-controls"><button id="ui-scale-minus" aria-label="Oberfläche verkleinern">−</button><label>Prozent <input id="ui-scale" aria-label="Oberflächenskalierung in Prozent" type="number" min="75" max="250" step="5" value="${value}"></label><button id="ui-scale-plus" aria-label="Oberfläche vergrößern">+</button><label>Vorgaben <select id="ui-scale-presets" aria-label="UI-Prozentvorgaben">${presets.map((n) => `<option value="${n}">${n} %</option>`).join("")}</select></label></div><button id="ui-scale-close">Schließen</button>`;
    const input = d.querySelector<HTMLInputElement>("#ui-scale")!;
    const change = (n: number) => {
      apply(n);
      input.value = String(value);
    };
    input.onchange = () => change(Number(input.value));
    d.querySelector<HTMLSelectElement>("select")!.value = String(value);
    d.querySelector<HTMLSelectElement>("select")!.onchange = (e) =>
      change(Number((e.target as HTMLSelectElement).value));
    d.querySelector<HTMLButtonElement>("#ui-scale-minus")!.onclick = () =>
      change(value - 5);
    d.querySelector<HTMLButtonElement>("#ui-scale-plus")!.onclick = () =>
      change(value + 5);
    d.querySelector<HTMLButtonElement>("#ui-scale-close")!.onclick = () =>
      d.close();
    d.onclose = () => d.remove();
    document.body.append(d);
    presentDialog(d);
  };
  view?.append(button);
}
