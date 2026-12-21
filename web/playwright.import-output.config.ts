import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
const built = process.env.STROM_A_BUILT === "1";
export default defineConfig({
  testDir: "./tests", testMatch: ["import-role-output.spec.ts", "role-continuation.spec.ts", "role-font-metrics.spec.ts"],
  workers: 2, timeout: 90000, metadata: { importOutputBuilt: built },
  use: { storageState: writingDevice, baseURL: "http://127.0.0.1:5198/Stromscript/", headless: true, viewport: { width: 1600, height: 1000 } },
  webServer: { command: built ? "PORT=5198 node ../ci/workplace/serve.mjs" : "npm run dev -- --host 127.0.0.1 --port 5198",
    url: "http://127.0.0.1:5198/Stromscript/", env: built ? { STROM_WEB_ROOT: process.cwd() + "/dist" } : {}, reuseExistingServer: false },
  projects: [
    { name: "chromium", use: { storageState: writingDevice, browserName: "chromium", launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } },
  ],
});
