import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ["@supabase/supabase-js", "tslib", "@tanstack/react-query"],
  },
  build: {
    commonjsOptions: { include: [/node_modules/] },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor:   ["react","react-dom","react-router-dom"],
          ui:       ["lucide-react","react-hot-toast"],
          supabase: ["@supabase/supabase-js"],
          query:    ["@tanstack/react-query"],
        }
      }
    }
  }
});