import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: { storageState: writingDevice, baseURL: "http://127.0.0.1:5173/Stromscript/", headless: true },
  webServer: {
    command: "npm run dev -- --port 5173",
    url: "http://127.0.0.1:5173/Stromscript/",
    reuseExistingServer: true,
  },
  projects: [
    {
      name: "chromium",
      use: { storageState: writingDevice,
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } },
  ],
});
