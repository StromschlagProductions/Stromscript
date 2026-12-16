import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";
import { writingFixture } from "./helpers/writing";

test("reactivation restores complete page geometry synchronously without remeasuring a warm document", async ({ page }) => {
  test.setTimeout(120000);
  await ready(page);
  for (const [name, size] of [["KURZ", 0], ["LANG", 12]] as const) {
    await page.locator("#file").setInputFiles({ name: name + ".stromscript", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(writingFixture(size))) });
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert", { timeout: 60000 });
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready", { timeout: 60000 });
  }
  await page.evaluate(() => document.fonts.ready);
  // Revisit each once after all used fonts have loaded. This is a separate warm
  // cache test; the first-activation sharpness protocol never does this setup.
  for (const name of ["KURZ", "LANG"]) {
    await page.getByRole("tab", { name: new RegExp(`^${name}(?: •)?$`) }).click();
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  }
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const before = w.activeEntry().id;
    const count = () => ({ pages: Number(document.querySelector<HTMLElement>("#paper")!.dataset.pages),
      surfaces: document.querySelectorAll(".page-surface").length,
      frame: document.querySelector<HTMLElement>("#script-frame")!.style.height,
      pending: document.querySelector<HTMLElement>("#paper")!.dataset.pagination });
    const geometry = () => {
      const state = (w as any).activeEntry();
      const paper = document.querySelector<HTMLElement>("#paper")!;
      const root = getComputedStyle(document.documentElement);
      return { id: state.id, profile: document.body.dataset.profile, cast: document.body.dataset.cast,
        stored: editor.state.plugins.find((plugin: any) => plugin.key.startsWith("editablePages"))?.getState(editor.state)?.presentation?.geometry,
        width: document.querySelector(".tiptap")!.getBoundingClientRect().width / Number(root.getPropertyValue("--view-zoom")),
        logicalWidth: getComputedStyle(document.querySelector(".tiptap")!).width,
        heading: root.getPropertyValue("--heading-font"), hybrid: root.getPropertyValue("--hybrid-font"),
        fonts: [...document.fonts].map(face => [face.family, face.weight, face.style, face.status]), pagination: paper.dataset.pagination };
    };
    const original = Range.prototype.getClientRects;
    let measurements = 0;
    const measuredParagraphs = new Set<Node>();
    Range.prototype.getClientRects = function() {
      const node = this.commonAncestorContainer;
      const parent = node instanceof Element ? node : node.parentElement;
      if (parent?.closest(".script-measure")) {
        measurements++;
        if (parent.closest("p")) measuredParagraphs.add(parent.closest("p")!);
      }
      return original.call(this);
    };
    (window as any).warmMeasurements = () => ({ calls: measurements, paragraphs: measuredParagraphs.size });
    (window as any).restoreWarmProbe = () => { Range.prototype.getClientRects = original; };
    const long = count();
    const longGeometry = geometry();
    w.activate(Object.values<any>(w.workspace.documents).find(e => e.name === "KURZ").id);
    const smallSync = count();
    const smallGeometry = geometry();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const smallAfterPaint = count();
    w.activate(before);
    const longSync = count();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { long, smallSync, smallAfterPaint, longSync, measurements, longGeometry, smallGeometry };
  });
  expect(result.long.pages).toBeGreaterThan(200);
  expect(result.smallSync.pages).toBeLessThan(3);
  expect(result.smallSync.surfaces).toBe(result.smallSync.pages);
  expect(result.smallSync.pending, JSON.stringify(result)).toBe("ready");
  expect(result.smallAfterPaint).toEqual(result.smallSync);
  expect(result.longSync).toEqual(result.long);
  expect(result.measurements).toBe(0);
  // A warm activation must preserve paragraph metrics, too. Otherwise the
  // first ordinary key after returning secretly remeasures the entire script.
  await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { scriptIndex } = await import("/Stromscript/src/script-index.ts" as string);
    const block = scriptIndex(editor.state.doc).blocks.find((b: any) => b.node.attrs.kind === 3)!;
    editor.commands.setTextSelection(block.pos + 1);
    editor.commands.focus();
  });
  await page.keyboard.type("Z");
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  expect((await page.evaluate(() => (window as any).warmMeasurements())).paragraphs).toBe(1);
  const breaks = await page.locator("#paper").getAttribute("data-breaks");
  for (const mode of ["continuous", "pages"]) {
    await page.locator("#view-mode").click();
    await expect(page.locator("body")).toHaveAttribute("data-view", mode);
    await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
    expect(await page.locator("#paper").getAttribute("data-breaks")).toBe(breaks);
    expect((await page.evaluate(() => (window as any).warmMeasurements())).paragraphs).toBe(1);
  }
  await page.evaluate(() => (window as any).restoreWarmProbe());
});
