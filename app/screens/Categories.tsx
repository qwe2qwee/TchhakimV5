// Categories.tsx - مع دعم حالة الشبكة والتوست
import CardHome from "@/components/Home/CardHome/CardHomeRoot";
import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import CategorySelector from "@/components/Home/CategorySelector";
import BackButton from "@/components/Home/Details/Backbottun";
import EmptyState from "@/components/Home/EmptyState";
import ListFooter from "@/components/Home/ListFooter";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import ProductSummary from "@/components/Home/ProductSummary";
import { useToast } from "@/components/ui/toast/ToastContext";
import { categoryOptions, THEME } from "@/constants";
import {
  translationFilterPage,
  translationNoInterNet,
} from "@/constants/langs/CategoriesLang";
import { styles } from "@/constants/styles/categoriesStyles";
import { useAuth, useAuthLang } from "@/hooks/useAuth";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { fetchFilteredProducts } from "@/lib/supabaseAPIS/Products";
import { CategoryLevel } from "@/types/category";
import { ProductDisplay } from "@/types/product";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Constants
const ITEMS_PER_PAGE = 20;
const CATEGORY_STORAGE_KEY = "last_selected_categories";

// Helper functions
const saveCategoriesPreference = async (categories: {
  main: string | null;
  sub: string | null;
  subSub: string | null;
}) => {
  try {
    await AsyncStorage.setItem(
      CATEGORY_STORAGE_KEY,
      JSON.stringify(categories)
    );
  } catch (error) {
    console.warn("Failed to save categories preference:", error);
  }
};

const loadCategoriesPreference = async () => {
  try {
    const stored = await AsyncStorage.getItem(CATEGORY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.warn("Failed to load categories preference:", error);
    return null;
  }
};

const Categories = () => {
  const language = useAuthLang();
  const { user } = useAuth();
  const t = useMemo(() => translationFilterPage[language || "ar"], [language]);
  const networkT = useMemo(
    () => translationNoInterNet[language || "ar"],
    [language]
  );

  // 🌐 دعم حالة الشبكة
  const isOnline = useNetworkStatus();
  const { showToast } = useToast();
  const [offlineAttempts, setOfflineAttempts] = useState(0);
  const wasOnlineRef = useRef(true);

  const { title, category } = useLocalSearchParams<{
    title?: string;
    category?: string;
  }>();
  const isGuest = !user || user.isGuest;

  // Category states
  const [mainCategory, setMainCategory] = useState<string | null>(
    category || null
  );
  const [subCategory, setSubCategory] = useState<string | null>(null);
  const [subSubCategory, setSubSubCategory] = useState<string | null>(null);

  // Product and UI states
  const [products, setProducts] = useState<ProductDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalAvailableProducts, setTotalAvailableProducts] =
    useState<number>(0);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [
    onEndReachedCalledDuringMomentum,
    setOnEndReachedCalledDuringMomentum,
  ] = useState(false);
  const insets = useSafeAreaInsets();

  // 🔧 الحل الجذري: فصل منطق التحميل تماماً عن useEffect
  const loadingRef = useRef(false);
  const categoriesRef = useRef<string>("");
  const currentUserId = useMemo(() => user?.id, [user?.id]);

  // 🌐 مراقبة حالة الشبكة
  useEffect(() => {
    if (!isOnline && wasOnlineRef.current) {
      showToast(networkT.noInternet, "error");
      wasOnlineRef.current = false;
    } else if (isOnline && !wasOnlineRef.current) {
      // انتقل من غير متصل إلى متصل
      showToast(networkT.connectionRestored, "success");
      wasOnlineRef.current = true;

      // إعادة تحميل البيانات عند استعادة الاتصال
      if (products.length === 0 && !loading) {
        handleRefresh();
      }
    }
  }, [isOnline, networkT, showToast, products.length, loading]);

  // Load saved categories on mount
  useEffect(() => {
    const loadSavedCategories = async () => {
      if (!category) {
        const saved = await loadCategoriesPreference();
        if (saved) {
          setMainCategory(saved.main);
          setSubCategory(saved.sub);
          setSubSubCategory(saved.subSub);
        }
      }
    };

    loadSavedCategories();
  }, [category]);

  // 🔧 دالة التحميل مع دعم حالة الشبكة
  const loadProductsData = async (
    main: string | null,
    sub: string | null,
    subSub: string | null,
    isRefresh: boolean = false,
    isLoadMore: boolean = false,
    currentProducts: ProductDisplay[] = [],
    offset: number = 0
  ) => {
    // 🌐 التحقق من حالة الشبكة قبل المحاولة
    if (!isOnline) {
      showToast(networkT.cannotLoadData, "error");
      setOfflineAttempts((prev) => prev + 1);

      return {
        products: [],
        success: false,
        error: networkT.cannotLoadData,
      };
    }

    try {
      const actualOffset = isRefresh ? 0 : isLoadMore ? offset : 0;

      const fetchedProducts = await fetchFilteredProducts(
        main,
        sub,
        subSub,
        ITEMS_PER_PAGE,
        actualOffset
      );

      // 🌐 نجح التحميل - إعادة تعيين عداد المحاولات
      if (offlineAttempts > 0) {
        setOfflineAttempts(0);
        showToast(networkT.dataLoadedSuccessfully, "success");
      }

      return {
        products: fetchedProducts,
        success: true,
        error: null,
      };
    } catch (err) {
      console.error("Error in loadProductsData:", err);

      // 🌐 رسالة خطأ مع اقتراح للتحقق من الاتصال
      const errorMessage = !isOnline
        ? networkT.checkConnection
        : t.fetchError || "Failed to load products";

      showToast(errorMessage, "error");

      return {
        products: [],
        success: false,
        error: errorMessage,
      };
    }
  };

  // 🔧 دالة التحميل الرئيسية مع دعم حالة الشبكة
  const loadProducts = useCallback(
    async (isRefresh: boolean = false, isLoadMore: boolean = false) => {
      // منع التحميل المتكرر
      if (loadingRef.current) return;

      // 🌐 منع التحميل إذا كان غير متصل (إلا في حالة الـ refresh)
      if (!isOnline && !isRefresh) {
        showToast(networkT.cannotLoadData, "error");
        return;
      }

      loadingRef.current = true;

      try {
        if (isRefresh) setRefreshing(true);
        else if (isLoadMore) setLoadingMore(true);
        else setLoading(true);

        const result = await loadProductsData(
          mainCategory,
          subCategory,
          subSubCategory,
          isRefresh,
          isLoadMore,
          products,
          currentOffset
        );

        if (result.success) {
          if (isRefresh) {
            setProducts(result.products);
            setCurrentOffset(ITEMS_PER_PAGE);
            setHasMoreData(result.products.length === ITEMS_PER_PAGE);
            setTotalAvailableProducts(result.products.length);
          } else if (isLoadMore) {
            const existingIds = new Set(products.map((p) => p.id));
            const newProducts = result.products.filter(
              (p) => !existingIds.has(p.id)
            );

            if (newProducts.length > 0) {
              setProducts((prev) => [...prev, ...newProducts]);
              setTotalAvailableProducts((prev) => prev + newProducts.length);
            }
            setCurrentOffset((prev) => prev + ITEMS_PER_PAGE);
            setHasMoreData(result.products.length === ITEMS_PER_PAGE);
          } else {
            setProducts(result.products);
            setCurrentOffset(ITEMS_PER_PAGE);
            setHasMoreData(result.products.length === ITEMS_PER_PAGE);
            setTotalAvailableProducts(result.products.length);
          }
          setError(null);
        } else {
          setError(result.error);
          if (!isLoadMore && isOnline) {
            showToast(result.error || t.fetchError, "error");
          }
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
        loadingRef.current = false;
      }
    },
    [
      mainCategory,
      subCategory,
      subSubCategory,
      products,
      currentOffset,
      t,
      isOnline,
      networkT,
      showToast,
    ]
  );

  // 🔧 useEffect منفصل للتحقق من تغيير التصنيفات فقط
  useEffect(() => {
    const categoryKey = `${mainCategory}-${subCategory}-${subSubCategory}`;

    // التحقق من تغيير التصنيفات فعلياً
    if (categoryKey !== categoriesRef.current) {
      categoriesRef.current = categoryKey;

      // حفظ التصنيفات
      saveCategoriesPreference({
        main: mainCategory,
        sub: subCategory,
        subSub: subSubCategory,
      });

      // إعادة تعيين البيانات
      setProducts([]);
      setCurrentOffset(0);
      setHasMoreData(true);
      setTotalAvailableProducts(0);
      setError(null);

      // تحميل البيانات الجديدة
      if (!loadingRef.current) {
        loadProducts(false, false);
      }
    }
  }, [mainCategory, subCategory, subSubCategory, loadProducts]);

  // 🌐 Handle refresh مع دعم حالة الشبكة
  const handleRefresh = useCallback(() => {
    if (loadingRef.current) return;

    if (!isOnline) {
      showToast(networkT.cannotRefreshData, "error");
      return;
    }

    setCurrentOffset(0);
    setHasMoreData(true);
    setError(null);
    loadProducts(true, false);
  }, [loadProducts, isOnline, networkT, showToast]);

  // Handle load more
  const handleLoadMore = useCallback(() => {
    if (
      !onEndReachedCalledDuringMomentum &&
      !loadingMore &&
      !loading &&
      !loadingRef.current &&
      hasMoreData &&
      products.length > 0 &&
      isOnline // 🌐 التحقق من الاتصال
    ) {
      setOnEndReachedCalledDuringMomentum(true);
      loadProducts(false, true);
    }
  }, [
    onEndReachedCalledDuringMomentum,
    loadingMore,
    loading,
    hasMoreData,
    products.length,
    loadProducts,
    isOnline,
  ]);

  // Handle category selection
  const handleCategoryChange = useCallback(
    (level: CategoryLevel, value: string | null) => {
      if (!isOnline) {
        showToast(networkT.cannotChangeCategory, "error");
        return;
      }

      if (level === 1) {
        setMainCategory(value);
        setSubCategory(null);
        setSubSubCategory(null);
      } else if (level === 2) {
        setSubCategory(value === "all" ? null : value);
        setSubSubCategory(null);
      } else if (level === 3) {
        setSubSubCategory(value === "all" ? null : value);
      }
    },
    [isOnline, networkT, showToast]
  );

  // Modal handlers
  const openPhoneModal = useCallback(() => setModalVisible(true), []);
  const closePhoneModal = useCallback(() => setModalVisible(false), []);

  // Render product card
  const renderProductCard = useCallback(
    ({ item }: { item: ProductDisplay }) => (
      <View style={styles.productCardContainer}>
        <CardHome
          key={item.id}
          item={item}
          currentUserId={currentUserId}
          isGuest={isGuest}
          setModalVisible={openPhoneModal}
          setPhone={setPhone}
          isOwnerProduct={item.owner.id === currentUserId}
        />
      </View>
    ),
    [currentUserId, isGuest, openPhoneModal]
  );

  // Get category data
  const getCategoryData = useCallback(
    (level: number) => {
      if (level === 1) {
        return Object.entries(categoryOptions.category1).map(
          ([value, label]) => ({
            value,
            label: label as Record<string, string>,
          })
        );
      }

      if (level === 2 && mainCategory) {
        return [
          { value: "all", label: { ar: "الكل", en: "All", fr: "Tous" } },
          ...(categoryOptions.category2?.[mainCategory] ?? []),
        ];
      }

      if (level === 3 && subCategory) {
        return categoryOptions.category3?.[subCategory] ?? [];
      }

      return [];
    },
    [mainCategory, subCategory]
  );

  // Key extractor
  const keyExtractor = useCallback((item: ProductDisplay) => {
    return item.updated_at
      ? `${item.id}-${item.updated_at}`
      : item.id.toString();
  }, []);

  // 🌐 دالة إعادة المحاولة مع التحقق من الاتصال
  const handleRetry = useCallback(() => {
    if (!isOnline) {
      showToast(networkT.checkConnectionFirst, "error");
      return;
    }

    loadProducts(false, false);
  }, [isOnline, networkT, showToast, loadProducts]);

  return (
    <View style={[styles.container]}>
      {/* Header Section */}
      <LinearGradient
        colors={[THEME.COLORS.primary, THEME.COLORS.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerGradient, { paddingTop: insets.top }]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerRow}>
            <View style={styles.headerBack}>
              <BackButton
                variant="ghost"
                size="medium"
                justB
                go="r"
                tintColor={THEME.COLORS.white}
                containerStyle={{
                  paddingHorizontal: THEME.SPACING.sm,
                  marginRight: 0,
                  padding: 0,
                }}
              />
            </View>
            <View style={styles.headerTitle}>
              <Text style={styles.headerTitleText}>
                {title || t.filterProducts}
              </Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.categorySelectors}>
            {mainCategory && (
              <CategorySelector
                level={2}
                selectedValue={subCategory}
                categoryData={getCategoryData(2)}
                onCategoryChange={handleCategoryChange}
                language={language}
                t={t}
              />
            )}
            {subCategory && (
              <CategorySelector
                level={3}
                selectedValue={subSubCategory}
                categoryData={getCategoryData(3)}
                onCategoryChange={handleCategoryChange}
                language={language}
                t={t}
              />
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Product List */}
      <View style={styles.productListContainer}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={handleRetry}>
              <Text style={styles.retryText}>
                {isOnline ? t.retry || "Retry" : networkT.checkConnection}
              </Text>
            </TouchableOpacity>
          </View>
        ) : loading ? (
          <View>
            {[...Array(3)].map((_, index) => (
              <CardHomeSkeleton key={index} />
            ))}
          </View>
        ) : products.length > 0 ? (
          <>
            <ProductSummary
              totalProducts={products.length}
              hasMoreData={hasMoreData}
              language={language}
              t={t}
            />
            <FlatList
              data={products}
              renderItem={renderProductCard}
              keyExtractor={keyExtractor}
              contentContainerStyle={styles.flatListContent}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.1}
              onMomentumScrollBegin={() => {
                setOnEndReachedCalledDuringMomentum(false);
              }}
              ListFooterComponent={
                <ListFooter
                  hasMoreData={hasMoreData}
                  loadingMore={loadingMore}
                  handleLoadMore={handleLoadMore}
                  language={language}
                  t={t}
                />
              }
              removeClippedSubviews
              initialNumToRender={10}
              maxToRenderPerBatch={5}
              windowSize={11}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[THEME.COLORS.primary]}
                  tintColor={THEME.COLORS.primary}
                  progressBackgroundColor={THEME.COLORS.background}
                />
              }
            />
          </>
        ) : (
          <EmptyState language={language} t={t} />
        )}
      </View>

      <PhoneNumberModal
        phoneNumber={phone}
        isVisible={isModalVisible}
        onClose={closePhoneModal}
        lang={language}
      />
    </View>
  );
};

export default Categories;
