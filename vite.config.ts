import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// import { inspectAttr } from "kimi-plugin-inspect-react";

export default defineConfig({
  base: "./",
  plugins: [
    // inspectAttr(),
    react(),
  ],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Cohesive vendor chunks so app code stays small, caching is stable,
        // and no single chunk approaches the 500 kB warning threshold.
        // Note: axios and lenis are intentionally NOT listed here — they are
        // dynamically imported (form submit / after first paint) and Rollup
        // emits them as separate on-demand chunks.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)([\\/]|$)/.test(id)) {
            return "react-vendor";
          }
          if (
            id.includes("framer-motion") ||
            id.includes("motion-dom") ||
            id.includes("motion-utils")
          ) {
            return "motion";
          }
          if (id.includes("gsap")) {
            return "gsap";
          }
        },
      },
    },
  },
});
