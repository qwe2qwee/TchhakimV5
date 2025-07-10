// Base interfaces for nested objects
interface ProductOwner {
  fullName: string;
  id: string;
  profileImage: string;
}

interface ProductUser {
  full_name: string;
  profile_image: string;
  user_id: string;
}

interface ProductImage {
  image_url: string;
}

// Main product interface based on your logged data
interface Product {
  condition: string;
  created_at: string;
  description: string;
  images: string[];
  is_featured: boolean;
  is_negotiable: boolean;
  likedAt: string;
  likes_count: number;
  location: string;
  main_category_id: string;
  owner: ProductOwner;
  price: number;
  product_id: string;
  product_images: ProductImage[];
  status: string;
  sub_category_id: string;
  sub_sub_category_id: string;
  title: string;
  updated_at: string;
  user_id: string;
  users: ProductUser;
  views_count: number;
}

// Optional: More specific types for enum-like values
type ProductCondition = "new" | "used" | "refurbished";
type ProductStatus = "active" | "inactive" | "sold" | "pending";
type LocationCode = "n_djamena" | string; // Add more location codes as needed

// Enhanced product interface with more specific types
interface EnhancedProduct {
  condition: ProductCondition;
  created_at: string; // ISO 8601 date string
  description: string;
  images: string[]; // Array of image URLs
  is_featured: boolean;
  is_negotiable: boolean;
  likedAt: string; // ISO 8601 date string
  likes_count: number;
  location: LocationCode;
  main_category_id: string; // UUID
  owner: ProductOwner;
  price: number;
  product_id: string; // UUID
  product_images: ProductImage[];
  status: ProductStatus;
  sub_category_id: string; // UUID
  sub_sub_category_id: string; // UUID
  title: string;
  updated_at: string; // ISO 8601 date string
  user_id: string; // UUID
  users: ProductUser;
  views_count: number;
}

interface LikedProduct {
  product_id: string;
  title: string;
  description: string;
  price: number;
  city?: string;
  condition: string;
  location: string;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  is_negotiable: boolean;
  main_category_id: string | null;
  sub_category_id: string | null;
  sub_sub_category_id: string | null;
  images: string[];
  likedAt: string;
  owner: {
    id: string;
    fullName: string;
    profileImage: string;
    following_count: number; // عدد المتابعين الذين يتابعهم المستخدم
    followers_count: number; // عدد المتابعين الذين يتابعه المستخدم
  };
}

interface CardPPProps {
  item: LikedProduct;
  onProductUnliked: (productId: string) => void;
  City: string;
}

// Export the types
export type {
  CardPPProps,
  EnhancedProduct,
  LikedProduct,
  LocationCode,
  Product,
  ProductCondition,
  ProductImage,
  ProductOwner,
  ProductStatus,
  ProductUser,
};
