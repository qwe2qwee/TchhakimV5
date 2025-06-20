import CardHome from "@/components/Home/CardHome";
import BackButton from "@/components/Home/Details/Backbottun";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import { translationsSearch } from "@/constants/langs/SearchLang";
import { searchProductsByTerm } from "@/lib/supabase";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductWithRelations2 } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Dynamic screen dimensions hook
const useDynamicDimensions = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get("window"));

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  return dimensions;
};

const DEBOUNCE_DELAY = 500; // ms
const MIN_SEARCH_LENGTH = 2;

// Dynamic colors and theme
const getDynamicTheme = (screenWidth: number, screenHeight: number) => {
  const isTablet = screenWidth > 768;
  const isLandscape = screenWidth > screenHeight;

  return {
    colors: {
      primary: "#FF6E4E",
      secondary: "#FFFFFF",
      textLight: "#707070",
      textDark: "#000000",
      textDark2: "#010035",
      bgcolor: "#FAFAFA",
    },
    spacing: {
      xs: screenWidth * 0.01,
      sm: screenWidth * 0.02,
      md: screenWidth * 0.04,
      lg: screenWidth * 0.06,
      xl: screenWidth * 0.08,
    },
    fontSize: {
      xs: Math.max(screenWidth * 0.025, 10),
      sm: Math.max(screenWidth * 0.03, 12),
      md: Math.max(screenWidth * 0.035, 14),
      lg: Math.max(screenWidth * 0.04, 16),
      xl: Math.max(screenWidth * 0.045, 18),
      xxl: Math.max(screenWidth * 0.055, 22),
      title: isTablet
        ? Math.max(screenWidth * 0.04, 28)
        : Math.max(screenWidth * 0.06, 24),
    },
    borderRadius: {
      sm: screenWidth * 0.02,
      md: screenWidth * 0.04,
      lg: screenWidth * 0.06,
    },
    layout: {
      isTablet,
      isLandscape,
      headerHeight: isTablet ? screenHeight * 0.12 : screenHeight * 0.1,
      inputHeight: isTablet
        ? screenHeight * 0.07
        : Math.max(screenHeight * 0.06, 50),
      buttonMinWidth: isTablet
        ? screenWidth * 0.15
        : Math.max(screenWidth * 0.2, 80),
      containerPadding: isTablet ? screenWidth * 0.06 : screenWidth * 0.05,
    },
  };
};

const detectSearchLanguage = (text: string): string => {
  if (!text || text.trim().length === 0) return "ar"; // افتراضي

  // أقل من 3 أحرف: تخمين أولي
  if (text.length < 3) {
    if (/[\u0600-\u06FF]/.test(text)) return "ar";
    if (/[a-zA-Z]/.test(text)) return "en"; // نفترض إنجليزي في هذه الحالة
  }

  // إذا كان يحتوي على أحرف عربية
  if (/[\u0600-\u06FF]/.test(text)) return "ar";

  // إذا كان يحتوي على أحرف فرنسية مميزة
  if (/[éèêçàùâîôëï]/i.test(text)) return "fr";

  // إذا كان يحتوي فقط على أحرف لاتينية
  if (/[a-zA-Z]/.test(text)) return "en";

  return "ar"; // افتراضي
};

const Search = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<ProductWithRelations2[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [phone, setPhone] = useState("");
  const searchTimeout = useRef<number | null>(null);

  const { user, lang } = useAuthStore();
  const isGuest = !user || user.isGuest;

  // Get dynamic dimensions and theme
  const dimensions = useDynamicDimensions();
  const theme = getDynamicTheme(dimensions.width, dimensions.height);
  const { colors, spacing, fontSize, borderRadius, layout } = theme;

  // Dynamic styles based on current dimensions
  const dynamicStyles = getDynamicStyles(theme);

  // Memoized modal handlers
  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => setModalVisible(false), []);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  const t = (key: keyof typeof translationsSearch, param?: any): string => {
    const langKey = lang as "ar" | "en" | "fr";
    const value = translationsSearch[key][langKey];
    return typeof value === "function" ? value(param) : value;
  };

  const executeSearch = async (term: string) => {
    setLoading(true);
    setHasSearched(true);

    try {
      const searchLang = detectSearchLanguage(term);
      const response = await searchProductsByTerm(term, searchLang, 10);

      if (response.error) throw response.error;
      setResults(response.products || []);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!searchTerm.trim() || searchTerm.trim().length < MIN_SEARCH_LENGTH) {
      setResults([]);
      setHasSearched(true);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    executeSearch(searchTerm.trim());
  };

  const handleTextChange = (text: string) => {
    setSearchTerm(text);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (text.trim().length >= MIN_SEARCH_LENGTH) {
      searchTimeout.current = setTimeout(() => {
        executeSearch(text.trim());
      }, DEBOUNCE_DELAY);
    } else if (hasSearched) {
      setResults([]);
    }
  };

  const renderProduct = useCallback(
    ({ item }: { item: ProductWithRelations2 }) => (
      <CardHome
        key={item.product_id}
        item={item as any}
        currentUserId={user?.id}
        isGuest={isGuest}
        setModalVisible={openModal}
        setPhone={setPhone}
        isOwnerProduct={item.owner.id === user?.id}
      />
    ),
    [user, isGuest, openModal]
  );

  const renderEmptyState = () => {
    if (loading) return null;

    return (
      <View style={dynamicStyles.emptyContainer}>
        <View style={dynamicStyles.emptyIconContainer}>
          <Ionicons
            name="search"
            size={fontSize.xxl}
            color={colors.textLight}
          />
        </View>
        <Text style={dynamicStyles.emptyTitle}>
          {searchTerm.length >= MIN_SEARCH_LENGTH
            ? t("noResults")
            : t("startSearch")}
        </Text>
        <Text style={dynamicStyles.emptySubtitle}>
          {searchTerm.length >= MIN_SEARCH_LENGTH
            ? t("tryDifferentWords")
            : t("typeMore")}
        </Text>
      </View>
    );
  };

  return (
    <ReusableSafeAreaView>
      <View style={dynamicStyles.container}>
        {/* Header */}
        <View style={dynamicStyles.header}>
          <View>
            <BackButton />
          </View>

          <View style={dynamicStyles.titleContainer}>
            <Text style={dynamicStyles.title}>{t("searchTitle")}</Text>
            <Text style={dynamicStyles.subtitle}>{t("discoverProducts")}</Text>
          </View>
        </View>

        {/* Search Section */}
        <View style={dynamicStyles.searchSection}>
          <View style={dynamicStyles.searchContainer}>
            <View style={dynamicStyles.searchInputContainer}>
              <TextInput
                style={dynamicStyles.searchInput}
                placeholderTextColor={colors.textLight}
                value={searchTerm}
                onChangeText={handleTextChange}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
                clearButtonMode="while-editing"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <TouchableOpacity
              style={[
                dynamicStyles.searchButton,
                { opacity: loading ? 0.7 : 1 },
              ]}
              onPress={handleSearch}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.secondary} />
              ) : (
                <Text style={dynamicStyles.searchButtonText}>
                  {t("searchButton")}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Search Stats */}
          {!loading && hasSearched && results.length > 0 && (
            <View style={dynamicStyles.statsContainer}>
              <Text style={dynamicStyles.resultsCount}>
                {t("resultsFound", results.length)}
              </Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={dynamicStyles.contentContainer}>
          {loading && !hasSearched && (
            <View style={dynamicStyles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={dynamicStyles.loadingText}>{t("searching")}</Text>
            </View>
          )}

          <FlatList
            data={results}
            renderItem={renderProduct}
            keyExtractor={(item) => item.product_id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            ListEmptyComponent={renderEmptyState()}
            contentContainerStyle={[
              dynamicStyles.listContainer,
              { flexGrow: results.length === 0 ? 1 : 0 },
            ]}
            keyboardDismissMode="on-drag"
            numColumns={layout.isTablet && layout.isLandscape ? 2 : 1}
            key={`${layout.isTablet}-${layout.isLandscape}`} // Force re-render on layout change
            ItemSeparatorComponent={() => (
              <View style={dynamicStyles.separator} />
            )}
            columnWrapperStyle={
              layout.isTablet && layout.isLandscape
                ? dynamicStyles.row
                : undefined
            }
          />
        </View>
      </View>

      <PhoneNumberModal
        phoneNumber={phone}
        isVisible={isModalVisible}
        onClose={closeModal}
        lang={lang}
      />
    </ReusableSafeAreaView>
  );
};

// Dynamic styles function
const getDynamicStyles = (theme: ReturnType<typeof getDynamicTheme>) => {
  const { colors, spacing, fontSize, borderRadius, layout } = theme;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bgcolor,
    },

    // Header Styles
    header: {
      flexDirection: "row-reverse",
      alignItems: "center",
      paddingLeft: layout.containerPadding,
      paddingVertical: spacing.sm,
      backgroundColor: colors.secondary,
      borderBottomWidth: 1,
      borderBottomColor: "#F0F0F0",
      marginBottom: spacing.md,
      minHeight: layout.headerHeight,
    },
    titleContainer: {
      flex: 1,
      alignItems: "center",
      marginRight: layout.isTablet ? spacing.xl : spacing.lg,
    },
    title: {
      fontSize: fontSize.title,
      fontWeight: "bold",
      color: colors.textDark2,
      marginBottom: spacing.xs,
    },
    subtitle: {
      fontSize: fontSize.md,
      color: colors.textLight,
      fontWeight: "500",
    },

    // Search Section
    searchSection: {
      backgroundColor: colors.secondary,
      paddingHorizontal: layout.containerPadding,
      paddingBottom: spacing.lg,
      borderBottomLeftRadius: borderRadius.lg,
      borderBottomRightRadius: borderRadius.lg,
    },
    searchContainer: {
      flexDirection: layout.isTablet && layout.isLandscape ? "row" : "column",
      alignItems: layout.isTablet && layout.isLandscape ? "center" : "stretch",
      gap: spacing.md,
    },
    searchInputContainer: {
      flex: layout.isTablet && layout.isLandscape ? 1 : undefined,
      position: "relative",
    },
    searchInput: {
      height: layout.inputHeight,
      borderWidth: 1,
      borderColor: "#E8E8E8",
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.lg,
      paddingRight: spacing.xl + spacing.md,
      fontSize: fontSize.lg,
      backgroundColor: colors.secondary,
      textAlign: "right",
      color: colors.textDark,
      fontWeight: "500",
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
    },

    searchIcon: {
      position: "absolute",
      right: spacing.md,
      top: "50%",
      transform: [{ translateY: -fontSize.lg / 2 }],
    },
    searchIconText: {
      fontSize: fontSize.xl,
      opacity: 0.6,
    },
    searchButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: layout.isTablet ? spacing.xl : spacing.lg,
      paddingVertical: spacing.md,
      borderRadius: borderRadius.md,
      minWidth: layout.buttonMinWidth,
      alignItems: "center",
      justifyContent: "center",
      alignSelf:
        layout.isTablet && layout.isLandscape ? "flex-start" : "stretch",
    },
    searchButtonText: {
      color: colors.secondary,
      fontSize: fontSize.lg,
      fontWeight: "bold",
    },

    // Stats
    statsContainer: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.sm,
    },
    resultsCount: {
      fontSize: fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      fontWeight: "600",
      backgroundColor: "#F8F8F8",
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.lg,
      overflow: "hidden",
    },

    // Content
    contentContainer: {
      flex: 1,
      paddingTop: spacing.lg,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: spacing.xl * 2,
    },
    loadingText: {
      marginTop: spacing.md,
      fontSize: fontSize.lg,
      color: colors.textLight,
      fontWeight: "500",
    },

    // List
    listContainer: {
      paddingHorizontal: 1,
      paddingBottom: spacing.xl,
    },
    separator: {
      height: spacing.md,
    },
    row: {
      justifyContent: "space-between",
      paddingHorizontal: spacing.sm,
    },

    // Empty State
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: spacing.xl * 2,
      paddingHorizontal: spacing.xl,
    },
    emptyIconContainer: {
      width: layout.isTablet ? 100 : 80,
      height: layout.isTablet ? 100 : 80,
      borderRadius: layout.isTablet ? 50 : 40,
      backgroundColor: "#F8F8F8",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: spacing.lg,
    },
    emptyIcon: {
      fontSize: layout.isTablet ? fontSize.xxl * 2 : fontSize.xxl * 1.5,
      opacity: 0.5,
    },
    emptyTitle: {
      fontSize: fontSize.xl,
      fontWeight: "bold",
      color: colors.textDark,
      textAlign: "center",
      marginBottom: spacing.sm,
    },
    emptySubtitle: {
      fontSize: fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      lineHeight: fontSize.md * 1.4,
      maxWidth: layout.isTablet ? "60%" : "80%",
    },
  });
};

export default Search;
