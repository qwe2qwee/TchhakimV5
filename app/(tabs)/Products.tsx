import NotfoundPage from "@/components/ui/NotfoundPage";
import { ProductList } from "@/types/product";
import { useFocusEffect } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  FlatList,
  Platform,
  RefreshControl,
  Text,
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
import { useAuth } from "@/hooks/useAuth";
import { deleteAllFromE2 } from "@/lib/idriveE2Simple";
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { deleteProduct, getMyProducts } from "@/lib/supabaseAPIS/Products";
import { GuestPrompt } from "../../components/Auth/GuestPrompt";

// تحسين أنواع البيانات
type LoadingState = "idle" | "loading" | "refreshing" | "loadingMore";
type RetryState = {
  count: number;
  lastError: string | null;
};

// ثوابت التحسين
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;
const ITEMS_PER_PAGE = 20;
const ITEM_HEIGHT = 200;
const BATCH_SIZE = 10;

// مكون Toast مخصص للـ Expo
const ToastComponent = ({
  message,
  type,
  visible,
  onHide,
}: {
  message: string;
  type: "success" | "error";
  visible: boolean;
  onHide: () => void;
}) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onHide, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  return (
    <View
      style={{
        position: "absolute",
        top: Platform.OS === "ios" ? 60 : 40,
        left: 20,
        right: 20,
        backgroundColor: type === "success" ? "#4CAF50" : "#F44336",
        padding: 16,
        borderRadius: 8,
        zIndex: 1000,
        elevation: 1000,
      }}
    >
      <Text style={{ color: "white", fontSize: 16, textAlign: "center" }}>
        {message}
      </Text>
    </View>
  );
};

const Products = () => {
  const { lang, user } = useAuth();
  const isGuest = !user || user.isGuest;

  const [products, setProducts] = useState<ProductList[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [offset, setOffset] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [retryState, setRetryState] = useState<RetryState>({
    count: 0,
    lastError: null,
  });
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
    visible: boolean;
  }>({
    message: "",
    type: "success",
    visible: false,
  });

  // تحسين useRef مع الأنواع الصحيحة
  const productsRef = useRef<ProductList[]>([]);
  const isComponentMountedRef = useRef<boolean>(true);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const handleEndReachedRef = useRef<number | null>(null);
  const retryTimeoutRef = useRef<number | null>(null);
  const syncInProgressRef = useRef<boolean>(false);
  const initialLoadRef = useRef<boolean>(false); // ✅ تتبع التحميل الأولي

  const t = translationPorducts[lang] || translationPorducts.ar;

  // تحديث productsRef عند تغيير products
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // تنظيف عند unmount
  useEffect(() => {
    return () => {
      isComponentMountedRef.current = false;
      if (handleEndReachedRef.current) {
        clearTimeout(handleEndReachedRef.current);
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // دالة عرض Toast
  const showToast = useCallback(
    (type: "success" | "error", message: string) => {
      setToast({ message, type, visible: true });
    },
    []
  );

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  // دالة إعادة المحاولة مع Exponential Backoff
  const retryWithBackoff = useCallback(
    async (
      operation: () => Promise<void>,
      attempt: number = 0
    ): Promise<void> => {
      try {
        await operation();
        setRetryState({ count: 0, lastError: null });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";

        if (attempt < RETRY_ATTEMPTS) {
          const delay = RETRY_DELAY * Math.pow(2, attempt);
          setRetryState({ count: attempt + 1, lastError: errorMessage });

          retryTimeoutRef.current = setTimeout(() => {
            retryWithBackoff(operation, attempt + 1);
          }, delay);
        } else {
          setRetryState({ count: 0, lastError: errorMessage });
          showToast("error", t.errorNetwork || "تحقق من الاتصال بالإنترنت");
        }
      }
    },
    [showToast, t.errorNetwork]
  );

  // مراقبة حالة التطبيق مع تحسينات
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // التطبيق عاد للمقدمة - تحديث البيانات فقط إذا لزم الأمر
        if (
          currentUserId &&
          products.length > 0 &&
          retryState.count === 0 &&
          !syncInProgressRef.current
        ) {
          refreshProducts();
        }
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => subscription?.remove();
  }, [currentUserId, products.length, retryState.count]);

  // الحصول على معرف المستخدم الحالي
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const { data: currentUser } = await getCurrentUser(lang);
        if (
          currentUser &&
          isComponentMountedRef.current &&
          currentUser.id !== currentUserId
        ) {
          setCurrentUserId(currentUser.id);
        }
      } catch (error) {
        console.error("Error fetching current user:", error);
        showToast("error", t.errorFetchingUser || "خطأ في جلب بيانات المستخدم");
      }
    };

    fetchCurrentUser();
  }, [lang, showToast, t.errorFetchingUser, currentUserId]);

  // ✅ تحسين syncProducts - إزالة dependencies التي تسبب إعادة الإنشاء
  const syncProducts = useCallback(
    async ({ reset }: { reset?: boolean } = {}) => {
      if (
        !currentUserId ||
        !isComponentMountedRef.current ||
        syncInProgressRef.current
      ) {
        return;
      }

      // منع الطلبات المتداخلة
      if (loadingState === "loading" || loadingState === "loadingMore") {
        return;
      }

      syncInProgressRef.current = true;

      const newLoadingState: LoadingState = reset
        ? "refreshing"
        : offset === 0
        ? "loading"
        : "loadingMore";

      setLoadingState(newLoadingState);

      const fetchProducts = async () => {
        const currentOffset = reset ? 0 : offset;
        const {
          products: fetchedProducts,
          nextOffset,
          error,
        } = await getMyProducts(currentUserId, ITEMS_PER_PAGE, currentOffset);

        if (!isComponentMountedRef.current) return;

        if (error) {
          throw new Error(error);
        }

        if (reset) {
          setProducts(fetchedProducts);
          setOffset(nextOffset ?? fetchedProducts.length);
          setHasMore(nextOffset !== null && fetchedProducts.length > 0);
        } else {
          if (fetchedProducts.length > 0) {
            setProducts((prev) => {
              const existingIds = new Set(prev.map((p) => p.product_id));
              const filteredProducts = fetchedProducts.filter(
                (p) => !existingIds.has(p.product_id)
              );
              return [...prev, ...filteredProducts];
            });
            setOffset(nextOffset ?? currentOffset + fetchedProducts.length);
            setHasMore(nextOffset !== null && fetchedProducts.length > 0);
          } else {
            setHasMore(false);
          }
        }
      };

      try {
        await retryWithBackoff(fetchProducts);
      } catch (error) {
        console.error("Error syncing products:", error);
        if (reset) {
          showToast(
            "error",
            t.errorFetchingProducts || "حدث خطأ أثناء جلب المنتجات"
          );
        }
      } finally {
        if (isComponentMountedRef.current) {
          setLoadingState("idle");
          syncInProgressRef.current = false;
        }
      }
    },
    [currentUserId, retryWithBackoff, showToast, t.errorFetchingProducts]
    // ✅ إزالة offset, loadingState من dependencies
  );

  // ✅ تحسين useFocusEffect - تشغيل مرة واحدة فقط للتحميل الأولي
  useFocusEffect(
    useCallback(() => {
      if (
        currentUserId &&
        !initialLoadRef.current &&
        products.length === 0 &&
        loadingState === "idle" &&
        !syncInProgressRef.current
      ) {
        initialLoadRef.current = true;
        syncProducts({ reset: true });
      }
    }, [currentUserId, syncProducts])
    // ✅ إزالة products.length, loadingState من dependencies
  );

  // ✅ تحديث البيانات عند تغيير المستخدم
  useEffect(() => {
    if (currentUserId && initialLoadRef.current) {
      // إعادة تعيين للمستخدم الجديد
      initialLoadRef.current = false;
      setProducts([]);
      setOffset(0);
      setHasMore(true);
    }
  }, [currentUserId]);

  const refreshProducts = useCallback(() => {
    if (loadingState === "idle" && !syncInProgressRef.current) {
      setOffset(0);
      setHasMore(true);
      setRetryState({ count: 0, lastError: null });
      syncProducts({ reset: true });
    }
  }, [syncProducts, loadingState]);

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
        syncProducts();
      }, 300);
    }
  }, [hasMore, loadingState, retryState.count, syncProducts]);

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
              // لا نعرض خطأ للمستخدم هنا لأن المنتج تم حذفه بنجاح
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
      t.confirmDelete,
      t.confirmDeleteMessage,
      t.cancel,
      t.delete,
      t.errorDeleting,
      t.productDeleted,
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

  // المكونات المحسنة
  const renderSkeletonLoading = useMemo(
    () => (
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 10 }}>
        <View className="mb-4">
          <NavTop logo title={t.headerTitle} containerS={"w-14 h-14"} />
        </View>
        {[...Array(5)].map((_, index) => (
          <CardProductSkeleton key={`skeleton-${index}`} />
        ))}
      </SafeAreaView>
    ),
    [t.headerTitle]
  );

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

  const ListHeaderComponent = useMemo(
    () => <NavTop logo title={t.headerTitle} containerS={"w-14 h-14"} />,
    [t.headerTitle]
  );

  const ListEmptyComponent = useMemo(
    () => (
      <View style={{ flex: 1, paddingTop: 50 }}>
        <NotfoundPage text={t.noProducts} lang={lang} />
      </View>
    ),
    [t.noProducts, lang]
  );

  if (isGuest) {
    return (
      <GuestPrompt
        messageKey="manageProducts"
        icon="settings-outline"
        lang={lang}
      />
    );
  }

  if (loadingState === "loading") {
    return renderSkeletonLoading;
  }

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-white">
      <FlatList
        data={products}
        showsVerticalScrollIndicator={false}
        ListHeaderComponentStyle={{ paddingHorizontal: 20, paddingTop: 7 }}
        ListHeaderComponent={ListHeaderComponent}
        keyExtractor={keyExtractor}
        renderItem={renderProduct}
        ListEmptyComponent={ListEmptyComponent}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={ListFooterComponent}
        refreshControl={
          <RefreshControl
            refreshing={loadingState === "refreshing"}
            onRefresh={refreshProducts}
            colors={["#FF6E4E"]}
            tintColor="#FF6E4E"
          />
        }
        // تحسينات الأداء المناسبة لـ Expo
        removeClippedSubviews={Platform.OS === "android"}
        maxToRenderPerBatch={BATCH_SIZE}
        updateCellsBatchingPeriod={100}
        initialNumToRender={BATCH_SIZE}
        windowSize={21}
        getItemLayout={getItemLayout}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={products.length === 0 ? { flex: 1 } : undefined}
      />

      {/* Toast مخصص */}
      <ToastComponent
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
};

export default React.memo(Products);
