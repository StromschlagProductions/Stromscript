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
  await choice.getByLabel("Geräteabgleich", { exact: true }).uncheck();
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

test("packaged Timeline opens first time offline, survives edit/reload and preserves PDF output", async ({ page, context }) => {
  test.skip(!process.env.STROM_PACKAGED, "Requires the separately built web package");
  await page.addInitScript(() => {
    localStorage.setItem("stromscript-workshop-open", "true");
    localStorage.setItem("stromscript-status-display", "[]");
  });
  await page.goto("./"); await expect(page.locator("#status")).toHaveText("Lokal bereit");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener("controllerchange", resolve, {once: true}));
  });
  const fixture = JSON.parse(readFileSync("../shared/fixtures/studio-v1.json", "utf8"));
  await page.locator("#file").setInputFiles({name:"SYNTHETISCH-OFFLINE.stromscript", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(fixture))});
  await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
  // No Timeline/worker warm-up online. Only the installed production cache may supply them.
  await context.setOffline(true);
  try {
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await page.locator("#workshop-section-6").click();
    await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    await expect(page.locator(".timeline-table tbody tr")).not.toHaveCount(0);
    await expect(page.getByRole("button", { name: "Story Forge", exact: true })).toBeVisible();
    const help = page.getByRole("button", { name: "? Hilfe", exact: true });
    await expect(help).toHaveAttribute("aria-expanded", "false");
    await help.click();
    await expect(page.getByRole("region", { name: "Hilfe zur Timeline in Story Forge" })).toContainText("Wie hilft mir das beim Schreiben?");
    await help.click();
    // First use of every model occurs after network disconnection.
    for (const id of ["save-cat", "hero", "three-act", "circle", "custom"]) {
      await page.getByLabel("Erzählmodell", {exact:true}).selectOption(id);
      await expect(page.locator(".narrative-bands")).toBeVisible();
    }
    await page.getByLabel("Modell-Zeitbasis").selectOption("target");
    await page.getByLabel("Zielspielzeit in Minuten").fill("30");
    await page.getByLabel("Zielspielzeit in Minuten").press("Tab");
    await expect(page.locator(".narrative-basis")).toContainText("Zielspielzeit: 30 Min. 00 Sek.");
    await page.locator("#workshop-section-0").click();
    await page.locator(".tiptap").press("Control+End"); await page.keyboard.type(" OFFLINE-TIMELINE");
    await expect(page.locator("#status")).toHaveText("Lokal gespeichert");
    await page.locator("#workshop-section-6").click();
    await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    const revision = await page.locator(".scene-timeline").getAttribute("data-content-revision");
    expect(Number(revision)).toBeGreaterThan(0);
    await page.locator("#workshop-section-0").click();
    const download = page.waitForEvent("download"); await page.locator("#pdf").click();
    const stream = await (await download).createReadStream(), chunks = [];
    for await (const chunk of stream!) chunks.push(chunk);
    expect((await PDFDocument.load(Buffer.concat(chunks))).getPageCount()).toBeGreaterThan(0);
    await page.reload(); await expect(page.locator("#status")).toHaveText("Lokal bereit");
    await expect(page.locator(".tiptap")).toContainText("OFFLINE-TIMELINE");
    await page.locator("#workshop-section-6").click();
    await expect(page.locator(".scene-timeline")).toHaveAttribute("data-state", "ready");
    await expect(page.getByLabel("Erzählmodell", {exact:true})).toHaveValue("custom");
    await expect(page.getByLabel("Zielspielzeit in Minuten")).toHaveValue("30");
  } finally { await context.setOffline(false); }
});
