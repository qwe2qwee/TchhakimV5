import { create } from "zustand";

interface CreateProductState {
  name: string;
  description: string;
  price: string;
  mainPhoto: string;
  descriptionPhotos: string[];
  city: string | null;
  category1: string | null;
  category2: string | null;
  category3: string | null;
  setField: <K extends keyof Omit<CreateProductState, "setField" | "reset">>(
    field: K,
    value: CreateProductState[K]
  ) => void;
  reset: () => void;
}

export const useCreateProductStore = create<CreateProductState>((set) => ({
  name: "",
  description: "",
  price: "",
  mainPhoto: "",
  descriptionPhotos: [],
  city: null,
  category1: null,
  category2: null,
  category3: null,
  setField: (field, value) => set({ [field]: value }),
  reset: () =>
    set({
      name: "",
      description: "",
      price: "",
      mainPhoto: "",
      descriptionPhotos: [],
      city: null,
      category1: null,
      category2: null,
      category3: null,
    }),
}));
