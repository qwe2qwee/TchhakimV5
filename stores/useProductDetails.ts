import { ownerUserData } from "@/components/Home/Details/CardHome";
import { ProductList } from "@/types/product";
import { create } from "zustand";

interface ProductStore {
  currentProduct: ProductList | null;
  currentOwnerUser: ownerUserData | null;
  setCurrentProduct: (product: ProductList) => void;
  setOwnerUser: (currentOwnerUser: ownerUserData) => void;
  clearCurrentProduct: () => void;
}

export const useProductDetailsStore = create<ProductStore>((set) => ({
  currentProduct: null,
  currentOwnerUser: null,
  setCurrentProduct: (product: ProductList) => set({ currentProduct: product }),

  clearCurrentProduct: () =>
    set({ currentProduct: null, currentOwnerUser: null }),
  setOwnerUser: (currentOwnerUser: ownerUserData) =>
    set({ currentOwnerUser: currentOwnerUser }),
}));
