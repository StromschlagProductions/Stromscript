import documentText from "../../../docs/TIMELINE_HILFE.md?raw";
import { timelineHelpContent } from "./help-content";
// The versioned author-supplied help is bundled locally, not fetched at runtime.
const content = timelineHelpContent(documentText);
let sequence = 0;
function text(parent: HTMLElement, value: string) {
  for (const part of value.split(/(\*\*[^*]+\*\*)/)) {
    if (part.startsWith("**") && part.endsWith("**")) {
      const strong = document.createElement("strong"); strong.textContent = part.slice(2, -2); parent.append(strong);
    } else parent.append(document.createTextNode(part));
  }
}
export function createTimelineHelp(buttonHost: HTMLElement, host: HTMLElement) {
  const button = document.createElement("button"); button.type = "button"; button.className = "timeline-help-toggle"; button.textContent = "? Hilfe";
  const panel = document.createElement("section"); panel.id = `timeline-help-${++sequence}`; panel.className = "timeline-help"; panel.hidden = true;
  panel.tabIndex = 0; panel.setAttribute("aria-label", "Hilfe zur Timeline in Story Forge");
  button.setAttribute("aria-controls", panel.id); button.setAttribute("aria-expanded", "false"); button.title = "Timeline-Hilfe öffnen";
  button.onclick = () => {
    panel.hidden = !panel.hidden; button.setAttribute("aria-expanded", String(!panel.hidden));
    button.title = panel.hidden ? "Timeline-Hilfe öffnen" : "Timeline-Hilfe schließen";
  };
  if (!content) {
    const message = document.createElement("p"); message.textContent = "Die Hilfe ist derzeit nicht verfügbar."; panel.append(message);
  }
  for (const block of content ? content.split(/\n\s*\n/) : []) {
    if (block.startsWith("### ")) {
      const heading = document.createElement("h2"); heading.textContent = block.slice(4).trim(); panel.append(heading);
    } else if (block.startsWith("- ")) {
      const list = document.createElement("ul");
      for (const item of block.split(/\n(?=- )/)) { const li = document.createElement("li"); text(li, item.slice(2).replace(/\n/g, " ")); list.append(li); }
      panel.append(list);
    } else { const paragraph = document.createElement("p"); text(paragraph, block.replace(/\n/g, " ")); panel.append(paragraph); }
  }
  buttonHost.append(button); host.append(panel);
}
