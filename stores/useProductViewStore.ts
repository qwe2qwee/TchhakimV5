import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

const STORAGE_KEY = "user_product_views";
const EIGHT_DAYS_MS = 8 * 24 * 60 * 60 * 1000;

interface ProductViewEntry {
  userProductKey: string;
  viewedAt: number;
}

interface ProductViewState {
  viewedEntries: ProductViewEntry[];
  loadViews: () => Promise<void>;
  hasViewedRecently: (userId: string, productId: string) => boolean;
  trackView: (userId: string, productId: string) => Promise<void>;
}

export const useProductViewStore = create<ProductViewState>((set, get) => ({
  viewedEntries: [],

  loadViews: async () => {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) {
      const parsed: ProductViewEntry[] = JSON.parse(json);
      const now = Date.now();
      const valid = parsed.filter(
        (entry) => now - entry.viewedAt < EIGHT_DAYS_MS
      );
      set({ viewedEntries: valid });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    }
  },

  hasViewedRecently: (userId: string, productId: string) => {
    const now = Date.now();
    const key = `${userId}_${productId}`;
    return get().viewedEntries.some(
      (entry) =>
        entry.userProductKey === key && now - entry.viewedAt < EIGHT_DAYS_MS
    );
  },

  trackView: async (userId: string, productId: string) => {
    const now = Date.now();
    const key = `${userId}_${productId}`;
    const current = get().viewedEntries.filter(
      (entry) =>
        now - entry.viewedAt < EIGHT_DAYS_MS && entry.userProductKey !== key
    );
    const updated = [...current, { userProductKey: key, viewedAt: now }];
    set({ viewedEntries: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },
}));
