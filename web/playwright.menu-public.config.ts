import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", testMatch: "file-menu.spec.ts", workers: 1, timeout: 120000,
  use: { storageState: writingDevice, baseURL: "https://larseickstaedt.de/Stromscript/", headless: true },
  projects: [{ name: "chromium", use: { storageState: writingDevice, browserName: "chromium" } },
    { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } }],
});
