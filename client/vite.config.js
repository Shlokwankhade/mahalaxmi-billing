import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ["@supabase/supabase-js", "tslib"],
    force: true,
  },
  build: {
    commonjsOptions: { include: [/node_modules/] }
  }
});