import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
import packaged from "./playwright.packaged.config";
const publicURL = process.env.STROM_ROLES_PUBLIC;
export default defineConfig({ ...packaged,
  projects: [{ name: "chromium", use: { storageState: writingDevice, browserName: "chromium", launchOptions: { executablePath: process.env.CHROMIUM_PATH } } }, { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } }],
  testMatch: /role-names-delivery\.spec\.ts/,
  ...(publicURL ? { webServer: undefined } : {}),
  use: { storageState: writingDevice, ...packaged.use, ...(publicURL ? { baseURL: publicURL } : {}) },
});
