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
  birth_day: string; // e.g. "1999-08-12"
  gender: "male" | "female";
  verified: boolean;
  rating_avg: number;
  followers_count: number;
  views_count: number;
  created_at: string;
  updated_at: string;
  following_count: number; // عدد المتابعين الذين يتابعهم المستخدم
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
  thread_id: string; // UUID
  product_id: string; // UUID
  created_at: string; // ISO Timestamp string
  updated_at: string; // ISO Timestamp string
  messages?: Message[]; // اختياري عند جلب الـ Thread مع الرسائل
  participants?: Participant[]; // اختياري عند جلب المشاركين
}

export interface Message {
  message_id: string; // UUID
  thread_id: string; // UUID (FK إلى Thread)
  sender_id: string; // UUID (FK إلى User)
  message: string;
  is_read: boolean;
  created_at: string; // ISO Timestamp string
}

export interface Participant {
  thread_id: string; // UUID
  user_id: string; // UUID (FK إلى User)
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

export type ProductWithRelations2 = {
  product_id: string;
  title: string;
  price: number;
  status: string;
  created_at: string;
  images: string[];
  owner: {
    id: string;
    fullName: string;
    profileImage: string;
  };
  [key: string]: any;
};

// Define the base product interface
interface ProductBase {
  product_id: string;
  title: string;
  description: string;
  location: string;
  price: number;
  user_id: string;
  created_at?: string;
  likes_count?: number;
  views_count?: number;
}

// Define the first structure (flat owner fields)
export interface ProductStructure1 extends ProductBase {
  owner_full_name: string;
  owner_phone: string;
  owner_profile_image: string;
  images: string[];
  owner?: {
    fullName: string;
    profileImage: string;
    phone: string;
    id?: string;
  };
  main_category_id?: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
}

// Define the second structure (nested owner object)
export interface ProductStructure2 extends ProductBase {
  owner: {
    fullName: string;
    profileImage: string;
    phone: string;
    id?: string;
  };
  product_images: { image_url: string }[];
  condition: string;
  is_featured: boolean;
  is_negotiable: boolean;
  status: string;
  updated_at: string;
  users?: {
    full_name: string;
    profile_image: string;
    user_id: string;
  };
  images?: string[]; // Some items might have both
  main_category_id?: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
}

// Union type for all possible product structures
export type ProductList = ProductStructure1 | ProductStructure2;
export interface ProductDisplay {
  id: string;
  title: string;
  description?: string;
  price: number;
  condition: string;
  is_featured: boolean;
  is_negotiable: boolean;
  location?: string;
  status: string;
  created_at: string;
  updated_at: string;
  city?: string;
  images: string[];
  owner: {
    id: string;
    fullName: string;
    profileImage: string | null;
    phone?: string; // إذا كنت تسحب رقم الهاتف
  };
  main_category_id?: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
}

export interface WishlistItem {
  added_at: string;
  products: {
    product_id: string;
    title: string;
    description: string;
    price: number;
    condition: string;
    location: string;
    status: string;
    created_at: string;
    updated_at: string;
    user_id: string;
    // Add other product fields as needed
    product_images: Array<{ image_url: string }>;
    users: {
      user_id: string;
      full_name: string;
      profile_image: string;
    };
  };
}

export interface MessageBubbleProps {
  message: Message;
  isMyMessage: boolean;
  onEdit: () => void;
  onDelete: () => void;
  language: string;
  currentUserId: string;
  productOwnerId: string;
}

export interface ProductPayload {
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: "new";
  main_category_id: string;
  sub_category_id?: string;
  sub_sub_category_id?: string;
  location: string;
  images: string[];
  tag_ids: string[];
}
