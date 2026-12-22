import { openProductionSection, openRoleTab } from "./helpers/menus";
import { openFileSubmenu } from "./helpers/menus";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const studio = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
async function open(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  const blocks = [...studio.blocks, ...[1, 8, 9, 10].map((kind, i) => ({ id: `81000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, kind, runs: [["SYNTHETISCHER ALTBESTAND", false, false]] }))];
  await page.locator("#file").setInputFiles({ name: "Synthetischer Vergleich.stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...studio, blocks })) });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(async () => { await document.fonts.ready; document.querySelector("main")!.scrollTop = 0; });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  // Compare the same completed diagnostic state on both sides of the theme
  // switch. A worker reply arriving between screenshots adds transient waves.
  await expect(page.locator("#spelling-status")).toContainText("Fundstelle");
}
async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const properties = ["color", "font-family", "font-size", "line-height", "font-weight", "font-style", "letter-spacing", "white-space", "width", "height", "margin-top", "padding-left", "padding-right", "transform", "transform-origin", "will-change", "filter", "contain", "opacity", "background-color"];
    const nodes = [...document.querySelectorAll<HTMLElement>("#script-frame,#paper,.page-surface,.tiptap,.tiptap p,.scene-cast,.page-number")];
    return { document: editor.state.doc.toJSON(), items: nodes.map(element => {
      const s = getComputedStyle(element), r = element.getBoundingClientRect();
      return { tag: element.tagName, kind: element.dataset.kind, css: Object.fromEntries(properties.map(p => [p, s.getPropertyValue(p)])), rect: [r.x, r.y, r.width, r.height] };
    }) };
  });
}
async function theme(page: Page, disabled: boolean) {
  await page.evaluate(disabled => {
    const sheet = [...document.querySelectorAll<HTMLStyleElement>("style[data-vite-dev-id]")].find(style => style.dataset.viteDevId?.endsWith("/shell-theme.css"))?.sheet;
    if (!sheet) throw Error("Missing actual isolated shell stylesheet");
    sheet.disabled = disabled;
  }, disabled);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
}

test("the real script pixels, all format colors, metrics, document and print styles are unchanged by the shell", async ({ page }) => {
  await open(page);
  for (const zoom of [125, 150]) {
    await page.locator("#zoom").selectOption(String(zoom));
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
    await page.locator("#document-tabs [aria-selected=true]").focus();
    // Pagination readiness precedes the ResizeObserver that centers an
    // overflowing sheet. Fence the baseline at the same paint boundary as
    // theme()/print below; never compare pre-centering geometry to painted UI.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const paper = await page.locator(".page-surface").first().boundingBox();
    const clip = { x: paper!.x + 3, y: paper!.y + 3, width: Math.min(paper!.width - 6, 1320 - paper!.x), height: Math.min(paper!.height - 6, 990 - paper!.y) };
    const actual = await snapshot(page), actualPixels = await page.screenshot({ clip, caret: "hide" });
    await theme(page, true);
    expect(await snapshot(page)).toEqual(actual);
    expect(await page.screenshot({ clip, caret: "hide" })).toEqual(actualPixels);
    await page.emulateMedia({ media: "print" });
    // Media emulation changes layout asynchronously in Chromium. Fence the same
    // paint boundary as theme() before comparing either print projection.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const beforePrint = await snapshot(page);
    await theme(page, false); expect(await snapshot(page)).toEqual(beforePrint);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator(".page-surface").first()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  }
});
function contrast(a: string, b: string) {
  const luminance = (color: string) => {
    const rgb = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; });
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  };
  const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

test("UI text and focus contrast remain readable across raised, selected, dialog, suggestion and error surfaces", async ({ page }) => {
  await open(page);
  const samples: any[] = [];
  async function check(selector: string, backgroundSelector = selector) {
    const foreground = await page.locator(selector).first().evaluate(element => getComputedStyle(element).color);
    const paint = await page.locator(backgroundSelector).first().evaluate(element => {
      const s = getComputedStyle(element); return { color: s.backgroundColor, image: s.backgroundImage };
    });
    const colors = paint.image.includes("gradient") ? [...paint.image.matchAll(/rgba?\([^)]+\)/g)].map(v => v[0]) : [paint.color];
    for (const background of colors) { const ratio = contrast(foreground, background); samples.push({ selector, foreground, background, ratio }); expect(ratio, JSON.stringify(samples.at(-1))).toBeGreaterThanOrEqual(4.5); }
  }
  await check("header nav > details > summary", "header");
  await check("#zoom"); await check("#document-tabs [aria-selected=true]");
  await check("#scenes button[aria-current=true]");
  await page.getByText("Datei", { exact: true }).click(); await page.locator("#recent-projects").click();
  await check(".recent-projects-list [aria-current=true]");
  await check(".recent-projects-list [aria-current=true] .recent-project-location", ".recent-projects-list [aria-current=true]");
  await page.locator("#recent-projects").focus(); await page.keyboard.press("ArrowRight");
  const outline = await page.locator(".recent-projects-list button").first().evaluate(el => { const s = getComputedStyle(el); return { color: s.outlineColor, style: s.outlineStyle, width: s.outlineWidth }; });
  expect(outline.style).not.toBe("none"); expect(parseFloat(outline.width)).toBeGreaterThanOrEqual(2);
  expect(contrast(outline.color, "rgb(39, 45, 52)")).toBeGreaterThanOrEqual(3);
  await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  await page.keyboard.press("Control+Shift+s");
  await check("dialog input"); await check("dialog label", "dialog");
  await page.getByRole("button", { name: "Abbrechen", exact: true }).click();
  await page.route("https://accounts.google.com/gsi/client", route => route.abort());
  await page.getByText("Datei", { exact: true }).click(); await openFileSubmenu(page, "Google Drive"); await page.locator("#drive-connect").click();
  await expect(page.locator(".drive-error")).toBeVisible(); await check(".drive-error");
  await page.getByRole("dialog").getByRole("button", { name: "Schließen", exact: true }).click();
  await openRoleTab(page); await page.locator("#solo-open-casting").click();
  await check(".management-dialog .dialog-tabs [aria-selected=true]");
  await check(".management-dialog th");
  await openProductionSection(page, 0);
  await expect(page.locator(".management-dialog")).toHaveCount(0);
  await page.locator(".tiptap p[data-kind='0']").first().click();
  await page.keyboard.press("Home"); await page.keyboard.press("Control+Space");
  await expect(page.locator("#suggestions")).toBeVisible();
  await check("#suggestions button[aria-selected=true]");
  console.log("SHELL_CONTRAST", JSON.stringify(samples));
});
