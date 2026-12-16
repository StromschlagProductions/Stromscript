import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  base: "/Stromscript/",
  // These are reached through the lazy PDF worker, outside the initial HTML
  // dependency scan. Discovering them on first export otherwise reloads a
  // dirty development editor while its explicit output request is pending.
  optimizeDeps: { include: ["pdf-lib", "@pdf-lib/fontkit"] },
  resolve: {
    alias: process.env.STROMSCRIPT_DRIVE_CONFIG
      ? [
          {
            find: "../../shared/drive-v1.json",
            replacement: resolve(process.env.STROMSCRIPT_DRIVE_CONFIG),
          },
        ]
      : [],
  },
  build: {
    rollupOptions: { input: { main: "index.html", picker: "picker.html" } },
  },
});
