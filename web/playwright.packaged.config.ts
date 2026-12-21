import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: ["packaged-offline.spec.ts", "spelling-offline.spec.ts"],
  workers: 1,
  timeout: 90000,
  use: { storageState: writingDevice, baseURL: "http://127.0.0.1:4179/Stromscript/", headless: true },
  webServer: {
    command: "node ../dist/STROMSCRIPT-Web-Testversion/serve.mjs",
    url: "http://127.0.0.1:4179/Stromscript/",
    env: { PORT: "4179" },
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { storageState: writingDevice, browserName: "chromium", launchOptions: { executablePath: process.env.CHROMIUM_PATH } } }],
});
