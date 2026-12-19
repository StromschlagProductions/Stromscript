import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", testMatch: "file-menu.spec.ts", workers: 1, timeout: 120000,
  use: { baseURL: "https://larseickstaedt.de/Stromscript/", headless: true },
  projects: [{ name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } }],
});
