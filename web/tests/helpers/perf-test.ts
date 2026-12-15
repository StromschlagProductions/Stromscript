/// Ersetzt für die vorhandene Schreibmessung nur die Seite: Mit STROM_TAURI_EXE
/// läuft sie gegen die echte Tauri-Anwendung (WebView2) statt gegen Chromium.
import { test as base, expect } from "@playwright/test";
import { join } from "node:path";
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
        const goto = page.goto.bind(page);
        const home = page.url().replace(/[^/]*$/, "");
        page.goto = ((url: string, options?: any) =>
          goto(new URL(url, home).toString(), options)) as typeof page.goto;
        await use(page);
        await app.stop();
      },
    })
  : base;
export { expect };
