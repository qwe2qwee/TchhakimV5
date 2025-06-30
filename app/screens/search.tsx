import CardHomeSkeleton from "@/components/Home/CardHomeSkeleton";
import BackButton from "@/components/Home/Details/Backbottun";
import CardHome from "@/components/Home/Details/CardHome";
import PhoneNumberModal from "@/components/Home/PhoneNumberModal";
import ReusableSafeAreaView from "@/components/ReusableSafeAreaView";
import { translationsSearch } from "@/constants/langs/SearchLang";
import { searchProductsByTerm } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductWithRelations2 } from "@/types/product";
import { Ionicons } from "@expo/vector-icons";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  PixelRatio,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Constants
const DEBOUNCE_DELAY = 500;
const MIN_SEARCH_LENGTH = 2;
const MAX_RESULTS = 20;
const SEARCH_TIMEOUT = 10000;

// Device size categories
const DEVICE_SIZES = {
  SMALL: "small", // < 375px (iPhone SE, small Android)
  MEDIUM: "medium", // 375-414px (iPhone 12, 13, most Android)
  LARGE: "large", // 414-430px (iPhone Pro models)
  XLARGE: "xlarge", // > 430px (iPhone Pro Max, large Android)
} as const;

type DeviceSize = (typeof DEVICE_SIZES)[keyof typeof DEVICE_SIZES];

// Enhanced screen dimensions hook with device categorization
const useDynamicDimensions = () => {
  const [dimensions, setDimensions] = useState(() => {
    const window = Dimensions.get("window");
    const screen = Dimensions.get("screen");
    return { window, screen };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener(
      "change",
      ({ window, screen }) => {
        setDimensions({ window, screen });
      }
    );

    return () => subscription?.remove();
  }, []);

  const deviceInfo = useMemo(() => {
    const { width, height } = dimensions.window;
    const pixelRatio = PixelRatio.get();
    const fontScale = PixelRatio.getFontScale();

    // Determine device size category
    let deviceSize: DeviceSize;
    if (width < 375) {
      deviceSize = DEVICE_SIZES.SMALL;
    } else if (width < 414) {
      deviceSize = DEVICE_SIZES.MEDIUM;
    } else if (width < 430) {
      deviceSize = DEVICE_SIZES.LARGE;
    } else {
      deviceSize = DEVICE_SIZES.XLARGE;
    }

    const isTablet = width > 768;
    const isLandscape = width > height;
    const isSmallScreen = width < 375 || height < 667;
    const isLargeScreen = width > 414;
    const hasNotch = height > 800; // Approximate notch detection

    return {
      width,
      height,
      deviceSize,
      pixelRatio,
      fontScale,
      isTablet,
      isLandscape,
      isSmallScreen,
      isLargeScreen,
      hasNotch,
      aspectRatio: height / width,
    };
  }, [dimensions.window]);

  return { dimensions: dimensions.window, deviceInfo };
};

// Enhanced responsive theme system
const getDynamicTheme = (
  deviceInfo: ReturnType<typeof useDynamicDimensions>["deviceInfo"]
) => {
  const {
    width,
    height,
    deviceSize,
    fontScale,
    isTablet,
    isLandscape,
    isSmallScreen,
    isLargeScreen,
    hasNotch,
  } = deviceInfo;

  // Base spacing multipliers for different device sizes
  const spacingMultipliers = {
    [DEVICE_SIZES.SMALL]: 0.8,
    [DEVICE_SIZES.MEDIUM]: 1.0,
    [DEVICE_SIZES.LARGE]: 1.1,
    [DEVICE_SIZES.XLARGE]: 1.2,
  };

  // Font size multipliers (accounting for user's font scale)
  const fontMultipliers = {
    [DEVICE_SIZES.SMALL]: 0.9,
    [DEVICE_SIZES.MEDIUM]: 1.0,
    [DEVICE_SIZES.LARGE]: 1.05,
    [DEVICE_SIZES.XLARGE]: 1.1,
  };

  const spacingMultiplier = spacingMultipliers[deviceSize];
  const fontMultiplier = fontMultipliers[deviceSize];
  const adjustedFontScale = Math.min(fontScale, 1.3); // Cap font scale for better layout

  // Base measurements
  const baseSpacing = width * 0.04 * spacingMultiplier;
  const baseFontSize = (width * 0.035 * fontMultiplier) / adjustedFontScale;

  return {
    colors: {
      primary: "#FF6E4E",
      secondary: "#FFFFFF",
      textLight: "#707070",
      textDark: "#000000",
      textDark2: "#010035",
      bgcolor: "#FAFAFA",
      error: "#FF4444",
      success: "#4CAF50",
      warning: "#FFA726",
      border: "#E8E8E8",
      shadow: "rgba(0, 0, 0, 0.1)",
    },
    spacing: {
      xs: Math.max(baseSpacing * 0.25, 2),
      sm: Math.max(baseSpacing * 0.5, 4),
      md: Math.max(baseSpacing, 8),
      lg: Math.max(baseSpacing * 1.5, 12),
      xl: Math.max(baseSpacing * 2, 16),
      xxl: Math.max(baseSpacing * 3, 24),
    },
    fontSize: {
      xs: Math.max(baseFontSize * 0.7, 10),
      sm: Math.max(baseFontSize * 0.85, 12),
      md: Math.max(baseFontSize, 14),
      lg: Math.max(baseFontSize * 1.15, 16),
      xl: Math.max(baseFontSize * 1.3, 18),
      xxl: Math.max(baseFontSize * 1.6, 20),
      title: isTablet
        ? Math.max(baseFontSize * 2, 28)
        : Math.max(baseFontSize * 1.8, isSmallScreen ? 20 : 24),
    },
    borderRadius: {
      sm: Math.max(width * 0.015, 6),
      md: Math.max(width * 0.025, 8),
      lg: Math.max(width * 0.04, 12),
    },
    layout: {
      deviceSize,
      isTablet,
      isLandscape,
      isSmallScreen,
      isLargeScreen,
      hasNotch,
      // Responsive layout measurements
      headerHeight: isTablet
        ? height * 0.12
        : isSmallScreen
        ? Math.max(height * 0.08, 60)
        : Math.max(height * 0.1, 70),
      inputHeight: isTablet
        ? Math.max(height * 0.07, 50)
        : isSmallScreen
        ? Math.max(height * 0.055, 44)
        : Math.max(height * 0.065, 50),
      buttonMinWidth: isTablet
        ? width * 0.15
        : isSmallScreen
        ? Math.max(width * 0.25, 80)
        : Math.max(width * 0.2, 90),
      containerPadding: isTablet
        ? width * 0.06
        : isSmallScreen
        ? width * 0.04
        : width * 0.05,
      cardSpacing: isSmallScreen ? baseSpacing * 0.75 : baseSpacing,
      // Safe area considerations
      safeAreaTop: hasNotch ? 44 : 20,
      safeAreaBottom: hasNotch ? 34 : 0,
    },
    deviceInfo,
  };
};

// Language detection (unchanged)
const detectSearchLanguage = (text: string): string => {
  if (!text || text.trim().length === 0) return "ar";

  const trimmedText = text.trim();

  if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(trimmedText))
    return "ar";

  if (
    /[éèêëçàâäîïôöûüÿñ]/i.test(trimmedText) ||
    /\b(le|la|les|de|du|des|et|ou|pour|avec|dans|sur|par)\b/i.test(trimmedText)
  ) {
    return "fr";
  }

  if (/[a-zA-Z]/.test(trimmedText)) {
    if (
      /\b(the|and|or|for|with|in|on|at|by|from|to|of|is|are|was|were)\b/i.test(
        trimmedText
      )
    ) {
      return "en";
    }
    return "en";
  }

  return "ar";
};

// Enhanced responsive theme hook
const useResponsiveTheme = () => {
  const { dimensions, deviceInfo } = useDynamicDimensions();

  const theme = useMemo(() => getDynamicTheme(deviceInfo), [deviceInfo]);

  const styles = useMemo(() => getDynamicStyles(theme), [theme]);

  return { theme, styles, deviceInfo };
};

// Search state interface (unchanged)
interface SearchState {
  searchTerm: string;
  results: ProductWithRelations2[];
  loading: boolean;
  hasSearched: boolean;
  error: string | null;
  lastSearchTerm: string;
}

const initialSearchState: SearchState = {
  searchTerm: "",
  results: [],
  loading: false,
  hasSearched: false,
  error: null,
  lastSearchTerm: "",
};

const Search = () => {
  // State management
  const [searchState, setSearchState] =
    useState<SearchState>(initialSearchState);
  const [isModalVisible, setModalVisible] = useState(false);
  const [phone, setPhone] = useState("");

  // Refs
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchAbortController = useRef<AbortController | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Stores and theme
  const { user, lang } = useAuthStore();
  const isGuest = !user || user.isGuest;
  const { theme, styles: dynamicStyles, deviceInfo } = useResponsiveTheme();
  const { colors, fontSize } = theme;

  // Translation helper
  const t = useCallback(
    (key: keyof typeof translationsSearch, param?: any): string => {
      const langKey = lang as "ar" | "en" | "fr";
      const value = translationsSearch[key][langKey];
      return typeof value === "function" ? value(param) : value;
    },
    [lang]
  );

  // Modal handlers
  const openModal = useCallback(() => setModalVisible(true), []);
  const closeModal = useCallback(() => {
    setModalVisible(false);
    setPhone("");
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
      searchTimeout.current = null;
    }
    if (searchAbortController.current) {
      searchAbortController.current.abort();
      searchAbortController.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Search execution (unchanged logic)
  const executeSearch = useCallback(
    async (term: string) => {
      if (!term || term.length < MIN_SEARCH_LENGTH) return;

      if (searchState.loading || searchState.lastSearchTerm === term) return;

      cleanup();

      searchAbortController.current = new AbortController();
      const timeoutId = setTimeout(() => {
        if (searchAbortController.current) {
          searchAbortController.current.abort();
        }
      }, SEARCH_TIMEOUT);

      setSearchState((prev) => ({
        ...prev,
        loading: true,
        hasSearched: true,
        error: null,
        lastSearchTerm: term,
      }));

      try {
        const searchLang = detectSearchLanguage(term);
        const response = await searchProductsByTerm(
          term,
          searchLang,
          MAX_RESULTS
        );

        clearTimeout(timeoutId);

        if (response.error) {
          throw new Error(response.error.message || t("searchFailed"));
        }

        setSearchState((prev) => ({
          ...prev,
          results: response.products || [],
          loading: false,
          error: null,
        }));
      } catch (error: any) {
        clearTimeout(timeoutId);

        let errorMessage = t("searchFailed");

        if (error.name === "AbortError") {
          errorMessage = t("searchTimeout");
        } else if (error.message) {
          errorMessage = error.message;
        }

        setSearchState((prev) => ({
          ...prev,
          results: [],
          loading: false,
          error: errorMessage,
        }));

        if (error.name !== "AbortError") {
          Alert.alert(t("error"), errorMessage);
        }
      }
    },
    [searchState.loading, searchState.lastSearchTerm, cleanup, t]
  );

  // Handle search button press
  const handleSearch = useCallback(() => {
    if (searchState.loading) return;

    const trimmedTerm = searchState.searchTerm.trim();

    if (!trimmedTerm || trimmedTerm.length < MIN_SEARCH_LENGTH) {
      setSearchState((prev) => ({
        ...prev,
        results: [],
        hasSearched: true,
        error: trimmedTerm ? t("searchTooShort") : null,
      }));
      return;
    }

    executeSearch(trimmedTerm);
  }, [searchState.searchTerm, searchState.loading, executeSearch, t]);

  // Handle text input changes with debouncing
  const handleTextChange = useCallback(
    (text: string) => {
      setSearchState((prev) => ({ ...prev, searchTerm: text, error: null }));

      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }

      const trimmedText = text.trim();

      if (trimmedText.length >= MIN_SEARCH_LENGTH) {
        searchTimeout.current = setTimeout(() => {
          executeSearch(trimmedText);
        }, DEBOUNCE_DELAY);
      } else if (searchState.hasSearched && trimmedText.length === 0) {
        setSearchState((prev) => ({
          ...prev,
          results: [],
          hasSearched: false,
          error: null,
        }));
      }
    },
    [searchState.hasSearched, executeSearch]
  );

  // Clear search
  const clearSearch = useCallback(() => {
    cleanup();
    setSearchState(initialSearchState);
    if (inputRef.current) {
      inputRef.current.clear();
      inputRef.current.focus();
    }
  }, [cleanup]);

  // Determine number of columns based on device size and orientation
  const getNumColumns = useCallback(() => {
    if (theme.layout.isTablet) {
      return theme.layout.isLandscape ? 3 : 2;
    }

    // For phones, use 2 columns only on larger screens in landscape
    if (
      theme.layout.isLandscape &&
      deviceInfo.deviceSize === DEVICE_SIZES.XLARGE
    ) {
      return 2;
    }

    return 1;
  }, [theme.layout, deviceInfo.deviceSize]);

  const numColumns = getNumColumns();

  // Render product item with responsive sizing
  const renderProduct = useCallback(
    ({ item, index }: { item: ProductWithRelations2; index: number }) => (
      <View
        style={[
          dynamicStyles.productContainer,
          numColumns > 1 && { width: `${100 / numColumns - 2}%` },
        ]}
      >
        <CardHome
          key={`${item.product_id}-${index}`}
          item={item as any}
          currentUserId={user?.id}
          isGuest={isGuest}
          setModalVisible={openModal}
          setPhone={setPhone}
          isOwnerProduct={item.owner?.id === user?.id}
        />
      </View>
    ),
    [user, isGuest, openModal, dynamicStyles.productContainer, numColumns]
  );

  // Enhanced empty state with responsive sizing
  const renderEmptyState = useCallback(() => {
    if (searchState.loading) return null;

    const hasError = !!searchState.error;
    const hasSearchTerm = searchState.searchTerm.trim().length > 0;
    const isSearchTooShort =
      hasSearchTerm && searchState.searchTerm.trim().length < MIN_SEARCH_LENGTH;

    return (
      <View style={dynamicStyles.emptyContainer}>
        <View style={dynamicStyles.emptyIconContainer}>
          <Ionicons
            name={hasError ? "alert-circle" : "search"}
            size={fontSize.xxl}
            color={hasError ? colors.error : colors.textLight}
          />
        </View>

        <Text
          style={[
            dynamicStyles.emptyTitle,
            hasError && { color: colors.error },
          ]}
          numberOfLines={2}
        >
          {hasError
            ? t("searchError")
            : isSearchTooShort
            ? t("searchTooShort")
            : hasSearchTerm
            ? t("noResults")
            : t("startSearch")}
        </Text>

        <Text style={dynamicStyles.emptySubtitle}>
          {hasError
            ? searchState.error
            : isSearchTooShort
            ? t("typeMoreChars", MIN_SEARCH_LENGTH)
            : hasSearchTerm
            ? t("tryDifferentWords")
            : t("typeMore")}
        </Text>

        {hasError && (
          <TouchableOpacity
            style={dynamicStyles.retryButton}
            onPress={() => executeSearch(searchState.searchTerm.trim())}
          >
            <Text style={dynamicStyles.retryButtonText}>{t("retry")}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [
    searchState.loading,
    searchState.error,
    searchState.searchTerm,
    dynamicStyles,
    fontSize,
    colors,
    t,
    executeSearch,
  ]);

  // Render list separator
  const renderSeparator = useCallback(
    () => <View style={dynamicStyles.separator} />,
    [dynamicStyles.separator]
  );

  return (
    <ReusableSafeAreaView>
      <View style={dynamicStyles.container}>
        {/* Header */}
        <View style={dynamicStyles.header}>
          <View>
            <BackButton />
          </View>

          <View style={dynamicStyles.titleContainer}>
            <Text style={dynamicStyles.title} numberOfLines={1}>
              {t("searchTitle")}
            </Text>
            <Text style={dynamicStyles.subtitle} numberOfLines={1}>
              {t("discoverProducts")}
            </Text>
          </View>
        </View>

        {/* Search Section */}
        <View style={dynamicStyles.searchSection}>
          <View style={dynamicStyles.searchContainer}>
            <View style={dynamicStyles.searchInputContainer}>
              <TextInput
                ref={inputRef}
                style={dynamicStyles.searchInput}
                placeholder={t("searchPlaceholder")}
                placeholderTextColor={colors.textLight}
                value={searchState.searchTerm}
                onChangeText={handleTextChange}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
                clearButtonMode="while-editing"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={100}
                editable={!searchState.loading}
              />

              {/* Search Icon */}
              <View style={dynamicStyles.searchIconContainer}>
                <Ionicons
                  name="search"
                  size={fontSize.lg}
                  color={colors.textLight}
                  style={dynamicStyles.searchIcon}
                />
              </View>

              {/* Clear Button */}
              {searchState.searchTerm.length > 0 && (
                <TouchableOpacity
                  style={dynamicStyles.clearButton}
                  onPress={clearSearch}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="close-circle"
                    size={fontSize.lg}
                    color={colors.textLight}
                  />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                dynamicStyles.searchButton,
                {
                  opacity:
                    searchState.loading ||
                    searchState.searchTerm.trim().length < MIN_SEARCH_LENGTH
                      ? 0.6
                      : 1,
                },
              ]}
              onPress={handleSearch}
              disabled={
                searchState.loading ||
                searchState.searchTerm.trim().length < MIN_SEARCH_LENGTH
              }
              activeOpacity={0.8}
            >
              {searchState.loading ? (
                <ActivityIndicator size="small" color={colors.secondary} />
              ) : (
                <Text style={dynamicStyles.searchButtonText}>
                  {t("searchButton")}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Search Stats */}
          {!searchState.loading &&
            searchState.hasSearched &&
            searchState.results.length > 0 &&
            !searchState.error && (
              <View style={dynamicStyles.statsContainer}>
                <Text style={dynamicStyles.resultsCount}>
                  {t("resultsFound", searchState.results.length)}
                </Text>
                {searchState.results.length === MAX_RESULTS && (
                  <Text style={dynamicStyles.maxResultsNote}>
                    {t("maxResultsShown", MAX_RESULTS)}
                  </Text>
                )}
              </View>
            )}
        </View>

        {/* Content */}
        <View style={dynamicStyles.contentContainer}>
          {searchState.loading && searchState.results.length === 0 && (
            <CardHomeSkeleton />
          )}

          <FlatList
            data={searchState.results}
            renderItem={renderProduct}
            keyExtractor={(item, index) => `${item.product_id}-${index}`}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            ListEmptyComponent={renderEmptyState}
            ItemSeparatorComponent={renderSeparator}
            contentContainerStyle={[
              dynamicStyles.listContainer,
              { flexGrow: searchState.results.length === 0 ? 1 : 0 },
            ]}
            keyboardDismissMode="on-drag"
            numColumns={numColumns}
            key={`${numColumns}-${theme.layout.isLandscape}`}
            columnWrapperStyle={numColumns > 1 ? dynamicStyles.row : undefined}
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            updateCellsBatchingPeriod={50}
            initialNumToRender={8}
            getItemLayout={(data, index) => ({
              length: theme.layout.isSmallScreen ? 180 : 200,
              offset: (theme.layout.isSmallScreen ? 180 : 200) * index,
              index,
            })}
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

// Enhanced dynamic styles with better responsive design
const getDynamicStyles = (theme: ReturnType<typeof getDynamicTheme>) => {
  const { colors, spacing, fontSize, borderRadius, layout, deviceInfo } = theme;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bgcolor,
    },

    // Header Styles - Responsive
    header: {
      flexDirection: "row-reverse",
      alignItems: "center",
      paddingHorizontal: layout.containerPadding,
      paddingVertical: layout.isSmallScreen ? spacing.sm : spacing.md,
      backgroundColor: colors.secondary,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      marginBottom: spacing.md,
      minHeight: layout.headerHeight,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    titleContainer: {
      flex: 1,
      alignItems: "center",
      marginRight: layout.isTablet ? spacing.xl : spacing.lg,
      paddingHorizontal: spacing.sm,
    },
    title: {
      fontSize: fontSize.title,
      fontWeight: "bold",
      color: colors.textDark2,
      marginBottom: spacing.xs,
      textAlign: "center",
    },
    subtitle: {
      fontSize: layout.isSmallScreen ? fontSize.sm : fontSize.md,
      color: colors.textLight,
      fontWeight: "500",
      textAlign: "center",
    },

    // Search Section - Enhanced Responsive
    searchSection: {
      backgroundColor: colors.secondary,
      paddingHorizontal: layout.containerPadding,
      paddingVertical: spacing.lg,
      borderBottomLeftRadius: borderRadius.lg,
      borderBottomRightRadius: borderRadius.lg,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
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
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingHorizontal: spacing.lg,
      paddingRight: spacing.xl * 2.5, // More space for icons on smaller screens
      fontSize: layout.isSmallScreen ? fontSize.md : fontSize.lg,
      backgroundColor: colors.secondary,
      textAlign: "right",
      color: colors.textDark,
      fontWeight: "500",
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
      // Responsive text size
      ...(Platform.OS === "ios" && {
        lineHeight: layout.isSmallScreen
          ? fontSize.md * 1.2
          : fontSize.lg * 1.2,
      }),
    },
    searchIconContainer: {
      position: "absolute",
      right: spacing.md,
      top: "50%",
      transform: [{ translateY: -fontSize.lg / 2 }],
      zIndex: 1,
    },
    searchIcon: {
      opacity: 0.6,
    },
    clearButton: {
      position: "absolute",
      right: spacing.lg + spacing.xl,
      top: "50%",
      transform: [{ translateY: -fontSize.lg / 2 }],
      padding: spacing.xs,
      zIndex: 1,
    },
    searchButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: layout.isSmallScreen ? spacing.lg : spacing.xl,
      paddingVertical: layout.isSmallScreen ? spacing.sm : spacing.md,
      borderRadius: borderRadius.md,
      minWidth: layout.buttonMinWidth,
      minHeight: layout.isSmallScreen ? 40 : 44,
      alignItems: "center",
      justifyContent: "center",
      alignSelf:
        layout.isTablet && layout.isLandscape ? "flex-start" : "stretch",
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 3,
    },
    searchButtonText: {
      color: colors.secondary,
      fontSize: layout.isSmallScreen ? fontSize.md : fontSize.lg,
      fontWeight: "bold",
    },

    // Stats - Responsive
    statsContainer: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.sm,
    },
    resultsCount: {
      fontSize: layout.isSmallScreen ? fontSize.sm : fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      fontWeight: "600",
      backgroundColor: "#F8F8F8",
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.lg,
      overflow: "hidden",
    },
    maxResultsNote: {
      fontSize: fontSize.xs,
      color: colors.textLight,
      textAlign: "center",
      marginTop: spacing.xs,
      fontStyle: "italic",
    },

    // Content - Responsive
    contentContainer: {
      flex: 1,
      paddingTop: spacing.lg,
    },

    // List - Enhanced Responsive
    listContainer: {
      paddingHorizontal: spacing.xs,
      paddingBottom: spacing.xl + layout.safeAreaBottom,
    },
    separator: {
      height: layout.cardSpacing,
    },
    row: {
      justifyContent: "space-between",
      paddingHorizontal: spacing.sm,
      gap: spacing.sm,
    },
    productContainer: {
      flex: 1,
      marginHorizontal: spacing.xs,
    },

    // Empty State - Responsive
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: layout.isSmallScreen ? spacing.xl : spacing.xl * 2,
      paddingHorizontal: layout.containerPadding,
      minHeight: layout.isSmallScreen ? 300 : 400,
    },
    emptyIconContainer: {
      width: layout.isTablet ? 100 : layout.isSmallScreen ? 60 : 80,
      height: layout.isTablet ? 100 : layout.isSmallScreen ? 60 : 80,
      borderRadius: layout.isTablet ? 50 : layout.isSmallScreen ? 30 : 40,
      backgroundColor: "#F8F8F8",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: spacing.lg,
    },
    emptyTitle: {
      fontSize: layout.isSmallScreen ? fontSize.lg : fontSize.xl,
      fontWeight: "bold",
      color: colors.textDark,
      textAlign: "center",
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    emptySubtitle: {
      fontSize: layout.isSmallScreen ? fontSize.sm : fontSize.md,
      color: colors.textLight,
      textAlign: "center",
      lineHeight: (layout.isSmallScreen ? fontSize.sm : fontSize.md) * 1.4,
      maxWidth: layout.isTablet ? "60%" : layout.isSmallScreen ? "90%" : "80%",
      marginBottom: spacing.lg,
      paddingHorizontal: spacing.sm,
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: layout.isSmallScreen ? spacing.md : spacing.lg,
      paddingVertical: layout.isSmallScreen ? spacing.sm : spacing.md,
      borderRadius: borderRadius.md,
      minHeight: layout.isSmallScreen ? 36 : 44,
      minWidth: layout.isSmallScreen ? 80 : 100,
      alignItems: "center",
      justifyContent: "center",
    },
    retryButtonText: {
      color: colors.secondary,
      fontSize: layout.isSmallScreen ? fontSize.sm : fontSize.md,
      fontWeight: "600",
    },

    // Loading States - Responsive
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: spacing.xl * 2,
      minHeight: 200,
    },
    loadingText: {
      marginTop: spacing.md,
      fontSize: layout.isSmallScreen ? fontSize.md : fontSize.lg,
      color: colors.textLight,
      fontWeight: "500",
      textAlign: "center",
    },

    // Accessibility improvements
    accessibilityHidden: {
      opacity: 0,
      position: "absolute",
      left: -10000,
    },
  });
};

export default Search;
