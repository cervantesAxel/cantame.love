import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // In development the browser talks to Vite, which forwards /api to the Spring API: same origin, so the
  // SameSite=Strict cookies work without any CORS setup.
  const apiTarget = env.VITE_API_PROXY_TARGET || "http://localhost:8080";

  return {
    plugins: [
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
        // Keep co-located route tests out of the generated route tree.
        routeFileIgnorePattern: "\\.test\\.tsx?$",
      }),
      tailwindcss(),
      react(),
    ],
    resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
    server: { port: 5173, proxy: { "/api": { target: apiTarget } } },
  };
});
