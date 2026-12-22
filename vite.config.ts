import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the static build works both locally and under a GitHub Pages project path.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    target: "es2022",
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
  },
});
