import { defineConfig } from "@playwright/test";
// Browserprüfungen unter Windows mit dem installierten Edge (PLAYWRIGHT_CHANNEL).
export default defineConfig({
  testDir: "./tests",
  testMatch: ["web-sharpness.spec.ts", "writing-performance063.spec.ts"],
  workers: 1,
  timeout: 600000,
  use: {
    baseURL: "http://127.0.0.1:5173/Stromscript/",
    // Mit STROM_HEADED=1 sichtbarer Browser: nur dort gilt die Glättung (ClearType) wie am Arbeitsplatz.
    headless: !process.env.STROM_HEADED,
    channel: process.env.PLAYWRIGHT_CHANNEL || "msedge",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort",
    url: "http://127.0.0.1:5173/Stromscript/",
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [{ name: "edge", use: {} }],
});
