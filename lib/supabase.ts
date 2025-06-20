import { uuidMap } from "@/constants";
import {
  CreateProductData,
  Product,
  ProductImage,
  ProductList,
  ProductWithRelations,
  ProductWithRelations2,
  UpdateProductData,
  UserProfile,
} from "@/types/product";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import * as Crypto from "expo-crypto";
import "react-native-url-polyfill/auto";

// Replace these with your Supabase values
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export interface UserImageInfo {
  fullName: string;
  imageFilename: string | null;
  phone: string | null;
}

// Helper to standardize Supabase responses
function wrap<T>(
  promise: Promise<{ data: T; error: any }>
): Promise<{ data: T | null; error: any | null }> {
  return promise.then(({ data, error }) => ({ data: data ?? null, error }));
}

// Simple hash function using SHA256
const hashPassword = async (password: string): Promise<string> => {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
  return digest;
};

// Auth functions (existing code)
export const signUpWithEmail = async (email: string, password: string) => {
  return wrap(
    supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: undefined,
      },
    })
  );
};

export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

export const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return { user, error };
};

// Send OTP for new user signup
export const sendOtpToEmail = async (email: string) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12),
      options: {
        emailRedirectTo: undefined,
      },
    });

    if (error) {
      if (error.message?.includes("already registered")) {
        const { data: resendData, error: resendError } =
          await supabase.auth.resend({
            type: "signup",
            email: email,
          });
        return { data: resendData, error: resendError };
      }
      return { data: null, error };
    }

    return { data, error: null };
  } catch (error) {
    console.error("Send OTP error:", error);
    return { data: null, error };
  }
};

export const verifyOtp = async (email: string, token: string) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    if (error) {
      console.error("OTP verification error:", error);
      return { data: null, error };
    }

    if (!data?.user) {
      return {
        data: null,
        error: { message: "No user returned after verification" },
      };
    }

    console.log("OTP verification successful:", data.user);
    return { data, error: null };
  } catch (error) {
    console.error("OTP verification exception:", error);
    return { data: null, error };
  }
};

// User Profile Management Functions (existing code)
export const getUserProfile = async (
  userId: string
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("Error fetching user profile:", error);
      return { profile: null, error };
    }

    return { profile: data as UserProfile, error: null };
  } catch (error) {
    console.error("Exception fetching user profile:", error);
    return { profile: null, error };
  }
};

export const createUserProfile = async (
  user: any,
  userData: { name: string; phone: string }
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  if (!user || !user.id) {
    console.error("Invalid user object:", user);
    return { profile: null, error: { message: "Invalid user data provided." } };
  }

  console.log("Starting user profile creation for:", user.id);

  try {
    const { data: existingUser, error: fetchError } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError && fetchError.code !== "PGRST116") {
      console.error("Error checking existing user:", fetchError);
      return { profile: null, error: fetchError };
    }

    if (existingUser) {
      console.log("User already exists in database");
      return await getUserProfile(user.id);
    }

    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await hashPassword(tempPassword);

    console.log("Inserting new user into database:", {
      user_id: user.id,
      email: user.email,
      full_name: userData.name,
      phone: userData.phone,
    });

    const { data: insertData, error: insertError } = await supabase
      .from("users")
      .insert({
        user_id: user.id,
        email: user.email || "",
        full_name: userData.name,
        phone: userData.phone,
        password_hash: hashedPassword,
        user_type: "normal",
        profile_image:
          "https://wwiardpxzlahglfmknmc.supabase.co/storage/v1/object/public/profileimage//freepik__adjust__15308.png",
        verified: true,
        rating_avg: 0.0,
        followers_count: 0,
        views_count: 0,
      })
      .select("*")
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return { profile: null, error: insertError };
    }

    console.log("User successfully inserted into database:", insertData);
    return { profile: insertData as UserProfile, error: null };
  } catch (error) {
    console.error("User profile creation failed:", error);
    return {
      profile: null,
      error: typeof error === "string" ? { message: error } : error,
    };
  }
};

export const updateUserProfile = async (
  userId: string,
  updates: Partial<
    Omit<UserProfile, "user_id" | "created_at" | "updated_at" | "password_hash">
  >
): Promise<{ profile: UserProfile | null; error: any | null }> => {
  try {
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    delete cleanUpdates.password_hash;
    delete cleanUpdates.user_id;
    delete cleanUpdates.created_at;
    delete cleanUpdates.updated_at;

    const { data, error } = await supabase
      .from("users")
      .update(cleanUpdates)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      console.error("Error updating user profile:", error);
      return { profile: null, error };
    }

    return { profile: data as UserProfile, error: null };
  } catch (error) {
    console.error("Exception updating user profile:", error);
    return { profile: null, error };
  }
};

export async function getProductById(productId: string) {
  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        product_images (
          image_url
        ),
        users!products_user_id_fkey (
          user_id,
          full_name,
          profile_image
        )
      `
      )
      .eq("product_id", productId)
      .single();

    if (error) throw error;

    const product: ProductWithRelations = {
      ...data,
      images: data.product_images?.map((img: any) => img.image_url) || [],
      owner: {
        id: data.users.user_id,
        fullName: data.users.full_name,
        profileImage: data.users.profile_image,
      },
    };

    return { product, error: null };
  } catch (error) {
    console.error("getProductById error:", error);
    return { product: null, error };
  }
}

export const checkUserExists = async (
  userId: string
): Promise<{ exists: boolean; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("user_id")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      return { exists: false, error };
    }

    return { exists: !!data, error: null };
  } catch (error) {
    console.error("Exception checking user existence:", error);
    return { exists: false, error };
  }
};

export const getUserStats = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("followers_count, views_count, rating_avg")
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("Error fetching user stats:", error);
      return { stats: null, error };
    }

    return { stats: data, error: null };
  } catch (error) {
    console.error("Exception fetching user stats:", error);
    return { stats: null, error };
  }
};

export const updateUserStats = async (
  userId: string,
  stats: {
    followers_count?: number;
    views_count?: number;
    rating_avg?: number;
  }
) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .update(stats)
      .eq("user_id", userId)
      .select("followers_count, views_count, rating_avg")
      .single();

    if (error) {
      console.error("Error updating user stats:", error);
      return { stats: null, error };
    }

    return { stats: data, error: null };
  } catch (error) {
    console.error("Exception updating user stats:", error);
    return { stats: null, error };
  }
};

// get user name and image by userId
export async function getUserNameAndImageFilenameById(
  userId: string
): Promise<UserImageInfo | null> {
  const { data, error } = await supabase
    .from("users")
    .select("full_name, profile_image ,phone")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Failed to fetch user:", error.message);
    return null;
  }

  const fullName = data.full_name;
  const imageFilename = data.profile_image;
  const phone = data.phone;

  return {
    fullName,
    imageFilename,
    phone,
  };
}

// Create a new product and its message thread
export const createProduct = async (
  userId: string,
  productData: CreateProductData
): Promise<{ product: Product | null; error: any | null }> => {
  try {
    console.log("Creating product for user:", userId);

    // Insert the main product
    const { data: productInsertData, error: productError } = await supabase
      .from("products")
      .insert({
        user_id: userId,
        title: productData.title,
        description: productData.description,
        price: productData.price,
        is_negotiable: productData.is_negotiable || false,
        condition: productData.condition,
        main_category_id: uuidMap[productData.main_category_id] || null,
        sub_category_id:
          productData.sub_category_id !== undefined
            ? uuidMap[productData.sub_category_id]
            : null,
        sub_sub_category_id:
          productData.sub_sub_category_id !== undefined
            ? uuidMap[productData.sub_sub_category_id]
            : null,
        location: productData.location,
      })
      .select("*")
      .single();

    if (productError) {
      console.error("Error creating product:", productError);
      return { product: null, error: productError };
    }

    console.log("Product created successfully:", productInsertData);

    // ✅ Step 1: Create thread for this product
    const { data: threadData, error: threadError } = await supabase
      .from("product_message_threads")
      .insert({
        product_id: productInsertData.product_id,
      })
      .select("*")
      .single();

    if (threadError) {
      console.error("Error creating message thread:", threadError);
      // Optional: return error or continue depending on importance
    } else {
      // ✅ Step 2: Add the owner as participant
      const { error: participantError } = await supabase
        .from("product_thread_participants")
        .insert({
          thread_id: threadData.thread_id,
          user_id: userId,
        });

      if (participantError) {
        console.error("Error adding thread participant:", participantError);
      }
    }

    // Add images if provided
    if (productData.images && productData.images.length > 0) {
      const imageInserts = productData.images.map((imageUrl) => ({
        product_id: productInsertData.product_id,
        image_url: imageUrl,
      }));

      const { error: imagesError } = await supabase
        .from("product_images")
        .insert(imageInserts);

      if (imagesError) {
        console.error("Error adding product images:", imagesError);
      }
    }

    // Add tags if provided
    if (productData.tag_ids && productData.tag_ids.length > 0) {
      const tagInserts = productData.tag_ids.map((tagId) => ({
        product_id: productInsertData.product_id,
        tag_id: tagId,
      }));

      const { error: tagsError } = await supabase
        .from("product_tags")
        .insert(tagInserts);

      if (tagsError) {
        console.error("Error adding product tags:", tagsError);
      }
    }

    return { product: productInsertData as Product, error: null };
  } catch (error) {
    console.error("Exception creating product:", error);
    return { product: null, error };
  }
};

// get all products
export const getAllProducts = async (
  limit: number = 20,
  offset: number = 0
): Promise<{
  products: (ProductList & { images: string[] })[];
  total: number;
  nextOffset: number | null;
  error: any | null;
}> => {
  try {
    const {
      data: rows,
      count,
      error,
    } = await supabase
      .from("products")
      .select("*, product_images(image_url)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching products with images:", error);
      return { products: [], total: count || 0, nextOffset: null, error };
    }

    const formatted = (rows ?? []).map((row) => {
      // Fixed type safety without 'any'
      const productImages = row.product_images as { image_url: string }[];
      const images = productImages.map((img) => img.image_url);
      const { product_images, ...rest } = row;
      return {
        ...rest,
        images,
      };
    });

    // Fixed pagination logic
    const nextOffset = rows?.length === limit ? offset + limit : null;

    return {
      products: formatted,
      total: count || 0,
      nextOffset,
      error: null,
    };
  } catch (err) {
    console.error("Exception fetching products with images:", err);
    return { products: [], total: 0, nextOffset: null, error: err };
  }
};

export const getAllProductsWithUser = async (
  limit: number = 20,
  offset: number = 0
): Promise<{
  products: (ProductList & [] & { images: string[] })[];
  total: number;
  nextOffset: number | null;
  error: any | null;
}> => {
  try {
    const {
      data: rows,
      count,
      error,
    } = await supabase
      .from("products")
      .select(
        `
        *,
        product_images(image_url),
        users:user_id (
          user_id,
          full_name,
          profile_image
        )
      `,
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const formatted = (rows ?? []).map((row) => {
      const images = row.product_images?.map((img: any) => img.image_url) || [];
      return {
        ...row,
        images,
        owner: {
          id: row.users.user_id,
          fullName: row.users.full_name,
          profileImage: row.users.profile_image,
        },
      };
    });

    const nextOffset = rows?.length === limit ? offset + limit : null;

    return {
      products: formatted,
      total: count || 0,
      nextOffset,
      error: null,
    };
  } catch (err) {
    console.error("Exception fetching enriched products:", err);
    return { products: [], total: 0, nextOffset: null, error: err };
  }
};

// Get a single product by ID with related data
export const getProduct = async (
  productId: string
): Promise<{
  product: Product | null;
  images: ProductImage[];
  error: any | null;
}> => {
  try {
    // Get product details
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select("*")
      .eq("product_id", productId)
      .single();

    if (productError) {
      console.error("Error fetching product:", productError);
      return { product: null, images: [], error: productError };
    }

    // Get product images
    const { data: imagesData, error: imagesError } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId);

    if (imagesError) {
      console.error("Error fetching product images:", imagesError);
      return {
        product: productData as Product,
        images: [],
        error: imagesError,
      };
    }

    return {
      product: productData as Product,
      images: imagesData as ProductImage[],
      error: null,
    };
  } catch (error) {
    console.error("Exception fetching product:", error);
    return { product: null, images: [], error };
  }
};

// Get products by user
export const getUserProducts = async (
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ products: Product[]; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching user products:", error);
      return { products: [], error };
    }

    return { products: data as Product[], error: null };
  } catch (error) {
    console.error("Exception fetching user products:", error);
    return { products: [], error };
  }
};

// Search products with filters
export const searchProductsAdvanced = async (filters: {
  query?: string;
  category_id?: string;
  min_price?: number;
  max_price?: number;
  condition?: string;
  location?: string;
  is_negotiable?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ products: Product[]; error: any | null }> => {
  try {
    let query = supabase.from("products").select("*").eq("status", "active");

    // Apply filters
    if (filters.query) {
      query = query.or(
        `title.ilike.%${filters.query}%,description.ilike.%${filters.query}%`
      );
    }

    if (filters.category_id) {
      query = query.or(
        `main_category_id.eq.${filters.category_id},sub_category_id.eq.${filters.category_id},sub_sub_category_id.eq.${filters.category_id}`
      );
    }

    if (filters.min_price !== undefined) {
      query = query.gte("price", filters.min_price);
    }

    if (filters.max_price !== undefined) {
      query = query.lte("price", filters.max_price);
    }

    if (filters.condition) {
      query = query.eq("condition", filters.condition);
    }

    if (filters.location) {
      query = query.ilike("location", `%${filters.location}%`);
    }

    if (filters.is_negotiable !== undefined) {
      query = query.eq("is_negotiable", filters.is_negotiable);
    }

    // Apply pagination and sorting
    const limit = filters.limit || 20;
    const offset = filters.offset || 0;

    query = query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      console.error("Error searching products:", error);
      return { products: [], error };
    }

    return { products: data as Product[], error: null };
  } catch (error) {
    console.error("Exception searching products:", error);
    return { products: [], error };
  }
};

// Update product
export const updateProduct = async (
  productId: string,
  userId: string,
  updates: UpdateProductData
): Promise<{ product: Product | null; error: any | null }> => {
  try {
    // Clean updates object
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    const { data, error } = await supabase
      .from("products")
      .update(cleanUpdates)
      .eq("product_id", productId)
      .eq("user_id", userId) // Ensure user owns the product
      .select("*")
      .single();

    if (error) {
      console.error("Error updating product:", error);
      return { product: null, error };
    }

    return { product: data as Product, error: null };
  } catch (error) {
    console.error("Exception updating product:", error);
    return { product: null, error };
  }
};

// Delete product
export const deleteProduct = async (
  productId: string,
  userId: string
): Promise<{ success: boolean; error: any | null }> => {
  try {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("product_id", productId)
      .eq("user_id", userId); // Ensure user owns the product

    if (error) {
      console.error("Error deleting product:", error);
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception deleting product:", error);
    return { success: false, error };
  }
};

// Record product view
export const recordProductView = async (
  productId: string,
  viewerId?: string,
  ipAddress: string = "0.0.0.0"
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // Insert view record
    const { error: viewError } = await supabase.from("product_views").insert({
      product_id: productId,
      viewer_id: viewerId || null,
      ip_address: ipAddress,
    });

    if (viewError) {
      console.error("Error recording product view:", viewError);
      return { success: false, error: viewError };
    }

    // Increment view count in products table
    const { error: updateError } = await supabase.rpc(
      "increment_product_views",
      {
        product_id: productId,
      }
    );

    if (updateError) {
      console.error("Error incrementing view count:", updateError);
      // Don't fail the operation, just log the error
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception recording product view:", error);
    return { success: false, error };
  }
};

// Add product images
export const addProductImages = async (
  productId: string,
  imageUrls: string[]
): Promise<{ images: ProductImage[]; error: any | null }> => {
  try {
    const imageInserts = imageUrls.map((imageUrl) => ({
      product_id: productId,
      image_url: imageUrl,
    }));

    const { data, error } = await supabase
      .from("product_images")
      .insert(imageInserts)
      .select("*");

    if (error) {
      console.error("Error adding product images:", error);
      return { images: [], error };
    }

    return { images: data as ProductImage[], error: null };
  } catch (error) {
    console.error("Exception adding product images:", error);
    return { images: [], error };
  }
};

// Remove product image
export const removeProductImage = async (
  imageId: string,
  userId: string
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: imageData, error: fetchError } = await supabase
      .from("product_images")
      .select(
        `
        image_id,
        products!inner(user_id)
      `
      )
      .eq("image_id", imageId)
      .single();

    if (fetchError) {
      console.error("Error fetching image data:", fetchError);
      return { success: false, error: fetchError };
    }

    if (
      !imageData ||
      !Array.isArray(imageData.products) ||
      imageData.products.length === 0 ||
      imageData.products[0].user_id !== userId
    ) {
      return {
        success: false,
        error: { message: "Unauthorized to delete this image" },
      };
    }

    const { error } = await supabase
      .from("product_images")
      .delete()
      .eq("image_id", imageId);

    if (error) {
      console.error("Error removing product image:", error);
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception removing product image:", error);
    return { success: false, error };
  }
};

// Get featured products
export const getFeaturedProducts = async (
  limit: number = 10
): Promise<{ products: Product[]; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_featured", true)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching featured products:", error);
      return { products: [], error };
    }

    return { products: data as Product[], error: null };
  } catch (error) {
    console.error("Exception fetching featured products:", error);
    return { products: [], error };
  }
};

// get images for a product
export const getProductImages = async (
  productId: string
): Promise<{ images: string[]; error: any | null }> => {
  try {
    const { data, error } = await supabase
      .from("product_images")
      .select("image_url")
      .eq("product_id", productId);

    if (error) {
      console.error("Error fetching product images:", error);
      return { images: [], error };
    }

    const imageUrls = data.map((item) => item.image_url);
    return { images: imageUrls, error: null };
  } catch (error) {
    console.error("Exception fetching product images:", error);
    return { images: [], error };
  }
};

// Legacy support functions
export const handleUserProfile = async (user: any) => {
  const { exists, error } = await checkUserExists(user.id);
  return { exists, error };
};

export const resendOtp = async (email: string) => {
  return supabase.auth.resend({
    type: "signup",
    email: email,
  });
};

export const insertUserAfterOtpVerification = async (user: any, form: any) => {
  return createUserProfile(user, { name: form.name, phone: form.phone });
};

// like toggle
export async function toggleLike(userId: string, productId: string) {
  // Check if user already liked the product
  const { data, error } = await supabase
    .from("wishlists")
    .select("*")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .single();

  if (data) {
    // If exists, remove the like (unlike)
    const { error: deleteError } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);

    if (deleteError) {
      console.error("Error unliking product:", deleteError.message);
      return { liked: true, error: deleteError };
    }

    return { liked: false };
  } else {
    // If not liked yet, insert new like
    const { error: insertError } = await supabase.from("wishlists").insert({
      user_id: userId,
      product_id: productId,
    });

    if (insertError) {
      console.error("Error liking product:", insertError.message);
      return { liked: false, error: insertError };
    }

    return { liked: true };
  }
}

// is product liked by user

export async function isProductLikedByUser(userId: string, productId: string) {
  if (!userId) {
    return false;
  }
  const { data, error } = await supabase
    .from("wishlists")
    .select("*")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .single();

  if (error && error.code !== "PGRST116") {
    console.error("Error checking wishlist:", error.message);
    return false;
  }

  return !!data;
}

// Get product likes count
export async function getProductLikesCount(productId: string) {
  const { count, error } = await supabase
    .from("wishlists")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  if (error) {
    console.error("Error getting likes count:", error.message);
    return 0;
  }

  return count || 0;
}

// Add product view tracking
// This function tracks product views by inserting a record into the product_views table

export async function trackProductViewOnce(
  productId: string,
  userId: any,
  isGuest: boolean
) {
  if (isGuest) return; // Don't track guests

  // Try insert directly and ignore duplicate errors
  const { error } = await supabase.from("product_views").insert({
    product_id: productId,
    viewer_id: userId,
    ip_address: "0.0.0.0", // optional, placeholder
  });

  // If already inserted, ignore the duplicate key violation
  if (error && !error.message.includes("duplicate key")) {
    console.error("View tracking error:", error.message);
  }
}

// Get product views count
export async function getProductViewCount(productId: string) {
  const { count, error } = await supabase
    .from("product_views")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  if (error) {
    console.error("Count view error:", error.message);
    return 0;
  }

  return count ?? 0;
}

// Get the toatal views of the user
export async function getTotalViewsByUser(userId: string, isGuest: boolean) {
  // Step 1: Get product IDs created by this user
  if (isGuest) {
    return 0;
  }
  const { data: products, error: productError } = await supabase
    .from("products")
    .select("product_id")
    .eq("user_id", userId);

  if (productError || !products) {
    console.error("Failed to get user's products:", productError?.message);
    return 0;
  }

  const productIds = products.map((p) => p.product_id);

  if (productIds.length === 0) {
    return 0;
  }

  // Step 2: Count all views for those product IDs
  const { count, error: viewError } = await supabase
    .from("product_views")
    .select("view_id", { count: "exact", head: true })
    .in("product_id", productIds);

  if (viewError) {
    console.error("Failed to count views:", viewError.message);
    return 0;
  }

  return count ?? 0;
}

// Delete a message (only for sender)
export async function deleteMessage(
  messageId: string,
  userId: string
): Promise<boolean> {
  // First verify user is message sender
  const { data: message, error: fetchError } = await supabase
    .from("product_thread_messages")
    .select("sender_id")
    .eq("message_id", messageId)
    .single();

  if (fetchError || !message || message.sender_id !== userId) {
    console.error("Unauthorized message deletion attempt");
    return false;
  }

  const { error } = await supabase
    .from("product_thread_messages")
    .delete()
    .eq("message_id", messageId);

  if (error) {
    console.error("Error deleting message:", error);
    return false;
  }

  return true;
}

interface ProductSarch {
  product_id: string;
  title: string;
  price: number;
  status: "active" | "archived" | "draft"; // match your enum
  created_at: string;
}

export async function searchProductsByTerm(
  searchTerm: string,
  langCode: string = "en",
  pageSize: number = 20
): Promise<{ products: ProductWithRelations2[]; error: any }> {
  try {
    const { data, error } = await supabase.rpc("search_products_by_term", {
      search_term: searchTerm,
      lang_code: langCode,
      page_size: pageSize,
    });

    if (error) throw error;
    if (!data || data.length === 0) return { products: [], error: null };

    const products: ProductWithRelations2[] = [];

    for (const item of data) {
      const { data: fullData, error: enrichError } = await supabase
        .from("products")
        .select(
          `
          *,
          product_images (
            image_url
          ),
          users!products_user_id_fkey (
            user_id,
            full_name,
            profile_image
          )
        `
        )
        .eq("product_id", item.product_id)
        .single();

      if (enrichError) {
        console.error(
          "Enrichment error for product_id:",
          item.product_id,
          enrichError
        );
        continue;
      }

      products.push({
        ...item,
        ...fullData,
        images: fullData.product_images?.map((img: any) => img.image_url) || [],
        owner: {
          id: fullData.users.user_id,
          fullName: fullData.users.full_name,
          profileImage: fullData.users.profile_image,
        },
      });
    }

    return { products, error: null };
  } catch (error) {
    console.error("searchProductsByTerm error:", error);
    return { products: [], error };
  }
}
