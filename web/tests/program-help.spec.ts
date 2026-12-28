import { test, expect, type Page } from "@playwright/test";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

/**
 * STROMSCRIPT-Hilfe (Hilfe → STROMSCRIPT-Hilfe). Synthetic text only.
 * STROM_HELP_BUILT=1: built offline package. STROM_HELP_PUBLIC: public URL.
 */
const helpDir = "../docs/hilfe";
const chapterFiles = readdirSync(helpDir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
const sources = chapterFiles.map((f) => readFileSync(join(helpDir, f), "utf8"));
const titles = sources.map((s) => /\ntitel: (.*)\n/.exec(s)![1].trim());
const shots = process.env.STROM_HELP_SHOTS;

test.use({ storageState: { cookies: [], origins: [] } });
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => console.log("HELP_PAGE_ERROR", error.message));
  await page.addInitScript(() => {
    try { localStorage.setItem("stromscript-show-intro", "false"); } catch { /* storage optional */ }
  });
});

async function start(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  if (process.env.STROM_EXPECTED_COMMIT) {
    const build = await (await page.request.get("./build-info.json")).json();
    expect(build.sourceCommit).toBe(process.env.STROM_EXPECTED_COMMIT);
  }
}
async function menu(page: Page, name: string) {
  const owner = page.locator("header nav > details").filter({ has: page.locator(":scope > summary").filter({ hasText: new RegExp(`^${name}$`) }) });
  if (!(await owner.evaluate((el) => (el as HTMLDetailsElement).open))) await owner.locator(":scope > summary").click();
  return owner;
}
const help = (page: Page) => page.locator("#program-help");
async function openHelp(page: Page) {
  await menu(page, "Hilfe");
  await page.locator("#program-help-open").click();
  await expect(help(page)).toBeVisible();
  await expect(help(page).locator(".help-article h3")).toBeVisible();
}
async function writeSynthetic(page: Page) {
  await page.locator("#quick-new").click();
  const paper = page.locator("#paper .tiptap");
  await paper.locator("p").first().click();
  await page.keyboard.type("INT. LEUCHTTURM - NACHT");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Wind an den Fenstern");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Mara");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Hallo?");
  await expect(paper).toContainText("Hallo?");
}
async function state(page: Page) {
  return page.evaluate(() => ({
    script: document.querySelector("#paper .tiptap")!.innerHTML,
    tabs: [...document.querySelectorAll('[role="tab"]')].map((t) => (t.textContent ?? "").trim()),
    status: document.querySelector("#workspace-status")?.textContent ?? "",
  }));
}
async function shot(page: Page, name: string) {
  if (!shots) return;
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: join(shots, `${test.info().project.name}-${name}.png`) });
}

test("Hilfe menu offers the help next to the unchanged Über STROMSCRIPT", async ({ page }) => {
  await start(page);
  const owner = await menu(page, "Hilfe");
  expect(await owner.locator(".menu-items > button").allTextContents()).toEqual(["STROMSCRIPT-Hilfe", "Was ist neu?", "STROMSCRIPT-Homepage", "Über STROMSCRIPT"]);
  // The script stays open; the homepage gets its own tab without access to it.
  await page.context().route("https://larseickstaedt.de/stromscript.html", route => route.fulfill({ contentType: "text/html", body: "Homepage" }));
  const [homepage] = await Promise.all([page.context().waitForEvent("page"), page.locator("#homepage-open").click()]);
  await homepage.waitForURL("https://larseickstaedt.de/stromscript.html"); expect(await homepage.evaluate(() => window.opener)).toBeNull(); await homepage.close();
  await expect(owner).not.toHaveAttribute("open"); await menu(page, "Hilfe");
  await page.locator("#about-stromscript").click();
  const about = page.getByRole("dialog", { name: "Über STROMSCRIPT", exact: true });
  await expect(about).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(about).toHaveCount(0);
  await openHelp(page);
  await expect(help(page)).toHaveAttribute("aria-label", "STROMSCRIPT-Hilfe");
  await expect(help(page).locator(".help-article h3")).toHaveText(titles[0]);
  await shot(page, "start");
});

test("table of contents lists every chapter and leads to its sections", async ({ page }) => {
  await start(page);
  await openHelp(page);
  const chapters = help(page).locator(".help-toc-chapter");
  await expect(chapters).toHaveText(titles);
  for (const [i, title] of titles.entries()) {
    await chapters.nth(i).click();
    await expect(help(page).locator(".help-article h3")).toHaveText(title);
    const headings = [...sources[i].matchAll(/^## (.*?) \{#([a-z0-9-]+)\}$/gm)];
    await expect(help(page).locator(".help-article h4")).toHaveCount(headings.length);
    await expect(help(page).locator(".help-toc-section")).toHaveCount(headings.length);
    // No unresolved link and no raw Markdown markup in the displayed text.
    await expect(help(page).locator("a[data-broken]")).toHaveCount(0);
    expect(await help(page).locator(".help-article").innerText()).not.toMatch(/\*\*|\]\(#|<!--|\{#/);
  }
  // The author-approved Story Forge text is embedded unchanged.
  await help(page).locator(".help-toc-chapter", { hasText: "Ideen und Story Forge" }).click();
  await expect(help(page).locator(".help-article")).toContainText("Wie hilft mir das beim Schreiben?");
  await expect(help(page).locator(".help-article")).toContainText("Alle diese Werkzeuge funktionieren auch ohne GEORGE, STEVEN oder ein Sprachmodell.");
});

test("everyday words find the program terms", async ({ page }) => {
  await start(page);
  await openHelp(page);
  const field = help(page).getByRole("searchbox", { name: "Hilfe durchsuchen" });
  const expectations: [string, string][] = [
    ["Figur", "Rollen schreiben und auswählen"],
    ["Hilfe maximieren", "Hilfe vergrößern und maximieren"],
    ["Ersetzen", "Suchen und Ersetzen"],
    ["Leerzeile", "Fehler finden"],
    ["Formatprüfung", "Fehler finden"],
    ["Rolle", "Rollen schreiben und auswählen"],
    ["Notiz", "Ideen als Skriptnotizen ins Skript bringen"],
    ["Hinweis", "Skriptnotizen anzeigen und ausblenden"],
    ["Skriptnotiz", "Ideen als Skriptnotizen ins Skript bringen"],
    ["Soundeffekt", "Atmo, SFX und Musik"],
    ["SFX", "Atmo, SFX und Musik"],
    ["Schrift größer", "Schrift größer: Skriptzoom oder Oberflächenskalierung"],
    ["Zoom", "Schrift größer: Skriptzoom oder Oberflächenskalierung"],
    ["Skalierung", "Schrift größer: Skriptzoom oder Oberflächenskalierung"],
    ["Sicherung", "Lokale Sicherungen und Wiederherstellen"],
    ["Backup", "Lokale Sicherungen und Wiederherstellen"],
    ["Wiederherstellen", "Lokale Sicherungen und Wiederherstellen"],
    ["schrift groesser", "Schrift größer: Skriptzoom oder Oberflächenskalierung"],
  ];
  for (const [query, expected] of expectations) {
    await field.fill(query);
    await expect(help(page).locator(".help-results")).toHaveAttribute("data-query", query);
    const titlesFound = help(page).locator(".help-result-title");
    await expect(titlesFound.first()).toBeVisible();
    const top = (await titlesFound.allTextContents()).slice(0, 5);
    expect(top, `Suche „${query}“`).toContain(expected);
  }
  await field.fill("Quantenflux");
  await expect(help(page).locator(".help-count")).toContainText("Keine Treffer");
});

test("keyboard: search, open a hit, follow a link, go back, Escape returns to the writing position", async ({ page }) => {
  await start(page);
  await writeSynthetic(page);
  const before = await state(page);
  await openHelp(page);
  const field = help(page).locator("#help-search");
  await expect(field).toBeFocused();
  await page.keyboard.type("Backup");
  await page.keyboard.press("Enter");
  const target = help(page).locator('[data-section="speichern-sicherungen"] h4');
  await expect(target).toBeFocused();
  await expect(help(page).locator(".help-article mark").first()).toBeVisible();
  await expect(help(page).locator(".help-results")).toBeHidden();
  // Ctrl+Tab inside the help never switches the document.
  await page.keyboard.press("Control+Tab");
  // Link inside the text.
  await help(page).locator('a[data-target="pruefen-woerterbuch"]').first().focus();
  await page.keyboard.press("Enter");
  await expect(help(page).locator('[data-section="pruefen-woerterbuch"] h4')).toBeFocused();
  await help(page).getByRole("button", { name: "‹ Zurück", exact: true }).click();
  await expect(help(page).locator(".help-article h3")).toHaveText("Speichern, Sicherungen und Gerätewechsel");
  await page.keyboard.press("Escape");
  await expect(help(page)).toBeHidden();
  await expect(page.locator("#paper .tiptap")).toBeFocused();
  await page.keyboard.type("!");
  await expect(page.locator("#paper .tiptap")).toContainText("Hallo?!");
  await page.keyboard.press("Backspace");
  expect((await state(page)).script).toBe(before.script);
  expect((await state(page)).tabs.length).toBe(before.tabs.length);
});

test("using and closing the help leaves document, tabs and save state unchanged", async ({ page }) => {
  await start(page);
  await writeSynthetic(page);
  // Wait until the browser autosave and tab/status display have settled.
  await expect(page.locator("#workspace-status")).toContainText("Nur lokal gesichert", { timeout: 15000 });
  let before = await state(page);
  await expect.poll(async () => { const now = await state(page); const same = JSON.stringify(now) === JSON.stringify(before); before = now; return same; }, { intervals: [700] }).toBe(true);
  await openHelp(page);
  await help(page).locator("#help-search").fill("PDF");
  await expect(help(page).locator(".help-results")).toHaveAttribute("data-query", "PDF");
  await help(page).locator(".help-result").first().click();
  for (const title of titles.slice(0, 4)) await help(page).locator(".help-toc-chapter", { hasText: title }).first().click();
  await help(page).locator('a[data-target]').first().click();
  await page.keyboard.press("Control+Alt+ArrowRight");
  await help(page).getByRole("button", { name: "Hilfe schließen", exact: true }).click();
  await expect(help(page)).toBeHidden();
  await page.waitForTimeout(800);
  expect(await state(page)).toEqual(before);
  await shot(page, "after-close");
});

test("reopening keeps chapter, reading position and search", async ({ page }) => {
  await start(page);
  await openHelp(page);
  await help(page).locator("#help-search").fill("Solo");
  await expect(help(page).locator(".help-results")).toHaveAttribute("data-query", "Solo");
  await help(page).locator(".help-result", { hasText: "Beispiele für Solo und Mute" }).first().click();
  const article = help(page).locator(".help-article");
  await article.evaluate((el) => { el.scrollTop += 120; });
  const position = await article.evaluate((el) => el.scrollTop);
  await page.keyboard.press("Escape");
  await openHelp(page);
  await expect(help(page).locator(".help-article h3")).toHaveText("Ansicht und Orientierung");
  expect(await article.evaluate((el) => el.scrollTop)).toBe(position);
  await expect(help(page).locator("#help-search")).toHaveValue("Solo");
  await expect(help(page).locator(".help-result").first()).toBeVisible();
});

test("help text is larger by default, adjustable, and the window can be maximized and put back", async ({ page }) => {
  await start(page);
  await openHelp(page);
  const panel = help(page);
  const fontSize = () => panel.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const scriptFont = () => page.evaluate(() => getComputedStyle(document.body).fontSize);
  const outside = await scriptFont();
  expect(await fontSize()).toBeCloseTo(16.8, 1);
  const docked = (await panel.boundingBox())!;
  expect(docked.width).toBeCloseTo(864, 0);
  await panel.getByRole("button", { name: "Hilfetext größer", exact: true }).click();
  expect(await fontSize()).toBeCloseTo(18.48, 1);
  expect((await panel.boundingBox())!.width).toBeCloseTo(docked.width, 0);
  for (let i = 0; i < 2; i++) await panel.getByRole("button", { name: "Hilfetext kleiner", exact: true }).click();
  expect(await fontSize()).toBeCloseTo(15.12, 1);
  expect(await scriptFont()).toBe(outside);

  // Reading position survives both directions.
  await panel.locator(".help-toc-chapter", { hasText: "Speichern, Sicherungen und Gerätewechsel" }).click();
  await panel.locator(".help-toc-section").nth(2).click();
  const heading = panel.locator(".help-article h4").nth(2);
  const visibleInArticle = async () => {
    const h = (await heading.boundingBox())!, a = (await panel.locator(".help-article").boundingBox())!;
    return h.y >= a.y - 8 && h.y < a.y + a.height;
  };
  // The full suite and the dedicated help suite use different real viewports.
  const viewport = await page.evaluate(() => [innerWidth, innerHeight]);
  await panel.getByRole("button", { name: "Maximieren", exact: true }).click();
  const full = (await panel.boundingBox())!;
  expect([full.x, full.y, full.width, full.height]).toEqual([0, 0, ...viewport]);
  expect(await visibleInArticle()).toBe(true);
  await shot(page, "maximized");
  await panel.getByRole("button", { name: "Minimieren", exact: true }).click();
  expect((await panel.boundingBox())!.width).toBeCloseTo(docked.width, 0);
  expect(await visibleInArticle()).toBe(true);
  await shot(page, "docked");

  // The chosen size stays on this device; the limits disable the buttons.
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await openHelp(page);
  expect(await fontSize()).toBeCloseTo(15.12, 1);
  const smaller = panel.getByRole("button", { name: "Hilfetext kleiner", exact: true });
  while (await smaller.isEnabled()) await smaller.click();
  await expect(panel).toHaveAttribute("data-text-size", "70");
  const larger = panel.getByRole("button", { name: "Hilfetext größer", exact: true });
  while (await larger.isEnabled()) await larger.click();
  await expect(panel).toHaveAttribute("data-text-size", "200");
  await shot(page, "largest");
});

test("all menu paths named in the help exist in the program", async ({ page }) => {
  await start(page);
  await page.locator("#quick-new").click();
  await expect(page.locator("#paper .tiptap")).toBeVisible();
  type Entry = { name: string; children: Entry[] };
  const tree: Entry[] = await page.evaluate(() => {
    const clean = (text: string) => text.replace(/\s+/g, " ").trim().replace(/ · .*$/, "");
    const own = (el: Element) => clean([...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join(" "));
    const walk = (container: Element): { name: string; children: unknown[] }[] => {
      const out: { name: string; children: unknown[] }[] = [];
      for (const child of container.children) {
        if (child.matches("button")) out.push({ name: clean(child.textContent ?? ""), children: [] });
        else if (child.matches("details")) out.push({ name: clean(child.querySelector(":scope > summary")!.textContent ?? ""), children: walk(child.querySelector(":scope > div") ?? child) });
        else if (child.matches("label")) out.push({ name: own(child), children: [...child.querySelectorAll("option")].map((o) => ({ name: clean(o.textContent ?? ""), children: [] })) });
        else out.push(...walk(child));
      }
      return out;
    };
    return [...document.querySelectorAll("header nav > details")].map((d) => ({
      name: clean(d.querySelector(":scope > summary")!.textContent ?? ""),
      children: walk(d.querySelector(":scope > .menu-items")!),
    })) as never;
  });
  const paths = new Set<string>();
  for (const source of sources)
    for (const match of source.matchAll(/\*\*((?:Datei|Bearbeiten|Ansicht|Werkzeuge|Hilfe) → [^*]+)\*\*/g)) paths.add(match[1].trim());
  expect(paths.size).toBeGreaterThan(30);
  const missing: string[] = [];
  for (const path of paths) {
    let level = tree;
    for (const part of path.split(" → ")) {
      const hit = level.find((entry) => entry.name === part);
      if (!hit) { missing.push(path); break; }
      level = hit.children;
    }
  }
  expect(missing).toEqual([]);
  // Areas and tabs named in the help.
  for (const name of ["Skript", "Story Forge", "Rollen & Besetzung", "Castingtexte", "Unterlagen & Berichte"])
    await expect(page.locator("#workshop-nav, .workshop-nav, aside, nav").getByRole("button", { name, exact: true }).first()).toBeAttached();
  await expect(page.locator(".side-tabs > button")).toHaveText(["Szenen", "Ideenpool", "Rollen"]);
});

test("spelling help and Story Forge help stay available", async ({ page }) => {
  await start(page);
  await page.locator("#quick-new").click();
  await menu(page, "Bearbeiten");
  await page.locator("#spelling-settings-open").click();
  const settings = page.locator("#spelling-settings");
  await expect(settings.locator("#spelling-help summary")).toHaveText("Hilfe und Tastenkürzel");
  await page.keyboard.press("Escape");
  await expect(settings).toHaveCount(0);
});

test("narrow window and touch: full width, contents on demand, no sideways scrolling", async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 400, height: 820 }, hasTouch: true, baseURL: info.project.use.baseURL, storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.addInitScript(() => { try { localStorage.setItem("stromscript-show-intro", "false"); } catch { /* optional */ } });
  try {
    await start(page);
    const summary = page.locator("header nav > details > summary").filter({ hasText: /^Hilfe$/ });
    await summary.tap();
    await page.locator("#program-help-open").tap();
    await expect(help(page)).toBeVisible();
    const box = (await help(page).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(398);
    await expect(help(page).locator(".help-maximize")).toBeHidden();
    await expect(help(page).getByRole("button", { name: "Hilfe schließen", exact: true })).toBeInViewport({ ratio: 1 });
    await expect(help(page).getByRole("button", { name: "Hilfetext größer", exact: true })).toBeInViewport({ ratio: 1 });
    await expect(help(page).locator(".help-toc")).toBeHidden();
    await help(page).getByRole("button", { name: "Inhalt", exact: true }).tap();
    await expect(help(page).locator(".help-toc")).toBeVisible();
    await help(page).locator(".help-toc-chapter", { hasText: "Speichern, Sicherungen und Gerätewechsel" }).tap();
    await expect(help(page).locator(".help-toc")).toBeHidden();
    await expect(help(page).locator(".help-article h3")).toHaveText("Speichern, Sicherungen und Gerätewechsel");
    const overflow = await help(page).locator(".help-article").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await help(page).locator('a[data-target]').first().tap();
    await shot(page, "narrow");
    await help(page).getByRole("button", { name: "Hilfe schließen", exact: true }).tap();
    await expect(help(page)).toBeHidden();
  } finally {
    await context.close();
  }
});

test("built package: help opens and searches offline after installation", async ({ page, context }) => {
  test.skip(process.env.STROM_HELP_BUILT !== "1", "Requires the built offline package");
  await start(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await openHelp(page);
    await help(page).locator("#help-search").fill("offline");
    await expect(help(page).locator(".help-results")).toHaveAttribute("data-query", "offline");
    await expect(help(page).locator(".help-result-title").first()).toBeVisible();
    await expect(help(page).locator(".help-result-title")).toContainText(["Situation: Offline gearbeitet"]);
  } finally {
    await context.setOffline(false);
  }
});
