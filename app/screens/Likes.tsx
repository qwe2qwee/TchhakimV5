import LikeCard from "@/components/Likes/LikeCard";
import LikeCardSkeleton from "@/components/Likes/LikeCardSkeleton";
import NavTop from "@/components/Products/NavTop";
import NotfoundPage from "@/components/ui/NotfoundPage";
import GetCityName from "@/constants/GetArabicCityName";
import { translationsLikes } from "@/constants/langs/LikesLang";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductList } from "@/types/product";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Likes = () => {
  const [products, setProducts] = useState<ProductList[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, lang: language } = useAuthStore();
  const t = translationsLikes[language] || translationsLikes.en;

  const fetchLikedProducts = useCallback(
    async (isRefresh = false) => {
      try {
        if (!user?.id) {
          setProducts([]);
          return;
        }

        if (!isRefresh) setLoading(true);
        setError(null);

        const { data: likedData, error: likedError } = await supabase
          .from("wishlists")
          .select(
            `
    added_at,
    products (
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
  `
          )
          .eq("user_id", user.id)
          .not("products", "is", null)
          .order("added_at", { ascending: false });

        if (likedError) {
          console.error("Error fetching liked products:", likedError);
          setError(t.errorLoading);
          return;
        }

        if (!likedData || likedData.length === 0) {
          setProducts([]);
          return;
        }

        const transformedProducts = likedData
          .filter((like: any) => like.products && like.products.users)
          .map((like: any) => {
            const product = like.products;
            return {
              ...product,
              images: (product?.product_images ?? []).map(
                (img: any) => img.image_url
              ),
              owner: {
                id: product.users.user_id,
                fullName: product.users.full_name,
                profileImage: product.users.profile_image,
              },
              likedAt: like.added_at,
            };
          });

        setProducts(transformedProducts);
      } catch (error) {
        console.error("Exception fetching liked products:", error);
        setError(t.errorLoading);
        setProducts([]);
      } finally {
        setLoading(false);
        if (isRefresh) setRefreshing(false);
      }
    },
    [user?.id, t.errorLoading]
  );

  const handleProductUnliked = useCallback((productId: string) => {
    setProducts((prev) => {
      const newList = prev.filter((p) => p.product_id !== productId);
      return prev.length === newList.length ? prev : newList;
    });
  }, []);

  const renderProduct = useCallback(
    ({ item }: { item: ProductList }) => {
      if (!item?.product_id || !item?.owner) return null;

      return (
        <View className="mb-5 bg-white" key={item.product_id}>
          <LikeCard
            item={item as any}
            onProductUnliked={handleProductUnliked}
            City={GetCityName(item.location)}
          />
        </View>
      );
    },
    [handleProductUnliked]
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLikedProducts(true);
  }, [fetchLikedProducts]);

  const handleRetry = useCallback(() => {
    setError(null);
    fetchLikedProducts();
  }, [fetchLikedProducts]);

  const renderEmptyComponent = useCallback(() => {
    if (error) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <NotfoundPage text={error} lang={language} />
          <View className="mt-4">
            <TouchableOpacity
              onPress={handleRetry}
              className="bg-primary px-6 py-3 rounded-lg"
            >
              <Text className="text-white font-medium">{t.retry}</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return <NotfoundPage text={t.noLikes} lang={language} />;
  }, [error, language, handleRetry, t.retry, t.noLikes]);

  const contentContainerStyle = {
    flexGrow: 1,
    paddingBottom: products.length ? 20 : 0,
    justifyContent: products.length === 0 && !loading ? "center" : "flex-start",
  } as const;

  useEffect(() => {
    if (user?.id) {
      fetchLikedProducts();
    }
  }, [user?.id, fetchLikedProducts]);

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-bgcolor">
      <View style={{ paddingHorizontal: 3 }}>
        <NavTop title={t.title} />
        {loading && !refreshing ? (
          <LikeCardSkeleton />
        ) : (
          <FlatList
            data={products}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.product_id}
            renderItem={renderProduct}
            ListEmptyComponent={renderEmptyComponent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={["#FF6E4E"]}
                tintColor="#FF6E4E"
              />
            }
            contentContainerStyle={contentContainerStyle}
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            windowSize={10}
            initialNumToRender={10}
            getItemLayout={(data, index) => ({
              length: 200,
              offset: 200 * index,
              index,
            })}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default Likes;
