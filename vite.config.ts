import { defineConfig } from "vite";

// Relative base, so the build works locally and under the GitHub Pages project path.
export default defineConfig({
  base: "./",
  build: { target: "es2022", assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 },
});
