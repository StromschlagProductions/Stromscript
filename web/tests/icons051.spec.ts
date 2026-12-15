import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("Favicon, iPad and manifest icons reuse the Windows logo in light and dark browser modes", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page).toHaveTitle("STROMSCRIPT");
  const ico = await page.request.get("/Stromscript/favicon.ico");
  expect(ico.ok()).toBe(true);
  expect(
    (await ico.body()).equals(readFileSync("../assets/stromscript.ico")),
  ).toBe(true);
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
      await page.request.get(`/Stromscript/icons/stromscript-${size}.png`)
    ).body();
    expect(body.readUInt32BE(16)).toBe(size);
    expect(body.readUInt32BE(20)).toBe(size);
  }
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const pixels = await page.evaluate(async () => {
      const img = new Image();
      img.src = "/Stromscript/icons/stromscript-32.png";
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 32;
      const c = canvas.getContext("2d")!;
      c.drawImage(img, 0, 0);
      const data = c.getImageData(0, 0, 32, 32).data;
      let dark = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] < 70 && data[i + 3] === 255) dark++;
      return { plate: [...c.getImageData(0, 0, 1, 1).data], dark };
    });
    expect(pixels.plate[0]).toBeGreaterThan(220);
    expect(pixels.plate[3]).toBe(255);
    expect(pixels.dark).toBeGreaterThan(80);
  }
  await page.goto("./picker.html");
  await expect(page).toHaveTitle("STROMSCRIPT");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "sizes",
    "180x180",
  );
});
