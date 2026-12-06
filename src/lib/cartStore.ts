import { create } from "zustand";

const CART_STORAGE_KEY = "local_preview_cart";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

const getSavedCartCount = (): number => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return 0;
    const items = JSON.parse(raw) as CartItem[];
    return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  } catch {
    return 0;
  }
};

interface CartState {
  count: number;
  refresh: boolean;
  setCount: (n: number) => void;
  syncCount: () => void;
  toggleRefresh: () => void;
}

export const useCart = create<CartState>((set) => ({
  count: getSavedCartCount(),
  refresh: false,
  setCount: (n) => set({ count: n }),
  syncCount: () => set({ count: getSavedCartCount() }),
  toggleRefresh: () =>
    set((s) => ({
      count: getSavedCartCount(),
      refresh: !s.refresh,
    })),
}));