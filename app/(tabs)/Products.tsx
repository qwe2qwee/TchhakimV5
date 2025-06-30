import NotfoundPage from "@/components/ui/NotfoundPage";
import { ProductList } from "@/types/product";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CardPP from "@/components/Products/CardPP";
import CardProductSkeleton from "@/components/Products/CardProductSkeleton";
import NavTop from "@/components/Products/NavTop";
import UserTop from "@/components/Products/UserTop";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { translationPorducts } from "@/constants/langs/ProductsLang";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { deleteProduct, getMyProducts } from "@/lib/supabaseAPIS/Products";
import { GuestPrompt } from "../../components/Auth/GuestPrompt";
import { useAuthStore } from "../../stores/useAuthStore";

const Products = () => {
  const user = useAuthStore((state) => state.user);
  const isGuest = !user || user.isGuest;
  const lang = useAuthStore((state) => state.lang);

  const [products, setProducts] = useState<ProductList[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // useRef لتتبع products داخل handleDeleteProduct
  const productsRef = useRef(products);

  const t = translationPorducts[lang] || translationPorducts.ar;

  // تحديث productsRef عند تغيير products
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // Get current user ID
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const { user: currentUser } = await getCurrentUser();
        if (currentUser) {
          setCurrentUserId(currentUser.id);
        }
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };

    fetchCurrentUser();
  }, []);

  const syncProducts = async ({ reset }: { reset?: boolean } = {}) => {
    if (!currentUserId) {
      setLoading(false);
      return;
    }

    reset
      ? setIsRefreshing(true)
      : offset === 0
      ? setLoading(true)
      : setLoadingMore(true);

    try {
      const currentOffset = reset ? 0 : offset;
      const {
        products: fetchedProducts,
        nextOffset,
        error,
      } = await getMyProducts(
        currentUserId,
        20, // Fetch 20 products per page
        currentOffset
      );

      if (error) {
        console.error("Error fetching products:", error);
        return;
      }

      if (reset) {
        setProducts(fetchedProducts);
        setOffset(nextOffset || fetchedProducts.length);
        setHasMore(nextOffset !== null);
      } else {
        if (fetchedProducts.length > 0) {
          setProducts((prev) => {
            // تصفية المنتجات المكررة
            const existingIds = new Set(prev.map((p) => p.product_id));
            const filteredProducts = fetchedProducts.filter(
              (p) => !existingIds.has(p.product_id)
            );
            return [...prev, ...filteredProducts];
          });
          setOffset(nextOffset || currentOffset + fetchedProducts.length);
          setHasMore(nextOffset !== null);
        } else {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error("Error syncing products:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      syncProducts();
    }
  }, [currentUserId]);

  const refreshProducts = useCallback(() => {
    setOffset(0);
    setHasMore(true);
    syncProducts({ reset: true });
  }, []);

  const handleEndReached = useCallback(() => {
    if (hasMore && !loadingMore && !loading) {
      syncProducts();
    }
  }, [hasMore, loadingMore, loading]);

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
          throw new Error(t.errorDeleting);
        }

        if (success) {
          // استخدام productsRef بدلاً من products للحصول على القيمة الحالية
          const images =
            productsRef.current.find(
              (product) => product.product_id === productId
            )?.images || [];
          deleteAllFromE2(images);

          setProducts((prevProducts) =>
            prevProducts.filter((product) => product.product_id !== productId)
          );
        }
      } catch (error) {
        console.error("Error deleting product:", error);
        throw new Error(t.errorDeleting);
      }
    },
    [currentUserId, t.errorDeleting]
  ); // إزالة products من dependencies

  const renderProduct = useCallback(
    ({ item }: { item: ProductList }) => {
      const timeAgo = calculateTimeAgo(item.created_at, lang);
      const city = GetCityName(item.location || "Unknown City", lang);

      return (
        <View className="mb-5 bg-white mx-4">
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
    [lang, handleDeleteProduct]
  );

  // Enhanced Loading State with Skeleton
  const renderSkeletonLoading = () => (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10 }}>
      <View className="mb-4">
        <NavTop logo title={t.headerTitle} containerS={"w-14 h-14"} />
      </View>
      {[...Array(3)].map((_, index) => (
        <CardProductSkeleton key={`skeleton-${index}`} />
      ))}
    </SafeAreaView>
  );

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="viewProducts"
        icon="bookmark-outline"
        lang={lang}
      />
    );
  }

  if (loading) {
    return renderSkeletonLoading();
  }

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-white">
      <FlatList
        data={products}
        showsVerticalScrollIndicator={false}
        ListHeaderComponentStyle={{ paddingHorizontal: 20, paddingTop: 7 }}
        ListHeaderComponent={() => (
          <NavTop logo title={t.headerTitle} containerS={"w-14 h-14"} />
        )}
        keyExtractor={(item) => item.product_id}
        renderItem={renderProduct}
        ListEmptyComponent={() => (
          <NotfoundPage text={t.noProducts} lang={lang} />
        )}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.7}
        ListFooterComponent={() =>
          loadingMore ? (
            <View style={{ padding: 20 }}>
              <ActivityIndicator size="large" color="#FF6E4E" />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshProducts}
          />
        }
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
        getItemLayout={(data, index) => ({
          length: 200, // Approximate height of each item
          offset: 200 * index,
          index,
        })}
      />
    </SafeAreaView>
  );
};

export default React.memo(Products);
