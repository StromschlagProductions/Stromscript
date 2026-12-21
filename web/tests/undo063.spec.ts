import { selectLayoutProfile } from "./helpers/menus";
import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";

for (const profile of ["classic", "compact"])
  test(`063 slow real typing: every undo/redo preserves exact prefixes, marks and IDs (${profile})`, async ({
    page,
  }) => {
    test.setTimeout(45000);
    await ready(page);
    await selectLayoutProfile(page, profile);
    await page.locator(".tiptap").press("Control+End");
    // Seed a paragraph through real typing, then separate its history from the
    // measured word. 650ms keys exceed ProseMirror's normal grouping delay.
    await page.keyboard.press("Control+8");
    await page.keyboard.type("SYNTHETISCHER PRUEFTEXT");
    await page.waitForTimeout(650);
    await page.keyboard.press("Control+b");
    await page.keyboard.press("Control+i");
    const start = await page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const w = window as any;
      w.slowOriginal063 = editor.state.doc;
      w.slowPrefixes063 = Array.from({ length: 9 }, (_, i) =>
        i
          ? editor.state.tr.insertText(" messbar".slice(0, i)).doc
          : editor.state.doc,
      );
      return editor.state.selection.from;
    });
    await page.keyboard.type(" messbar", { delay: 650 });
    const prefix = () =>
      page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        return {
          index: (window as any).slowPrefixes063.findIndex((doc: any) =>
            doc.eq(editor.state.doc),
          ),
          from: editor.state.selection.from,
        };
      });
    expect(await prefix()).toEqual({ index: 8, from: start + 8 });
    let remaining = 8;
    const path = [remaining];
    while (remaining > 0) {
      await page.keyboard.press("Control+z");
      const next = await prefix();
      expect(next.index).toBeGreaterThanOrEqual(0);
      expect(next.index).toBeLessThan(remaining);
      expect(next.from).toBe(start + next.index);
      remaining = next.index;
      path.push(remaining);
    }
    // This deliberately reproduces the failure of the old four-step guard.
    expect(path.length - 1).toBeGreaterThan(4);
    console.info(
      JSON.stringify({
        slowUndoGroups063: path.length - 1,
        profile,
        exactPrefixes: path,
      }),
    );
    for (const index of path.slice(0, -1).reverse()) {
      await page.keyboard.press("Control+Shift+z");
      expect(await prefix()).toEqual({ index, from: start + index });
    }
    // No original paragraph, mark, identity or surrounding character may differ.
    expect(await prefix()).toEqual({ index: 8, from: start + 8 });
    for (const index of path.slice(1)) {
      await page.keyboard.press("Control+z");
      expect(await prefix()).toEqual({ index, from: start + index });
    }
    expect(
      await page.evaluate(async () => {
        const { editor } = await import("/Stromscript/src/main.ts" as string);
        return editor.state.doc.eq((window as any).slowOriginal063);
      }),
    ).toBe(true);
  });
