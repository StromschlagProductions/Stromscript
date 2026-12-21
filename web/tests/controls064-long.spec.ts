import { selectLayoutProfile } from "./helpers/menus";
import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { writingFixture } from "./helpers/writing";
import { browseToAuthorParagraph } from "./helpers/author-scroll";

test("064 200+ Seiten: 125/150/200, gleiche Rechtecke, echte Maus/Tastatur, stabiler Cursor und exaktes Undo/Redo", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page
    .locator("#file")
    .setInputFiles({
      name: "SYNTHETISCH-LANG.stromscript",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(writingFixture(16))),
    });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
    timeout: 60000,
  });
  for (const profile of ["classic", "compact"]) {
    await selectLayoutProfile(page, profile);
    await expect(page.locator("#paper")).toHaveAttribute(
      "data-pagination",
      "ready",
      { timeout: 60000 },
    );
    const count = Number(
      await page.locator("#paper").getAttribute("data-pages"),
    );
    expect(count).toBeGreaterThanOrEqual(200);
    for (const zoom of [125, 150, 200]) {
      await page.selectOption("#zoom", String(zoom));
      await expect(page.locator("#paper")).toHaveAttribute(
        "data-pagination",
        "ready",
        { timeout: 60000 },
      );
      const surfaces = await page.locator(".page-surface").evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, width: r.width, top: r.top, bottom: r.bottom };
        }),
      );
      expect(surfaces).toHaveLength(count);
      for (const [i, s] of surfaces.entries()) {
        expect(s.x).toBeCloseTo(surfaces[0].x, 0);
        expect(s.width).toBeCloseTo((((210 * 96) / 25.4) * zoom) / 100, 0);
        expect(s.bottom - s.top).toBeCloseTo(
          (((297 * 96) / 25.4) * zoom) / 100,
          0,
        );
        if (i)
          expect(s.top - surfaces[i - 1].bottom).toBeCloseTo(
            (22 * zoom) / 100,
            0,
          );
      }
      const id = await page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        const rows: string[] = [];
        editor.state.doc.forEach((n: any) => {
          if (n.attrs.kind === 3) rows.push(n.attrs.id);
        });
        return rows[Math.floor(rows.length / 2)];
      });
      const p = page.locator(`.tiptap p[id="${id}"]`);
      // Real navigation intentionally supersedes B20's zoom lease. A DOM-only
      // scroll is layout work, not an author's navigation gesture.
      const { point } = await browseToAuthorParagraph(page, p);
      expect(point).not.toBeNull();
      await page.mouse.click(point.x, point.y);
      await expect(page.locator('.tiptap')).toBeFocused();
      expect(await page.evaluate(() =>
        (document.querySelector('.tiptap') as any).editor.state.selection.$head.parent.attrs.id,
      )).toBe(id);
      const before = await page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        (window as any).original064 = editor.state.doc;
        (window as any).expected064 = editor.state.tr.insertText(" probe").doc;
        return editor.state.selection.from;
      });
      const state = () =>
        page.evaluate(async () => {
          const { editor } = await import("/Stromscript/src/main.ts" as string);
          const r = editor.view.coordsAtPos(editor.state.selection.head),
            v = document.querySelector("main")!.getBoundingClientRect();
          return {
            from: editor.state.selection.from,
            original: editor.state.doc.eq((window as any).original064),
            expected: editor.state.doc.eq((window as any).expected064),
            visible: r.top >= v.top - 2 && r.bottom <= v.bottom + 2,
            focused: editor.isFocused,
          };
        });
      await page.keyboard.type(" probe", { delay: 80 });
      await expect
        .poll(state)
        .toMatchObject({
          from: before + 6,
          expected: true,
          focused: true,
          visible: true,
        });
      await page.keyboard.press("Control+z");
      await expect
        .poll(state)
        .toMatchObject({
          from: before,
          original: true,
          focused: true,
          visible: true,
        });
      await page.keyboard.press("Control+Shift+z");
      await expect
        .poll(state)
        .toMatchObject({
          from: before + 6,
          expected: true,
          focused: true,
          visible: true,
        });
      await page.keyboard.press("Control+z");
      await expect
        .poll(state)
        .toMatchObject({
          from: before,
          original: true,
          focused: true,
          visible: true,
        });
      await expect(page.locator("#paper")).toHaveAttribute(
        "data-pagination",
        "ready",
        { timeout: 60000 },
      );
      expect(
        Number(await page.locator("#paper").getAttribute("data-pages")),
      ).toBe(count);
    }
  }
});
