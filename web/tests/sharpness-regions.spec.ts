import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { lines, runSequence } from "./helpers/sharpness";

test("sharpness samples exclude offscreen paragraphs and controls; word clicks scroll their actual target into view", async ({ page, browserName }, info) => {
  test.skip(browserName !== "chromium", "Chromium screenshot-region regression");
  const states: string[] = [];
  await page.setContent(`<style>:root{--view-zoom:1}body{margin:0;background:#f00}main{position:absolute;left:100px;top:100px;width:300px;height:140px;overflow:auto;background:white}#paper{width:800px}.tiptap p{margin:0;min-height:72px;font:20px/24px monospace;white-space:pre-wrap}</style><main><div id="paper"><div class="tiptap" contenteditable="true"></div></div></main>`);
  await page.evaluate(lines => {
    const root = document.querySelector(".tiptap")!;
    lines.forEach((text, index) => { const p = document.createElement("p"); p.textContent = text; p.dataset.index = String(index); root.append(p); });
    const main = document.querySelector("main")!; main.scrollTop = main.scrollHeight; main.scrollLeft = 350;
  }, lines);
  const out = info.outputPath("regions"); mkdirSync(out, { recursive: true });
  const log = console.log;
  console.log = (...values: any[]) => { if (typeof values[0] === "string" && values[0].startsWith("ZUSTAND ")) states.push(values[0]); log(...values); };
  try { await runSequence(page, "1", "SYNTHETIC-CLIPPED", "geometry", out); }
  finally { console.log = log; }
  const first = states.find(state => state.includes("0-start"))!;
  const sampled = first.match(/edge=([0-9.]+)\/([0-9.]+)/)!;
  expect(Number(sampled[1])).toBe(0); expect(Number(sampled[2])).toBe(0);
  const target = await page.evaluate(() => {
    const node = getSelection()?.anchorNode;
    return (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>("p")?.dataset.index;
  });
  expect(target).toBe("1");
});
