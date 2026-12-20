import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-042.json", "utf8"),
);
async function stateProbe(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const state = editor.state.plugins.find((plugin: any) => plugin.key.startsWith("editablePages$"))?.getState(editor.state);
    const select = document.querySelector<HTMLElement>("#take-position"), box = select?.getBoundingClientRect();
    return { at: performance.now(), visibility: document.visibilityState, geometry: state?.owner.geometry,
      events: (window as any).paginationProbeEvents, fonts: [...document.fonts].map(face => [face.family, face.weight, face.style, face.status]),
      paper: document.querySelector("#paper")?.getAttribute("data-pagination"),
      status: document.querySelector("#status")?.textContent, paragraphs: document.querySelectorAll(".tiptap p").length,
      selection: select && { value: (select as HTMLSelectElement).value, display: getComputedStyle(select).display,
        visibility: getComputedStyle(select).visibility, disabled: (select as HTMLSelectElement).disabled,
        rect: box && { x: box.x, y: box.y, width: box.width, height: box.height } },
      menus: [...document.querySelectorAll("nav details")].map(menu => ({ title: menu.querySelector("summary")?.textContent, open: (menu as HTMLDetailsElement).open })),
      popovers: [...document.querySelectorAll(":popover-open")].map(panel => ({ text: panel.textContent?.slice(0, 100), rect: panel.getBoundingClientRect().toJSON() })),
      active: document.activeElement?.outerHTML.slice(0, 250) };
  });
}
test.afterEach(async ({ page }, info) => {
  if (info.status !== info.expectedStatus) {
    const evidence = await stateProbe(page).catch(error => ({ unavailable: String(error) }));
    console.log("PAGINATION05_FAILURE_STATE", JSON.stringify(evidence));
    await info.attach("pagination-failure-state", { body: JSON.stringify(evidence), contentType: "application/json" });
  }
});
async function takeGeometry(page: Page) {
  return page.locator(".tiptap p[data-take]").evaluateAll((paragraphs) =>
    paragraphs.map((p) => {
      const zoom =
        Number(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--view-zoom",
          ),
        ) || 1;
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let t: Node | null;
      let textRect: DOMRect | null = null;
      while ((t = walker.nextNode())) {
        if (!t.textContent?.trim() || t.parentElement?.closest(".page-break"))
          continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        textRect = range.getClientRects()[0];
        if (textRect) break;
      }
      const before = getComputedStyle(p, "::before"),
        after = getComputedStyle(p, "::after");
      return {
        take: p.getAttribute("data-take"),
        pageBreak:
          !!p.querySelector(".page-break") ||
          !!p.previousElementSibling?.classList.contains("page-break"),
        textTop: ((textRect?.top ?? 0) - p.getBoundingClientRect().top) / zoom,
        leftTop: parseFloat(before.top),
        rightTop: parseFloat(after.top),
        left: before.content,
        right: after.content,
        leftDisplay: before.display,
        rightDisplay: after.display,
      };
    }),
  );
}
async function check(page: Page) {
  // A large import may still own the asynchronous pagination job. Assert its
  // published geometry, rather than inspecting the empty pending decoration set.
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", {timeout:60000});
  await expect
    .poll(
      async () => (await takeGeometry(page)).filter((r) => r.pageBreak).length,
    )
    .toBeGreaterThan(10);
  const rows = await takeGeometry(page);
  const firstOnPage = rows.filter((r) => r.pageBreak);
  for (const row of firstOnPage) {
    expect(
      Math.abs(row.leftTop - row.textTop),
      `Linke Nummer ${row.take} am Seitenbeginn`,
    ).toBeLessThan(3);
    expect(
      Math.abs(row.rightTop - row.textTop),
      `Rechte Nummer ${row.take} am Seitenbeginn`,
    ).toBeLessThan(3);
    expect(row.left).toBe(`"${row.take}"`);
    expect(row.right).toBe(`"${row.take}"`);
  }
  expect(rows).toHaveLength(800);
  return firstOnPage;
}
test("Alle ersten Takes nach Seitenumbruch behalten linke und rechte Nummer; links allein, Neupagination und Verschieben", async ({
  page,
}) => {
  page.on("pageerror", error => console.log("PAGINATION05_BROWSER_ERROR", error.stack ?? error.message));
  await page.addInitScript(() => {
    const events: any[] = (window as any).paginationProbeEvents = [];
    for (const type of ["strom-layout", "strom-pagination", "strom-layout-failed", "error", "unhandledrejection"])
      window.addEventListener(type, event => { events.push({ type, at: performance.now(), detail: String((event as any).detail ?? (event as any).message ?? (event as any).reason ?? "") }); if (events.length > 50) events.shift(); });
  });
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "Synthetische-Seiten.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.evaluate(() => document.fonts.ready);
  await check(page);
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string), view = editor.view, dispatch = view.dispatch.bind(view);
    view.dispatch = tr => {
      const event: any = { type: "dispatch", at: performance.now(), docChanged: tr.docChanged, steps: tr.steps.map(step => step.constructor.name), meta: Object.keys((tr as any).meta) };
      const events = (window as any).paginationProbeEvents; events.push(event); if (events.length > 50) events.shift();
      try { dispatch(tr); } catch (error) { event.error = String(error); throw error; } finally { event.duration = performance.now() - event.at; }
    };
  });
  console.log("PAGINATION05_BEFORE_MENU", JSON.stringify(await stateProbe(page)));
  await page.getByText("Ansicht", { exact: true }).click();
  console.log("PAGINATION05_AFTER_MENU", JSON.stringify(await stateProbe(page)));
  await page.locator("#take-position").selectOption("left");
  await page.keyboard.press("Escape");
  const left = await check(page);
  for (const r of left) {
    expect(r.leftDisplay).not.toBe("none");
    expect(r.rightDisplay).toBe("none");
  }
  await page.locator("#zoom").selectOption("125");
  await check(page);
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { moveScene } = await import("/Stromscript/src/reorder.ts" as string);
    const scenes = editor
      .getJSON()
      .content.filter((n: any) => n.attrs.kind === 0);
    moveScene(editor, scenes[1].attrs.id, scenes[0].attrs.id);
  });
  await check(page);
});

test("PDF behält auf sämtlichen Seiten alle 800 Take-Paare und bei linksseitiger Ausgabe alle linken Nummern in beiden Profilen", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const results = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const result = [];
    for (const profile of ["classic", "compact"]) {
      const both = await output(doc, profile, undefined, undefined, {
        takePosition: "both",
      });
      const left = await output(doc, profile, undefined, undefined, {
        takePosition: "left",
      });
      const right = both.placements.filter(
        (p: any) => /^\d+$/.test(p.text) && p.x > 500,
      );
      result.push({
        profile,
        pages: both.pageCount,
        right: right.length,
        missingPair: right.filter(
          (r: any) =>
            !both.placements.some(
              (l: any) =>
                l.text === r.text &&
                l.page === r.page &&
                l.y === r.y &&
                l.x < 100,
            ),
        ).length,
        missingLeft: right.filter(
          (r: any) =>
            !left.placements.some(
              (l: any) =>
                l.text === r.text &&
                l.page === r.page &&
                l.y === r.y &&
                l.x < 100,
            ),
        ).length,
        unexpectedRight: left.placements.filter(
          (p: any) => /^\d+$/.test(p.text) && p.x > 500,
        ).length,
        firstOnPages: new Set(right.map((p: any) => p.page)).size,
      });
    }
    return result;
  }, fixture);
  for (const r of results) {
    expect(r.pages).toBeGreaterThan(20);
    expect(r.firstOnPages).toBeGreaterThan(20);
    expect(r.right).toBe(800);
    expect(r.missingPair).toBe(0);
    expect(r.missingLeft).toBe(0);
    expect(r.unexpectedRight).toBe(0);
  }
});
