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
