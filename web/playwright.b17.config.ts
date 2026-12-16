import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: ["b17-font.spec.ts"],
  workers: 1,
  timeout: 300000,
});
