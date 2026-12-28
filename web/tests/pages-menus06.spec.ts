import { chooseUiScale } from './helpers/ui-scale';
import { selectLayoutProfile } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
async function ready(page: Page) {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
}
const id = (n: number) =>
  `60000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
function script() {
  let n = 1;
  const blocks: any[] = [];
  blocks.push({
    id: id(n++),
    kind: 0,
    runs: [["INT. SYNTHETISCHER TES RAUM – NACHT", false, false]],
  });
  for (let i = 0; i < 80; i++) {
    blocks.push(
      { id: id(n++), kind: 2, role: id(9999), runs: [["MARA", false, false]] },
      {
        id: id(n++),
        kind: 4,
        runs: [["ruhig und deutlich\u2028ohne reale Inhalte", false, false]],
      },
      {
        id: id(n++),
        kind: 3,
        runs: [
          [
            "Synthetische Dialogzeile ohne reale Inhalte. ".repeat(8),
            false,
            false,
          ],
        ],
      },
    );
  }
  return { format: "stromscript", version: 2, blocks };
}
test("Import-Untermenü bei kleinen Fenstern und UI 100/150/200, ohne horizontalen Scrollbalken und per Tastatur", async ({
  page,
}) => {
  await ready(page);
  for (const [width, height] of [
    [900, 700],
    [420, 650],
  ])
    for (const scale of [100, 150, 200]) {
      await page.setViewportSize({ width, height });
      await chooseUiScale(page, String(scale));
      await page.getByText("Datei", { exact: true }).click();
      const summary = page
        .locator("nav details.submenu > summary")
        .filter({ hasText: "Importieren" });
      await summary.hover();
      const panel = summary.locator("..").locator(":scope > .submenu-items");
      await expect(panel).toBeVisible();
      const box = await panel.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(7);
      expect(box!.y).toBeGreaterThanOrEqual(7);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width - 7);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height - 7);
      expect(
        await panel.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      await expect(
        panel.getByRole("button", { name: /Klartext/ }),
      ).toBeVisible();
      await summary.focus();
      await page.keyboard.press("ArrowRight");
      await expect(panel.getByRole("button").first()).toBeFocused();
      await page.keyboard.press("End");
      await expect(panel.getByRole("button").last()).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(panel).not.toBeVisible();
      await page.keyboard.press("Escape");
    }
  if (process.env.STROM_SHOTS) {
    mkdirSync(process.env.STROM_SHOTS, { recursive: true });
    await page.getByText("Datei", { exact: true }).click();
    await page
      .locator("nav details.submenu > summary")
      .filter({ hasText: "Importieren" })
      .hover();
    await page.screenshot({
      path: process.env.STROM_SHOTS + "/Import-Menue-UI200-Web.png",
    });
  }
});
test("Rolle, Nummer, Spielanweisung und zwei Dialogzeilen bleiben zusammen; Zoom ändert keine Umbrüche", async ({
  page,
}) => {
  await ready(page);
  const doc = script();
  await page.locator("#file").setInputFiles({
    name: "SYNTHETISCHES UMBRUCHPROJEKT.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile);
    await page.evaluate(async () => {
      document.querySelector(".tiptap")!.getBoundingClientRect();
      await document.fonts.ready;
      await new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r())),
      );
    });
    await expect
      .poll(async () =>
        Number(await page.locator("#paper").getAttribute("data-pages")),
      )
      .toBeGreaterThan(5);
    const measure = () =>
      page.locator(".tiptap").evaluate((el) => {
        const paper = document.querySelector("#paper")!.getBoundingClientRect(),
          zoom =
            Number(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--view-zoom",
              ),
            ) || 1;
        const pageOf = (rect: DOMRect) =>
          Math.floor(
            ((rect.top - paper.top) / zoom + 0.1) / ((297 * 96) / 25.4 + 22),
          );
        const result: any[] = [];
        for (const role of el.querySelectorAll('p[data-kind="2"]')) {
          const direction = role.nextElementSibling!,
            dialogue = direction.nextElementSibling!;
          const range = document.createRange();
          range.selectNodeContents(dialogue);
          const lines = [...range.getClientRects()].filter((r) => r.width > 0);
          const ys = [
            ...new Map(lines.map((r) => [Math.round(r.top * 10), r])).values(),
          ];
          const first = role.getBoundingClientRect(),
            dir = direction.getBoundingClientRect();
          result.push({
            take: role.getAttribute("data-take"),
            role: pageOf(first),
            direction: pageOf(dir),
            directionEnd: pageOf(
              new DOMRect(dir.left, dir.bottom - 1, dir.width, 1),
            ),
            dialogue: ys.slice(0, 2).map(pageOf),
            inlineBreak: !!direction.querySelector(".page-break"),
          });
        }
        return result;
      });
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination","ready");
    const first = await measure();
    expect(first).toHaveLength(80);
    for (const row of first) {
      expect(row.direction, row.take).toBe(row.role);
      expect(row.directionEnd, row.take).toBe(row.role);
      expect(row.dialogue, row.take).toEqual([row.role, row.role]);
      expect(row.inlineBreak).toBe(false);
    }
    await page.locator("#zoom").selectOption("100");
    await expect.poll(measure).toEqual(first);
    const pdf = await page.evaluate(
      async ({ doc, profile }) => {
        const { output } = await import("/Stromscript/src/output.ts" as string);
        const r = await output(doc, profile, undefined, undefined, {
          cover: false,
        });
        return { count: r.pageCount, placements: r.placements };
      },
      { doc, profile },
    );
    const roles = pdf.placements.filter(
      (p: any) => p.text === "MARA" && p.font === "bold",
    );
    expect(roles).toHaveLength(80);
    for (let i = 1; i <= 80; i++) {
      const role = roles[i - 1];
      const numbers = pdf.placements.filter(
        (p: any) =>
          p.text === String(i) &&
          p.page === role.page &&
          p.y === role.y,
      );
      expect(numbers.length).toBe(profile === "classic" ? 2 : 1);
      // I57: only Classic uses the text edge. Compact keeps its number gutter.
      const mm = 72 / 25.4;
      expect(numbers[0].x).toBeCloseTo((profile === "classic" ? 29.9 : 17.9) * mm, 4);
      if (profile === "classic") expect(numbers[1].x).toBeCloseTo((210 - 29.9 + 3) * mm, 4);
    }
  }
});
test("Gemeinsames 0.6-Projekt mit Szenenumbruch und unbekannten Projektdaten bleibt zwischen Projektionen erhalten", async ({
  page,
}) => {
  const doc = JSON.parse(
    readFileSync("../shared/fixtures/workflow-06.json", "utf8"),
  );
  await ready(page);
  await page.locator("#file").setInputFiles({
    name: "GEMEINSAMES PROJEKT.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "2");
  const result = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string),
      { fromEditor } = await import("/Stromscript/src/model.ts" as string),
      { output } = await import("/Stromscript/src/output.ts" as string);
    const d = fromEditor(editor.getJSON());
    return {
      document: d,
      pages: [
        (await output(d, "classic")).pageCount,
        (await output(d, "compact")).pageCount,
      ],
    };
  });
  expect(result.document.project.futureData06).toEqual({ preserve: true });
  expect(result.document.blocks[4].pageBreakBefore).toBe(true);
  expect(result.pages).toEqual([2, 2]);
});
test("Szenenumbruch zunächst aus, pro Szene und projektweit gespeichert und in PDF wirksam", async ({
  page,
}) => {
  await ready(page);
  const doc = script();
  doc.blocks = doc.blocks.slice(0, 4);
  doc.blocks.push(
    {
      id: id(500),
      kind: 0,
      runs: [["EXT. SYNTHETISCHER HOF – TAG", false, false]],
    },
    { id: id(501), kind: 3, runs: [["Nur synthetischer Text.", false, false]] },
  );
  await page.locator("#file").setInputFiles({
    name: "SZENENUMBRUCH.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(doc)),
  });
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "1");
  await page.locator(".tiptap").press("Control+End");
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#page-settings").click();
  let d = page.getByRole("dialog", { name: "Seitenumbrüche", exact: true });
  await expect(
    d.getByLabel("Jede Szene auf einer neuen Seite beginnen"),
  ).not.toBeChecked();
  await d.getByLabel("Seitenumbruch vor dieser Szene").check();
  await d.getByRole("button", { name: "Übernehmen", exact: true }).click();
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "2");
  const get = () =>
    page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const { fromEditor } = await import(
        "/Stromscript/src/model.ts" as string
      );
      return fromEditor(editor.getJSON());
    });
  let saved = await get();
  expect(saved.blocks[4].pageBreakBefore).toBe(true);
  const pdf = await page.evaluate(async (doc) => {
    const { output } = await import("/Stromscript/src/output.ts" as string);
    return (
      await output(doc, "classic", undefined, undefined, { cover: false })
    ).pageCount;
  }, saved);
  expect(pdf).toBe(2);
  await page.getByText("Ansicht", { exact: true }).click();
  await page.locator("#page-settings").click();
  d = page.getByRole("dialog", { name: "Seitenumbrüche", exact: true });
  await d.getByLabel("Seitenumbruch vor dieser Szene").uncheck();
  await d.getByLabel("Jede Szene auf einer neuen Seite beginnen").check();
  await d.getByRole("button", { name: "Übernehmen", exact: true }).click();
  await expect(d).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "2");
  saved = await get();
  expect(saved.project.layout.sceneStartNewPage).toBe(true);
});
