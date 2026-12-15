import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  base: "/Stromscript/",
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
