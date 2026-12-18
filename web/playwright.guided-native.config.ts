import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: ["guided-development-native.spec.ts"],
  workers: 1,
  timeout: 120000,
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
