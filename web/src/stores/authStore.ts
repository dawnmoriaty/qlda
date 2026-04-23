import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { inferRouterOutputs } from "@trpc/server";
import { AppRouter } from "@/utils/trpc";
import { useCartStore } from "@/stores/cartStore";
import { useFavoritesStore } from "@/stores/favoritesStore";

type User = inferRouterOutputs<AppRouter>["auth"]["me"];

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;

  setAuthData: (data: { token: string; user: User }) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      setAuthData: ({ token, user }) => {
        set({ token, user, isAuthenticated: true });
      },

      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
        if (typeof window !== "undefined") {
          localStorage.removeItem("cart-storage");
          localStorage.removeItem("favorites-storage");
        }
        useCartStore.getState().clearCart(); // or resetCart()
        useFavoritesStore.getState().clearFavorites(); // or resetFavorites()
      }
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
