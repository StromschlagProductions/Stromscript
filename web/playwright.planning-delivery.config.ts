import { defineConfig } from "@playwright/test";
import base from "./playwright.packaged.config";
const publicRun = process.env.STROM_PLANNING_PUBLIC === "1";
export default defineConfig({ ...base,
  testMatch: "planning-colors-delivery.spec.ts",
  ...(publicRun ? { webServer: undefined, use: { baseURL: "https://larseickstaedt.de/Stromscript/", headless: true } } : {}),
  projects: [...base.projects!, { name: "webkit", use: { browserName: "webkit" } }],
});
