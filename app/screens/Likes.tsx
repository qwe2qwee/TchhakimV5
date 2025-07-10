import LikeCard from "@/components/Likes/LikeCard";
import LikeCardSkeleton from "@/components/Likes/LikeCardSkeleton";
import NavTop from "@/components/Products/NavTop";
import NotfoundPage from "@/components/ui/NotfoundPage";
import GetCityName from "@/constants/GetArabicCityName";
import { translationsLikes } from "@/constants/langs/LikesLang";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { ProductList } from "@/types/product";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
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
  const { lang: language, user } = useAuth();

  // استخدام useRef لتجنب إعادة بناء الدوال عند تغيير الترجمة
  const t = translationsLikes[language] || translationsLikes.en;
  const fallbackT = translationsLikes.en;

  const mergedT = useMemo(
    () => ({
      ...fallbackT,
      ...t,
    }),
    [t]
  );

  const tRef = useRef(mergedT);

  useEffect(() => {
    tRef.current = mergedT;
  }, [mergedT]);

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
        profile_image,
        followers_count,
        following_count
      )
    )
  `
          )
          .eq("user_id", user.id)
          .not("products", "is", null)
          .order("added_at", { ascending: false });

        if (likedError) {
          console.error("Error fetching liked products:", likedError);
          setError(tRef.current.errorLoading);
          // عرض تنبيه للمستخدم
          Alert.alert(tRef.current.errorTitle, tRef.current.errorLoading, [
            { text: tRef.current.retry, onPress: () => fetchLikedProducts() },
          ]);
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
                followers_count: product.users.followers_count,
                following_count: product.users.following_count,
              },
              likedAt: like.added_at,
            };
          });

        setProducts(transformedProducts);
      } catch (error) {
        console.error("Exception fetching liked products:", error);
        setError(tRef.current.errorLoading);
        setProducts([]);

        // عرض تنبيه للمستخدم في حالة الخطأ
        Alert.alert(tRef.current.errorTitle, tRef.current.errorLoading, [
          { text: tRef.current.retry, onPress: () => fetchLikedProducts() },
        ]);
      } finally {
        setLoading(false);
        if (isRefresh) setRefreshing(false);
      }
    },
    [user?.id]
  );

  const handleProductUnliked = useCallback((productId: string) => {
    setProducts((prev) => {
      const newList = prev.filter((p) => p.product_id !== productId);
      return prev.length === newList.length ? prev : newList;
    });
  }, []);

  // تحسين keyExtractor للتأكد من وجود product_id
  const keyExtractor = useCallback(
    (item: ProductList, index: number) => item.product_id ?? `product-${index}`,
    []
  );

  const renderProduct = useCallback(
    ({ item }: { item: ProductList }) => {
      if (!item?.product_id || !item?.owner) return null;

      return (
        <View className="mb-5 bg-white">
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
              <Text className="text-white font-medium">
                {tRef.current.retry}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return <NotfoundPage text={tRef.current.noLikes} lang={language} />;
  }, [error, language, handleRetry]);

  // تحسين contentContainerStyle باستخدام useMemo
  const contentContainerStyle = useMemo(
    () =>
      ({
        flexGrow: 1,
        paddingBottom: products.length ? 20 : 0,
        justifyContent:
          products.length === 0 && !loading ? "center" : "flex-start",
      } as const),
    [products.length, loading]
  );

  // تحسين RefreshControl باستخدام useMemo
  const refreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={["#FF6E4E"]}
        tintColor="#FF6E4E"
      />
    ),
    [refreshing, onRefresh]
  );

  useEffect(() => {
    if (user?.id) {
      fetchLikedProducts();
    } else {
      // تنظيف البيانات عند خروج المستخدم
      setProducts([]);
      setLoading(false);
      setRefreshing(false);
      setError(null);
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
            keyExtractor={keyExtractor}
            renderItem={renderProduct}
            ListEmptyComponent={renderEmptyComponent}
            refreshControl={refreshControl}
            contentContainerStyle={contentContainerStyle}
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            windowSize={10}
            initialNumToRender={10}
            // إزالة getItemLayout لأن حجم العناصر غير ثابت
            // getItemLayout={(data, index) => ({
            //   length: 200,
            //   offset: 200 * index,
            //   index,
            // })}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default Likes;
