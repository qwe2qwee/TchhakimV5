// types/supabase.ts

// messages

export type MessageType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "file"
  | "location"
  | "contact"
  | null; // استبدل هذا حسب القيم الحقيقية في ENUM message_type_enum

export interface Message {
  message_id: string; // UUID
  chat_id: string; // UUID
  sender_id: string; // UUID
  content: string;
  is_read: boolean;
  sent_at: string; // ISO timestamp (e.g. new Date().toISOString())
  media_url?: string | null;
  is_deleted?: boolean | null;
  is_edited?: boolean | null;
  message_type?: MessageType;
  client_id?: string | null;
  deleted_at?: string | null; // ISO timestamp
}

// chat
export interface Chat {
  chat_id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  deleted_for_buyer?: boolean; // ممكن تكون null أو false
  deleted_for_seller?: boolean; // ممكن تكون null أو false
}

/// users

export type UserType = "admin" | "seller" | "buyer"; // ← حسب القيم الموجودة فعليًا في ENUM user_type_enum

export interface User {
  user_id: string; // UUID
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  user_type: UserType;
  profile_image?: string | null;
  city?: string | null;
  bio?: string | null;
  verified: boolean;
  rating_avg: number; // numeric(3,2)
  followers_count: number;
  views_count: number;
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp

  last_seen?: string | null; // 🆕 آخر ظهور
  is_online?: boolean | false; // 🆕 حالة الاتصال (متصل/غير متصل)
}

// products

export type ProductCondition = "new" | "used"; // ← استبدل حسب القيم الفعلية في ENUM product_condition_enum
export type ProductStatus = "active" | "sold" | "archived"; // ← استبدل حسب القيم الفعلية في ENUM product_status_enum

export interface Product {
  product_id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  is_negotiable: boolean;
  condition: ProductCondition;
  status: ProductStatus;
  main_category_id: string;
  sub_category_id?: string | null;
  sub_sub_category_id?: string | null;
  location: string;
  views_count: number;
  likes_count: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}
