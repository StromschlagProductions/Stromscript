import { test, expect } from "@playwright/test";
import { mkdirSync, readdirSync } from "node:fs";
import { lines, runSequence } from "./helpers/sharpness";

test("screenshot analysis works with connect-src self without data URL fetch", async ({ page }, testInfo) => {
  const violations: string[] = [];
  await page.exposeFunction("recordCspViolation", (value: string) => violations.push(value));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", event => {
    void (window as any).recordCspViolation(event.violatedDirective);
  }));
  await page.route("**/sharpness-csp.html", route => route.fulfill({
    contentType: "text/html",
    headers: { "Content-Security-Policy": "default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; script-src 'self'" },
    body: `<!doctype html><style>body{background:white;color:black;font:16px monospace}p{margin:12px}#paper{width:760px}</style><main id="paper"><div class="tiptap" contenteditable="true">${lines.map(line => `<p>${line}</p>`).join("")}</div></main>`,
  }));
  await page.goto("sharpness-csp.html");
  const out = testInfo.outputPath("screenshots");
  mkdirSync(out, { recursive: true });
  await runSequence(page, "100", "csp", "regression", out);
  expect(readdirSync(out).filter(name => name.endsWith(".png"))).toHaveLength(6);
  expect(violations).toEqual([]);
});
