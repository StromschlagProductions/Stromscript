import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", workers: 1, timeout: 180000,
  testMatch: ["navigation-controls.spec.ts", "zoom-anchor.spec.ts", "workspace05.spec.ts", "file-menu.spec.ts"],
  use: { storageState: writingDevice, baseURL: "http://127.0.0.1:5192/Stromscript/", headless: true, viewport: { width: 1600, height: 1000 } },
  webServer: { command: process.env.STROM_NAV_BUILT ? "node ../ci/workplace/serve.mjs" : "npm run dev -- --port 5192", env: { PORT: "5192", STROM_WEB_ROOT: process.env.STROM_NAV_BUILT ? "dist" : "" }, url: "http://127.0.0.1:5192/Stromscript/", reuseExistingServer: false },
  projects: [
    { name: "chromium", use: { storageState: writingDevice, browserName: "chromium", launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } },
  ],
});
