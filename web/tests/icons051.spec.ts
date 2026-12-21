import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";
test("Favicon, iPad and manifest icons use the approved transparent pure-white app symbol in light and dark browser modes", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page).toHaveTitle("STROMSCRIPT");
  await expect(page.locator("#workshop-brand > img")).toHaveAttribute("alt", "STROMSCRIPT-Emblem");
  await expect(page.locator("#workshop-brand > img")).toHaveCSS("filter", "none");
  await expect(page.locator("#workshop-brand strong")).toHaveCSS("color", "rgb(255, 255, 255)");
  const ico = await page.request.get("/Stromscript/branding/stromscript-white/favicon.ico");
  expect(ico.ok()).toBe(true);
  expect(
    createHash("sha256").update(await ico.body()).digest("hex"),
  ).toBe("71adc1e961ba078e15fc4f9c6f0e35cd0141cf4ac888c37c6569e0f4b2fafce8");
  await expect(page.locator('link[rel="icon"][type="image/x-icon"]')).toHaveAttribute("href", "/Stromscript/branding/stromscript-white/favicon.ico");
  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveAttribute("sizes", "180x180");
  const manifest = await (
    await page.request.get("/Stromscript/manifest.webmanifest")
  ).json();
  expect(manifest.name).toBe("STROMSCRIPT");
  expect(manifest.start_url).toBe("/Stromscript/");
  expect(manifest.scope).toBe("/Stromscript/");
  for (const size of [16, 32, 48, 180, 192, 512]) {
    const body = await (
      await page.request.get(`/Stromscript/branding/stromscript-white/stromscript-${size}.png`)
    ).body();
    expect(body.readUInt32BE(16)).toBe(size);
    expect(body.readUInt32BE(20)).toBe(size);
  }
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const pixels = await page.evaluate(async () => {
      const img = new Image();
      img.src = "/Stromscript/branding/stromscript-white/stromscript-32.png";
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 32;
      const c = canvas.getContext("2d")!;
      c.drawImage(img, 0, 0);
      const data = c.getImageData(0, 0, 32, 32).data;
      let ink = 0, nonWhite = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] > 0) { ink++; if (data[i] !== 255 || data[i+1] !== 255 || data[i+2] !== 255) nonWhite++; }
      return { cornerAlpha: c.getImageData(0, 0, 1, 1).data[3], ink, nonWhite };
    });
    expect(pixels.cornerAlpha).toBe(0);
    expect(pixels.ink).toBeGreaterThan(80);
    expect(pixels.nonWhite).toBe(0);
  }
  await page.goto("./picker.html");
  await expect(page).toHaveTitle("STROMSCRIPT");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "sizes",
    "180x180",
  );
});
