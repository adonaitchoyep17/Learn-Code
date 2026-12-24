import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En développement, /api est redirigé vers le serveur Node (port 4000).
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": { target: "http://localhost:4000", changeOrigin: true } } },
});
