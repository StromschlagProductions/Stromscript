import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
export default defineConfig({ ...base,
  use: { storageState: writingDevice, ...base.use, baseURL: "http://127.0.0.1:5188/Stromscript/" },
  webServer: { command: "npm run dev -- --port 5188 --strictPort", url: "http://127.0.0.1:5188/Stromscript/", reuseExistingServer: false },
});
