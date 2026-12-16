import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";

test("cold single-paragraph measurement yields and discards results after document activation changes", async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    const m = await import("/Stromscript/src/model.ts" as string);
    const original = Range.prototype.getBoundingClientRect;
    let queries = 0;
    Range.prototype.getBoundingClientRect = function() {
      const bounds = original.call(this);
      const node = this.commonAncestorContainer;
      const parent = node instanceof Element ? node : node.parentElement;
      if (parent?.closest(".script-measure") && ++queries === 100) {
        Range.prototype.getBoundingClientRect = original;
        // Request a real activation only after the cold paragraph has begun
        // measurement. The request must run while that job is still pending.
        setTimeout(() => {
          (window as any).interruptedPagination = document.querySelector<HTMLElement>("#paper")?.dataset.pagination;
          w.addDocument({ format: "stromscript", version: 1,
            blocks: [{ id: m.newId(), kind: 1, runs: [["NEUES SYNTHETISCHES DOKUMENT", false, false]] }] }, "NEU");
        }, 0);
      }
      return bounds;
    };
    w.addDocument({ format: "stromscript", version: 1,
      blocks: [{ id: m.newId(), kind: 3, runs: [["KALTER ABSATZ " + "Synthetische Messzeile. ".repeat(15000), false, false]] }] }, "KALT");
  });
  await expect(page.getByRole("tab", { name: /NEU/, selected: true })).toBeVisible();
  await expect(page.locator("#paper")).toHaveAttribute("data-pagination", "ready");
  expect(await page.evaluate(() => (window as any).interruptedPagination)).toBe("pending");
  await expect(page.locator(".tiptap")).toHaveText("NEUES SYNTHETISCHES DOKUMENT");
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "1");
  await page.locator(".tiptap").press("End");
  await page.keyboard.type(" WEITER");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#paper")).toHaveAttribute("data-pages", "1");
  await expect(page.locator(".tiptap")).toHaveText("NEUES SYNTHETISCHES DOKUMENT WEITER");
  expect(errors).toEqual([]);
});
