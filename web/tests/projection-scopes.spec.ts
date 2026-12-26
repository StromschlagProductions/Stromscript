import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";
import { writingFixture } from "./helpers/writing";

test("cursor movement preserves script, page labels and DOM; crossing a scene updates navigation immediately", async ({ page }) => {
  await ready(page);
  await page.locator("#file").setInputFiles({ name: "NAVIGATION.stromscript", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(writingFixture(2))) });
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  // Both states may still describe the document before the import. Measure the
  // cursor alone: first let the imported script finish its own projection.
  await expect(page.locator("#document-tabs [aria-selected=true]")).toContainText("NAVIGATION");
  await page.evaluate(() => new Promise<void>(done => {
    let quiet = setTimeout(finish, 700);
    function again() { clearTimeout(quiet); quiet = setTimeout(finish, 700); }
    function finish() { window.removeEventListener("strom-statistics", again); done(); }
    window.addEventListener("strom-statistics", again);
  }));
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { scriptIndex } = await import("/Stromscript/src/script-index.ts" as string);
    const block = scriptIndex(editor.state.doc).blocks.find((b: any) => b.node.attrs.kind === 3)!;
    editor.commands.setTextSelection(block.pos + 10); editor.commands.focus();
    (window as any).beforeProjection = JSON.stringify(editor.getJSON());
    (window as any).projectionMutations = 0;
    (window as any).projectionStatistics = 0;
    const observer = new MutationObserver(records => { (window as any).projectionMutations += records.length; });
    for (const selector of ["#scenes", "#hint", "#suggestions", "#quick-bold", "#quick-align-default"])
      observer.observe(document.querySelector(selector)!, { attributes: true, childList: true, characterData: true, subtree: true });
    window.addEventListener("strom-statistics", () => { (window as any).projectionStatistics++; });
    (window as any).stopProjectionProbe = () => observer.disconnect();
  });
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  const result = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    (window as any).stopProjectionProbe();
    return { mutations: (window as any).projectionMutations, statistics: (window as any).projectionStatistics,
      unchanged: (window as any).beforeProjection === JSON.stringify(editor.getJSON()) };
  });
  expect(result).toEqual({ mutations: 0, statistics: 0, unchanged: true });
  await page.locator("#scenes button").nth(1).click();
  await expect(page.locator('#scenes button[aria-current="true"]')).toHaveCount(1);
  await expect(page.locator("#scenes button").nth(1)).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".tiptap")).toBeFocused();
  const current = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    return { kind: editor.state.selection.$from.parent.attrs.kind, offset: editor.state.selection.$from.parentOffset };
  });
  expect(current).toEqual({ kind: 0, offset: 0 });
});

test("project metadata does not rebuild text analysis; undo still restores the original metadata", async ({ page }) => {
  await ready(page);
  const result = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { scriptIndex } = await import("/Stromscript/src/script-index.ts" as string);
    const before = editor.state.doc;
    const analysis = scriptIndex(before);
    editor.view.dispatch(editor.state.tr.setDocAttribute("native", { ...before.attrs.native,
      project: { ...before.attrs.native.project, description: "SYNTHETISCHE METADATEN" } }));
    const current = editor.state.doc;
    const reused = analysis === scriptIndex(current);
    editor.commands.undo();
    return { reused, textUntouched: before.content.eq(current.content), undoExact: before.eq(editor.state.doc) };
  });
  expect(result).toEqual({ reused: true, textUntouched: true, undoExact: true });
});
