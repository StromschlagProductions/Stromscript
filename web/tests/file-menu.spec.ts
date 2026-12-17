import { test, expect } from "./helpers/platform-test";
import { openFileSubmenu } from "./helpers/menus";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

async function start(page: Page) {
  await page.addInitScript(() => localStorage.setItem("stromscript-workshop-open", "true"));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.locator("#file").setInputFiles({ name: "MENÜPROBE.stromscript", mimeType: "application/json", buffer: readFileSync("../shared/fixtures/studio-v1.json") });
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.locator("#profile").selectOption("classic"); await page.locator("#zoom").selectOption("150");
  await page.locator(".tiptap").press("Control+Home");
  await expect(page.locator("body")).not.toHaveClass(/workshop-moving/);
  await page.evaluate(() => document.fonts.ready);
}
const snapshot = (page: Page) => page.locator(".tiptap").evaluate(el => {
  const editor = (el as any).editor;
  return { document: editor.getJSON(), selection: editor.state.selection.toJSON() };
});

test("one export path keeps actual PDF/Fountain commands, project identity and cursor", async ({ page, nativeApp }, info) => {
  await start(page); const before = await snapshot(page);
  const file = page.locator("nav > details").first();
  await page.getByText("Datei", { exact: true }).click();
  await expect(file.locator("#menu-pdf")).toHaveCount(1);
  await expect(file.locator("#fountain-export")).toHaveCount(1);
  await expect(file.locator(":scope > .menu-items > #menu-pdf, :scope > .menu-items > #fountain-export")).toHaveCount(0);
  await expect(file.locator("#file-export-menu button")).toHaveCount(2);
  for (const [command, extension] of [["menu-pdf", "pdf"], ["fountain-export", "fountain"]]) {
    await openFileSubmenu(page, "Exportieren");
    // A real click following hover must keep the menu open (also touch activation).
    await page.locator("#file-export-menu > summary").click();
    await expect(page.locator("#file-export-menu > .submenu-items")).toBeVisible();
    let bytes: Buffer;
    if (nativeApp) {
      const target = info.outputPath(`MENÜPROBE.${extension}`); nativeApp.dialogs([target]);
      await page.locator("#" + command).click();
      await expect.poll(() => { try { return readFileSync(target).length; } catch { return 0; } }).toBeGreaterThan(20);
      bytes = readFileSync(target);
    } else {
      const download = page.waitForEvent("download"); await page.locator("#" + command).click();
      const result = await download; expect(result.suggestedFilename()).toBe(`MENÜPROBE.${extension}`);
      const chunks: Buffer[] = []; for await (const chunk of (await result.createReadStream())!) chunks.push(chunk);
      bytes = Buffer.concat(chunks);
    }
    if (extension === "pdf") expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    else expect(bytes.toString()).toContain("LEUCHTTURM");
    await expect(page.locator("nav details[open]")).toHaveCount(0);
    expect(await snapshot(page)).toEqual(before);
  }
});

test("grouped file menu and submenus stay reachable by pointer and keyboard at narrow widths and UI scales", async ({ page, nativeApp }, info) => {
  await start(page); const before = await snapshot(page);
  const platform = nativeApp ? "Windows" : info.project.name;
  const shot = async (label: string) => {
    if (!process.env.STROM_MENU_SHOTS) return;
    // Let the existing sidebar/viewport transition finish before a design proof.
    await page.waitForTimeout(700);
    mkdirSync(process.env.STROM_MENU_SHOTS, { recursive: true });
    await page.screenshot({ path: join(process.env.STROM_MENU_SHOTS, `${label}-${platform}.png`) });
  };
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.getByText("Datei", { exact: true }).click(); await shot("Datei");
  for (const title of ["Exportieren", "Google Drive"] as const) {
    await openFileSubmenu(page, title); await shot(title);
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
  }
  for (const [width, height] of [[900, 700], [420, 650]]) for (const scale of [100, 150, 200]) {
    await page.setViewportSize({ width, height });
    await page.getByText("Ansicht", { exact: true }).click(); await page.locator("#ui-scale-settings").click();
    await page.locator("#ui-scale").fill(String(scale)); await page.locator("#ui-scale").press("Tab"); await page.locator("#ui-scale-close").click();
    for (const title of ["Exportieren", "Google Drive"] as const) {
      await openFileSubmenu(page, title);
      const owner = page.locator(title === "Exportieren" ? "#file-export-menu" : "#file-drive-menu");
      const panel = owner.locator(":scope > .submenu-items"), bounds = (await panel.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(7); expect(bounds.y).toBeGreaterThanOrEqual(7);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width - 7); expect(bounds.y + bounds.height).toBeLessThanOrEqual(height - 7);
      expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await page.keyboard.press("Home"); await expect(panel.locator("button").first()).toBeFocused();
      await page.keyboard.press("End"); await expect(panel.locator("button").last()).toBeFocused();
      await page.keyboard.press("Escape"); await expect(owner.locator(":scope > summary")).toBeFocused();
      await expect(panel).not.toBeVisible(); await page.keyboard.press("Escape");
    }
    await page.getByText("Datei", { exact: true }).click();
    if (width === 420 && scale === 100) await shot("Datei-schmal");
    await page.mouse.click(width - 8, height - 8);
    await expect(page.locator("nav details[open]")).toHaveCount(0);
  }
  expect(await snapshot(page)).toEqual(before);
});
