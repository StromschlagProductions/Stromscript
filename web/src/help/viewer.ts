import { maximizeWindow, presentDialog } from "../window-frame";
/**
 * Non-modal help window. It only reads the bundled help texts: it never
 * touches the open document, its selection, its save state or the document
 * tabs. Closing returns the focus (and thereby the cursor) to where it was.
 */
import { chapters, fold, markWords, plain, search, sections, type Block, type Section } from "./content";
import "./help.css";

const keyPattern = /^(Strg|Alt|Umschalt|Cmd|Control|Tab|Enter|Escape|Esc|Pos1|Ende|Leertaste|F\d+|[←→↑↓]|Strg\+|Alt\+)/;

let panel: HTMLDialogElement | undefined;
let article: HTMLElement;
let toc: HTMLElement;
let field: HTMLInputElement;
let results: HTMLElement;
let count: HTMLElement;
let back: HTMLButtonElement;
let current: Section = chapters[0].sections[0];
let returnFocus: Element | null = null;
/** Text size of the help only, in percent of its normal size; kept on the device. */
const sizeKey = "stromscript-help-text-size";
const sizes = [70, 80, 90, 100, 110, 120, 135, 150, 170, 200];
let textSize = 100;
let smaller: HTMLButtonElement;
let larger: HTMLButtonElement;
const history: { id: string; scroll: number }[] = [];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, parent?: Element, text?: string, className?: string) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  parent?.append(node);
  return node;
}

/** Inline markup: **bold**, `key`, [link](#anchor). Built as DOM, never HTML. */
function inline(parent: Element, text: string) {
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(#([a-z0-9-]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index! > last) parent.append(text.slice(last, match.index));
    if (match[1] !== undefined) inline(el("strong", parent), match[1]);
    else if (match[2] !== undefined) el(keyPattern.test(match[2]) ? "kbd" : "code", parent, match[2]);
    else {
      const link = el("a", parent, match[3]);
      link.href = `#hilfe-${match[4]}`;
      link.dataset.target = match[4];
      if (!sections.has(match[4])) link.dataset.broken = "true";
    }
    last = match.index! + match[0].length;
  }
  if (last < text.length) parent.append(text.slice(last));
}

function renderBlock(parent: Element, block: Block) {
  switch (block.type) {
    case "p": inline(el("p", parent), block.text); break;
    case "h": inline(el("h5", parent), block.text); break;
    case "quote": inline(el("p", parent, undefined, "help-hint"), block.text); break;
    case "list": {
      const list = el(block.ordered ? "ol" : "ul", parent);
      for (const item of block.items) inline(el("li", list), item);
      break;
    }
    case "table": {
      const wrap = el("div", parent, undefined, "help-table");
      const table = el("table", wrap);
      const head = el("tr", el("thead", table));
      for (const cell of block.head) inline(el("th", head), cell);
      const body = el("tbody", table);
      for (const row of block.rows) {
        const tr = el("tr", body);
        for (const cell of row) inline(el("td", tr), cell);
      }
    }
  }
}

function renderChapter(section: Section, query = "") {
  const chapter = section.chapter;
  article.replaceChildren();
  article.dataset.chapter = chapter.id;
  el("h3", article, chapter.title, "help-chapter-title");
  for (const part of chapter.sections) {
    const box = el("section", article);
    box.id = `hilfe-${part.id}`;
    box.dataset.section = part.id;
    box.setAttribute("aria-labelledby", `hilfe-${part.id}-titel`);
    const heading = el("h4", box, part.title);
    heading.id = `hilfe-${part.id}-titel`;
    heading.tabIndex = -1;
    for (const block of part.blocks) renderBlock(box, block);
  }
  if (query) mark(query);
  drawToc();
}

/** Highlights the found words in the displayed chapter. */
function mark(query: string) {
  const wanted = markWords(query);
  if (!wanted.length) return;
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    const text = node.data;
    // Fold character by character so positions stay aligned with the text.
    const folded = [...text].map((c) => fold(c));
    const ranges: [number, number][] = [];
    let i = 0;
    while (i < folded.length) {
      const atWord = i === 0 || !/[a-z0-9]/.test(folded[i - 1].slice(-1));
      let hit = 0;
      if (atWord)
        for (const word of wanted) {
          let j = i;
          let built = "";
          while (j < folded.length && built.length < word.length) built += folded[j++];
          if (built.startsWith(word)) hit = Math.max(hit, j - i);
        }
      if (hit) { ranges.push([i, i + hit]); i += hit; } else i++;
    }
    if (!ranges.length) continue;
    const chars = [...text];
    const fragment = document.createDocumentFragment();
    let pos = 0;
    for (const [start, end] of ranges) {
      fragment.append(chars.slice(pos, start).join(""));
      el("mark", fragment as unknown as Element, chars.slice(start, end).join(""));
      pos = end;
    }
    fragment.append(chars.slice(pos).join(""));
    node.replaceWith(fragment);
  }
}

function drawToc() {
  toc.replaceChildren();
  const list = el("ol", toc);
  for (const chapter of chapters) {
    const item = el("li", list);
    const button = el("button", item, chapter.title, "help-toc-chapter");
    button.type = "button";
    button.title = chapter.short;
    const active = chapter === current.chapter;
    if (active) button.setAttribute("aria-current", "true");
    button.onclick = () => go(chapter.sections[0].id);
    if (active) {
      const sub = el("ol", item);
      for (const section of chapter.sections) {
        const entry = el("button", el("li", sub), section.title, "help-toc-section");
        entry.type = "button";
        if (section === current) entry.setAttribute("aria-current", "location");
        entry.onclick = () => go(section.id);
      }
    }
  }
}

/** Shows a section. Internal history makes "Zurück" possible. */
function go(id: string, options: { remember?: boolean; focus?: boolean; query?: string } = {}) {
  const target = sections.get(id);
  if (!target) return;
  if (options.remember !== false && current) history.push({ id: current.id, scroll: article.scrollTop });
  back.disabled = !history.length;
  const sameChapter = target.chapter === current.chapter && article.childElementCount > 0 && !options.query;
  current = target;
  if (sameChapter) drawToc();
  else renderChapter(target, options.query ?? "");
  const box = article.querySelector<HTMLElement>(`[data-section="${id}"]`)!;
  article.scrollTop = id === target.chapter.sections[0].id ? 0 : box.offsetTop - article.offsetTop;
  if (options.focus !== false) box.querySelector<HTMLElement>("h4")?.focus({ preventScroll: true });
  toc.closest(".help-body")?.classList.remove("toc-open");
}

function goBack() {
  const previous = history.pop();
  back.disabled = !history.length;
  if (!previous) return;
  go(previous.id, { remember: false, focus: false });
  article.scrollTop = previous.scroll;
}

function snippet(section: Section, query: string) {
  const text = section.text;
  const folded = fold(text);
  const first = markWords(query).map((w) => folded.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0];
  if (first === undefined) return text.slice(0, 140) + (text.length > 140 ? " …" : "");
  const start = Math.max(0, first - 50);
  return (start ? "… " : "") + text.slice(start, start + 150).trim() + (start + 150 < text.length ? " …" : "");
}

function runSearch() {
  const query = field.value.trim();
  results.replaceChildren();
  if (!query) {
    results.hidden = true;
    results.dataset.query = "";
    count.textContent = "";
    return;
  }
  const found = search(query);
  results.hidden = false;
  results.dataset.query = query;
  count.textContent = found.length
    ? `${found.length} Treffer`
    : "Keine Treffer. Versuche ein anderes Wort, etwa „Rolle“, „Sicherung“ oder „PDF“.";
  const list = el("ol", results);
  for (const { section } of found) {
    const item = el("li", list);
    const button = el("button", item, undefined, "help-result");
    button.type = "button";
    el("span", button, section.title, "help-result-title");
    el("span", button, section.chapter.title, "help-result-chapter");
    el("span", button, plain(snippet(section, query)), "help-result-snippet");
    button.onclick = () => openResult(section.id);
  }
}

function openResult(id: string) {
  go(id, { query: field.value.trim() });
  // Give the text the room; the hits come back when the search field is used.
  results.hidden = true;
}

/** Changes the layout without losing the line that is being read. */
function keepPlace(change: () => void) {
  const top = () => article.getBoundingClientRect().top;
  const anchor = article.scrollTop > 0
    ? [...article.querySelectorAll("h3, h4, h5, p, li, tr")].find((node) => node.getBoundingClientRect().bottom > top() + 4)
    : undefined;
  const offset = anchor ? anchor.getBoundingClientRect().top - top() : 0;
  change();
  if (anchor) article.scrollTop += anchor.getBoundingClientRect().top - top() - offset;
}

function storedSize() {
  try {
    const value = Number(localStorage.getItem(sizeKey));
    return sizes.includes(value) ? value : 100;
  } catch { return 100; }
}

function setTextSize(dialog: HTMLElement, value: number) {
  textSize = value;
  dialog.style.setProperty("--help-text", String(value / 100));
  dialog.dataset.textSize = String(value);
  smaller.disabled = value === sizes[0];
  larger.disabled = value === sizes[sizes.length - 1];
  smaller.title = `Hilfetext kleiner (jetzt ${value} %)`;
  larger.title = `Hilfetext größer (jetzt ${value} %)`;
}

function stepTextSize(direction: 1 | -1) {
  const next = sizes[sizes.indexOf(textSize) + direction];
  if (next === undefined) return;
  keepPlace(() => setTextSize(panel!, next));
  try { localStorage.setItem(sizeKey, String(next)); } catch { /* the size then applies until reload */ }
}

function build() {
  const d = document.createElement("dialog");
  d.id = "program-help";
  d.className = "program-help";
  d.setAttribute("aria-label", "STROMSCRIPT-Hilfe");
  const head = el("div", d, undefined, "help-head");
  el("h2", head, "STROMSCRIPT-Hilfe");
  const tools = el("div", head, undefined, "help-tools");
  back = el("button", tools, "‹ Zurück", "help-back");
  back.type = "button";
  back.disabled = true;
  back.onclick = goBack;
  const contents = el("button", tools, "Inhalt", "help-contents-toggle");
  contents.type = "button";
  contents.setAttribute("aria-controls", "help-toc");
  contents.onclick = () => {
    const body = d.querySelector(".help-body")!;
    body.classList.toggle("toc-open");
    contents.setAttribute("aria-expanded", String(body.classList.contains("toc-open")));
  };
  smaller = el("button", tools, "A−", "help-smaller");
  smaller.type = "button";
  smaller.setAttribute("aria-label", "Hilfetext kleiner");
  smaller.onclick = () => stepTextSize(-1);
  larger = el("button", tools, "A+", "help-larger");
  larger.type = "button";
  larger.setAttribute("aria-label", "Hilfetext größer");
  larger.onclick = () => stepTextSize(1);
  setTextSize(d, storedSize());
  const maximize = el("button", tools, "Maximieren", "help-maximize");
  maximize.type = "button";
  maximize.title = "Hilfe über das ganze Fenster ziehen";
  maximize.onclick = () => keepPlace(() => {
    const full = maximizeWindow(d);
    d.classList.toggle("help-max", full);
    maximize.textContent = full ? "Minimieren" : "Maximieren";
    maximize.title = full ? "Hilfe zur vorherigen Fenstergröße zurücksetzen" : "Hilfe über das ganze Fenster ziehen";
  });
  const close = el("button", tools, "×", "help-close");
  close.type = "button";
  close.setAttribute("aria-label", "Hilfe schließen");
  close.title = "Hilfe schließen · Esc";
  close.onclick = closeHelp;

  const searchRow = el("div", d, undefined, "help-search");
  field = el("input", searchRow);
  field.type = "search";
  field.id = "help-search";
  field.placeholder = "Suchen, z. B. Figur, Sicherung, Schrift größer";
  field.setAttribute("aria-label", "Hilfe durchsuchen");
  field.setAttribute("aria-describedby", "help-search-count");
  field.autocomplete = "off";
  field.spellcheck = false;
  count = el("p", searchRow, "", "help-count");
  count.id = "help-search-count";
  count.setAttribute("role", "status");
  results = el("div", d, undefined, "help-results");
  results.setAttribute("aria-label", "Suchergebnisse");
  results.hidden = true;
  let timer = 0;
  field.addEventListener("input", () => { clearTimeout(timer); timer = window.setTimeout(runSearch, 120); });
  field.addEventListener("focus", () => { if (field.value.trim() && results.hidden) runSearch(); });
  field.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(timer); runSearch(); results.querySelector<HTMLButtonElement>(".help-result")?.click(); }
    if (e.key === "ArrowDown") { e.preventDefault(); results.querySelector<HTMLButtonElement>(".help-result")?.focus(); }
  });
  results.addEventListener("keydown", (e) => {
    const items = [...results.querySelectorAll<HTMLButtonElement>(".help-result")];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" && i >= 0) { e.preventDefault(); items[Math.min(items.length - 1, i + 1)].focus(); }
    if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (i ? items[i - 1] : field).focus(); }
  });

  const body = el("div", d, undefined, "help-body");
  toc = el("div", body, undefined, "help-toc");
  toc.id = "help-toc";
  toc.setAttribute("role", "navigation");
  toc.setAttribute("aria-label", "Inhaltsverzeichnis der Hilfe");
  article = el("article", body, undefined, "help-article");
  article.tabIndex = -1;
  article.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-target]");
    if (!link) return;
    e.preventDefault();
    go(link.dataset.target!);
  });
  const done = el("button", d, "Schließen");
  done.type = "button"; done.onclick = closeHelp;
  // Keys stay inside the help: no document switch, no editor command.
  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeHelp(); return; }
    if (e.ctrlKey && (e.key === "Tab" || e.key === "ArrowRight")) e.stopPropagation();
  });
  d.addEventListener("cancel", (e) => { e.preventDefault(); closeHelp(); });
  document.body.append(d);
  renderChapter(current);
  return d;
}

function closeHelp() {
  if (!panel?.open) return;
  panel.dataset.scroll = String(article.scrollTop);
  panel.close();
  document.body.classList.remove("program-help-open");
  const target = returnFocus as HTMLElement | null;
  returnFocus = null;
  if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
}

/** Opens the help where it was left: same section, scroll position and search. */
export function openProgramHelp(sectionId?: string, origin?: Element | null) {
  const focused = document.activeElement;
  const active = focused && focused !== document.body && !focused.closest("header, nav, .floating-menu") ? focused : origin ?? null;
  if (!panel) panel = build();
  if (!panel.open) {
    returnFocus = active && !panel.contains(active) ? active : null;
    presentDialog(panel, {modal:false});
    document.body.classList.add("program-help-open");
    if (sectionId) go(sectionId, { focus: false });
    else article.scrollTop = Number(panel.dataset.scroll ?? 0);
  } else if (sectionId) go(sectionId, { focus: false });
  field.focus({ preventScroll: true });
}

export { closeHelp as closeProgramHelp };
