import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    target: "es2020",
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, "index.html"), privacy: resolve(import.meta.dirname, "privacy.html"), start: resolve(import.meta.dirname, "start.html"), build: resolve(import.meta.dirname, "build.html"), herdHealth: resolve(import.meta.dirname, "herd-health/index.html"), herdHealthPrivacy: resolve(import.meta.dirname, "herd-health/privacy.html") },
    },
  },
});
