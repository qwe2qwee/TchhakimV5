import BackButton from "@/components/Home/Details/Backbottun";
import CardHome from "@/components/Home/Details/CardHome";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import { categoryOptions, icons, uuidMap } from "@/constants";
import { translationFilterPage } from "@/constants/lang";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { CategoryLevel, language, ProductWithImages } from "@/types/category";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Theme constants
const THEME = {
  COLORS: {
    primary: "#FF6E4E",
    secondary: "#FF8A70",
    accent: "#FFA692",
    background: "#FAFAFA",
    textDark: "#010035",
    textLight: "#707070",
    white: "#FFFFFF",
    border: "#E0E0E0",
  },
  SPACING: {
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
  },
  FONT_SIZE: {
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
  },
  BORDER_RADIUS: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive dimension helpers (memoized)
const useResponsive = () => {
  return useMemo(
    () => ({
      width: (percentage: number) => SCREEN_WIDTH * (percentage / 100),
      height: (percentage: number) => SCREEN_HEIGHT * (percentage / 100),
      fontSize: (size: number) =>
        Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) * (size / 375),
    }),
    []
  );
};

// Updated fetchFilteredProducts function without debug logs
const fetchFilteredProducts = async (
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
      return [];
    }

    return data ?? [];
  } catch (error) {
    console.error("Exception fetching filtered products:", error);
    return [];
  }
};

// Sub-components for better organization
const ListFooter = ({
  hasMoreData,
  loadingMore,
  handleLoadMore,
  language,
}: {
  hasMoreData: boolean;
  loadingMore: boolean;
  handleLoadMore: () => void;
  language?: language;
}) => {
  const responsive = useResponsive();
  const END_MESSAGES = {
    ar: "لا توجد منتجات أخرى",
    en: "No more products",
    fr: "Aucun autre produit",
  };

  if (!hasMoreData) {
    return (
      <View style={{ paddingVertical: responsive.height(4) }}>
        <View
          style={[
            styles.footerContainer,
            {
              marginHorizontal: responsive.width(4),
              paddingVertical: responsive.height(2),
              borderRadius: responsive.width(3),
            },
          ]}
        >
          <Text style={styles.endMessage}>
            {END_MESSAGES[language || "ar"]}
          </Text>
        </View>
      </View>
    );
  }

  if (loadingMore) {
    return (
      <View style={{ paddingVertical: responsive.height(4) }}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={THEME.COLORS.primary} />
          <Text style={styles.loadingText}>
            {translationFilterPage[language || "ar"].loading}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={handleLoadMore}
      style={{
        marginHorizontal: responsive.width(4),
        marginVertical: responsive.height(3),
        ...styles.loadMoreButton,
      }}
    >
      <LinearGradient
        colors={[THEME.COLORS.primary, THEME.COLORS.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.loadMoreGradient,
          {
            paddingVertical: responsive.height(2),
            paddingHorizontal: responsive.width(4),
            borderRadius: responsive.width(3),
          },
        ]}
      >
        <Text style={styles.loadMoreText}>
          {translationFilterPage[language || "ar"].loadingMore}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const EmptyState = ({ language }: { language?: language }) => {
  const responsive = useResponsive();
  const t = translationFilterPage[language || "ar"];

  return (
    <View
      style={{
        paddingHorizontal: responsive.width(6),
        ...styles.emptyContainer,
      }}
    >
      <View style={styles.emptyContent}>
        <View
          style={[
            styles.emptyIconContainer,
            {
              width: responsive.width(20),
              height: responsive.width(20),
              borderRadius: responsive.width(10),
            },
          ]}
        >
          <Image
            source={icons.search}
            style={[
              styles.emptyIcon,
              {
                width: responsive.width(10),
                height: responsive.width(10),
              },
            ]}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.emptyTitle}>{t.noProducts}</Text>
        <Text style={styles.emptyMessage}>{t.tryAnother}</Text>
      </View>
    </View>
  );
};

const FilterPage = () => {
  const { user, lang: language } = useAuthStore();
  const t = translationFilterPage[language || "ar"];
  const responsive = useResponsive();

  const { title, category } = useLocalSearchParams<{
    title?: string;
    category?: string;
  }>();
  const isGuest = !user || user.isGuest;

  // Split category state for clarity
  const [mainCategory, setMainCategory] = useState<string | null>(
    category || null
  );
  const [subCategory, setSubCategory] = useState<string | null>(null);
  const [subSubCategory, setSubSubCategory] = useState<string | null>(null);

  const [products, setProducts] = useState<ProductWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [phone, setPhone] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [currentOffset, setCurrentOffset] = useState(0);
  const ITEMS_PER_PAGE = 20;

  const currentUserId = useMemo(() => user?.id, [user?.id]);

  // Load products function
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
          const existingIds = new Set(products.map((p) => p.product_id));
          const newProducts = fetchedProducts.filter(
            (p) => !existingIds.has(p.product_id)
          );

          setProducts((prev) => [...prev, ...newProducts]);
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
        Alert.alert(t.errorTitle, errorMessage);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [mainCategory, subCategory, subSubCategory, currentOffset, products, t]
  );

  // Fetch products on mount and category change
  useEffect(() => {
    setCurrentOffset(0);
    setHasMoreData(true);
    loadProducts(false, false);
  }, [mainCategory, subCategory, subSubCategory]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    loadProducts(true, false);
  }, [loadProducts]);

  // Handle load more
  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMoreData && products.length > 0) {
      loadProducts(false, true);
    }
  }, [loadingMore, hasMoreData, products.length, loadProducts]);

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

  // Render individual product card
  const renderProductCard = useCallback(
    ({ item }: { item: ProductWithImages }) => (
      <View style={styles.productCardContainer}>
        <CardHome
          key={item.product_id}
          item={item as any}
          currentUserId={currentUserId}
          isGuest={isGuest}
          setModalVisible={() => setModalVisible(true)}
          setPhone={setPhone}
          isOwnerProduct={item.user_id === currentUserId}
        />
      </View>
    ),
    [user, isGuest]
  );

  // Get available categories for a level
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

  // Render category selector row
  const renderCategorySelector = useCallback(
    (level: CategoryLevel) => {
      const selectedValue =
        level === 1 ? mainCategory : level === 2 ? subCategory : subSubCategory;

      const data = getCategoryData(level);
      if (data.length === 0) return null;

      return (
        <View style={styles.categorySelectorContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScrollContent}
          >
            {data.map(
              (item: { value: string; label: Record<string, string> }) => {
                const isSelected: boolean =
                  selectedValue === item.value ||
                  (level === 2 && item.value === "all" && !subCategory);

                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => handleCategoryChange(level, item.value)}
                    style={[
                      styles.categoryButton,
                      isSelected
                        ? styles.categoryButtonSelected
                        : styles.categoryButtonDefault,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryButtonText,
                        isSelected
                          ? styles.categoryButtonTextSelected
                          : styles.categoryButtonTextDefault,
                      ]}
                    >
                      {item.value === "all"
                        ? t.selectAll
                        : item.label[language || "ar"]}
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </ScrollView>
        </View>
      );
    },
    [
      mainCategory,
      subCategory,
      subSubCategory,
      getCategoryData,
      handleCategoryChange,
      language,
      t,
    ]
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
              {mainCategory && renderCategorySelector(2)}
              {subCategory && renderCategorySelector(3)}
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
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={THEME.COLORS.primary} />
              <Text style={styles.loadingText}>{t.loading}</Text>
            </View>
          ) : products.length > 0 ? (
            <FlatList
              data={products}
              renderItem={renderProductCard}
              keyExtractor={(item) => `${item.product_id}-${item.updated_at}`}
              contentContainerStyle={styles.flatListContent}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.1}
              ListFooterComponent={
                <ListFooter
                  hasMoreData={hasMoreData}
                  loadingMore={loadingMore}
                  handleLoadMore={handleLoadMore}
                  language={language}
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
          ) : (
            <EmptyState language={language} />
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

// Stylesheet for maintainability
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  headerGradient: {
    paddingBottom: THEME.SPACING.xl,
  },
  headerContent: {
    paddingTop: THEME.SPACING.md,
    paddingHorizontal: THEME.SPACING.sm,
  },
  headerRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: THEME.SPACING.sm,
  },
  headerBack: {
    flex: 1,
    alignItems: "flex-end",
  },
  headerTitle: {
    flex: 2,
    alignItems: "center",
  },
  headerTitleText: {
    color: THEME.COLORS.white,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.xl,
  },
  headerSpacer: {
    flex: 1,
  },
  categorySelectors: {
    gap: THEME.SPACING.xs,
  },
  productListContainer: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
  },
  flatListContent: {
    paddingTop: THEME.SPACING.lg,
    paddingBottom: THEME.SPACING.xxl,
  },
  productCardContainer: {
    marginBottom: THEME.SPACING.lg,
    marginHorizontal: THEME.SPACING.md,
  },
  footerContainer: {
    backgroundColor: THEME.COLORS.white,
    borderRadius: THEME.BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
  },
  endMessage: {
    textAlign: "center",
    fontWeight: "500",
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.md,
  },
  loadingContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginLeft: THEME.SPACING.sm,
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.sm,
  },
  loadMoreButton: {
    shadowColor: THEME.COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loadMoreGradient: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadMoreText: {
    color: THEME.COLORS.white,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.lg,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContent: {
    backgroundColor: THEME.COLORS.white,
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    alignItems: "center",
    padding: THEME.SPACING.xxl,
    borderRadius: THEME.BORDER_RADIUS.md,
    maxWidth: "85%",
    width: "100%",
  },
  emptyIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.background,
    marginBottom: THEME.SPACING.xl,
  },
  emptyIcon: {
    opacity: 0.6,
    tintColor: THEME.COLORS.textLight,
  },
  emptyTitle: {
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: THEME.SPACING.sm,
    color: THEME.COLORS.textDark,
    fontSize: THEME.FONT_SIZE.lg,
  },
  emptyMessage: {
    textAlign: "center",
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.sm,
    lineHeight: THEME.FONT_SIZE.md * 1.5,
  },
  categorySelectorContainer: {
    marginBottom: THEME.SPACING.sm,
  },
  categoryScrollContent: {
    paddingHorizontal: THEME.SPACING.md,
  },
  categoryButton: {
    borderRadius: THEME.BORDER_RADIUS.xl,
    paddingHorizontal: THEME.SPACING.md,
    paddingVertical: THEME.SPACING.sm,
    marginRight: THEME.SPACING.md,
  },
  categoryButtonSelected: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  categoryButtonDefault: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(10px)",
  },
  categoryButtonText: {
    fontWeight: "600",
    fontSize: THEME.FONT_SIZE.sm,
  },
  categoryButtonTextSelected: {
    color: THEME.COLORS.textDark,
  },
  categoryButtonTextDefault: {
    color: THEME.COLORS.white,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: THEME.SPACING.xl,
  },
  errorText: {
    color: THEME.COLORS.textLight,
    fontSize: THEME.FONT_SIZE.md,
    marginBottom: THEME.SPACING.md,
    textAlign: "center",
  },
  retryText: {
    color: THEME.COLORS.primary,
    fontWeight: "bold",
    fontSize: THEME.FONT_SIZE.md,
  },
});

export default FilterPage;
