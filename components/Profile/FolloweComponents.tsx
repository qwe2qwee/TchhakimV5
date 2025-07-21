import GetCityName from "@/constants/GetArabicCityName";
import { TRANSLATIONSFollowers } from "@/constants/langs/ProfileLang";
import {
  COLORS,
  PERFORMANCE_CONSTANTS,
  stylesFollow,
} from "@/constants/styles/follow.styles";
import { useAuth } from "@/hooks/useAuth";
import { FollowerUser } from "@/lib/supabaseAPIS/Auth";
import { LangType } from "@/types/authTypes";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import React, { useCallback, useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ToastState {
  visible: boolean;
  message: string;
  type: "success" | "error" | "warning";
}

// مكون Toast محسن
export const ToastComponent = React.memo<{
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
    <View
      style={[
        stylesFollow.toast,
        { backgroundColor: COLORS.toast[toast.type] },
      ]}
    >
      <Text style={stylesFollow.toastText}>{toast.message}</Text>
    </View>
  );
});

// مكون زر المتابعة المحسن
const FollowButton = React.memo<{
  isFollowing: boolean;
  loading: boolean;
  onPress: () => void;
  t: (typeof TRANSLATIONSFollowers)["en"];
}>(({ isFollowing, loading, onPress, t }) => {
  const buttonStyle = useMemo(
    () => [
      stylesFollow.followButton,
      isFollowing && stylesFollow.followingButton,
      loading && stylesFollow.disabledButton,
    ],
    [isFollowing, loading]
  );

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.7}
      accessibilityLabel={isFollowing ? t.unfollow : t.follow}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <Text style={stylesFollow.followButtonText}>
          {isFollowing ? t.unfollow : t.follow}
        </Text>
      )}
    </TouchableOpacity>
  );
});

// مكون منفصل للمتابع الواحد محسن
export const FollowerCard = React.memo<{
  user: FollowerUser;
  isFollowing: boolean;
  onToggleFollow: () => void;
  loading: boolean;
  lang: LangType;
  isCurrentUser: boolean;
}>(({ user, isFollowing, onToggleFollow, loading, lang, isCurrentUser }) => {
  const { user: authUser } = useAuth();
  const { push } = useSafeNavigate();

  const isGuest = !authUser || authUser.isGuest;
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

  // الانتقال إلى الملف الشخصي
  const handleViewProfile = useCallback(() => {
    push({
      pathname: `/screens/Profile/UserProfileScreen`,
      params: {
        userId: user.user_id,
        full_name: user.full_name,
        profile_image: user.profile_image,
      },
    });
  }, [user.user_id, user.full_name, user.profile_image]);

  return (
    <View style={stylesFollow.userItem}>
      <View style={stylesFollow.userInfo}>
        <TouchableOpacity
          style={stylesFollow.profileImage}
          onPress={handleViewProfile}
        >
          <Image
            source={{
              uri: user.profile_image || "https://via.placeholder.com/50",
            }}
            style={stylesFollow.profileImage}
          />
        </TouchableOpacity>

        <View style={stylesFollow.userDetails}>
          <Text style={stylesFollow.userName} numberOfLines={1}>
            {user.full_name}
          </Text>
          {cityName && (
            <Text style={stylesFollow.userCity} numberOfLines={1}>
              {cityName}
            </Text>
          )}
        </View>
      </View>

      {!isCurrentUser && !isGuest && (
        <FollowButton
          isFollowing={isFollowing}
          loading={loading}
          onPress={onToggleFollow}
          t={t}
        />
      )}
    </View>
  );
});

// مكون حالة عدم الاتصال محسن
export const NoConnectionBanner = React.memo<{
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
    <View style={stylesFollow.noConnectionBanner}>
      <Text style={stylesFollow.noConnectionText}>{t.noInternet}</Text>
      <TouchableOpacity
        style={stylesFollow.retryButton}
        onPress={onRetry}
        disabled={retrying}
        activeOpacity={0.7}
      >
        {retrying ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Text style={stylesFollow.retryText}>{t.retry}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
});

// مكون حالة التحميل
export const LoadingState = React.memo<{ message: string }>(({ message }) => (
  <View style={stylesFollow.loadingContainer}>
    <ActivityIndicator size="large" color={COLORS.primary} />
    <Text style={stylesFollow.loadingText}>{message}</Text>
  </View>
));

// مكون حالة فارغة
export const EmptyState = React.memo<{ message: string }>(({ message }) => (
  <View style={stylesFollow.emptyContainer}>
    <Text style={stylesFollow.emptyText}>{message}</Text>
  </View>
));

// تصدير نوع ToastState للاستخدام في ملفات أخرى
export type { ToastState };
