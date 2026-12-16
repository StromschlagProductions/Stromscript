import { test, expect } from "@playwright/test";
import { ready, fakeGoogle, connect } from "./helpers/drive";

test("common opener searches and sorts 60 local projects, activates the existing tab and rejects retired rows", async ({ page }) => {
  await ready(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    for (let n = 0; n < 60; n++) w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: m.newId(), kind: 3, runs: [["SYNTHETISCH " + n, false, false]] }] }, "Projekt " + String(n).padStart(3, "0"));
    await w.persistWorkspace(false);
  });
  await page.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
  const d = page.getByRole("dialog", { name: "Öffnen", exact: true });
  await expect(d.getByRole("table", { name: "Projekte" })).toBeVisible();
  await expect(d.locator("tbody tr")).toHaveCount(61);
  expect(await d.locator(".project-picker-list").evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await d.getByLabel("Sortierung").selectOption("recent");
  await d.getByLabel("Projekte suchen").fill("Projekt 007"); await expect(d.locator("tbody tr")).toHaveCount(1);
  await d.getByRole("button", { name: "Projekt 007", exact: true }).evaluate(el => (window as any).retiredProjectRow = el);
  await d.getByRole("button", { name: "Projekt 007", exact: true }).click();
  await expect(d).toHaveCount(0); await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCH 7");
  await page.getByRole("tab", { name: /^Projekt 059/ }).click();
  await page.evaluate(() => (window as any).retiredProjectRow.click());
  await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCH 59");
  await expect(page.getByRole("tab")).toHaveCount(61);
});

test("Drive and local catalogue share bound identity without merging same-name projects", async ({ page }) => {
  await fakeGoogle(page); await ready(page); await connect(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string), drive = await import("/Stromscript/src/drive-workspace.ts" as string);
    const add = () => w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: m.newId(), kind: 3, runs: [["SYNTHETISCH", false, false]] }] }, "GLEICHER NAME");
    add(); await drive.saveToDrive(); add(); await drive.saveToDrive(); add();
  });
  await page.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
  const d = page.getByRole("dialog", { name: "Öffnen", exact: true });
  await expect(d.getByRole("status")).toContainText("Projektliste geladen");
  await d.getByLabel("Projekte suchen").fill("GLEICHER NAME");
  await expect(d.locator("tbody tr")).toHaveCount(3);
  expect(await d.locator("tbody tr").filter({ hasText: "Google Drive" }).count()).toBe(2);
  await d.locator("tbody tr").filter({ hasText: "Google Drive" }).first().getByRole("button").click();
  await expect(d).toHaveCount(0); await expect(page.getByRole("tab")).toHaveCount(4);
});
