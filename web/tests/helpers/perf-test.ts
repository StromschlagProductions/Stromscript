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
        const app = await launchReal(
          join(process.env.RUNNER_TEMP ?? tmpdir(), "stromscript-perf"),
          9334,
        );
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
        // Die Messung lädt im Entwicklungsserver Module per Adresse. In der gebauten App
        // gibt es diese Adressen nicht; sie werden hier mit dem Editor der App bedient.
        await page.route("**/Stromscript/src/main.ts", (route) =>
          route.fulfill({
            contentType: "text/javascript",
            body: "export const editor = window.__strom.editor;",
          }),
        );
        await page.route(
          "**/Stromscript/tests/helpers/history063.ts",
          (route) =>
            route.fulfill({
              contentType: "text/javascript",
              body: ts.transpileModule(
                readFileSync("tests/helpers/history063.ts", "utf8"),
                {
                  compilerOptions: {
                    module: ts.ModuleKind.ESNext,
                    target: ts.ScriptTarget.ES2022,
                  },
                },
              ).outputText,
            }),
        );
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
        const home = page.url().replace(/[^/]*$/, "");
        page.goto = ((url: string, options?: any) =>
          goto(new URL(url, home).toString(), options)) as typeof page.goto;
        await use(page);
        await app.stop();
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
