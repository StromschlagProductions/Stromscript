import { ensureDocument } from "./helpers/document";
import { test, expect } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
const fixture = JSON.parse(
  readFileSync("../shared/fixtures/studio-v1.json", "utf8"),
);
test("Navigator lässt beide Bereiche vollständig kollabieren, bleibt aufziehbar und speichert Split und Anzeige", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator("#file").setInputFiles({
    name: "SYNTHETISCH.stromscript",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  const handle = page.locator("#workspace-separator");
  await expect(handle).toBeVisible();
  await expect(page.locator("footer")).toHaveCount(0);
  const zoom = await page.locator("#zoom").inputValue();
  await handle.focus();
  await page.keyboard.press("End");
  await expect
    .poll(async () => (await page.locator("aside").boundingBox())!.width)
    .toBeGreaterThan(1500);
  expect((await page.locator("main").boundingBox())!.width).toBeLessThan(2);
  await expect(page.locator("#zoom")).toHaveValue(zoom);
  await page.keyboard.press("Home");
  expect((await page.locator("aside").boundingBox())!.width).toBe(0);
  await expect(handle).toBeVisible();
  await expect(page.locator("#workspace-status")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await handle.press("End");
  await handle.press("ArrowRight");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await expect
    .poll(async () => (await page.locator("aside").boundingBox())!.width)
    .toBeGreaterThan(1500);
  await handle.press("Home");
  for (let i = 0; i < 30; i++) await handle.press("ArrowLeft");
  await page.locator(".status-display summary").click();
  await page.getByLabel("Wortanzahl", { exact: true }).check();
  await page.locator(".status-display summary").click();
  await expect(page.locator("#navigator-statistics")).toContainText("Wörter");
  await page.reload();
  await expect(page.locator("#navigator-statistics")).toContainText("Wörter");
  await expect(page.locator(".toolbar-group")).toHaveCount(5);
  const ids = await page
    .locator(".toolbar-commands button")
    .evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(ids.indexOf("pdf")).toBeLessThan(ids.indexOf("quick-bold"));
  mkdirSync("test-results/workspace05", { recursive: true });
  await page.screenshot({ path: "test-results/workspace05/workspace.png" });
});
test("Absatzausrichtung verändert nur Ausrichtung innerhalb Profilrändern, bleibt rückgängig und als Projekt/PDF erhalten", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  await page.locator(".tiptap").click();
  await page.keyboard.type("SYNTHETISCHE SZENE");
  await page.locator("#quick-align-center").click();
  await expect(page.locator(".tiptap p").first()).toHaveCSS(
    "text-align",
    "center",
  );
  const state = () =>
    page.evaluate(async () => {
      const { editor } = await import("/Stromscript/src/main.ts" as string);
      const { fromEditor } = await import(
        "/Stromscript/src/model.ts" as string
      );
      return fromEditor(editor.getJSON());
    });
  expect((await state()).blocks[0].alignment).toBe("center");
  await page.locator("#quick-undo").click();
  expect((await state()).blocks[0].alignment).toBeUndefined();
  await page.locator("#quick-redo").click();
  expect((await state()).blocks[0].alignment).toBe("center");
  const positions = await page.evaluate(async () => {
    const { editor } = await import("/Stromscript/src/main.ts" as string);
    const { fromEditor } = await import("/Stromscript/src/model.ts" as string);
    const { output } = await import("/Stromscript/src/output.ts" as string);
    const doc = fromEditor(editor.getJSON());
    const centered = await output(doc, "classic");
    delete doc.blocks[0].alignment;
    const left = await output(doc, "classic");
    return {
      center: centered.placements.find((p: any) => p.text === "SYNTHETISCHE")
        ?.x,
      left: left.placements.find((p: any) => p.text === "SYNTHETISCHE")?.x,
    };
  });
  expect(positions.center).toBeGreaterThan(positions.left!);
  await page.locator("#quick-align-default").click();
  expect((await state()).blocks[0].alignment).toBeUndefined();
});

test("Schmale Fenster behalten alle Werkzeuge; Navigator folgt echten Mausbewegungen ohne Maximalbreite", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await ensureDocument(page);
  const handle = page.locator("#workspace-separator");
  let rect = (await handle.boundingBox())!;
  await page.mouse.move(rect.x + 3, rect.y + 100);
  await page.mouse.down();
  await page.mouse.move(100, 300, { steps: 10 });
  await page.mouse.up();
  expect((await page.locator("aside").boundingBox())!.width).toBeGreaterThan(
    700,
  );
  rect = (await handle.boundingBox())!;
  await page.mouse.move(rect.x + 3, rect.y + 100);
  await page.mouse.down();
  await page.mouse.move(899, 300, { steps: 10 });
  await page.mouse.up();
  expect((await page.locator("aside").boundingBox())!.width).toBeLessThan(3);
  await expect(handle).toBeVisible();
  await page.locator("#toolbar-more").click();
  const menu = page.getByRole("dialog", { name: "Alle Werkzeuge" });
  await expect(menu).toBeVisible();
  await menu
    .getByLabel("Layoutprofil", { exact: true })
    .selectOption("compact");
  await expect(page.locator("body")).toHaveAttribute("data-profile", "compact");
  await menu.getByLabel("Skriptzoom", { exact: true }).selectOption("125");
  await expect(page.locator("#zoom")).toHaveValue("125");
  const downloaded = page.waitForEvent("download");
  await menu
    .getByRole("button", { name: "PDF exportieren", exact: true })
    .click();
  expect((await downloaded).suggestedFilename()).toMatch(/\.pdf$/);
  await expect(menu).toHaveCount(0);
  await page.locator("#toolbar-more").click();
  await page
    .getByRole("dialog", { name: "Alle Werkzeuge" })
    .getByRole("button", { name: "Rollen & Casting", exact: true })
    .click();
  await expect(page.locator(".management-dialog")).toBeVisible();
});
