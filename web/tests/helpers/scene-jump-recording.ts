import type { Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Actual app frames with capture timestamps, encoded after download. Not a performance run. */
export async function recordSceneJump(page: Page, folder: string, action: () => Promise<void>) {
  mkdirSync(folder, { recursive: true });
  const frames: { file: string; milliseconds: number }[] = [];
  let running = true; const start = Date.now();
  const capture = (async () => {
    while (running) {
      const file = `frame-${String(frames.length).padStart(4, "0")}.jpg`;
      const milliseconds = Date.now() - start;
      const bytes = await page.screenshot({ type: "jpeg", quality: 78 });
      writeFileSync(join(folder, file), bytes); frames.push({ file, milliseconds });
      await new Promise(resolve => setTimeout(resolve, 85));
    }
  })();
  try { await action(); } finally {
    running = false; await capture;
    writeFileSync(join(folder, "frames.json"), JSON.stringify({ duration: Date.now() - start, viewport: page.viewportSize(), frames }, null, 2));
  }
}
