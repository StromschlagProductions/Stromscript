import { test, expect } from "@playwright/test";

test("B10 fresh and last-closed workspace stay empty across reload; only explicit new/open activates a script", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator("#script-frame")).toBeHidden();
  await expect(page.locator("#scenes button")).toHaveCount(0);
  await expect(page.locator("#save")).toBeDisabled();
  await expect(page.locator(".tiptap")).toHaveAttribute("contenteditable", "false");
  await page.locator("#quick-new").click();
  await expect(page.getByRole("tab", { name: "Unbenannt", exact: true })).toBeVisible();
  await expect(page.locator(".tiptap")).toHaveAttribute("contenteditable", "true");
  await page.getByRole("button", { name: "Unbenannt schließen", exact: true }).click();
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator("#script-frame")).toBeHidden();
  await expect(page.locator("#scenes button")).toHaveCount(0);
  await page.keyboard.press("Control+n");
  await expect(page.getByRole("tab")).toHaveCount(1);
  await page.locator(".tiptap").pressSequentially("BEWUSST VERWORFEN");
  await page.getByRole("button", { name: "Unbenannt schließen", exact: true }).click();
  const close = page.getByRole("dialog", { name: "Änderungen speichern", exact: true });
  await close.getByRole("button", { name: "Abbrechen", exact: true }).click();
  await expect(page.locator(".tiptap")).toContainText("BEWUSST VERWORFEN");
  await page.getByRole("button", { name: "Unbenannt schließen", exact: true }).click();
  await close.getByRole("button", { name: "Verwerfen", exact: true }).click();
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  const state = await page.evaluate(async () => {
    const w = await import("/Stromscript/src/workspace.ts" as string);
    return { active: w.workspace.active, loaded: Object.keys(w.workspace.documents),
      backups: await Promise.all((await w.localBackups()).map(async (header: any) => {
        const b = await w.loadLocalBackup(header.id);
        return b.document.blocks.map((p: any) => p.runs.map((r: any) => r[0]).join("")).join("\n");
      })) };
  });
  expect(state.active).toBe("");
  expect(state.loaded).toEqual([]);
  expect(state.backups).toContain("BEWUSST VERWORFEN");
  await page.reload();
  await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await expect(page.getByRole("tab")).toHaveCount(0);
  await page.locator("#file").setInputFiles({ name: "GEÖFFNET.stromscript", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ format: "stromscript", version: 1,
      blocks: [{ id: "99000000-0000-4000-8000-000000000001", kind: 1, runs: [["BEWUSST GEÖFFNET", false, false]] }] })) });
  await expect(page.locator(".tiptap")).toHaveText("BEWUSST GEÖFFNET");
  await expect(page.getByRole("tab")).toHaveCount(1);
});
