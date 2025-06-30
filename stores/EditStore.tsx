import { ProductList } from "@/types/product";
import { create } from "zustand";

// Extend ProductList with your custom fields
interface EditStore {
  productData: ProductList;
  setProductData: (data: ProductList) => void;
  clearProductData: () => void;
}

export const useEditStore = create<EditStore>((set) => ({
  productData: {} as ProductList,
  setProductData: (data) => set({ productData: data }),
  clearProductData: () => set({ productData: {} as ProductList }),
}));
