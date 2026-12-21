import { writingDevice } from "../writing-device";
import { test, expect, type Page } from "@playwright/test";
import { fakeGoogle, ready, connect, type Stored } from "./helpers/drive";
async function saveNew(page: Page, name: string) {
  await page.locator(".tiptap").press("Control+s");
  const d = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await d.getByLabel("Projektname", { exact: true }).fill(name);
  await expect(d.getByLabel("Geräteabgleich")).toBeChecked();
  await expect(d.getByLabel("Speicherziel")).toHaveCount(0);
  await d.getByRole("button", { name: "Speichern", exact: true }).click();
}

test("ordinary saving and the common opener carry one project between devices without manual upload or takeover", async ({ page, browser }) => {
  test.setTimeout(80000);
  const files = new Map<string, Stored>();
  await fakeGoogle(page, files); await ready(page); await connect(page);
  await page.locator(".tiptap").pressSequentially("ERSTE GEMEINSAME FASSUNG");
  await saveNew(page, "GEMEINSAME PROBE");
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert");
  const original = await page.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).activeEntry().drive.documentId);
  const context = await browser.newContext({storageState:writingDevice, baseURL: "http://127.0.0.1:5173/Stromscript/" });
  try {
    const other = await context.newPage(); await fakeGoogle(other, files); await ready(other); await connect(other);
    await other.locator("#open").evaluate((el: HTMLButtonElement) => el.click());
    const picker = other.getByRole("dialog", { name: "Öffnen", exact: true });
    await picker.getByRole("button", { name: "GEMEINSAME PROBE", exact: true }).click();
    await expect(picker).toHaveCount(0);
    await expect(other.locator(".tiptap")).toHaveText("ERSTE GEMEINSAME FASSUNG");
    await other.locator(".tiptap").press("Control+End"); await other.keyboard.type(" ZWEITES GERAET");
    await other.keyboard.press("Control+s"); await expect(other.locator("#sync-status")).toContainText("Auf Drive gespeichert");
    await page.bringToFront();
    await expect(page.locator(".tiptap")).toContainText("ZWEITES GERAET", { timeout: 40000 });
    const identity = await other.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).activeEntry().drive.documentId);
    expect(identity).toBe(original);
    expect([...files.values()].filter(f => f.meta.appProperties?.ssRole === "current")).toHaveLength(1);
  } finally { await context.close(); }
});

test("first offline shared save survives reload, resumes after reconnect and never uploads unrelated older projects", async ({ page, context }) => {
  const google = await fakeGoogle(page); await ready(page);
  await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string), m = await import("/Stromscript/src/model.ts" as string);
    w.activeEntry().name = "ALTES PRIVATES PROJEKT"; w.activeEntry().target = "local";
    await w.persistWorkspace(false);
    w.addDocument({ format: "stromscript", version: 1, blocks: [{ id: m.newId(), kind: 3, runs: [["OFFLINE PROBE", false, false]] }] }, "NEUE PROBE");
  });
  await connect(page); expect(google.uploads).toBe(0);
  await context.setOffline(true); await saveNew(page, "NEUE PROBE");
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await expect(page.locator("#sync-status")).toContainText("ausstehend");
  const identity = await page.evaluate(async () => (await import("/Stromscript/src/workspace.ts" as string)).activeEntry().document.documentId);
  await context.setOffline(false); await page.reload();
  await expect(page.locator(".tiptap")).toHaveText("OFFLINE PROBE");
  await connect(page);
  await expect(page.locator("#sync-status")).toContainText("Auf Drive gespeichert", { timeout: 20000 });
  const result = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    return { current: w.activeEntry().document.documentId, old: Object.values(w.workspace.documents).find((e: any) => e.name === "ALTES PRIVATES PROJEKT")!.drive };
  });
  expect(result.current).toBe(identity); expect(result.old).toBeUndefined();
  expect([...google.files.values()].filter(f => f.meta.appProperties?.ssRole === "current")).toHaveLength(1);
});
