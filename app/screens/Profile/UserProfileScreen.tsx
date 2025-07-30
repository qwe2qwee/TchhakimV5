import Header from "@/components/comon/Header";
import CardPP from "@/components/Products/CardPP";
import {
  ADDITIONAL_TRANSLATIONS,
  TRANSLATIONSProfileMain,
} from "@/constants/langs/ProfileLang";
import { useAuth } from "@/hooks/useAuth";
import {
  countFollowers,
  countFollowing,
  followUser,
  getProductsByUser,
  isFollowing,
  unfollowUser,
} from "@/lib/supabaseAPIS/Auth";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import NetInfo from "@react-native-community/netinfo";
import { Image } from "expo-image";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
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
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// إضافة نوع ProductDisplay المتوقع من API
interface ProductDisplay {
  id: string;
  title: string;
  description: string;
  price: number;
  condition: string;
  is_featured: boolean;
  is_negotiable: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  city: string;
  images: string[];
  owner: {
    id: string;
    fullName: string;
    profileImage: string | null;
    phone: string | null;
  };
  main_category_id: string;
  sub_category_id: string;
  sub_sub_category_id: string;
}

// واجهة موحدة للمنتجات
type UnifiedProduct = {
  product_id: string;
  title: string;
  description: string;
  price: number;
  condition: string;
  is_featured: boolean;
  is_negotiable: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  location: string;
  images: string[];
  user_id: string;
  main_category_id: string;
  sub_category_id: string;
  sub_sub_category_id: string;
  owner_full_name: string;
  owner_profile_image: string;
  owner_phone: string;
  views_count: number;
  likes_count: number;
};

// Dynamic theme colors
const getColors = (scheme: "light" | "dark" | null) => ({
  primary: "#FF6E4E",
  secondary: "#FF8A70",
  accent: "#FFA692",
  danger: "#FF3B30",
  success: "#4CAF50",
  warning: "#FFC107",
  text: scheme === "dark" ? "#FFFFFF" : "#333333",
  textSecondary: scheme === "dark" ? "#CCCCCC" : "#666666",
  background: scheme === "dark" ? "#121212" : "#FFFFFF",
  border: scheme === "dark" ? "#333333" : "#F0F0F0",
  placeholder: scheme === "dark" ? "#2C2C2C" : "#F0F0F0",
  shadow: scheme === "dark" ? "#FFFFFF" : "#000000",
  cardBackground: scheme === "dark" ? "#1E1E1E" : "#FFFFFF",
});

// Constants
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000]; // Exponential backoff
const PRODUCT_ITEM_HEIGHT = 180; // زيادة ارتفاع العنصر ليتناسب مع CardPP

// Enhanced interfaces with strict typing
interface ErrorState {
  hasError: boolean;
  message: string;
  type: "network" | "fetch" | "permission" | "unknown";
  failedOperations: string[];
}

interface ProfileData {
  isFollowingUser: boolean;
  followersCount: number;
  followingCount: number;
  products: UnifiedProduct[]; // استخدام النوع الموحد هنا
}

interface CachedData {
  data: ProfileData;
  timestamp: number;
}

// دالة لتحويل ProductDisplay إلى UnifiedProduct
const convertProductDisplayToProductList = (
  product: ProductDisplay
): UnifiedProduct => {
  return {
    product_id: product.id,
    title: product.title,
    description: product.description ?? "لا يوجد وصف متاح",
    price: product.price,
    condition: product.condition,
    is_featured: product.is_featured,
    is_negotiable: product.is_negotiable,
    status: product.status,
    created_at: product.created_at,
    updated_at: product.updated_at,
    location: product.city,
    images: product.images,
    user_id: product.owner.id,
    main_category_id: product.main_category_id,
    sub_category_id: product.sub_category_id,
    sub_sub_category_id: product.sub_sub_category_id,
    owner_full_name: product.owner.fullName,
    owner_profile_image: product.owner.profileImage ?? "", // تعويض عن null
    owner_phone: product.owner.phone ?? "", // تعويض عن null
    views_count: 0,
    likes_count: 0,
  };
};

// Enhanced Image component with better error handling
const ImageWithFallback = React.memo<{
  source?: string | null;
  style: any;
  onError?: () => void;
  [key: string]: any;
}>(({ source, style, onError, ...props }) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const COLORS = getColors("light");

  const handleError = useCallback(() => {
    setImageError(true);
    setIsLoading(false);
    onError?.();
  }, [onError]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const fallbackUrl =
    "https://via.placeholder.com/100x100/CCCCCC/FFFFFF?text=No+Image";

  return (
    <View style={[style, { position: "relative" }]}>
      <Image
        source={imageError || !source ? fallbackUrl : source}
        style={style}
        onError={handleError}
        onLoad={handleLoad}
        placeholder={fallbackUrl}
        contentFit="cover"
        transition={300}
        cachePolicy="memory-disk"
        {...props}
      />
      {isLoading && (
        <View
          style={[
            style,
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: COLORS.placeholder,
            },
          ]}
        >
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      )}
    </View>
  );
});

ImageWithFallback.displayName = "ImageWithFallback";

const UserProfileScreen = () => {
  const COLORS = getColors("light");

  // State management
  const [profileData, setProfileData] = useState<ProfileData>({
    isFollowingUser: false,
    followersCount: 0,
    followingCount: 0,
    products: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<ErrorState | null>(null);
  const { push } = useSafeNavigate();
  const router = useRouter();

  // Refs for optimization
  const profileCacheRef = useRef<Record<string, CachedData>>({});
  const lastUserIdRef = useRef<string>("");
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { setProductId, clear } = useProductDetailsNStore();

  // Hooks
  const { lang, user } = useAuth();
  const isGuest = !user || user.isGuest;

  const currentUserId = user?.id || "";
  const {
    userId,
    full_name,
    profile_image,
    bio,
    city,
    following_count,
    followers_count,
  } = useLocalSearchParams<{
    userId: string;
    full_name?: string;
    profile_image?: string;
    bio?: string;
    city?: string;
    following_count?: string;
    followers_count?: string;
  }>();

  const isOwnProfile = userId === currentUserId;

  // Get texts based on language with additional translations
  const texts = useMemo(() => {
    const baseTexts =
      TRANSLATIONSProfileMain[lang as keyof typeof TRANSLATIONSProfileMain] ||
      TRANSLATIONSProfileMain.en;
    const additionalTexts =
      ADDITIONAL_TRANSLATIONS[lang as keyof typeof ADDITIONAL_TRANSLATIONS] ||
      ADDITIONAL_TRANSLATIONS.en;
    return { ...baseTexts, ...additionalTexts };
  }, [lang]);

  // Utility functions
  const validateUserId = useCallback((id: string): boolean => {
    if (!id || typeof id !== "string" || id.trim().length === 0) {
      return false;
    }

    // UUID format validation
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }, []);

  const setCacheData = useCallback((userId: string, data: ProfileData) => {
    profileCacheRef.current[userId] = {
      data,
      timestamp: Date.now(),
    };
  }, []);

  const getCacheData = useCallback((userId: string): ProfileData | null => {
    const cached = profileCacheRef.current[userId];
    if (!cached) return null;

    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      delete profileCacheRef.current[userId];
      return null;
    }

    return cached.data;
  }, []);

  const clearCache = useCallback((userId?: string) => {
    if (userId) {
      delete profileCacheRef.current[userId];
    } else {
      profileCacheRef.current = {};
    }
  }, []);

  // Check network connection
  const checkNetworkConnection = useCallback(async (): Promise<boolean> => {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected ?? false;
    } catch {
      return false;
    }
  }, []);

  // Data loading with improved error handling - محدث ليتوافق مع ProductDisplay
  const loadProfileData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        // Check network connection first
        const hasConnection = await checkNetworkConnection();
        if (!hasConnection) {
          handleNetworkError();
          return;
        }

        // Execute operations in parallel
        const [
          isFollowingResultRaw,
          followersCountResultRaw,
          followingCountResultRaw,
          userProductsResultRaw,
        ] = await Promise.all([
          isOwnProfile
            ? Promise.resolve(null)
            : isFollowing(currentUserId, userId, lang),
          countFollowers(userId, lang),
          countFollowing(userId, lang),
          getProductsByUser(userId, lang, 0, 20), // استخدام API الجديد
        ]);

        // Process results
        setProfileData((prev) => {
          const newData: ProfileData = { ...prev };

          // Follow status
          if (!isOwnProfile && isFollowingResultRaw?.success) {
            newData.isFollowingUser = !!isFollowingResultRaw.data;
          }

          // Followers count
          if (followersCountResultRaw?.success) {
            newData.followersCount = Number(followersCountResultRaw.data) || 0;
          } else if (followers_count) {
            newData.followersCount = Number(followers_count) || 0;
          }

          // Following count
          if (followingCountResultRaw?.success) {
            newData.followingCount = Number(followingCountResultRaw.data) || 0;
          } else if (following_count) {
            newData.followingCount = Number(following_count) || 0;
          }
          if (userProductsResultRaw?.success) {
            const productsDisplay = Array.isArray(userProductsResultRaw.data)
              ? userProductsResultRaw.data.filter(
                  (product: any): product is ProductDisplay =>
                    product &&
                    typeof product === "object" &&
                    typeof product.id === "string" &&
                    typeof product.title === "string"
                )
              : [];

            const convertedProducts = productsDisplay.map((product) =>
              convertProductDisplayToProductList({
                ...product,
                description: product.description ?? "لا يوجد وصف متاح",
                city: product.city ?? "غير محدد",
                main_category_id: product.main_category_id ?? "",
                sub_category_id: product.sub_category_id ?? "",
                sub_sub_category_id: product.sub_sub_category_id ?? "",
                owner: {
                  ...product.owner,
                  profileImage: product.owner?.profileImage ?? "",
                  phone: product.owner?.phone ?? "",
                },
              })
            );
            newData.products = convertedProducts;
          }
          setCacheData(userId, newData);
          return newData;
        });
        setRetryCount(0);
        setError(null);
      } catch (error) {
        console.error("Profile data loading error:", error);
        handleCriticalError(error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      userId,
      currentUserId,
      isOwnProfile,
      lang,
      checkNetworkConnection,
      setCacheData,
      followers_count,
      following_count,
    ]
  );

  // Error handlers
  const handleNetworkError = useCallback(() => {
    setLoading(false);
    setRefreshing(false);
    setError({
      hasError: true,
      message: texts.noConnection,
      type: "network",
      failedOperations: ["all"],
    });

    Alert.alert(texts.noConnection, texts.checkInternet, [
      {
        text: texts.retry,
        onPress: () => loadProfileData(),
      },
      {
        text: texts.goBack,
        style: "destructive",
        onPress: () => router.back(),
      },
    ]);
  }, [texts, router, loadProfileData]);

  const handleCriticalError = useCallback(
    (error: any) => {
      if (retryCount < MAX_RETRIES) {
        setRetryCount((prev) => prev + 1);

        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }

        const delay =
          RETRY_DELAYS[retryCount] || RETRY_DELAYS[RETRY_DELAYS.length - 1];
        retryTimeoutRef.current = setTimeout(() => loadProfileData(), delay);
        return;
      }

      setError({
        hasError: true,
        message: texts.criticalError,
        type: "unknown",
        failedOperations: ["all"],
      });

      Alert.alert(texts.criticalError, texts.failedToLoad, [
        {
          text: texts.retry,
          onPress: () => {
            setRetryCount(0);
            loadProfileData();
          },
        },
        {
          text: texts.goBack,
          style: "destructive",
          onPress: () => router.back(),
        },
      ]);
    },
    [texts, router, loadProfileData, retryCount]
  );

  // Focus effect for better navigation handling
  useFocusEffect(
    useCallback(() => {
      if (!userId || !validateUserId(userId)) {
        Alert.alert(texts.error, texts.invalidUserId, [
          {
            text: texts.goBack,
            onPress: () => router.back(),
          },
        ]);
        return;
      }

      // Check cache first
      const cachedData = getCacheData(userId);
      if (cachedData) {
        setProfileData(cachedData);
        setLoading(false);
        lastUserIdRef.current = userId;
        return;
      }

      // Load data if user changed or no cache
      if (userId !== lastUserIdRef.current) {
        loadProfileData();
        lastUserIdRef.current = userId;
      }
    }, [userId, validateUserId, getCacheData, loadProfileData, texts, router])
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // Follow/unfollow handler
  const handleFollowToggle = useCallback(async () => {
    if (isOwnProfile) return;

    setFollowLoading(true);

    try {
      const hasConnection = await checkNetworkConnection();
      if (!hasConnection) {
        Alert.alert(texts.noConnection, texts.checkInternet);
        return;
      }

      const result = profileData.isFollowingUser
        ? await unfollowUser(currentUserId, userId, lang)
        : await followUser(currentUserId, userId, lang);

      if (result.success) {
        setProfileData((prev) => {
          const newData = {
            ...prev,
            isFollowingUser: !prev.isFollowingUser,
            followersCount: prev.isFollowingUser
              ? Math.max(0, prev.followersCount - 1)
              : prev.followersCount + 1,
          };

          setCacheData(userId, newData);
          return newData;
        });
      } else {
        Alert.alert(
          texts.error,
          result.error?.message || texts.operationFailed
        );
      }
    } catch (error) {
      console.error("Follow toggle error:", error);
      Alert.alert(texts.error, texts.unexpectedError);
    } finally {
      setFollowLoading(false);
    }
  }, [
    isOwnProfile,
    profileData.isFollowingUser,
    currentUserId,
    userId,
    lang,
    checkNetworkConnection,
    texts,
    setCacheData,
  ]);

  // Navigation handlers
  const navigateToProduct = useCallback(
    (productId: string) => {
      if (!productId || typeof productId !== "string") {
        Alert.alert(texts.error, texts.invalidProductId);
        return;
      }

      try {
        setProductId(productId);
        push("/screens/ProductDetailsPageN");
      } catch (error) {
        console.error("Navigation error:", error);
        Alert.alert(texts.error, texts.navigationError);
      }
    },
    [push, texts, setProductId]
  );

  const handleFollowersPress = useCallback(() => {
    try {
      clear();
      push({
        pathname: "/screens/Profile/FollowersScreen",
        params: { userId },
      });
    } catch (error) {
      console.error("Navigation error:", error);
      Alert.alert(texts.error, texts.navigationError);
    }
  }, [push, userId, texts, clear]);

  const handleFollowingPress = useCallback(() => {
    try {
      clear();
      push({
        pathname: "/screens/Profile/FollowingScreen",
        params: { userId },
      });
    } catch (error) {
      console.error("Navigation error:", error);
      Alert.alert(texts.error, texts.navigationError);
    }
  }, [push, userId, texts, clear]);

  // Pull to refresh handler
  const onRefresh = useCallback(() => {
    clearCache(userId);
    lastUserIdRef.current = "";
    loadProfileData(true);
  }, [userId, clearCache, loadProfileData]);

  // Memoized Follow button component
  const FollowButton = useMemo(() => {
    if (isOwnProfile || isGuest) return null;

    return (
      <TouchableOpacity
        style={[
          styles.followButton,
          { backgroundColor: COLORS.primary },
          profileData.isFollowingUser && { backgroundColor: COLORS.danger },
          followLoading && { opacity: 0.7 },
        ]}
        onPress={handleFollowToggle}
        disabled={followLoading}
        activeOpacity={followLoading ? 1 : 0.7}
      >
        {followLoading ? (
          <View style={styles.followButtonLoadingContainer}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={[styles.followButtonText, { marginLeft: 8 }]}>
              {texts.processing}
            </Text>
          </View>
        ) : (
          <Text style={styles.followButtonText}>
            {profileData.isFollowingUser ? texts.unfollow : texts.follow}
          </Text>
        )}
      </TouchableOpacity>
    );
  }, [
    isOwnProfile,
    profileData.isFollowingUser,
    followLoading,
    handleFollowToggle,
    texts,
    COLORS,
  ]);

  // Enhanced product item renderer using CardPP - محسن مع تحسين التصميم
  const renderProductItem = useCallback(
    ({ item }: { item: UnifiedProduct }) => (
      <TouchableOpacity
        onPress={() => navigateToProduct(item.product_id)}
        activeOpacity={0.8}
        style={styles.productCardWrapper}
      >
        <View
          style={[
            styles.cardContainer,
            {
              backgroundColor: COLORS.cardBackground,
              borderColor: COLORS.border,
            },
          ]}
        >
          <CardPP item={item} language={lang} />
        </View>
      </TouchableOpacity>
    ),
    [navigateToProduct, lang, COLORS]
  );

  // Memoized empty component
  const EmptyComponent = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: COLORS.textSecondary }]}>
          {texts.noProducts}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: COLORS.primary }]}
          onPress={() => loadProfileData()}
        >
          <Text style={styles.retryButtonText}>{texts.retry}</Text>
        </TouchableOpacity>
      </View>
    ),
    [texts, loadProfileData, COLORS]
  );

  // Optimized item layout - محدث للتناسب مع CardPP
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: PRODUCT_ITEM_HEIGHT,
      offset: PRODUCT_ITEM_HEIGHT * Math.floor(index / 2),
      index,
    }),
    []
  );

  // Memoized header component
  const HeaderComponent = useMemo(
    () => (
      <View>
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: COLORS.background,
              borderBottomColor: COLORS.border,
            },
          ]}
        >
          <ImageWithFallback
            source={profile_image}
            style={styles.profileImage}
          />
          <Text style={[styles.userName, { color: COLORS.text }]}>
            {full_name || texts.user}
          </Text>
          {bio && (
            <Text style={[styles.userBio, { color: COLORS.textSecondary }]}>
              {bio}
            </Text>
          )}
          {city && (
            <Text style={[styles.userCity, { color: COLORS.textSecondary }]}>
              {city}
            </Text>
          )}
        </View>

        {/* Stats */}
        <View
          style={[
            styles.statsContainer,
            {
              backgroundColor: COLORS.background,
              borderBottomColor: COLORS.border,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.statItem}
            onPress={handleFollowersPress}
            disabled={loading}
          >
            <Text style={[styles.statNumber, { color: COLORS.text }]}>
              {profileData.followersCount}
            </Text>
            <Text style={[styles.statLabel, { color: COLORS.textSecondary }]}>
              {texts.followers}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statItem}
            onPress={handleFollowingPress}
            disabled={loading}
          >
            <Text style={[styles.statNumber, { color: COLORS.text }]}>
              {profileData.followingCount}
            </Text>
            <Text style={[styles.statLabel, { color: COLORS.textSecondary }]}>
              {texts.following}
            </Text>
          </TouchableOpacity>

          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: COLORS.text }]}>
              {profileData.products.length}
            </Text>
            <Text style={[styles.statLabel, { color: COLORS.textSecondary }]}>
              {texts.products}
            </Text>
          </View>
        </View>

        {/* Follow Button */}
        {FollowButton}

        {/* Products Section Title */}
        <View
          style={[
            styles.productsHeader,
            { backgroundColor: COLORS.background },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: COLORS.text }]}>
            {texts.products}
          </Text>
        </View>
      </View>
    ),
    [
      profile_image,
      full_name,
      bio,
      city,
      texts,
      profileData,
      loading,
      handleFollowersPress,
      handleFollowingPress,
      FollowButton,
      COLORS,
    ]
  );

  // Loading state
  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: COLORS.background }]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.loadingText, { color: COLORS.textSecondary }]}>
            {texts.loading}
          </Text>
          {retryCount > 0 && (
            <Text style={[styles.retryText, { color: COLORS.textSecondary }]}>
              {texts.attempt} {retryCount}/{MAX_RETRIES}
            </Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background }]}>
      <Header title={""} />

      <FlatList
        data={profileData.products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.product_id}
        numColumns={1} // تغيير إلى عمود واحد لتناسب CardPP
        showsVerticalScrollIndicator={false}
        // Performance optimizations
        initialNumToRender={4}
        maxToRenderPerBatch={6}
        windowSize={10}
        removeClippedSubviews={true}
        getItemLayout={getItemLayout}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={HeaderComponent}
        ListEmptyComponent={EmptyComponent}
        contentContainerStyle={styles.contentContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  retryText: {
    marginTop: 5,
    fontSize: 14,
  },
  header: {
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  userName: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  userBio: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  userCity: {
    fontSize: 14,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  followButton: {
    marginHorizontal: 20,
    marginVertical: 16,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
  },
  followButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  followButtonLoadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  productsHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  // محدث للتناسب مع CardPP
  productCardWrapper: {
    marginVertical: 6,
    marginHorizontal: 8,
  },
  cardContainer: {
    borderRadius: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyText: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  imageLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
});

export default UserProfileScreen;
