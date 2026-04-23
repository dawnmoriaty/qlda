import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  quantity: number;
  selected: boolean;
}

interface CartState {
  items: CartItem[];
  addToCart: (productId: string, quantity?: number, autoSelect?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  toggleSelection: (productId: string) => void;
  selectAll: (selected: boolean) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSelectedItems: () => CartItem[];
  clearSelectedItems: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addToCart: (productId, quantity = 1, autoSelect = true) => {
        const existing = get().items.find((item) => item.productId === productId);

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item
            )
          });
        } else {
          set((state) => ({
            items: [
              ...state.items,
              {
                productId,
                quantity,
                selected: autoSelect
              }
            ]
          }));
        }
      },

      removeFromCart: (productId) => {
        set({
          items: get().items.filter((item) => item.productId !== productId)
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }

        set({
          items: get().items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          )
        });
      },

      toggleSelection: (productId) => {
        set({
          items: get().items.map((item) =>
            item.productId === productId ? { ...item, selected: !item.selected } : item
          )
        });
      },

      selectAll: (selected) => {
        set({
          items: get().items.map((item) => ({ ...item, selected }))
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),

      getSelectedItems: () => get().items.filter((item) => item.selected),

      clearSelectedItems: () =>
        set((state) => ({
          items: state.items.filter((item) => !item.selected)
        }))
    }),
    {
      name: "cart-store",
      partialize: (state) => ({ items: state.items }) // only persist items
    }
  )
);
