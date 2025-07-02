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
      | "setField"
      | "reset"
      | "setUploading"
      | "handlePhotosChange"
      | "addDescriptionPhoto"
      | "removeDescriptionPhoto"
      | "replaceDescriptionPhoto"
      | "clearAllImages"
      | "getAllPhotos"
    >
  >(
    field: K,
    value: CreateProductState[K]
  ) => void;

  setUploading: (isUploading: boolean) => void;

  // Image-specific methods
  handlePhotosChange: (photoInfo: {
    mainPhoto: string;
    descriptionPhotos: string[];
    totalPhotos: number;
    hasMainPhoto: boolean;
    allPhotos: string[];
    isComplete: boolean;
  }) => void;

  addDescriptionPhoto: (imageUrl: string) => void;

  removeDescriptionPhoto: (index: number) => void;

  replaceDescriptionPhoto: (index: number, newUrl: string) => void;

  clearAllImages: () => void;

  getAllPhotos: () => string[];

  reset: () => void;
}

export const useCreateProductStore = create<CreateProductState>((set, get) => ({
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

  setField: (field, value) => {
    // Handle category cascading
    if (field === "category1") {
      set({ [field]: value, category2: null, category3: null });
    } else if (field === "category2") {
      set({ [field]: value, category3: null });
    } else {
      set({ [field]: value });
    }
  },

  setUploading: (isUploading) => set({ isUploadingImage: isUploading }),

  // Handle photos change from PhotoPicker component
  handlePhotosChange: (photoInfo) =>
    set({
      mainPhoto: photoInfo.mainPhoto,
      descriptionPhotos: photoInfo.descriptionPhotos,
    }),

  // Add a new description photo
  addDescriptionPhoto: (imageUrl) =>
    set((state) => ({
      descriptionPhotos: [...state.descriptionPhotos, imageUrl],
    })),

  // Remove description photo by index
  removeDescriptionPhoto: (index) =>
    set((state) => ({
      descriptionPhotos: state.descriptionPhotos.filter((_, i) => i !== index),
    })),

  // Replace description photo at specific index
  replaceDescriptionPhoto: (index, newUrl) =>
    set((state) => {
      const updated = [...state.descriptionPhotos];
      updated[index] = newUrl;
      return { descriptionPhotos: updated };
    }),

  // Clear all images
  clearAllImages: () =>
    set({
      mainPhoto: "",
      descriptionPhotos: [],
    }),

  // Get all photos as a single array
  getAllPhotos: () => {
    const state = get();
    return [state.mainPhoto, ...state.descriptionPhotos].filter(
      (photo) => typeof photo === "string" && photo.trim() !== ""
    );
  },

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
