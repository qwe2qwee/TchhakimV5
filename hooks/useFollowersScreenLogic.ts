import { ToastState } from "@/components/Profile/FolloweComponents";
import { TRANSLATIONSFollowers } from "@/constants/langs/ProfileLang";
import { useAuth } from "@/hooks/useAuth";
import {
  FollowerUser,
  followUser,
  getFollowers,
  getFollowing,
  isFollowing,
  unfollowUser,
} from "@/lib/supabaseAPIS/Auth";
import NetInfo from "@react-native-community/netinfo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

interface UseFollowersScreenLogicProps {
  userId: string;
  screenType?: "followers" | "following"; // إضافة نوع الشاشة
}

export const useFollowersScreenLogic = ({
  userId,
  screenType = "followers",
}: UseFollowersScreenLogicProps) => {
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

  // تحميل المتابعين أو المتابعون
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
      // اختيار الدالة المناسبة حسب نوع الشاشة
      const result =
        screenType === "followers"
          ? await getFollowers(userId, lang)
          : await getFollowing(userId, lang);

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
  }, [userId, lang, screenType, checkInternetConnection, showToast, t]);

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

  return {
    // State
    followers,
    loading,
    refreshing,
    followStates,
    followLoading,
    isConnected,
    retrying,
    toast,
    lang,
    currentUserId,
    t,

    // Actions
    handleFollowToggle,
    onRefresh,
    handleRetry,
    showToast,
    hideToast,
  };
};
