import { create } from "zustand";

const saved = localStorage.getItem("theme");

const useThemeStore = create((set) => ({
  isDark: saved === "dark",
  toggle: () =>
    set((state) => {
      const next = !state.isDark;
      localStorage.setItem("theme", next ? "dark" : "light");
      return { isDark: next };
    }),
}));

export default useThemeStore;
