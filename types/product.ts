// Types
export interface UserProfile {
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  user_type: "normal" | "premium";
  profile_image?: string;
  city?: string;
  bio?: string;
  verified: boolean;
  rating_avg: number;
  followers_count: number;
  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  product_id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: "new" | "like_new" | "good" | "fair" | "poor";
  status: "active" | "sold" | "inactive" | "pending";
  main_category_id: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
  location: string;
  views_count: number;
  likes_count: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  image_id: string;
  product_id: string;
  image_url: string;
}

export interface ProductView {
  view_id: string;
  product_id: string;
  viewer_id?: string;
  ip_address: string;
  viewed_at: string;
}

export interface ProductTag {
  product_id: string;
  tag_id: string;
}

export interface CreateProductData {
  title: string;
  description: string;
  price: number;
  is_negotiable?: boolean;
  condition: string;
  main_category_id: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
  location: string;
  images?: string[]; // Array of image URLs
  tag_ids?: string[]; // Array of tag IDs
}

export interface UpdateProductData {
  title?: string;
  description?: string;
  price?: number;
  is_negotiable?: boolean;
  condition?: "new" | "like_new" | "good" | "fair" | "poor";
  status?: "active" | "sold" | "inactive" | "pending";
  main_category_id?: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
  location?: string;
  is_featured?: boolean;
}

// Translation structure
export interface Translations {
  seconds: string;
  minute: string;
  minutes: string;
  hour: string;
  hours: string;
  day: string;
  days: string;
  week: string;
  weeks: string;
  month: string;
  months: string;
  year: string;
  years: string;
}

export interface ProductList {
  product_id: string;
  title: string;
  description: string;
  price: number;
  condition: "new" | "used";
  location: string;
  status: "active" | "sold" | "inactive";
  is_featured: boolean;
  is_negotiable: boolean;
  likes_count: number;
  views_count: number;
  main_category_id: string;
  sub_category_id: string;
  sub_sub_category_id?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  // Additional fields that might be needed
  images?: string[];
  main_image?: string;
  user?: {
    id: string;
    name: string;
    phone?: string;
    avatar?: string;
  };
}

// types.ts

// lib/types.ts أو types.ts
export interface Message {
  message_id: string;
  thread_id: string;
  sender_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
  sender?: {
    user_id: string;
    fullName?: string;
    profileImage?: string;
  };
}

export interface Thread {
  thread_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
  participants?: Array<{ thread_id: string; user_id: string }>;
}

// at the bottom of supabase.ts (after your other exports):
export interface ProductWithRelations extends Product {
  images: string[];
  owner: {
    id: string;
    fullName: string;
    profileImage: string;
  };
}
