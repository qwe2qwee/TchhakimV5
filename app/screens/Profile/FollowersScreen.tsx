import BackButton from "@/components/Home/Details/Backbottun";
import GetCityName from "@/constants/GetArabicCityName";
import { TRANSLATIONSFollowers } from "@/constants/langs/ProfileLang";
import { useAuth } from "@/hooks/useAuth";
import {
  FollowerUser,
  followUser,
  getFollowers,
  isFollowing,
  unfollowUser,
} from "@/lib/supabaseAPIS/Auth";
import { LangType } from "@/types/authTypes";
import NetInfo from "@react-native-community/netinfo";
import { useLocalSearchParams } from "expo-router";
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
  Image,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
  toast: {
    success: "#4CAF50",
    error: "#FF3B30",
    warning: "#FF9500",
  },
  noConnection: {
    background: "#FFF3CD",
    text: "#856404",
    border: "#FFEAA7",
  },
} as const;

// ثوابت الأداء
const PERFORMANCE_CONSTANTS = {
  ITEM_HEIGHT: 74,
  BATCH_SIZE: 10,
  WINDOW_SIZE: 10,
  TOAST_DURATION: 3000,
} as const;

interface FollowersScreenProps {
  userId: string;
}

interface ToastState {
  visible: boolean;
  message: string;
  type: "success" | "error" | "warning";
}

// مكون Toast محسن
const ToastComponent = React.memo<{
  toast: ToastState;
  onHide: () => void;
}>(({ toast, onHide }) => {
  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(onHide, PERFORMANCE_CONSTANTS.TOAST_DURATION);
      return () => clearTimeout(timer);
    }
  }, [toast.visible, onHide]);

  if (!toast.visible) return null;

  return (
    <View style={[styles.toast, { backgroundColor: COLORS.toast[toast.type] }]}>
      <Text style={styles.toastText}>{toast.message}</Text>
    </View>
  );
});

// مكون منفصل للمتابع الواحد محسن
const FollowerCard = React.memo<{
  user: FollowerUser;
  isFollowing: boolean;
  onToggleFollow: () => void;
  loading: boolean;
  lang: LangType;
  isCurrentUser: boolean;
}>(({ user, isFollowing, onToggleFollow, loading, lang, isCurrentUser }) => {
  const t = useMemo(
    () =>
      TRANSLATIONSFollowers[lang as keyof typeof TRANSLATIONSFollowers] ||
      TRANSLATIONSFollowers.en,
    [lang]
  );

  const cityName = useMemo(
    () => (user.city ? GetCityName(user.city, lang) : null),
    [user.city, lang]
  );

  const buttonStyle = useMemo(
    () => [styles.followButton, isFollowing && styles.followingButton],
    [isFollowing]
  );

  return (
    <View style={styles.userItem}>
      <View style={styles.userInfo}>
        <Image
          source={{
            uri: user.profile_image || "https://via.placeholder.com/50",
          }}
          style={styles.profileImage}
        />
        <View style={styles.userDetails}>
          <Text style={styles.userName} numberOfLines={1}>
            {user.full_name}
          </Text>
          {cityName && (
            <Text style={styles.userCity} numberOfLines={1}>
              {cityName}
            </Text>
          )}
        </View>
      </View>

      {!isCurrentUser && (
        <TouchableOpacity
          style={buttonStyle}
          onPress={onToggleFollow}
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.followButtonText}>
              {isFollowing ? t.unfollow : t.follow}
            </Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
});

// مكون حالة عدم الاتصال محسن
const NoConnectionBanner = React.memo<{
  lang: string;
  onRetry: () => void;
  retrying: boolean;
}>(({ lang, onRetry, retrying }) => {
  const t = useMemo(
    () =>
      TRANSLATIONSFollowers[lang as keyof typeof TRANSLATIONSFollowers] ||
      TRANSLATIONSFollowers.en,
    [lang]
  );

  return (
    <View style={styles.noConnectionBanner}>
      <Text style={styles.noConnectionText}>{t.noInternet}</Text>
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
});

// مكون حالة التحميل
const LoadingState = React.memo<{ message: string }>(({ message }) => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={styles.loadingText}>{message}</Text>
  </View>
));

// مكون حالة فارغة
const EmptyState = React.memo<{ message: string }>(({ message }) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>{message}</Text>
  </View>
));

const FollowersScreen: React.FC<FollowersScreenProps> = () => {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [followers, setFollowers] = useState<FollowerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [followStates, setFollowStates] = useState<Record<string, boolean>>({});
  const [followLoading, setFollowLoading] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: "",
    type: "success",
  });

  const { lang, user } = useAuth();
  const currentUserId = user?.id || "";
  const isActiveRef = useRef(true);

  // حفظ الترجمة في useMemo
  const t = useMemo(
    () =>
      TRANSLATIONSFollowers[lang as keyof typeof TRANSLATIONSFollowers] ||
      TRANSLATIONSFollowers.en,
    [lang]
  );

  // تنظيف عند unmount
  useEffect(() => {
    return () => {
      isActiveRef.current = false;
    };
  }, []);

  // تحميل البيانات عند تغيير userId
  useEffect(() => {
    if (!userId) return;
    loadFollowers();
  }, [userId]);

  // مراقبة حالة الاتصال
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  // عرض Toast
  const showToast = useCallback((message: string, type: ToastState["type"]) => {
    setToast({ visible: true, message, type });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  // فحص الاتصال بالإنترنت
  const checkInternetConnection = useCallback(async (): Promise<boolean> => {
    const netInfo = await NetInfo.fetch();
    const connected = netInfo.isConnected ?? false;
    setIsConnected(connected);
    return connected;
  }, []);

  // تحميل المتابعين
  const loadFollowers = useCallback(async () => {
    if (!isActiveRef.current || !userId) return;

    setLoading(true);

    // فحص الاتصال أولاً
    if (!(await checkInternetConnection())) {
      if (isActiveRef.current) {
        setLoading(false);
        showToast(t.checkConnection, "warning");
      }
      return;
    }

    try {
      const result = await getFollowers(userId, lang);

      if (!isActiveRef.current) return;

      if (result.success) {
        const followersData = result.data || [];
        setFollowers(followersData);

        // تحقق من حالة المتابعة لكل متابع
        if (followersData.length > 0) {
          await loadFollowStates(followersData);
        }
      } else {
        Alert.alert(t.error, result.error?.message || t.loadFollowersFailed);
      }
    } catch (error) {
      if (isActiveRef.current) {
        showToast(t.unexpectedError, "error");
      }
    } finally {
      if (isActiveRef.current) {
        setLoading(false);
      }
    }
  }, [userId, lang, checkInternetConnection, showToast, t]);

  // تحميل حالات المتابعة
  const loadFollowStates = useCallback(
    async (followersData: FollowerUser[]) => {
      if (!isActiveRef.current || !currentUserId) return;

      try {
        const results = await Promise.all(
          followersData.map((f) => isFollowing(currentUserId, f.user_id, lang))
        );

        if (!isActiveRef.current) return;

        const states: Record<string, boolean> = {};

        followersData.forEach((follower, index) => {
          const res = results[index];
          if (res.success) {
            states[follower.user_id] = res.data ?? false;
          } else {
            console.warn(
              "Failed to fetch follow state for user:",
              follower.user_id,
              res.error?.message
            );
            states[follower.user_id] = false;
          }
        });

        setFollowStates(states);
      } catch (error) {
        console.warn("Error loading follow states:", error);
      }
    },
    [currentUserId, lang]
  );

  // تبديل المتابعة
  const handleFollowToggle = useCallback(
    async (followerId: string) => {
      // منع التكرار والعمليات المتضاربة
      if (
        followerId === currentUserId ||
        followLoading ||
        !isActiveRef.current
      ) {
        return;
      }

      // فحص الاتصال
      if (!(await checkInternetConnection())) {
        showToast(t.checkConnection, "warning");
        return;
      }

      setFollowLoading(followerId);
      const isCurrentlyFollowing = followStates[followerId];

      try {
        const result = isCurrentlyFollowing
          ? await unfollowUser(currentUserId, followerId, lang)
          : await followUser(currentUserId, followerId, lang);

        if (!isActiveRef.current) return;

        if (result.success) {
          setFollowStates((prev) => ({
            ...prev,
            [followerId]: !isCurrentlyFollowing,
          }));

          showToast(
            isCurrentlyFollowing ? t.unfollowSuccess : t.followSuccess,
            "success"
          );
        } else {
          showToast(result.error?.message || t.operationFailed, "error");
        }
      } catch (error) {
        if (isActiveRef.current) {
          showToast(t.unexpectedError, "error");
        }
      } finally {
        if (isActiveRef.current) {
          setFollowLoading(null);
        }
      }
    },
    [
      currentUserId,
      followLoading,
      followStates,
      checkInternetConnection,
      showToast,
      t,
      lang,
    ]
  );

  // السحب للتحديث
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadFollowers();
    if (isActiveRef.current) {
      setRefreshing(false);
    }
  }, [loadFollowers]);

  // إعادة المحاولة عند عدم الاتصال
  const handleRetry = useCallback(async () => {
    setRetrying(true);
    await loadFollowers();
    if (isActiveRef.current) {
      setRetrying(false);
    }
  }, [loadFollowers]);

  // تحسين الأداء مع useCallback
  const renderFollowerItem = useCallback(
    ({ item }: { item: FollowerUser }) => {
      const isCurrentUser = item.user_id === currentUserId;
      const isFollowingThisUser = followStates[item.user_id];

      return (
        <FollowerCard
          user={item}
          isFollowing={isFollowingThisUser}
          onToggleFollow={() => handleFollowToggle(item.user_id)}
          loading={followLoading === item.user_id}
          lang={lang}
          isCurrentUser={isCurrentUser}
        />
      );
    },
    [followStates, followLoading, lang, currentUserId, handleFollowToggle]
  );

  // حساب ارتفاع العنصر بدقة
  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: PERFORMANCE_CONSTANTS.ITEM_HEIGHT,
      offset: PERFORMANCE_CONSTANTS.ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  // keyExtractor محسن
  const keyExtractor = useCallback((item: FollowerUser) => item.user_id, []);

  // RefreshControl محسن
  const refreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={[COLORS.primary]}
        tintColor={COLORS.primary}
      />
    ),
    [refreshing, onRefresh]
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <LoadingState message={t.loading} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <BackButton />

        <Text style={styles.title}>{t.followers}</Text>

        {!isConnected && (
          <NoConnectionBanner
            lang={lang}
            onRetry={handleRetry}
            retrying={retrying}
          />
        )}

        {followers.length === 0 ? (
          <EmptyState message={t.noFollowers} />
        ) : (
          <FlatList
            data={followers}
            renderItem={renderFollowerItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            refreshControl={refreshControl}
            removeClippedSubviews={true}
            maxToRenderPerBatch={PERFORMANCE_CONSTANTS.BATCH_SIZE}
            windowSize={PERFORMANCE_CONSTANTS.WINDOW_SIZE}
            initialNumToRender={PERFORMANCE_CONSTANTS.BATCH_SIZE}
            getItemLayout={getItemLayout}
          />
        )}

        <ToastComponent toast={toast} onHide={hideToast} />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  safeArea: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: COLORS.text,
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
  userItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: PERFORMANCE_CONSTANTS.ITEM_HEIGHT,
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
    backgroundColor: COLORS.placeholder,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  userCity: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: COLORS.danger,
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  noConnectionBanner: {
    backgroundColor: COLORS.noConnection.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.noConnection.border,
  },
  noConnectionText: {
    color: COLORS.noConnection.text,
    fontSize: 14,
    flex: 1,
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
  toast: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 8,
    zIndex: 1000,
    elevation: 1000,
  },
  toastText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
  },
});

export default FollowersScreen;
