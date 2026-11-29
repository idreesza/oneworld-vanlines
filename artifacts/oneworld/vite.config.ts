import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// PORT and BASE_PATH are optional so the site builds anywhere (Vercel, a
// laptop, CI). The defaults match a root-hosted site.
const rawPort = process.env.PORT ?? "5173";
const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

// Build-time prerender pass (see scripts/prerender.mjs). Dev-only plugins are
// skipped so the SSR bundle stays clean.
const isPrerender = process.env.PRERENDER_SSR === "true";

// Replit-only editor plugins. They load only inside a Replit workspace
// (REPL_ID set), so builds elsewhere never import them.
const replitPlugins: PluginOption[] = [];
if (process.env.REPL_ID !== undefined && !isPrerender) {
  replitPlugins.push(
    await import("@replit/vite-plugin-runtime-error-modal").then((m) => m.default()),
  );
  if (process.env.NODE_ENV !== "production") {
    replitPlugins.push(
      await import("@replit/vite-plugin-cartographer").then((m) =>
        m.cartographer({ root: path.resolve(import.meta.dirname, "..") }),
      ),
      await import("@replit/vite-plugin-dev-banner").then((m) => m.devBanner()),
    );
  }
}

export default defineConfig({
  base: basePath,
  ssr: {
    noExternal: true,
  },
  plugins: [react(), tailwindcss(), ...replitPlugins],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
