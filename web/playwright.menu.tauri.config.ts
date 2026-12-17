import { defineConfig } from "@playwright/test";
import base from "./playwright.tauri.config";
export default defineConfig({ ...base,
  testMatch: ["file-menu.spec.ts", "tauri-files.spec.ts", "tauri-oauth-config.spec.ts", "story-room-analysis.spec.ts", "integrated-native.spec.ts", "paper-reload.spec.ts"],
});
