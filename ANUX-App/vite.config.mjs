import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || "anux-8a2t.onrender.com";

export default defineConfig({
  plugins: [react()],
  server: { allowedHosts: [renderHost] },
  preview: { allowedHosts: [renderHost] },
});
