// ---------------------------------------------
// 1. Define your store interface

import { create } from "zustand";

// ---------------------------------------------
interface ProductDetailsState {
  currentProduct: ProductWithRelations | null;
  currentOwnerUser: OwnerUser | null;
  isLoading: boolean;
  error: string | null;

  productId: string | null;
  setProductId: (id: string) => void;

  setCurrentProduct: (product: ProductWithRelations) => void;
  setCurrentOwnerUser: (user: OwnerUser) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // ✅ Add clear method to the type
  clear: () => void;
}

// Define related types (import these from your types file or declare inline)
interface OwnerUser {
  id: string;
  fullName: string;
  profileImage: string;
  isGuest?: boolean;
  isLoading?: boolean;
}

export interface ProductWithRelations {
  id: string;
  title: string;
  description: string;
  price: number;
  created_at: string;
  location: string;
  // ... add other product fields
  images: string[];
  owner: OwnerUser;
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
  setCurrentOwnerUser: (user) => set({ currentOwnerUser: user }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // ✅ Add clear function
  clear: () =>
    set({
      productId: null,
      currentProduct: null,
      currentOwnerUser: null,
      isLoading: false,
      error: null,
    }),
}));
