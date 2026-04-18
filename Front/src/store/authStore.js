import { create } from "zustand";

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  checking: true, // true enquanto verifica o cookie no boot

  setUser: (user) => set({ user, isAuthenticated: true, checking: false }),
  clearUser: () => set({ user: null, isAuthenticated: false, checking: false }),
}));

export default useAuthStore;
