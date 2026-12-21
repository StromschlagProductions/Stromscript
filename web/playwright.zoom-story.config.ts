import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", workers: 1, timeout: 120000,
  testMatch: ["zoom-anchor.spec.ts", "narrative-labels.spec.ts", "narrative-timeline.spec.ts", "brand-navigation.spec.ts", "cold-pagination.spec.ts", "file-menu.spec.ts", "controls064.spec.ts", "narrative-platform.spec.ts", "story-room-analysis.spec.ts"],
  use: { storageState: writingDevice, baseURL: "http://127.0.0.1:5191/Stromscript/", headless: true, viewport: { width: 1600, height: 1000 } },
  webServer: { command: process.env.STROM_ZOOM_BUILT ? "node ../ci/workplace/serve.mjs" : "npm run dev -- --port 5191",
    env: { PORT: "5191", STROM_WEB_ROOT: process.env.STROM_ZOOM_BUILT ? "dist" : "" },
    url: "http://127.0.0.1:5191/Stromscript/", reuseExistingServer: false },
  projects: [
    { name: "chromium", use: { storageState: writingDevice, browserName: "chromium", launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } },
  ],
});
