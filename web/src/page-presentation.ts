import { screenGeometry } from "./screen-geometry";
import { roleFormat } from "./role-format";
import { dualBox, type Column } from "./dual-dialogue/pairs";
import studio from "../../shared/studio.json" with { type: "json" };

export interface PagePresentation {
  count: number;
  breaks: number[];
  continuations: { page: number; role: string; rows: string[]; top: number; column?: Column }[];
  continuous: boolean;
  height: number;
  gap: number;
  top: number;
  bottom: number;
  geometry: string;
}

/** Paint one complete derived layout. This owns DOM surfaces and extent, never
 * author text, history or document identity. There is no global document cache. */
export class PagePresenter {
  private last?: PagePresentation;
  private surfaceGeometry?: string;
  constructor(private page: HTMLElement, private frame: HTMLElement) {}
  extent() {
    const scale = Number(getComputedStyle(document.documentElement).getPropertyValue("--view-zoom")) || 1;
    const height = this.page.offsetHeight * scale + "px";
    if (this.frame.style.height !== height) this.frame.style.height = height;
  }
  /** A restored document can already be visible far below its first sheet.
   * Keep its whole provisional text area opaque until a complete plan replaces
   * it atomically; the single bootstrap sheet cannot cover that scroll position. */
  prepare() {
    if (!this.last || this.last.geometry === "bootstrap") this.page.dataset.paper = "preparing";
  }
  clear() {
    this.last = undefined;
    this.surfaceGeometry = undefined;
    this.page.querySelectorAll(".page-surface,.page-number,.page-more,.page-continuation").forEach(node => node.remove());
    this.page.dataset.pages = "0"; this.page.dataset.breaks = "[]";
    delete this.page.dataset.continuations;
    delete this.page.dataset.paper;
    this.page.style.minHeight = ""; this.frame.style.height = "0px";
  }
  bootstrap() {
    if (document.body.dataset.workspace === "empty") { this.clear(); return; }
    const mm = 96 / 25.4;
    this.apply({ count: 1, breaks: [], continuations: [],
      continuous: document.body.dataset.view === "continuous",
      height: 297 * mm, gap: 22, top: 0, bottom: 0, geometry: "bootstrap" });
  }
  apply(plan: PagePresentation) {
    if (plan.geometry === "bootstrap") this.page.dataset.paper = "preparing";
    else delete this.page.dataset.paper;
    if (this.last === plan) { this.extent(); return; }
    this.last = plan;
    const { count, breaks, continuations, continuous, height, gap, top, bottom } = plan;
    if (this.page.dataset.pages !== String(count)) this.page.dataset.pages = String(count);
    const positions = JSON.stringify(breaks);
    if (this.page.dataset.breaks !== positions) this.page.dataset.breaks = positions;
    // Author positions change on ordinary typing; sheet geometry usually does
    // not. Updating the navigation positions must not walk every sheet's DOM.
    const surfaceGeometry = [continuous, count, height, gap].join(":");
    if (this.surfaceGeometry !== surfaceGeometry) {
      this.page.style.minHeight = continuous ? "" : count * height + (count - 1) * gap + "px";
      const surfaces = [...this.page.querySelectorAll<HTMLElement>(".page-surface")];
      const numbers = [...this.page.querySelectorAll<HTMLElement>(".page-number")];
      for (let i = 0; i < Math.max(surfaces.length, numbers.length, continuous ? 0 : count); i++) {
        if (continuous || i >= count) { surfaces[i]?.remove(); numbers[i]?.remove(); continue; }
        if (!surfaces[i]) {
          const surface = document.createElement("div");
          surface.className = "page-surface"; surface.setAttribute("aria-hidden", "true");
          this.page.append(surface);
          surfaces[i] = surface;
        }
        if (!numbers[i]) {
          const number = document.createElement("span");
          number.className = "page-number"; number.textContent = `${i + 1}.`;
          this.page.append(number);
          numbers[i] = number;
        }
        const surfaceTop = i * (height + gap) + "px";
        const numberTop = i * (height + gap) + 12 * 96 / 25.4 + "px";
        if (surfaces[i].style.top !== surfaceTop) surfaces[i].style.top = surfaceTop;
        if (surfaces[i].style.height !== height + "px") surfaces[i].style.height = height + "px";
        if (numbers[i].style.top !== numberTop) numbers[i].style.top = numberTop;
      }
      this.surfaceGeometry = surfaceGeometry;
    }
    const role = roleFormat(document.body.dataset.profile, screenGeometry());
    const labelKey = continuous ? "" : JSON.stringify([continuations, height, gap, top, bottom, role]);
    if (this.page.dataset.continuations !== labelKey) {
      this.page.querySelectorAll(".page-more,.page-continuation").forEach(node => node.remove());
      if (!continuous) for (const continuation of continuations) {
        const more = document.createElement("span"); more.className = "page-more";
        more.textContent = "(MEHR)";
        more.style.top = continuation.page * height + (continuation.page - 1) * gap - bottom + 12 + "px";
        const label = document.createElement("span"); label.className = "page-continuation";
        for (const text of continuation.rows) {
          const row = document.createElement("span"); row.className = "continuation-role-line";
          row.textContent = text || "\u00a0"; label.append(row);
        }
        label.style.top = continuation.page * (height + gap) + continuation.top / .75 + "px";
        label.style.left = role.left + "mm"; label.style.right = role.right + "mm";
        if (continuation.column) {
          // I11: both labels keep to their own column.
          const box = dualBox(document.body.dataset.profile, continuation.column),
            sheet = studio.profiles[document.body.dataset.profile === "compact" ? 1 : document.body.dataset.profile === "hybrid" ? 2 : 0];
          label.style.left = sheet.left + box.left + "mm"; label.style.right = sheet.right + box.right + "mm";
          if (box.centered) label.style.textAlign = "center";
          more.style.right = sheet.right + box.right + "mm";
        }
        label.style.font = `${role.weight} ${role.size}pt/${role.leading}pt "${role.family}"`;
        label.style.color = role.color;
        more.setAttribute("aria-hidden", "true"); label.setAttribute("aria-hidden", "true");
        this.page.append(more, label);
      }
      this.page.dataset.continuations = labelKey;
    }
    this.extent();
  }
}
