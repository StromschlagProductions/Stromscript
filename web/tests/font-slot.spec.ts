import { test, expect } from "@playwright/test";

test("repeated local font replacement keeps one owned face and rejected font preserves it", async ({ page }) => {
  await page.goto("./");
  const result = await page.evaluate(async () => {
    const { FontSlot } = await import("/Stromscript/src/font-slot.ts" as string);
    const bytes = await (await fetch("/Stromscript/fonts/CourierPrime-Regular.ttf")).arrayBuffer();
    const slot = new FontSlot("SYNTHETIC-STROMSCRIPT-SLOT"), previous: FontFace[] = [];
    for (let i = 0; i < 12; i++) previous.push((await slot.replace(slot.reserve(), bytes))!);
    const current = slot.current;
    let failed = false;
    try { await slot.replace(slot.reserve(), new ArrayBuffer(4)); } catch { failed = true; }
    const unchanged = current === slot.current;
    const count = [...document.fonts].filter(face => face.family === "SYNTHETIC-STROMSCRIPT-SLOT").length;
    const retained = previous.filter(face => document.fonts.has(face)).length;
    slot.dispose();
    return { failed, unchanged, count, retained, released: !document.fonts.has(current!) };
  });
  expect(result).toEqual({ failed: true, unchanged: true, count: 1, retained: 1, released: true });
});

test("slow old font validation or restoration cannot replace a newer deliberate choice", async ({ page }) => {
  await page.goto("./");
  const result = await page.evaluate(async () => {
    const { FontSlot } = await import("/Stromscript/src/font-slot.ts" as string);
    const bytes = await (await fetch("/Stromscript/fonts/CourierPrime-Regular.ttf")).arrayBuffer();
    const slot = new FontSlot("SYNTHETIC-STROMSCRIPT-RACE");
    let release!: () => void;
    const gate = new Promise<void>(resolve => release = resolve);
    const old = slot.replace(slot.reserve(), bytes, () => gate);
    const latest = await slot.replace(slot.reserve(), bytes);
    release(); const stale = await old;
    const result = { current: slot.current === latest, stale: stale === undefined,
      count: [...document.fonts].filter(face => face.family === "SYNTHETIC-STROMSCRIPT-RACE").length };
    slot.dispose(); return result;
  });
  expect(result).toEqual({ current: true, stale: true, count: 1 });
});
