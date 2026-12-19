/// Ersetzt für die vorhandene Schreibmessung nur die Seite: Mit STROM_TAURI_EXE
/// läuft sie gegen die echte Tauri-Anwendung (WebView2) statt gegen Chromium.
import { test as base, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { tmpdir } from "node:os";
import { launchReal } from "./native-app";

export const test = process.env.STROM_TAURI_EXE
  ? base.extend({
      page: async ({}, use) => {
        const work = join(process.env.RUNNER_TEMP ?? tmpdir(), process.env.STROM_PERF_PROFILE ?? "stromscript-perf");
        const app = await launchReal(work, 9334);
        if (process.env.STROM_PERF_FILE) app.dialogs([join(work, "performance.stromscript")]);
        const page = app.page;
        if (process.env.STROM_PERF_WINDOW) {
          // Fenstergröße wie am Arbeitsplatz (z. B. 1920x1080); schlägt das fehl, gilt die Standardgröße.
          const [w, h] = process.env.STROM_PERF_WINDOW.split("x").map(Number);
          try {
            const cdp = await page.context().newCDPSession(page);
            const { windowId } = await cdp.send("Browser.getWindowForTarget");
            await cdp.send("Browser.setWindowBounds", {
              windowId,
              bounds: { width: w, height: h, windowState: "normal" },
            });
            await page.waitForTimeout(800);
          } catch (e) {
            console.log("FENSTERGROESSE nicht gesetzt: " + String(e).slice(0, 120));
          }
          console.log(`FENSTER ${await page.evaluate(() => innerWidth + "x" + innerHeight)}`);
        }
        // A built WebView cannot resolve Vite source URLs reliably, even via
        // route fulfillment of its custom protocol. Install the pure history
        // observer directly, before navigation. Production code stays unmodified.
        const history = ts.transpileModule(
          readFileSync("tests/helpers/history063.ts", "utf8"),
          { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
        ).outputText.replace("export function beginHistoryProbe", "window.beginHistoryProbe = function");
        await page.addInitScript({ content: history });
        // Nur für Vergleichsmessungen: zusätzliches CSS bei jedem Seitenaufbau einspielen.
        if (process.env.STROM_PERF_CSS)
          await page.addInitScript((css: string) => {
            document.addEventListener("DOMContentLoaded", () => {
              const st = document.createElement("style");
              st.textContent = css;
              document.head.append(st);
            });
          }, process.env.STROM_PERF_CSS);
        const goto = page.goto.bind(page);
        const nativeUrl = new URL(page.url());
        const nativeGdi = nativeUrl.searchParams.get("b17gdi");
        const home = page.url().replace(/[^/]*$/, "");
        page.goto = ((url: string, options?: any) =>
          { const target = new URL(url, home); if (nativeGdi === "1") target.searchParams.set("b17gdi", "1"); return goto(target.toString(), options); }) as typeof page.goto;
        try { await use(page); } finally { await app.stop(); }
      },
    })
  : process.env.STROM_PERF_PACKAGED
    ? base.extend({
        page: async ({ page }, use) => {
          // Same immutable history observer as the native harness, injected by
          // the test only. Production gets no debug API and no source imports.
          const history = ts.transpileModule(readFileSync("tests/helpers/history063.ts", "utf8"), {
            compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
          }).outputText.replace("export function beginHistoryProbe", "window.beginHistoryProbe = function");
          await page.addInitScript({ content: history });
          await page.addInitScript(() => Object.defineProperty(window, "__strom", {
            get: () => ({ editor: (document.querySelector(".tiptap") as any)?.editor }),
          }));
          await use(page);
        },
      })
  : process.env.STROM_PERF_CSS
    ? base.extend({
        page: async ({ page }, use) => {
          if (process.env.STROM_PERF_WINDOW) {
            const [w, h] = process.env.STROM_PERF_WINDOW.split("x").map(Number);
            await page.setViewportSize({ width: w, height: h });
          }
          // Nur für Vergleichsmessungen im Browser: zusätzliches CSS bei jedem Seitenaufbau.
          await page.addInitScript((css: string) => {
            document.addEventListener("DOMContentLoaded", () => {
              const st = document.createElement("style");
              st.textContent = css;
              document.head.append(st);
            });
          }, process.env.STROM_PERF_CSS!);
          await use(page);
        },
      })
    : base;
export { expect };
