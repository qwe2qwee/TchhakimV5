// services/productService.ts
import { uuidMap } from "@/constants";
import { supabase } from "@/lib/supabase";
import { ProductWithImages } from "@/types/category";

export const fetchFilteredProducts = async (
  main_category_id: string | null,
  sub_category_id: string | null,
  sub_sub_category_id: string | null,
  limit: number = 20,
  offset: number = 0
): Promise<ProductWithImages[]> => {
  try {
    const { data, error } = await supabase.rpc("get_filtered_products", {
      p_main_category_id: main_category_id ? uuidMap[main_category_id] : null,
      p_sub_category_id: sub_category_id ? uuidMap[sub_category_id] : null,
      p_sub_sub_category_id: sub_sub_category_id
        ? uuidMap[sub_sub_category_id]
        : null,
      p_limit: limit,
      p_offset: offset,
    });

    if (error) {
      console.error("Error fetching filtered products:", error);
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    return data ?? [];
  } catch (error) {
    console.error("Exception fetching filtered products:", error);
    throw error;
  }
};

// ===================================
