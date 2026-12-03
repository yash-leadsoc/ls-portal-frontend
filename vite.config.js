import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "favicon-32.png",
        "apple-touch-icon.png",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "icons/icon-512-maskable.png",
      ],

      manifest: {
        id: "/",
        name: "LeadSoc Training Portal",
        short_name: "LeadSoc",
        description: "LeadSoc Training and Management Portal",

        theme_color: "#ffffff",
        background_color: "#ffffff",

        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",

        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        navigateFallback: "/index.html",

        // Keep the default precache size limit
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,

        navigateFallbackDenylist: [/^\/api\//],

        // Exclude large MediaPipe WASM files from initial PWA download
        globIgnores: ["**/mediapipe/wasm/*.wasm"],

        // Cache WASM files when proctoring actually needs them
        runtimeCaching: [
          {
            urlPattern: /\/mediapipe\/wasm\/.*\.wasm$/,
            handler: "CacheFirst",
            options: {
              cacheName: "mediapipe-wasm-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 30 * 24 * 60 * 60,
              },
            },
          },
        ],

        cleanupOutdatedCaches: true,
      },
    }),
  ],

  server: {
    port: 5173,
    host: true,
  },

  esbuild:
    mode === "production"
      ? {
          drop: ["console", "debugger"],
          legalComments: "none",
        }
      : undefined,

  build: {
    target: "es2020",
    sourcemap: false,
    cssCodeSplit: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 800,

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;

          if (id.includes("xlsx")) return "vendor-xlsx";

          if (
            id.includes("recharts") ||
            id.includes("d3-") ||
            id.includes("victory")
          )
            return "vendor-charts";

          if (
            /react-markdown|remark|rehype|micromark|mdast|hast|unified|vfile/.test(
              id,
            )
          )
            return "vendor-markdown";

          if (id.includes("react-icons")) return "vendor-icons";

          if (
            /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|@remix-run)[\\/]/.test(
              id,
            )
          )
            return "vendor-react";

          return "vendor";
        },
      },
    },
  },
}));
