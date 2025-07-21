import React, { useCallback, useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import CardPP from "@/components/Products/CardPP";
import UserTop from "@/components/Products/UserTop";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { deleteProduct } from "@/lib/supabaseAPIS/Products";
import { LangType } from "@/types/authTypes";
import { ProductList } from "@/types/product";

// ثوابت
const RETRY_ATTEMPTS = 3;
const ITEM_HEIGHT = 200;

interface UseProductsHandlersProps {
  products: ProductList[];
  setProducts: React.Dispatch<React.SetStateAction<ProductList[]>>;
  loadingState: "idle" | "loading" | "refreshing" | "loadingMore";
  hasMore: boolean;
  currentUserId: string | null;
  retryState: {
    count: number;
    lastError: string | null;
  };
  toast: {
    message: string;
    type: "success" | "error";
    visible: boolean;
  };
  setToast: React.Dispatch<
    React.SetStateAction<{
      message: string;
      type: "success" | "error";
      visible: boolean;
    }>
  >;
  lang: LangType;
  t: any;
  productsRef: React.MutableRefObject<ProductList[]>;
  syncInProgressRef: React.MutableRefObject<boolean>;
  showToast: (type: "success" | "error", message: string) => void;
  // ✅ تم إصلاح تعريف syncProducts
  syncProducts: (options?: { reset?: boolean }) => Promise<void>;
  isComponentMountedRef: React.MutableRefObject<boolean>;
  handleEndReachedRef: React.MutableRefObject<number | null>;
}

export const useProductsHandlers = ({
  products,
  setProducts,
  loadingState,
  hasMore,
  currentUserId,
  retryState,
  toast,
  setToast,
  lang,
  t,
  productsRef,
  syncInProgressRef,
  showToast,
  syncProducts,
  isComponentMountedRef,
  handleEndReachedRef,
}: UseProductsHandlersProps) => {
  // دالة إخفاء Toast
  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, [setToast]);

  // تحسين حذف المنتج مع حذف الصور في الخلفية
  const handleDeleteProduct = useCallback(
    async (productId: string) => {
      if (!currentUserId) {
        console.error("No current user ID available");
        return;
      }

      try {
        const { success, error } = await deleteProduct(
          productId,
          currentUserId
        );

        if (error) {
          console.error("Error deleting product:", error);
          showToast("error", t.errorDeleting || "خطأ في حذف المنتج");
          return;
        }

        if (success) {
          const productToDelete = productsRef.current.find(
            (product) => product.product_id === productId
          );

          // حذف المنتج من القائمة فوراً
          setProducts((prevProducts) =>
            prevProducts.filter((product) => product.product_id !== productId)
          );

          showToast("success", t.productDeleted || "تم حذف المنتج بنجاح");

          // حذف الصور في الخلفية
          if (productToDelete?.images) {
            deleteAllFromE2(productToDelete.images).catch((imageError) => {
              console.warn("Error deleting images:", imageError);
            });
          }
        }
      } catch (error) {
        console.error("Error deleting product:", error);
        showToast("error", t.errorDeleting || "خطأ في حذف المنتج");
      }
    },
    [
      currentUserId,
      showToast,
      t.errorDeleting,
      t.productDeleted,
      productsRef,
      setProducts,
    ]
  );

  // تحسين renderProduct
  const renderProduct = useCallback(
    ({ item }: { item: ProductList }) => {
      const timeAgo = calculateTimeAgo(item.created_at, lang);
      const city = GetCityName(
        item.location || t.unknownCity || "مدينة غير معروفة",
        lang
      );

      return (
        <View style={{ marginTop: 13 }}>
          <UserTop
            timeAgo={timeAgo}
            city={city}
            item={item}
            onDelete={() => handleDeleteProduct(item.product_id)}
          />
          <CardPP item={item} language={lang} />
        </View>
      );
    },
    [lang, handleDeleteProduct, t.unknownCity]
  );

  // تحسين keyExtractor
  const keyExtractor = useCallback(
    (item: ProductList) => `product-${item.product_id.toString()}`,
    []
  );

  // تحسين getItemLayout
  const getItemLayout = useCallback(
    (data: ArrayLike<ProductList> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  // تحسين handleEndReached مع throttling أفضل
  const handleEndReached = useCallback(() => {
    if (
      hasMore &&
      loadingState === "idle" &&
      retryState.count === 0 &&
      !syncInProgressRef.current
    ) {
      if (handleEndReachedRef.current) {
        clearTimeout(handleEndReachedRef.current);
      }

      handleEndReachedRef.current = setTimeout(() => {
        // ✅ تم إصلاح استدعاء syncProducts
        syncProducts();
      }, 300);
    }
  }, [
    hasMore,
    loadingState,
    retryState.count,
    syncProducts,
    syncInProgressRef,
    handleEndReachedRef,
  ]);

  // مكون إعادة المحاولة
  const RetryComponent = useMemo(() => {
    if (retryState.count > 0) {
      return (
        <View style={{ padding: 20, alignItems: "center" }}>
          <ActivityIndicator size="small" color="#FF6E4E" />
          <Text style={{ marginTop: 10, color: "#666", fontSize: 14 }}>
            {t.retrying ||
              `جاري إعادة المحاولة... (${retryState.count}/${RETRY_ATTEMPTS})`}
          </Text>
        </View>
      );
    }
    return null;
  }, [retryState.count, t.retrying]);

  const ListFooterComponent = useMemo(() => {
    if (loadingState === "loadingMore") {
      return (
        <View style={{ padding: 20, alignItems: "center" }}>
          <ActivityIndicator size="large" color="#FF6E4E" />
        </View>
      );
    }

    return RetryComponent;
  }, [loadingState, RetryComponent]);

  return {
    hideToast,
    handleDeleteProduct,
    renderProduct,
    keyExtractor,
    getItemLayout,
    handleEndReached,
    RetryComponent,
    ListFooterComponent,
  };
};
