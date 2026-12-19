import { test, expect } from "@playwright/test";

/* Dunkle Titelleiste der installierten Web-App (19.12.2026): theme-color im
   Dokument und im Manifest übereinstimmend gleich der Oberkante des dunklen
   Programmkopfs (#2b323a, shell-theme.css). Alles andere am Manifest bleibt. */
test("Web-App-Titelleiste: theme-color in Seite und Manifest dunkel und übereinstimmend", async ({ page }) => {
  await page.goto("./");
  const meta = await page.locator('meta[name="theme-color"]').getAttribute("content");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await page.evaluate(async (url) => (await fetch(url, { cache: "no-store" })).json(), "/Stromscript/manifest.webmanifest");
  expect(href).toMatch(/manifest\.webmanifest$/);
  expect(meta).toBe("#2b323a");
  expect(manifest.theme_color).toBe(meta);
  expect(manifest).toMatchObject({ id: "/Stromscript/", name: "STROMSCRIPT", short_name: "STROMSCRIPT", start_url: "/Stromscript/", scope: "/Stromscript/", display: "standalone" });
  expect(manifest.icons.map((i: any) => i.src)).toEqual(["branding/stromscript-white/stromscript-192.png", "branding/stromscript-white/stromscript-512.png"]);
  // Derselbe Wert ist die Oberkante des sichtbaren dunklen Programmkopfs.
  const head = await page.locator("header").evaluate(e => getComputedStyle(e).backgroundImage);
  expect(head).toContain("rgb(43, 50, 58)");
});
