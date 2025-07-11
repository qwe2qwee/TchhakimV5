import BackButton from "@/components/Home/Details/Backbottun";
import GetCityName from "@/constants/GetArabicCityName";
import { TRANSLATIONSFollowing } from "@/constants/langs/ProfileLang";
import { useAuth } from "@/hooks/useAuth";
import {
  FollowerUser,
  getFollowing,
  unfollowUser,
} from "@/lib/supabaseAPIS/Auth";
import { LangType } from "@/types/authTypes";
import { Ionicons } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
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
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// BlurHash للصورة الافتراضية
const DEFAULT_BLURHASH = "L6PZfSi_.AyE_3t7t7R**0o#DgR4";

// ألوان ثابتة للثيم
const COLORS = {
  primary: "#FF6E4E",
  secondary: "#FF8A70",
  accent: "#FFA692",
  danger: "#FF3B30",
  success: "#4CAF50",
  warning: "#FF9500",
  text: "#333",
  textSecondary: "#666",
  background: "#fff",
  border: "#f0f0f0",
  placeholder: "#f0f0f0",
  warningBackground: "#FFF3CD",
  warningBorder: "#FFEAA7",
  warningText: "#856404",
  cardBackground: "#FAFAFA",
  shadow: "rgba(0, 0, 0, 0.1)",
};

interface FollowingScreenProps {
  userId: string;
}

// مكون Toast Portal محسّن
const ToastPortal = React.memo(
  ({ children }: { children: React.ReactNode }) => {
    return (
      <View style={styles.toastPortal} pointerEvents="none">
        {children}
      </View>
    );
  }
);

// مكون Toast محسّن
const ToastComponent = React.memo(
  ({
    message,
    type,
    visible,
    onHide,
  }: {
    message: string;
    type: "success" | "error" | "warning";
    visible: boolean;
    onHide: () => void;
  }) => {
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      if (visible) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(onHide, 4000);

        return () => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
        };
      }
    }, [visible, onHide]);

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    if (!visible) return null;

    const getToastStyle = () => {
      switch (type) {
        case "success":
          return { backgroundColor: COLORS.success, icon: "checkmark-circle" };
        case "error":
          return { backgroundColor: COLORS.danger, icon: "alert-circle" };
        case "warning":
          return { backgroundColor: COLORS.warning, icon: "warning" };
        default:
          return {
            backgroundColor: COLORS.primary,
            icon: "information-circle",
          };
      }
    };

    const { backgroundColor, icon } = getToastStyle();

    return (
      <ToastPortal>
        <View style={[styles.toastContainer, { backgroundColor }]}>
          <View style={styles.toastContent}>
            <Ionicons name={icon as any} size={20} color="white" />
            <Text style={styles.toastText}>{message}</Text>
          </View>
        </View>
      </ToastPortal>
    );
  }
);

// مكون الصورة مع Expo Image المحسن
const ProfileImage = React.memo(
  ({
    uri,
    style,
    onPress,
    blurhash,
  }: {
    uri: string | null;
    style: any;
    onPress?: () => void;
    blurhash?: string;
  }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    const handleLoadStart = useCallback(() => {
      setIsLoading(true);
      setHasError(false);
    }, []);

    const handleLoadEnd = useCallback(() => {
      setIsLoading(false);
    }, []);

    const handleError = useCallback(() => {
      setHasError(true);
      setIsLoading(false);
    }, []);

    // إعداد مصدر الصورة
    const imageSource = uri && !hasError ? { uri } : null;

    // إعداد البلهلد هولدر
    const placeholder = blurhash
      ? { blurhash }
      : { blurhash: DEFAULT_BLURHASH };

    const ImageComponent = (
      <View style={style}>
        {imageSource ? (
          <>
            <Image
              source={imageSource}
              style={style}
              placeholder={placeholder}
              placeholderContentFit="cover"
              contentFit="cover"
              transition={{
                duration: 300,
                effect: "cross-dissolve",
              }}
              cachePolicy="memory-disk"
              priority="normal"
              onLoadStart={handleLoadStart}
              onLoadEnd={handleLoadEnd}
              onError={handleError}
              allowDownscaling={true}
              accessible={true}
              accessibilityLabel="Profile image"
            />
            {isLoading && (
              <View style={[style, styles.imageLoadingOverlay]}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            )}
          </>
        ) : (
          <View style={[style, styles.placeholderImage]}>
            <Ionicons name="person" size={24} color={COLORS.textSecondary} />
          </View>
        )}
      </View>
    );

    return onPress ? (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {ImageComponent}
      </TouchableOpacity>
    ) : (
      ImageComponent
    );
  }
);

// مكون منفصل للمتابَع الواحد مع تحسينات
const FollowingCard = React.memo<{
  user: FollowerUser;
  onUnfollow: () => void;
  onViewProfile: () => void;
  loading: boolean;
  lang: LangType;
  canUnfollow: boolean;
}>(({ user, onUnfollow, onViewProfile, loading, lang, canUnfollow }) => {
  const t =
    TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
    TRANSLATIONSFollowing.en;

  return (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <ProfileImage
          uri={user.profile_image || null}
          style={styles.profileImage}
          onPress={onViewProfile}
        />
        <View style={styles.userDetails}>
          <TouchableOpacity
            onPress={onViewProfile}
            activeOpacity={0.7}
            style={styles.userDetailsButton}
          >
            <Text style={styles.userName} numberOfLines={1}>
              {user.full_name}
            </Text>
            {user.city && (
              <Text style={styles.userCity} numberOfLines={1}>
                {GetCityName(user.city, lang)}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.viewProfileButton}
          onPress={onViewProfile}
          activeOpacity={0.7}
        >
          <Ionicons name="person-outline" size={16} color={COLORS.primary} />
        </TouchableOpacity>

        {canUnfollow && (
          <TouchableOpacity
            style={[
              styles.unfollowButton,
              loading && styles.unfollowButtonDisabled,
            ]}
            onPress={onUnfollow}
            disabled={loading}
            activeOpacity={0.7}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.unfollowButtonText}>{t.unfollow}</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

// مكون حالة عدم الاتصال محسّن
const NoConnectionBanner = React.memo(
  ({
    lang,
    onRetry,
    retrying,
  }: {
    lang: string;
    onRetry: () => void;
    retrying: boolean;
  }) => {
    const t =
      TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
      TRANSLATIONSFollowing.en;

    return (
      <View style={styles.noConnectionBanner}>
        <View style={styles.noConnectionContent}>
          <Ionicons name="wifi-outline" size={20} color={COLORS.warningText} />
          <Text style={styles.noConnectionText}>{t.noInternet}</Text>
        </View>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={onRetry}
          disabled={retrying}
          activeOpacity={0.7}
        >
          {retrying ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={styles.retryText}>{t.retry}</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }
);

// مكون Empty State محسّن مع زر إجراء
const EmptyStateWithAction = React.memo(({ lang }: { lang: LangType }) => {
  const t =
    TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
    TRANSLATIONSFollowing.en;

  const handleExploreUsers = useCallback(() => {
    router.push("/screens/Explore/ExploreUsersScreen");
  }, []);

  const handleGoBack = useCallback(() => {
    router.back();
  }, []);

  let show = false;

  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons
          name="people-outline"
          size={80}
          color={COLORS.textSecondary}
        />
      </View>
      <Text style={styles.emptyTitle}>{t.notFollowingAnyone}</Text>
      <Text style={styles.emptyDescription}>{t.notFollowingDescription}</Text>

      <View style={styles.emptyActions}>
        {show && (
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={handleExploreUsers}
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={16} color="#fff" />
            <Text style={styles.exploreButtonText}>
              {t.exploreUsers || "استكشاف المستخدمين"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.goBackButton}
          onPress={handleGoBack}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={16} color={COLORS.primary} />
          <Text style={styles.goBackButtonText}>{t.goBack || "العودة"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

// مكون Error State مع إعادة المحاولة
const ErrorState = React.memo(
  ({
    lang,
    onRetry,
    retrying,
    message,
  }: {
    lang: string;
    onRetry: () => void;
    retrying: boolean;
    message?: string;
  }) => {
    const t =
      TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
      TRANSLATIONSFollowing.en;

    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorIconContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={80}
            color={COLORS.danger}
          />
        </View>
        <Text style={styles.errorTitle}>{t.error}</Text>
        <Text style={styles.errorDescription}>
          {message || t.loadFollowingFailed}
        </Text>
        <TouchableOpacity
          style={styles.retryButtonLarge}
          onPress={onRetry}
          disabled={retrying}
          activeOpacity={0.7}
        >
          {retrying ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.retryButtonText}>{t.retry}</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }
);

// مكون Loading State منفصل
const LoadingState = React.memo(({ lang }: { lang: LangType }) => {
  const t =
    TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
    TRANSLATIONSFollowing.en;

  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.loadingText}>{t.loading}</Text>
    </View>
  );
});

const FollowingScreen: React.FC<FollowingScreenProps> = () => {
  const [following, setFollowing] = useState<FollowerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unfollowLoading, setUnfollowLoading] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: "success" | "error" | "warning";
  }>({
    visible: false,
    message: "",
    type: "success",
  });

  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { lang, user } = useAuth();
  const currentUserId = user?.id || "";
  const isActiveRef = useRef(true);

  // تحسين canUnfollow مع useMemo
  const canUnfollow = useMemo(() => {
    return userId?.trim() === currentUserId?.trim();
  }, [userId, currentUserId]);

  const t =
    TRANSLATIONSFollowing[lang as keyof typeof TRANSLATIONSFollowing] ||
    TRANSLATIONSFollowing.en;

  // تنظيف عند unmount
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
    };
  }, []);

  // تحسين أداء الصور مع pre-loading
  useEffect(() => {
    const preloadImages = async () => {
      if (following.length > 0) {
        const imageUrls = following
          .map((user) => user.profile_image)
          .filter(Boolean) as string[];

        if (imageUrls.length > 0) {
          // تحميل الصور بشكل تدريجي لتجنب الحمل الزائد
          for (const url of imageUrls) {
            try {
              await Image.prefetch(url, {
                cachePolicy: "memory-disk",
              });
            } catch (e) {
              console.warn("Failed to prefetch image:", url);
            }
          }
        }
      }
    };

    preloadImages();
  }, [following]);

  useEffect(() => {
    loadFollowing();
  }, []);

  // مراقبة حالة الاتصال
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  // تحسين إدارة الأخطاء مع logging
  const handleError = useCallback(
    (error: any, context: string) => {
      console.error(`[${context}] Error:`, error);

      if (isActiveRef.current) {
        const errorMessage = error?.message || t.unexpectedError;
        showToast(errorMessage, "error");
      }
    },
    [t]
  );

  // عرض Toast
  const showToast = useCallback(
    (message: string, type: "success" | "error" | "warning") => {
      setToast({ visible: true, message, type });
    },
    []
  );

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  // فحص الاتصال بالإنترنت
  const checkInternetConnection = useCallback(async (): Promise<boolean> => {
    try {
      const netInfo = await NetInfo.fetch();
      const connected = netInfo.isConnected ?? false;
      setIsConnected(connected);
      return connected;
    } catch (error) {
      console.warn("Network check failed:", error);
      return false;
    }
  }, []);

  // فلترة البيانات المكررة
  const removeDuplicates = useCallback(
    (users: FollowerUser[]): FollowerUser[] => {
      const seen = new Set<string>();
      return users.filter((user) => {
        if (seen.has(user.user_id)) {
          return false;
        }
        seen.add(user.user_id);
        return true;
      });
    },
    []
  );

  const PAGE_SIZE = 20;

  const loadFollowing = useCallback(
    async (pageNum: number = 1) => {
      if (!isActiveRef.current) return;

      if (pageNum === 1) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      if (!(await checkInternetConnection())) {
        if (isActiveRef.current) {
          setLoading(false);
          setLoadingMore(false);
          setError(t.checkConnection);
          showToast(t.checkConnection, "warning");
        }
        return;
      }

      try {
        // *** تمرير الصفحة هنا ***
        const result = await getFollowing(userId, lang, pageNum);

        if (!isActiveRef.current) return;

        if (result.success) {
          const newData = result.data || [];
          const filteredData = removeDuplicates(newData);

          if (pageNum === 1) {
            setFollowing(filteredData);
          } else {
            setFollowing((prev) => {
              const existingIds = new Set(prev.map((u) => u.user_id));
              const uniqueNewData = filteredData.filter(
                (u) => !existingIds.has(u.user_id)
              );
              return [...prev, ...uniqueNewData];
            });
          }

          // *** هنا تعديل شرط hasMore ***
          setHasMore(filteredData.length === PAGE_SIZE);
          setPage(pageNum);
          setError(null);
        } else {
          const errorMessage = result.error?.message || t.loadFollowingFailed;
          setError(errorMessage);
          handleError(result.error, "loadFollowing");
        }
      } catch (error) {
        if (isActiveRef.current) {
          setError(t.unexpectedError);
          handleError(error, "loadFollowing");
        }
      } finally {
        if (isActiveRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [
      userId,
      lang,
      checkInternetConnection,
      showToast,
      t,
      handleError,
      removeDuplicates,
    ]
  );

  // تحميل المزيد للتحميل اللانهائي
  const loadMore = useCallback(async () => {
    if (!hasMore || loading || refreshing || loadingMore) return;

    try {
      await loadFollowing(page + 1);
    } catch (error) {
      handleError(error, "loadMore");
    }
  }, [
    hasMore,
    loading,
    refreshing,
    loadingMore,
    page,
    loadFollowing,
    handleError,
  ]);

  const handleUnfollow = useCallback(
    async (followedId: string) => {
      if (!canUnfollow || unfollowLoading || !isActiveRef.current) return;

      // فحص الاتصال
      if (!(await checkInternetConnection())) {
        showToast(t.checkConnection, "warning");
        return;
      }

      setUnfollowLoading(followedId);

      try {
        const result = await unfollowUser(currentUserId, followedId, lang);

        if (!isActiveRef.current) return;

        if (result.success) {
          setFollowing((prev) =>
            prev.filter((user) => user.user_id !== followedId)
          );
          showToast(t.unfollowSuccess, "success");
        } else {
          showToast(result.error?.message || t.unfollowFailed, "error");
        }
      } catch (error) {
        if (isActiveRef.current) {
          handleError(error, "unfollowUser");
        }
      } finally {
        if (isActiveRef.current) {
          setUnfollowLoading(null);
        }
      }
    },
    [
      canUnfollow,
      unfollowLoading,
      currentUserId,
      lang,
      checkInternetConnection,
      showToast,
      t,
      handleError,
    ]
  );

  // السحب للتحديث
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    await loadFollowing(1);
    if (isActiveRef.current) {
      setRefreshing(false);
    }
  }, [loadFollowing]);

  // إعادة المحاولة عند عدم الاتصال
  const handleRetry = useCallback(async () => {
    setRetrying(true);
    setPage(1);
    setHasMore(true);
    await loadFollowing(1);
    if (isActiveRef.current) {
      setRetrying(false);
    }
  }, [loadFollowing]);

  // تأكيد إلغاء المتابعة محسّن
  const confirmUnfollow = useCallback(
    (userName: string, userId: string) => {
      Alert.alert(t.confirmUnfollow, `${t.areYouSureUnfollow} ${userName}؟`, [
        {
          text: t.cancel,
          style: "cancel",
        },
        {
          text: t.unfollow,
          style: "destructive",
          onPress: () => handleUnfollow(userId),
        },
      ]);
    },
    [t, handleUnfollow]
  );

  // الانتقال إلى الملف الشخصي
  const handleViewProfile = useCallback((userItem: FollowerUser) => {
    router.push({
      pathname: `/screens/Profile/UserProfileScreen`,
      params: {
        userId: userItem.user_id,
        full_name: userItem.full_name,
        profile_image: userItem.profile_image,
      },
    });
  }, []);

  // تحسين الأداء مع useCallback
  const renderFollowingItem = useCallback(
    ({ item, index }: { item: FollowerUser; index: number }) => {
      return (
        <FollowingCard
          user={item}
          onUnfollow={() => confirmUnfollow(item.full_name, item.user_id)}
          onViewProfile={() => handleViewProfile(item)}
          loading={unfollowLoading === item.user_id}
          lang={lang}
          canUnfollow={canUnfollow}
        />
      );
    },
    [unfollowLoading, lang, canUnfollow, confirmUnfollow, handleViewProfile]
  );

  // حساب ارتفاع العنصر
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: 88,
      offset: 88 * index,
      index,
    }),
    []
  );

  // فاصل بين العناصر
  const ItemSeparator = useCallback(
    () => <View style={styles.separator} />,
    []
  );

  // مكون Footer للتحميل
  const ListFooterComponent = useCallback(() => {
    if (!hasMore && following.length > 0) {
      return (
        <View style={styles.endOfListContainer}>
          <Text style={styles.endOfListText}>
            {t.endOfList || "لا توجد بيانات أخرى"}
          </Text>
        </View>
      );
    }

    if (loadingMore) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.footerText}>
            {t.loadingMore || "جاري التحميل..."}
          </Text>
        </View>
      );
    }

    return null;
  }, [hasMore, following.length, loadingMore, t]);

  // تنظيف cache عند الخروج
  useEffect(() => {
    return () => {
      // تنظيف memory cache للصور عند الخروج
      if (following.length > 0) {
        Image.clearMemoryCache().catch(console.warn);
      }
    };
  }, [following.length]);

  // تحسين renderContent
  const renderContent = useCallback(() => {
    if (loading) {
      return <LoadingState lang={lang} />;
    }

    if (error && following.length === 0) {
      return (
        <ErrorState
          lang={lang}
          onRetry={handleRetry}
          retrying={retrying}
          message={error}
        />
      );
    }

    return (
      <FlatList
        data={following}
        renderItem={renderFollowingItem}
        keyExtractor={(item, index) => `${item.user_id}-${index}`}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
            title={t.pullToRefresh}
          />
        }
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          !loading && !error ? <EmptyStateWithAction lang={lang} /> : null
        }
        ListFooterComponent={ListFooterComponent}
        contentContainerStyle={[
          styles.listContainer,
          following.length === 0 && styles.emptyListContainer,
        ]}
        // تحسين الأداء
        removeClippedSubviews={Platform.OS === "android"}
        maxToRenderPerBatch={15}
        windowSize={10}
        initialNumToRender={10}
        updateCellsBatchingPeriod={100}
        getItemLayout={getItemLayout}
        keyboardShouldPersistTaps="handled"
        // التحميل اللانهائي
        onEndReached={loadMore}
        onEndReachedThreshold={0.8}
      />
    );
  }, [
    loading,
    error,
    following,
    lang,
    handleRetry,
    retrying,
    renderFollowingItem,
    refreshing,
    onRefresh,
    t,
    ItemSeparator,
    ListFooterComponent,
    loadMore,
  ]);

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <Text style={styles.title}>{t.following}</Text>

      {!isConnected && (
        <NoConnectionBanner
          lang={lang}
          onRetry={handleRetry}
          retrying={retrying}
        />
      )}

      {renderContent()}

      <ToastComponent
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: COLORS.text,
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: "center",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  userCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    minHeight: 88,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 12,
    marginVertical: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  placeholderImage: {
    backgroundColor: COLORS.placeholder,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 25,
  },
  imageLoadingOverlay: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 25,
  },
  userDetails: {
    flex: 1,
  },
  userDetailsButton: {
    flex: 1,
    justifyContent: "center",
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
  },
  userCity: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  viewProfileButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  unfollowButton: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  unfollowButtonDisabled: {
    opacity: 0.6,
  },
  unfollowButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  endOfListContainer: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FAFB", // لون خفيف جدًا كخلفية
  },
  endOfListText: {
    fontSize: 14,
    color: "#9CA3AF", // رمادي هادئ
    fontFamily: "JakartaMedium", // أو الخط الذي تستخدمه أنت
  },
  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  errorIconContainer: {
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.danger,
    marginBottom: 8,
    textAlign: "center",
  },
  errorDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButtonLarge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 120,
    alignItems: "center",
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // No Connection Banner
  noConnectionBanner: {
    backgroundColor: COLORS.warningBackground,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
  },
  noConnectionContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  noConnectionText: {
    color: COLORS.warningText,
    fontSize: 14,
    marginLeft: 8,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 60,
    alignItems: "center",
  },
  retryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  separator: {
    height: 8,
  },
  // Toast
  toastContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 12,
    zIndex: 1000,
    elevation: 1000,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  toastContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  toastText: {
    color: "white",
    fontSize: 16,
    marginLeft: 8,
    textAlign: "center",
  },
  emptyActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 16,
  },

  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },

  exploreButtonText: {
    color: "#fff",
    fontSize: 14,
    marginLeft: 6,
  },

  goBackButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },

  goBackButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    marginLeft: 6,
  },
  toastPortal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    pointerEvents: "box-none",
  },
  footerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 8, // أو استخدم marginRight في Text لو gap غير مدعومة عندك
  },

  footerText: {
    fontSize: 14,
  },
});

export default FollowingScreen;
