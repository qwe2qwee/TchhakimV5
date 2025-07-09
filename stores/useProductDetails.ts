import { ownerUserData } from "@/components/Home/CardHome";
import { ProductDisplay } from "@/types/product";
import { create } from "zustand";

interface ProductStore {
  currentProduct: ProductDisplay | null;
  currentOwnerUser: ownerUserData | null;
  setCurrentProduct: (product: ProductDisplay) => void;
  setOwnerUser: (currentOwnerUser: ownerUserData) => void;
  clearCurrentProduct: () => void;
}

export const useProductDetailsStore = create<ProductStore>((set) => ({
  currentProduct: null,
  currentOwnerUser: null,
  setCurrentProduct: (product: ProductDisplay) =>
    set({ currentProduct: product }),

  clearCurrentProduct: () =>
    set({ currentProduct: null, currentOwnerUser: null }),
  setOwnerUser: (currentOwnerUser: ownerUserData) =>
    set({ currentOwnerUser: currentOwnerUser }),
}));
