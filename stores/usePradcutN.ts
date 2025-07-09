// ---------------------------------------------
// 1. Define your store interface

import { ProductDisplay } from "@/types/product";
import { create } from "zustand";

// ---------------------------------------------
interface ProductDetailsState {
  currentProduct: ProductDisplay | null;
  isLoading: boolean;
  error: string | null;

  productId: string | null;
  setProductId: (id: string) => void;

  setCurrentProduct: (product: ProductDisplay) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // ✅ Add clear method to the type
  clear: () => void;
}

// ---------------------------------------------
// 2. Create the store
// ---------------------------------------------
export const useProductDetailsNStore = create<ProductDetailsState>((set) => ({
  productId: null,
  currentProduct: null,
  currentOwnerUser: null,
  isLoading: false,
  error: null,

  setProductId: (id) => set({ productId: id }),
  setCurrentProduct: (product) => set({ currentProduct: product }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // ✅ Add clear function
  clear: () =>
    set({
      productId: null,
      currentProduct: null,
      isLoading: false,
      error: null,
    }),
}));
