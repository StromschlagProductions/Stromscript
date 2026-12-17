import { defineConfig } from "@playwright/test";
import base from "./playwright.packaged.config";
export default defineConfig({ ...base,
  testMatch: ["packaged-offline.spec.ts", "story-room-analysis-offline.spec.ts"],
  projects: [...base.projects!, { name: "webkit", use: { browserName: "webkit" } }],
});
