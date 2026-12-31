import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["logo.png", "images/*.jpg"],
      manifest: {
        name: "PT. DMS Tour & Travel (Daanish Mika Salsa)",
        short_name: "DMS Tour",
        description: "Penyelenggara Perjalanan Ibadah Umroh & Haji Khusus Resmi Terpercaya",
        theme_color: "#064E3B",
        background_color: "#FAF9F6",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/logo.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/logo.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
