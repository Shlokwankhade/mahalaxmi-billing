import { create } from "zustand";
import { persist } from "zustand/middleware";

// Owner auth store
const useAuthStore = create(persist(
  (set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    setAuth: (user, token) => {
      localStorage.setItem("token", token);
      set({ user, token, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem("token");
      set({ user: null, token: null, isAuthenticated: false });
    },
  }),
  { name: "owner-auth" }
));

// Customer auth store - MUST save as "customer_token" in localStorage
export const useCustomerAuthStore = create(persist(
  (set) => ({
    customer: null,
    token: null,
    isAuthenticated: false,
    setAuth: (customer, token) => {
      localStorage.setItem("customer_token", token);
      set({ customer, token, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem("customer_token");
      set({ customer: null, token: null, isAuthenticated: false });
    },
  }),
  { name: "customer-auth" }
));

export default useAuthStore;