import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  favorites: string[];
  addToFavorites: (productId: string) => void;
  removeFromFavorites: (productId: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],

      addToFavorites: (productId: string) => {
        set((state) => {
          if (!state.favorites.includes(productId)) {
            return { favorites: [...state.favorites, productId] };
          }
          return state;
        });
      },

      removeFromFavorites: (productId: string) => {
        set((state) => ({
          favorites: state.favorites.filter((id) => id !== productId)
        }));
      },

      toggleFavorite: (productId: string) => {
        set((state) => {
          if (state.favorites.includes(productId)) {
            return {
              favorites: state.favorites.filter((id) => id !== productId)
            };
          } else {
            return { favorites: [...state.favorites, productId] };
          }
        });
      },

      isFavorite: (productId: string) => {
        return get().favorites.includes(productId);
      },

      clearFavorites: () => {
        set({ favorites: [] });
      }
    }),
    {
      name: "favorites-storage",
      partialize: (state) => ({ favorites: state.favorites })
    }
  )
);
