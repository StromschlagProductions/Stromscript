import { test, expect } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { readFileSync } from "node:fs";

test("the packaged app cold-loads optional workers and PDF fonts offline after a real service-worker installation", async ({ page, context }, info) => {
  test.skip(!process.env.STROM_PACKAGED, "Requires the separately built web package");
  await page.addInitScript(() => localStorage.setItem("stromscript-status-display", JSON.stringify(["runtimeTotal", "runtimeScene", "runtimeCursor"])));
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  });
  await page.locator("#quick-new").click();
  await page.locator(".tiptap").pressSequentially("SYNTHETISCHES OFFLINEPROJEKT");
  await page.keyboard.press("Control+s");
  const choice = page.getByRole("dialog", { name: "Speichern unter", exact: true });
  await choice.getByLabel("Speicherziel", { exact: true }).selectOption("local");
  await choice.getByRole("button", { name: "Speichern", exact: true }).click();
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  // No online PDF export or worker warm-up. Only the installed package cache
  // may supply the still unused output code and fonts after this reload.
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCHES OFFLINEPROJEKT");
    await expect(page.locator("#navigator-statistics")).toContainText("Spielzeit ≈");
    await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" WEITER");
    await page.keyboard.press("Control+z"); await expect(page.locator(".tiptap")).not.toContainText("WEITER");
    await page.keyboard.press("Control+Shift+z"); await expect(page.locator(".tiptap")).toContainText("WEITER");
    await page.keyboard.press("Control+s"); await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    const downloaded = page.waitForEvent("download"); await page.locator("#pdf").click();
    const stream = await (await downloaded).createReadStream(), chunks = [];
    for await (const chunk of stream!) chunks.push(chunk);
    const pdf = await PDFDocument.load(Buffer.concat(chunks));
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getTitle()).toBe("STROMSCRIPT – Hörspiel");
    expect(page.workers().filter(worker => worker.url().includes("output-worker"))).toHaveLength(0);
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect(page.locator(".tiptap")).toHaveText("SYNTHETISCHES OFFLINEPROJEKT WEITER");
    await info.attach("packaged-offline", { body: JSON.stringify({
      build: readFileSync("../dist/STROMSCRIPT-Web-Testversion/VERSION.txt", "utf8").trim(),
      localCandidate: process.env.STROM_PACKAGED_SOURCE, serviceWorker: true, firstPDFOffline: true,
      runtimeWorkerOffline: true, undoRedo: true, reopenedLatest: true, pages: pdf.getPageCount(),
    }), contentType: "application/json" });
  } finally { await context.setOffline(false); }
});
