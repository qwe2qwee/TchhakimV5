// Categories.tsx - الملف الرئيسي المحسّن
import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import CategorySelector from "@/components/Home/CategorySelector";
import BackButton from "@/components/Home/Details/Backbottun";
import CardHome from "@/components/Home/Details/CardHome";
import EmptyState from "@/components/Home/EmptyState";
import ListFooter from "@/components/Home/ListFooter";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import ProductSummary from "@/components/Home/ProductSummary";
import { categoryOptions, THEME, useResponsive } from "@/constants";
import { translationFilterPage } from "@/constants/lang";
import { styles } from "@/constants/styles/categoriesStyles";
import { useAuth, useAuthLang } from "@/hooks/useAuth";
import { fetchFilteredProducts } from "@/lib/services/productService";
import { CategoryLevel, ProductWithImages } from "@/types/category";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  RefreshControl,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const Categories = () => {
  const language = useAuthLang();
  const { user } = useAuth();
  // Memoize translations
  const t = useMemo(() => translationFilterPage[language || "ar"], [language]);
  const responsive = useResponsive();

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
  const [products, setProducts] = useState<ProductWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination states
  const [currentOffset, setCurrentOffset] = useState(0);
  const [
    onEndReachedCalledDuringMomentum,
    setOnEndReachedCalledDuringMomentum,
  ] = useState(false);
  const ITEMS_PER_PAGE = 20;

  const currentUserId = useMemo(() => user?.id, [user?.id]);

  // Load products function with improved error handling
  const loadProducts = useCallback(
    async (isRefresh: boolean = false, isLoadMore: boolean = false) => {
      try {
        const offset = isRefresh ? 0 : isLoadMore ? currentOffset : 0;

        if (isRefresh) setRefreshing(true);
        else if (isLoadMore) setLoadingMore(true);
        else setLoading(true);

        const fetchedProducts = await fetchFilteredProducts(
          mainCategory,
          subCategory,
          subSubCategory,
          ITEMS_PER_PAGE,
          offset
        );

        if (isRefresh) {
          setProducts(fetchedProducts);
          setCurrentOffset(ITEMS_PER_PAGE);
          setHasMoreData(fetchedProducts.length === ITEMS_PER_PAGE);
        } else if (isLoadMore) {
          // Improved duplicate prevention
          const existingIds = new Set(products.map((p) => p.product_id));
          const newProducts = fetchedProducts.filter(
            (p) => !existingIds.has(p.product_id)
          );

          if (newProducts.length > 0) {
            setProducts((prev) => [...prev, ...newProducts]);
          }
          setCurrentOffset((prev) => prev + ITEMS_PER_PAGE);
          setHasMoreData(fetchedProducts.length === ITEMS_PER_PAGE);
        } else {
          setProducts(fetchedProducts);
          setCurrentOffset(ITEMS_PER_PAGE);
          setHasMoreData(fetchedProducts.length === ITEMS_PER_PAGE);
        }

        setError(null);
      } catch (err) {
        const errorMessage = t.fetchError || "Failed to load products";
        console.error("Error in loadProducts:", err);
        setError(errorMessage);

        // Show alert only if not loading more (to avoid interrupting user)
        if (!isLoadMore) {
          Alert.alert(t.errorTitle, errorMessage);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [mainCategory, subCategory, subSubCategory, currentOffset, products, t]
  );

  // Reset pagination when categories change
  useEffect(() => {
    setCurrentOffset(0);
    setHasMoreData(true);
    setProducts([]); // Clear products immediately for better UX
    loadProducts(false, false);
  }, [mainCategory, subCategory, subSubCategory]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setCurrentOffset(0);
    setHasMoreData(true);
    loadProducts(true, false);
  }, [loadProducts]);

  // Improved handleLoadMore with momentum protection
  const handleLoadMore = useCallback(() => {
    if (
      !onEndReachedCalledDuringMomentum &&
      !loadingMore &&
      hasMoreData &&
      products.length > 0
    ) {
      setOnEndReachedCalledDuringMomentum(true);
      loadProducts(false, true);
    }
  }, [
    onEndReachedCalledDuringMomentum,
    loadingMore,
    hasMoreData,
    products.length,
    loadProducts,
  ]);

  // Handle category selection
  const handleCategoryChange = useCallback(
    (level: CategoryLevel, value: string | null) => {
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
    []
  );
  console.log(products[0]);

  // Memoized render functions
  const renderProductCard = useCallback(
    ({ item }: { item: ProductWithImages }) => (
      <View style={styles.productCardContainer}>
        <CardHome
          key={item.product_id}
          item={item as any} // Removed 'as any' - fix CardHome props type instead
          currentUserId={currentUserId}
          isGuest={isGuest}
          setModalVisible={() => setModalVisible(true)}
          setPhone={setPhone}
          isOwnerProduct={item.user_id === currentUserId}
        />
      </View>
    ),
    [currentUserId, isGuest]
  );

  // Memoized category data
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
          ...categoryOptions.category2[mainCategory],
        ];
      }

      if (level === 3 && subCategory) {
        return categoryOptions.category3[subCategory] || [];
      }

      return [];
    },
    [mainCategory, subCategory]
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={THEME.COLORS.primary}
      />
      <SafeAreaView style={styles.safeArea}>
        {/* Header Section */}
        <LinearGradient
          colors={[
            THEME.COLORS.primary,
            THEME.COLORS.secondary,
            THEME.COLORS.accent,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            {/* Header with Back Button */}
            <View style={styles.headerRow}>
              <View style={styles.headerBack}>
                <BackButton
                  variant="default"
                  size="medium"
                  tintColor={THEME.COLORS.primary}
                />
              </View>
              <View style={styles.headerTitle}>
                <Text style={styles.headerTitleText}>
                  {title || t.filterProducts}
                </Text>
              </View>
              <View style={styles.headerSpacer} />
            </View>

            {/* Category Selectors */}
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
              <TouchableOpacity onPress={() => loadProducts(false, false)}>
                <Text style={styles.retryText}>{t.retry || "Retry"}</Text>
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
                keyExtractor={(item) => `${item.product_id}-${item.updated_at}`}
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

        {/* Phone Modal */}
        <PhoneNumberModal
          phoneNumber={phone}
          isVisible={isModalVisible}
          onClose={() => setModalVisible(false)}
          lang={language}
        />
      </SafeAreaView>
    </View>
  );
};

export default Categories;
