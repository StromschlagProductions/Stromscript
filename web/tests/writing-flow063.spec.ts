import { test, expect, type Page } from "@playwright/test";
import { writingFixture } from "./helpers/writing";
import { fakeGoogle, ready, connect } from "./helpers/drive";
async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const r = editor.view.coordsAtPos(editor.state.selection.head),
      v = document.querySelector("main")!.getBoundingClientRect();
    const selection = document.getSelection();
    const domHead = selection?.focusNode
      ? editor.view.posAtDOM(selection.focusNode, selection.focusOffset)
      : -1;
    return {
      domHead,
      from: editor.state.selection.from,
      head: editor.state.selection.head,
      visible: r.top >= v.top && r.bottom <= v.bottom,
      focused: editor.isFocused,
      unchanged: editor.state.doc.eq((window as any).original063),
      expected: editor.state.doc.eq((window as any).expected063),
      sameScenes:
        document.querySelector("#scenes")!.firstChild ===
        (window as any).scenes063,
      prefix: ((window as any).prefixes063 ?? []).findIndex((doc: any) =>
        editor.state.doc.eq(doc),
      ),
    };
  });
}
for (const copies of [7, 12])
  test(`063 ${copies === 7 ? 120 : 200}+ pages: middle and boundary mouse editing, undo, focus and held Drive upload`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: 1600, height: 1000 });
    const google = await fakeGoogle(page);
    await ready(page);
    await page.locator("#file").setInputFiles({
      name: "SYNTHETISCH-LANG.stromscript",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(writingFixture(copies))),
    });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert", {
      timeout: 60000,
    });
    await expect(page.locator("#paper")).toHaveAttribute(
      "data-pagination",
      "ready",
    );
    expect(
      Number(await page.locator("#paper").getAttribute("data-pages")),
    ).toBeGreaterThanOrEqual(copies === 7 ? 120 : 200);

    google.delayStorageLookup(750);
    await connect(page);
    await page.evaluate(async () => {
      const { saveToDrive } = await import(
        "/Stromscript/src/drive-workspace.ts" as string
      );
      await saveToDrive();
    });

    google.holdNextUpload();
    // Start a real save through the production path, hold only the simulated network response.
    await page.locator(".tiptap").press("Control+End");
    await page.keyboard.type("X");
    await page.evaluate(() => {
      void import("/Stromscript/src/drive-workspace.ts" as string).then((m) =>
        m.saveToDrive(),
      );
    });
    await expect.poll(() => google.held, { timeout: 15000 }).toBe(true);
    for (const mode of ["pages", "continuous"]) {
      if ((await page.locator("body").getAttribute("data-view")) !== mode)
        await page.locator("#view-mode").click();
      await expect(page.locator("#paper")).toHaveAttribute(
        "data-pagination",
        "ready",
      );
      const targets = await page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        const rows: { id: string; pos: number }[] = [];
        editor.state.doc.forEach((n: any, pos: number) => {
          if (n.attrs.kind === 3) rows.push({ id: n.attrs.id, pos });
        });
        const breaks = JSON.parse(
          document.querySelector<HTMLElement>("#paper")!.dataset.breaks ?? "[]",
        );
        return [
          ...new Set(
            [0.25, 0.5, 0.75]
              .map((f) => rows[Math.floor(rows.length * f)].id)
              .concat(
                breaks
                  .filter(
                    (_: number, i: number) =>
                      i === Math.floor(breaks.length / 2) ||
                      i === Math.floor(breaks.length * 0.7),
                  )
                  .map(
                    (pos: number) => rows.filter((r) => r.pos < pos).at(-1)!.id,
                  ),
              ),
          ),
        ];
      });

      for (const id of targets) {
        const p = page.locator(`.tiptap p[id="${id}"]`);
        await p.scrollIntoViewIfNeeded();
        const point = await p.evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const v = document.querySelector("main")!.getBoundingClientRect();
          const r = [...range.getClientRects()]
            .filter(
              (r) =>
                r.width > 30 &&
                r.height > 0 &&
                r.height < 40 &&
                r.top > v.top + 8 &&
                r.bottom < v.bottom - 8,
            )
            .at(-1);
          return r
            ? { x: r.left + Math.min(90, r.width / 2), y: r.top + r.height / 2 }
            : null;
        });
        expect(point).not.toBeNull();
        await page.mouse.click(point!.x, point!.y);
        const before = await page.evaluate(async () => {
          const { editor } = await import("/Stromscript/src/main.ts" as string);
          const w = window as any;
          w.original063 = editor.state.doc;
          w.expected063 = editor.state.tr.insertText(" flüssig").doc;
          w.prefixes063 = Array.from({ length: 9 }, (_, i) =>
            i
              ? editor.state.tr.insertText(" flüssig".slice(0, i)).doc
              : editor.state.doc,
          );
          w.scenes063 = document.querySelector("#scenes")!.firstChild;
          return editor.state.selection.from;
        });
        await page.evaluate(() => {
          (window as any).saveDuringTyping063 = false;
          setTimeout(() => {
            void import("/Stromscript/src/workspace.ts" as string).then(
              async (m) => {
                await m.persistWorkspace(false);
                (window as any).saveDuringTyping063 = true;
              },
            );
          }, 180);
        });
        await page.keyboard.type(" flüssig", { delay: 60 });
        await page.waitForTimeout(650);
        expect(await snapshot(page)).toMatchObject({
          from: before + 8,
          head: before + 8,
          visible: true,
          focused: true,
          expected: true,
          sameScenes: true,
        });
        await page.keyboard.press("ArrowLeft");
        // WebKit delivers selectionchange separately from the native arrow
        // default action. Check the real DOM caret as well as PM's observer,
        // and wait for each completed move before sending the reverse key.
        await expect.poll(() => snapshot(page), { timeout: 1000 }).toMatchObject({
          from: before + 7,
          domHead: before + 7,
          expected: true,
          sameScenes: true,
        });
        await page.keyboard.press("ArrowRight");
        const immediate = await snapshot(page);
        if (immediate.from !== before + 8)
          console.info(JSON.stringify({ arrowSelection063: { expected: before + 8, model: immediate.from, dom: immediate.domHead } }));
        expect(immediate.domHead).toBe(before + 8);
        await expect.poll(() => snapshot(page), { timeout: 1000 }).toMatchObject({
          from: before + 8,
          domHead: before + 8,
          expected: true,
          sameScenes: true,
        });
        await page.keyboard.press("Backspace");
        await page.waitForTimeout(550);
        await page.keyboard.press("Control+z");
        expect(await snapshot(page)).toMatchObject({
          expected: true,
          visible: true,
          focused: true,
        });
        // Playwright commits non-US ü through the browser's text/IME path.
        // Its history boundary may differ from ASCII keydown; every undo must
        // remove an exact prefix without touching any surrounding node/mark/ID.
        let prefix = 8,
          undoSteps = 0;
        while (prefix > 0 && undoSteps < 3) {
          await page.keyboard.press("Control+z");
          await page.waitForTimeout(200);
          const state = await snapshot(page);
          expect(state.prefix).toBeGreaterThanOrEqual(0);
          expect(state.prefix).toBeLessThan(prefix);
          expect(state).toMatchObject({
            from: before + state.prefix,
            visible: true,
            focused: true,
          });
          prefix = state.prefix;
          undoSteps++;
        }
        expect(await snapshot(page)).toMatchObject({
          unchanged: true,
          from: before,
        });
        for (let i = 0; i < undoSteps; i++)
          await page.keyboard.press("Control+Shift+z");
        expect(await snapshot(page)).toMatchObject({
          expected: true,
          from: before + 8,
        });
        for (let i = 0; i < undoSteps; i++)
          await page.keyboard.press("Control+z");
        expect(await snapshot(page)).toMatchObject({
          unchanged: true,
          visible: true,
        });
      }
    }
    google.releaseUpload();
    await expect.poll(() => google.held).toBe(false);
    await page.evaluate(async () => {
      const { saveToDrive } = await import(
        "/Stromscript/src/drive-workspace.ts" as string
      );
      await saveToDrive();
    });
    const saved = await page.evaluate(async () => {
      const { activeEntry, capture } = await import(
        "/Stromscript/src/workspace.ts" as string
      );
      capture();
      const e = activeEntry();
      return {
        id: e.document.documentId,
        doc: e.document,
        pending: e.drive?.pending,
      };
    });
    expect(saved.pending).toBeUndefined();
    expect(saved.doc.sourceImport!.xml.length).toBeGreaterThan(1024 * 1024);
    const current = [...google.files.values()].filter(
      (f) => f.meta.appProperties?.ssRole === "current",
    );
    expect(current).toHaveLength(1);
    expect(current[0].revision).toEqual(saved.doc);
    await page.reload();
    await expect(page.locator("#status")).toHaveText("Lokal bereit");
    expect(
      await page.evaluate(async () => {
        const { activeEntry } = await import(
          "/Stromscript/src/workspace.ts" as string
        );
        return activeEntry().document;
      }),
    ).toEqual(saved.doc);
  });
