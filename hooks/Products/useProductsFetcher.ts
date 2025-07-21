import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { translationPorducts } from "@/constants/langs/ProductsLang";
import { useAuth } from "@/hooks/useAuth";
import { useResponsive } from "@/hooks/useResponsive";
import { getCurrentUser } from "@/lib/supabaseAPIS/Auth";
import { getMyProducts } from "@/lib/supabaseAPIS/Products";
import { ProductList } from "@/types/product";

// تحسين أنواع البيانات
type LoadingState = "idle" | "loading" | "refreshing" | "loadingMore";
type RetryState = {
  count: number;
  lastError: string | null;
};

type ToastState = {
  message: string;
  type: "success" | "error";
  visible: boolean;
};

// ثوابت التحسين
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;
const ITEMS_PER_PAGE = 20;

export const useProductsFetcher = () => {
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
  const [toast, setToast] = useState<ToastState>({
    message: "",
    type: "success",
    visible: false,
  });

  // تحسين useRef مع الأنواع الصحيحة
  const productsRef = useRef<ProductList[]>([]);
  const isComponentMountedRef = useRef<boolean>(true);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const retryTimeoutRef = useRef<number | null>(null);
  const syncInProgressRef = useRef<boolean>(false);
  const initialLoadRef = useRef<boolean>(false);

  const t = translationPorducts[lang] || translationPorducts.ar;
  const insets = useSafeAreaInsets();

  const {
    height: screenHeight,
    isSmallScreen,
    isLargeScreen,
  } = useResponsive();

  const TABSBUTONSAREAE = useMemo(() => {
    if (isSmallScreen) return 100;
    if (isLargeScreen) return 80;
    return Math.min(Math.max(screenHeight * 0.22, 100), 50);
  }, [screenHeight, isSmallScreen, isLargeScreen]);

  // تحديث productsRef عند تغيير products
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // تنظيف عند unmount
  useEffect(() => {
    return () => {
      isComponentMountedRef.current = false;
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

  // تحسين syncProducts - النسخة المحسنة
  const syncProducts = useCallback(
    async (options?: { reset?: boolean }) => {
      const { reset } = options || {};

      if (
        !currentUserId ||
        !isComponentMountedRef.current ||
        syncInProgressRef.current
      ) {
        return;
      }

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
  );

  // تحسين useFocusEffect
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
  );

  // تحديث البيانات عند تغيير المستخدم
  useEffect(() => {
    if (currentUserId && initialLoadRef.current) {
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

  return {
    products,
    setProducts,
    loadingState,
    hasMore,
    currentUserId,
    retryState,
    toast,
    setToast,
    isGuest,
    lang,
    t,
    insets,
    TABSBUTONSAREAE,
    productsRef,
    syncInProgressRef,
    showToast,
    syncProducts,
    refreshProducts,
    // Refs for handlers
    isComponentMountedRef,
    handleEndReachedRef: useRef<number | null>(null),
  };
};
