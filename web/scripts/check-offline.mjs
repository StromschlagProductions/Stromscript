import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  headless: true,
});
const context = await browser.newContext();
const page = await context.newPage();
page.on("pageerror", (e) => console.log("ERROR", e.message));
page.on("requestfailed", (r) => console.log("FAILED", r.url(), r.failure()));
await page.goto(
  process.env.STROM_PREVIEW_URL || "http://127.0.0.1:5174/Stromscript/",
);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
await page.reload();
await page.waitForFunction(
  () =>
    document.querySelector(".tiptap")?.getAttribute("contenteditable") ===
    "true",
);
await context.setOffline(true);
await page.reload();
await page.waitForFunction(
  () =>
    document.querySelector(".tiptap")?.getAttribute("contenteditable") ===
    "true",
);
await page.locator(".tiptap").pressSequentially("Offline schreiben: Grüße!");
await page.waitForFunction(
  () => document.querySelector("#status").textContent === "Lokal gespeichert",
);
await page.reload();
await page.waitForFunction(
  () =>
    document.querySelector(".tiptap")?.getAttribute("contenteditable") ===
    "true",
);
if (!(await page.locator(".tiptap").textContent()).includes("Grüße"))
  throw Error("offline recovery failed");
const offlinePDF = page.waitForEvent("download");
await page.locator("#pdf").click();
await offlinePDF;
await context.setOffline(false);
await page.locator(".tiptap").press("Enter");
await page.locator(".tiptap").pressSequentially("Draußen rauscht der Regen.");
await page.locator(".tiptap").press("Enter");
await page.locator(".tiptap").pressSequentially("IDA");
await page.locator(".tiptap").press("Enter");
await page.locator(".tiptap").pressSequentially("Wir haben Zeit.");
await page.screenshot({ path: "docs/schreibansicht.png" });
console.log("Production offline reload, input and persistence passed");
await browser.close();
