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

  isUploadingImage: boolean;

  setField: <
    K extends keyof Omit<
      CreateProductState,
      "setField" | "reset" | "setUploading"
    >
  >(
    field: K,
    value: CreateProductState[K]
  ) => void;

  setUploading: (isUploading: boolean) => void;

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

  isUploadingImage: false,

  setField: (field, value) => set({ [field]: value }),

  setUploading: (isUploading) => set({ isUploadingImage: isUploading }),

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
      isUploadingImage: false,
    }),
}));
