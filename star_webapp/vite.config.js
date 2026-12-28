// vite.config.js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/promo-api": {
        target: "https://api.promodata.com.au",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/promo-api/, ""),
      },
    },
  },
});