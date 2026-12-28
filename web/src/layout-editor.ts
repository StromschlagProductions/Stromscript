import { bindDocumentDialog } from "./document-dialog";
import { growWindow, presentDialog } from "./window-frame";
import { currentView, updateAuthorLayout } from "./workspace";
import { isSlot, normalizeLayout, pageGeometry, readSlot, template, textWidth, type Slot } from "./custom-layout";
import { layoutVariables } from "./screen-geometry";
import "./layout-editor.css";

export function openLayoutEditor(active: string, takePosition: string) {
  const d = document.createElement("dialog");
  d.className = "layout-editor";
  const scope = bindDocumentDialog(d);
  d.innerHTML = `<h2>Layout bearbeiten</h2>
  <div class="layout-columns">
    <div class="layout-fields">
      <label>Custom-Profil<select id="layout-slot"><option value="custom1">Custom 1</option><option value="custom2">Custom 2</option></select></label>
      <label>Ausgangsprofil<select id="layout-base"><option value="classic">CALVARIA Classic</option><option value="compact">KADAITCHA Compact</option></select></label>
      <button type="button" id="layout-reset">Auf Ausgangsprofil zurücksetzen</button>
      <hr>
      <label>Szenenüberschrift<select id="layout-title"><option value="courier">Courier Prime</option><option value="bohemian">Bohemian Typewriter</option></select></label>
      <label>Rollenname<select id="layout-weight"><option value="bold">Fett</option><option value="regular">Normal</option></select></label>
      <div id="layout-sliders"></div>
      <label>Spielanweisung<select id="layout-mode"><option value="auto">Automatisch</option><option value="manual">Individuell</option></select></label>
      <div id="layout-manual"></div>
      <label>Absatzabstände<select id="layout-spacing"><option value="normal">Klassisch</option><option value="tight">Kompakt</option></select></label>
    </div>
    <div class="layout-sample">
      <div class="layout-preview" aria-label="Seitenvorschau mit Beispieltext">
        <div class="layout-sheet" aria-hidden="true">
          <div class="ls-title"><i>1</i>EXT. WALDWEG – ABEND</div>
          <div class="ls-atmo">Atmo: Wind in den Bäumen.</div>
          <div class="ls-role"><i>1</i>ERZÄHLERIN<b>1</b></div>
          <div class="ls-line">Kurz vor Einbruch der Dunkelheit erreichten wir die alte Brücke. Unter uns rauschte der Fluss.</div>
          <div class="ls-role"><i>2</i>MARA<b>2</b></div>
          <div class="ls-direction">(leise, fast flüsternd)</div>
          <div class="ls-line">Warte mal. Hast du das auch gehört? Da ist jemand auf der anderen Seite.</div>
          <div class="ls-fx">SFX: Ein Ast bricht.</div>
          <div class="ls-role"><i>3</i>JONAS<b>3</b></div>
          <div class="ls-line">Bleib hier. Ich sehe nach.</div>
          <div class="ls-title"><i>2</i>INT. FORSTHAUS – NACHT</div>
          <div class="ls-atmo">Atmo: Regen am Fenster.</div>
          <div class="ls-role"><i>4</i>MARA<b>4</b></div>
          <div class="ls-direction">(mit gedämpfter Stimme)</div>
          <div class="ls-line">Da draußen ist noch Licht. Siehst du den schmalen Streifen zwischen den Bäumen?</div>
        </div>
      </div>
      <p class="layout-missing">Bohemian Typewriter fehlt auf diesem Gerät. Bis zur Einrichtung unter Datei → Google Drive siehst du die Ersatzschrift.</p>
      <p>Die Vorschau zeigt Beispieltext. Deine Änderungen werden mit diesem Projekt gespeichert.</p>
    </div>
  </div>
  <button type="button">Schließen</button>`;
  const select = (name:string) => d.querySelector<HTMLSelectElement>("#layout-"+name)!;
  const slot = select("slot"), base = select("base"), title = select("title"),
    weight = select("weight"), mode = select("mode"), spacing = select("spacing");
  const sheet = d.querySelector<HTMLElement>(".layout-sheet")!;
  sheet.dataset.takes = takePosition;
  const preview = d.querySelector<HTMLElement>(".layout-preview")!;
  const observer = new ResizeObserver(() => {
    if (!scope.valid()) return;
    const scale = preview.clientWidth / sheet.offsetWidth;
    sheet.style.transform = "scale(" + scale + ")";
  });
  let target: Slot = isSlot(active) ? active : active === "compact" ? "custom2" : "custom1";
  let draft = readSlot(currentView().customLayouts, target);
  const sliders = (["role", "dialogLeft", "width", "directionLeft"] as const).map((field,i) => {
    const row = document.createElement("label");
    row.className = "layout-range";
    const text = ["Rollenposition", "Dialogposition", "Dialogbreite", "Position der Spielanweisung"][i];
    const input = document.createElement("input"), amount = document.createElement("span");
    input.type="range"; input.step="0.1"; input.min=field==="width"?"70":"0";
    input.id="layout-"+field; input.setAttribute("aria-label",text);
    row.append(text, amount, input);
    d.querySelector(i===3?"#layout-manual":"#layout-sliders")!.append(row);
    const previewInput = () => {
      draft = normalizeLayout({...draft, [field]:input.valueAsNumber}, draft.base);
      render();
    };
    input.oninput = previewInput;
    input.onchange = () => { previewInput(); save(); };
    return {field, input, amount};
  });

  function render() {
    slot.value=target; base.value=draft.base; title.value=draft.bohemian?"bohemian":"courier";
    weight.value=draft.roleBold?"bold":"regular"; mode.value=draft.manual?"manual":"auto";
    spacing.value=draft.tight?"tight":"normal";
    d.querySelector<HTMLElement>("#layout-manual")!.hidden=!draft.manual;
    for (const {field,input,amount} of sliders) {
      input.max = ({role:80, dialogLeft:textWidth-draft.width, width:textWidth, directionLeft:textWidth-40})[field].toFixed(1);
      input.value = String(draft[field]);
      amount.textContent = draft[field].toLocaleString("de-DE")+" mm";
      input.setAttribute("aria-valuetext",amount.textContent);
    }
    const g=pageGeometry(draft.base,draft);
    sheet.dataset.base=draft.base;
    layoutVariables(sheet,g);
    d.querySelector<HTMLElement>(".layout-missing")!.hidden=!draft.bohemian;
    if (d.open) growWindow(d);
  }
  function save() {
    if (!scope.valid()) return;
    const old=currentView().customLayouts;
    const saved=old && typeof old==="object" && !Array.isArray(old) ? old : {};
    updateAuthorLayout({profile: target, customLayouts:{...saved,[target]:{...draft}}});
    render();
  }
  slot.onchange = () => {
    if (!scope.valid() || !isSlot(slot.value)) return;
    target=slot.value; draft=readSlot(currentView().customLayouts,target);
    updateAuthorLayout({profile:target}); render();
  };
  function reset() {
    draft=template(base.value==="compact"?"compact":"classic");
    save();
  }
  base.onchange=reset;
  d.querySelector<HTMLButtonElement>("#layout-reset")!.onclick=reset;
  title.onchange=weight.onchange=mode.onchange=spacing.onchange=()=>{
    draft=normalizeLayout({...draft, bohemian:title.value==="bohemian", roleBold:weight.value==="bold",
      manual:mode.value==="manual", tight:spacing.value==="tight"},draft.base);
    save();
  };
  d.querySelector<HTMLButtonElement>(":scope > button")!.onclick=()=>d.close();
  d.onclose=()=>{observer.disconnect();d.remove();};
  render();
  document.body.append(d);
  presentDialog(d,{resizable:true});
  observer.observe(preview);
}
