import { writingDevice } from './writing-device';
import { defineConfig } from "@playwright/test";
import base from "./playwright.packaged.config";
const publicRun = process.env.STROM_OVERVIEW_PUBLIC === "1";
export default defineConfig({ ...base,
  testMatch: "page-overview-delivery.spec.ts",
  ...(publicRun ? { webServer: undefined, use: { storageState: writingDevice, baseURL: "https://larseickstaedt.de/Stromscript/", headless: true } } : {}),
  projects: [...base.projects!, { name: "webkit", use: { storageState: writingDevice, browserName: "webkit" } }],
});
