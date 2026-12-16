import { test, expect } from "@playwright/test";
import { ready } from "./helpers/drive";

test("B11 view icon keeps its width and neighboring controls fixed", async ({ page }) => {
  await ready(page);
  await page.locator(".tiptap").pressSequentially("SYNTHETISCH");
  for (const scale of [100, 150, 200]) {
    await page.evaluate(scale => {
      document.documentElement.style.setProperty("--ui-scale", String(scale / 100));
      window.dispatchEvent(new Event("strom-ui-scale"));
    }, scale);
    const rects = () => page.locator("#view-mode,#profile,#zoom").evaluateAll(nodes => nodes.map(n => {
      const r = n.getBoundingClientRect(); return { id: n.id, x: r.x, y: r.y, width: r.width, height: r.height };
    }));
    // The narrower workspace may need toolbar scrolling. Establish a visible
    // control before measuring icon stability; scrolling is not icon movement.
    await page.locator("#view-mode").scrollIntoViewIfNeeded();
    const before = await rects();
    const pressed = await page.locator("#view-mode").getAttribute("aria-pressed");
    await page.locator("#view-mode").click();
    expect(await rects()).toEqual(before);
    await expect(page.locator("#view-mode")).toHaveAttribute("aria-pressed", pressed === "true" ? "false" : "true");
    await expect(page.locator("#view-mode")).toHaveAttribute("title", /Ansicht|Seitenansicht/);
    await expect(page.locator("#view-mode svg")).toBeVisible();
    await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCH");
  }
});

test("B07 context submenus escape the scrolling parent and support keyboard escape paths", async ({ page }) => {
  await ready(page);
  await page.locator(".tiptap").pressSequentially("SYNTHETISCH");
  for (const scale of [100, 150, 200]) {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.evaluate(scale => {
      document.documentElement.style.setProperty("--ui-scale", String(scale / 100));
      window.dispatchEvent(new Event("strom-ui-scale"));
    }, scale);
    await page.locator(".tiptap").focus();
    await page.keyboard.press("Shift+F10");
    const owner = page.locator(".context-menu details", { hasText: "Skriptformat" });
    await owner.locator("summary").focus();
    await page.keyboard.press("ArrowRight");
    const panel = owner.locator(".submenu-items");
    await expect(panel).toBeVisible();
    expect(await panel.evaluate(el => el.matches(":popover-open"))).toBe(true);
    const geometry = await panel.evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(15, r.height / 2));
      return { inside: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
        hit: !!hit && el.contains(hit) };
    });
    expect(geometry).toEqual({ inside: true, hit: true });
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(owner.locator("summary")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator(".context-menu")).toHaveCount(0);
    await expect(page.locator(".tiptap")).toBeFocused();
  }
});
