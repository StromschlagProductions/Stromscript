import { defineConfig } from "vite";
export default defineConfig({
  base: "/Stromscript/",
  build: {
    rollupOptions: { input: { main: "index.html", picker: "picker.html" } },
  },
});
