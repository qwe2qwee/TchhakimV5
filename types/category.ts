import { useMemo } from "react";

// Add this type at the top of your file
export type ProductWithImages = Product & {
  description: string;
  images: string[]; // Array of image URLs
  location: string;
  main_category_id: string; // UUID format
  owner_full_name: string;
  owner_phone: string;
  owner_profile_image: string; // Profile image URL
  price: number; // Price in smallest currency unit (e.g., cents/fils)
  product_id: string; // UUID format
  sub_category_id: string | null; // UUID format or null
  sub_sub_category_id: string | null; // UUID format or null
  title: string;
  user_id: string; // UUID format
};

// Updated  types based on your database schema
export type ProductCondition = "new" | "used" | "refurbished";
export type ProductStatus = "active" | "sold" | "inactive";
export type language = "ar" | "en" | "fr";

interface Product {
  product_id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: ProductCondition;
  status: ProductStatus;
  main_category_id: string;
  sub_category_id: string | null;
  sub_sub_category_id: string | null;
  location: string;
  views_count: number;
  likes_count: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  product_images?: { image_url: string }[];
}

export type CategoryLevel = 1 | 2 | 3;

export interface CategorySelectorProps {
  level: CategoryLevel;
  selectedValue: string | null;
  categoryData: { value: string; label: Record<string, string> }[];
  onCategoryChange: (level: CategoryLevel, value: string | null) => void;
  language?: language;
  t: any;
}

export // Memoized END_MESSAGES to prevent recreation on every render
const END_MESSAGES = useMemo(
  () => ({
    ar: "لا توجد منتجات أخرى",
    en: "No more products",
    fr: "Aucun autre produit",
  }),
  []
);

// Enhanced type definition for translation function
export interface TranslationFunction {
  (key: string): string;
}

// Alternative if using object-based translations
export interface TranslationObject {
  loading: string;
  loadingMore: string;
}

export interface ListFooterProps {
  hasMoreData: boolean;
  loadingMore: boolean;
  handleLoadMore: () => void;
  language?: language;
  t: TranslationFunction | TranslationObject;
}
