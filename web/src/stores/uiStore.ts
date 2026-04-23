import { create } from "zustand";

interface UIState {
  isLoginDialogOpen: boolean;
  openLoginDialog: () => void;
  closeLoginDialog: () => void;
  toggleLoginDialog: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isLoginDialogOpen: false,
  openLoginDialog: () => set({ isLoginDialogOpen: true }),
  closeLoginDialog: () => set({ isLoginDialogOpen: false }),
  toggleLoginDialog: () => set((state) => ({ isLoginDialogOpen: !state.isLoginDialogOpen }))
}));
