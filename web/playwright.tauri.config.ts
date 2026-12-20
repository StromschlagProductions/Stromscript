import { defineConfig } from "@playwright/test";
// Eigene Konfiguration für die Prüfungen der Tauri-Anwendung. Ohne Entwicklungsserver:
// Die App bringt ihre Dateien selbst mit; im Ersatzmodus (STROM_TAURI=fake) startet der
// normale Vite-Server die Seite.
export default defineConfig({
  testDir: "./tests",
  testMatch: ["role-pdfs.spec.ts", "role-solo.spec.ts", "forge-integration.spec.ts", "story-forge-ideas.spec.ts", "forge-planning.spec.ts", "story-room-fit.spec.ts","navigation-controls.spec.ts", "audit33-native.spec.ts", "native-test-mode.spec.ts", "story-portraits.spec.ts", "zoom-anchor.spec.ts", "narrative-labels.spec.ts", "integrated-import-native.spec.ts", "role-continuation.spec.ts", "activation-sharpness.spec.ts", "common-renderer.spec.ts", "file-menu.spec.ts", "paper-reload.spec.ts", "combined-runtime.spec.ts", "runtime-probabilistic.spec.ts", "story-room-analysis.spec.ts", "native-long-repeat.spec.ts", "integrated-production.spec.ts", "story-room.spec.ts", "narrative-platform.spec.ts", "tauri-ui-comparison.spec.ts", "tauri-files.spec.ts", "tauri-oauth-config.spec.ts", "writing-performance063.spec.ts", "tauri-sharpness.spec.ts", "resource-lifetime.spec.ts", "output-concurrency.spec.ts", "b17-screen-pdf.spec.ts", "b17-paced-input.spec.ts"],
  workers: 1,
  timeout: 600000,
  use: { baseURL: "http://127.0.0.1:5173/Stromscript/", headless: true },
  webServer: process.env.STROM_TAURI_EXE
    ? undefined
    : {
        command: "npm run dev -- --port 5173",
        url: "http://127.0.0.1:5173/Stromscript/",
        reuseExistingServer: true,
      },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
  ],
});
