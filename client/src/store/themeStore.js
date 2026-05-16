import { create } from "zustand";
import { persist } from "zustand/middleware";

const useThemeStore = create(persist(
  (set) => ({
    theme: "dark",
    toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
    setTheme: (theme) => set({ theme }),
  }),
  { name: "mahalaxmi-theme" }
));

export default useThemeStore;