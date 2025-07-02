import { uuidMap } from "@/constants";
import {
  CreateProductData,
  ProductImage,
  ProductList,
  ProductWithRelations,
  ProductWithRelations2,
  UpdateProductData,
} from "@/types/product";
import { Product } from "@/types/supabase";
import { trackUserActivity } from "../lastSeenTracker";
import { supabase } from "../supabase";

// ===============================
////////// Product CRUD //////////
// ===============================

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

// Create a new product and its message thread
export const createProduct = async (
  userId: string,
  productData: CreateProductData
): Promise<{ product: Product | null; error: any | null }> => {
  try {
    trackUserActivity("PURCHASE");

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
  trackUserActivity("PURCHASE");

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

// Update product with image and tag handling
export const updateProduct = async (
  productId: string,
  userId: string,
  updates: UpdateProductData & { images?: string[]; tag_ids?: string[] }
): Promise<{ product: Product | null; error: any | null }> => {
  try {
    // Separate images and tags from other updates
    const { images, tag_ids, ...productUpdates } = updates;

    trackUserActivity("PURCHASE");

    // Clean updates object (remove undefined values and non-product table fields)
    const cleanUpdates = Object.fromEntries(
      Object.entries(productUpdates).filter(([_, value]) => value !== undefined)
    );

    // Convert category IDs using uuidMap if they exist (same as createProduct)
    if (typeof cleanUpdates.main_category_id === "string") {
      cleanUpdates.main_category_id =
        uuidMap[cleanUpdates.main_category_id] || cleanUpdates.main_category_id;
    }
    if (cleanUpdates.sub_category_id !== undefined) {
      cleanUpdates.sub_category_id =
        cleanUpdates.sub_category_id !== null
          ? typeof cleanUpdates.sub_category_id === "string" ||
            typeof cleanUpdates.sub_category_id === "number"
            ? uuidMap[cleanUpdates.sub_category_id] ||
              cleanUpdates.sub_category_id
            : cleanUpdates.sub_category_id
          : null;
    }
    if (cleanUpdates.sub_sub_category_id !== undefined) {
      cleanUpdates.sub_sub_category_id =
        cleanUpdates.sub_sub_category_id !== null
          ? typeof cleanUpdates.sub_sub_category_id === "string" ||
            typeof cleanUpdates.sub_sub_category_id === "number"
            ? uuidMap[cleanUpdates.sub_sub_category_id] ||
              cleanUpdates.sub_sub_category_id
            : cleanUpdates.sub_sub_category_id
          : null;
    }

    // Update the main product data
    const { data: productData, error: productError } = await supabase
      .from("products")
      .update(cleanUpdates)
      .eq("product_id", productId)
      .eq("user_id", userId) // Ensure user owns the product
      .select("*")
      .single();

    if (productError) {
      console.error("Error updating product:", productError);
      return { product: null, error: productError };
    }

    // Handle image updates if provided
    if (images !== undefined) {
      // First, delete existing images for this product
      const { error: deleteImagesError } = await supabase
        .from("product_images")
        .delete()
        .eq("product_id", productId);

      if (deleteImagesError) {
        console.error("Error deleting existing images:", deleteImagesError);
        // Continue with the update but log the error
      }

      // Then, insert new images if any
      if (images.length > 0) {
        const imageInserts = images.map((imageUrl) => ({
          product_id: productId,
          image_url: imageUrl,
        }));

        const { error: insertImagesError } = await supabase
          .from("product_images")
          .insert(imageInserts);

        if (insertImagesError) {
          console.error("Error inserting new images:", insertImagesError);
          // Continue with the update but log the error
        }
      }
    }

    // Handle tag updates if provided
    if (tag_ids !== undefined) {
      // First, delete existing tags for this product
      const { error: deleteTagsError } = await supabase
        .from("product_tags")
        .delete()
        .eq("product_id", productId);

      if (deleteTagsError) {
        console.error("Error deleting existing tags:", deleteTagsError);
        // Continue with the update but log the error
      }

      // Then, insert new tags if any
      if (tag_ids.length > 0) {
        const tagInserts = tag_ids.map((tagId) => ({
          product_id: productId,
          tag_id: tagId,
        }));

        const { error: insertTagsError } = await supabase
          .from("product_tags")
          .insert(tagInserts);

        if (insertTagsError) {
          console.error("Error inserting new tags:", insertTagsError);
          // Continue with the update but log the error
        }
      }
    }

    return { product: productData as Product, error: null };
  } catch (error) {
    console.error("Exception updating product:", error);
    return { product: null, error };
  }
};

// Add individual images to existing product
export const addImagesToProduct = async (
  productId: string,
  userId: string,
  imageUrls: string[]
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: product, error: verifyError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (verifyError || !product || product.user_id !== userId) {
      return {
        success: false,
        error: { message: "Unauthorized or product not found" },
      };
    }

    // Insert new images
    const imageInserts = imageUrls.map((imageUrl) => ({
      product_id: productId,
      image_url: imageUrl,
    }));

    const { error: insertError } = await supabase
      .from("product_images")
      .insert(imageInserts);

    if (insertError) {
      console.error("Error adding images:", insertError);
      return { success: false, error: insertError };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception adding images to product:", error);
    return { success: false, error };
  }
};

// Remove specific images from product
export const removeImagesFromProduct = async (
  productId: string,
  userId: string,
  imageUrls: string[]
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: product, error: verifyError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (verifyError || !product || product.user_id !== userId) {
      return {
        success: false,
        error: { message: "Unauthorized or product not found" },
      };
    }

    // Delete specific images
    const { error: deleteError } = await supabase
      .from("product_images")
      .delete()
      .eq("product_id", productId)
      .in("image_url", imageUrls);

    if (deleteError) {
      console.error("Error removing images:", deleteError);
      return { success: false, error: deleteError };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception removing images from product:", error);
    return { success: false, error };
  }
};

// Update product tags specifically
export const updateProductTags = async (
  productId: string,
  userId: string,
  tagIds: string[]
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: product, error: verifyError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (verifyError || !product || product.user_id !== userId) {
      return {
        success: false,
        error: { message: "Unauthorized or product not found" },
      };
    }

    // Delete existing tags
    const { error: deleteError } = await supabase
      .from("product_tags")
      .delete()
      .eq("product_id", productId);

    if (deleteError) {
      console.error("Error deleting existing tags:", deleteError);
      return { success: false, error: deleteError };
    }

    // Insert new tags if any
    if (tagIds.length > 0) {
      const tagInserts = tagIds.map((tagId) => ({
        product_id: productId,
        tag_id: tagId,
      }));

      const { error: insertError } = await supabase
        .from("product_tags")
        .insert(tagInserts);

      if (insertError) {
        console.error("Error inserting new tags:", insertError);
        return { success: false, error: insertError };
      }
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception updating product tags:", error);
    return { success: false, error };
  }
};

// Remove specific tags from product
export const removeTagsFromProduct = async (
  productId: string,
  userId: string,
  tagIds: string[]
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: product, error: verifyError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (verifyError || !product || product.user_id !== userId) {
      return {
        success: false,
        error: { message: "Unauthorized or product not found" },
      };
    }

    // Delete specific tags
    const { error: deleteError } = await supabase
      .from("product_tags")
      .delete()
      .eq("product_id", productId)
      .in("tag_id", tagIds);

    if (deleteError) {
      console.error("Error removing tags:", deleteError);
      return { success: false, error: deleteError };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception removing tags from product:", error);
    return { success: false, error };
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

// Get products created by the current user with images and pagination
export const getMyProducts = async (
  userId: string,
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
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching user products:", error);
      return { products: [], total: count || 0, nextOffset: null, error };
    }

    // Format the response to include images array
    const formatted = (rows ?? []).map((row) => {
      const productImages = row.product_images as { image_url: string }[];
      const images = productImages.map((img) => img.image_url);
      const { product_images, ...rest } = row;
      return {
        ...rest,
        images,
      };
    });

    // Calculate next offset for pagination
    const nextOffset = rows?.length === limit ? offset + limit : null;

    return {
      products: formatted,
      total: count || 0,
      nextOffset,
      error: null,
    };
  } catch (err) {
    console.error("Exception fetching user products:", err);
    return { products: [], total: 0, nextOffset: null, error: err };
  }
};

// Get products by status for the current user
export const getMyProductsByStatus = async (
  userId: string,
  status: "active" | "sold" | "draft" | "pending",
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
      .eq("user_id", userId)
      .eq("status", status)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching user products by status:", error);
      return { products: [], total: count || 0, nextOffset: null, error };
    }

    const formatted = (rows ?? []).map((row) => {
      const productImages = row.product_images as { image_url: string }[];
      const images = productImages.map((img) => img.image_url);
      const { product_images, ...rest } = row;
      return {
        ...rest,
        images,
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
    console.error("Exception fetching user products by status:", err);
    return { products: [], total: 0, nextOffset: null, error: err };
  }
};
// ===============================
////////// Product Helpers
// ===============================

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
// Add tags to existing product tags
export const addTagsToProduct = async (
  productId: string,
  userId: string,
  tagIds: string[]
): Promise<{ success: boolean; error: any | null }> => {
  try {
    // First verify the user owns the product
    const { data: product, error: verifyError } = await supabase
      .from("products")
      .select("user_id")
      .eq("product_id", productId)
      .single();

    if (verifyError || !product || product.user_id !== userId) {
      return {
        success: false,
        error: { message: "Unauthorized or product not found" },
      };
    }

    // Insert new tags
    const tagInserts = tagIds.map((tagId) => ({
      product_id: productId,
      tag_id: tagId,
    }));

    const { error: insertError } = await supabase
      .from("product_tags")
      .insert(tagInserts);

    if (insertError) {
      console.error("Error adding tags:", insertError);
      return { success: false, error: insertError };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Exception adding tags to product:", error);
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

// If you need to add a new function to Products.ts for fetching liked products
export const getLikedProductsByUser = async (
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<{
  products: (ProductWithRelations & { likedAt: string })[];
  total: number;
  nextOffset: number | null;
  error: any | null;
}> => {
  try {
    const {
      data: likedData,
      count,
      error,
    } = await supabase
      .from("wishlists")
      .select(
        `
          added_at,
          products!inner (
            *,
            product_images (
              image_url
            ),
            users!products_user_id_fkey (
              user_id,
              full_name,
              profile_image
            )
          )
        `,
        { count: "exact" }
      )
      .eq("user_id", userId)
      .order("added_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching liked products:", error);
      return { products: [], total: count || 0, nextOffset: null, error };
    }

    const products = (likedData || []).map((like: any) => {
      const product = like.products;
      return {
        ...product,
        images: product.product_images?.map((img: any) => img.image_url) || [],
        owner: {
          id: product.users.user_id,
          fullName: product.users.full_name,
          profileImage: product.users.profile_image,
        },
        likedAt: like.added_at,
      };
    });

    const nextOffset = likedData?.length === limit ? offset + limit : null;

    return {
      products,
      total: count || 0,
      nextOffset,
      error: null,
    };
  } catch (err) {
    console.error("Exception fetching liked products:", err);
    return { products: [], total: 0, nextOffset: null, error: err };
  }
};
