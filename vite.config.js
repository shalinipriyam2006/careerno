import { defineConfig } from "vite";
export default defineConfig({
  build: { assetsInlineLimit: 85000 },
  base: "./",
});
