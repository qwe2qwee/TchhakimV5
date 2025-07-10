import { translationUserTop } from "@/constants/langs/HomeLang";
import { ProductDisplay } from "@/types/product";
import { router } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { icons } from "../../constants";
import {
  isProductLikedByUser,
  toggleLike,
} from "../../lib/supabaseAPIS/Products";

interface UserTopHomeProps {
  lang: "ar" | "en" | "fr";
  timeAgo: string;
  city: string;
  item: ProductDisplay;
  userId: string;
  isGuest: boolean;
  isOwner: boolean;
  userDisplayData: {
    fullName: string;
    profileImage?: string;
    isLoading: boolean;
  };
  onLikeToggle?: (liked: boolean) => void;
  onShare?: () => void;
  onUserPress?: () => void;
  isLiked?: boolean;
  loading?: boolean;
  showShadow?: boolean;
  // إضافة prop للترجمة لتحسين الأداء
  translations?: {
    loginRequired: string;
    productDetailsError: string;
    share: string;
  };
}

// مكون Loading/Fallback للحالات الغير متوقعة
const LoadingFallback: React.FC<{ message?: string }> = ({
  message = "جاري التحميل...",
}) => (
  <View style={[styles.container, styles.loadingContainer]}>
    <ActivityIndicator size="small" color="#6b7280" />
    <Text style={styles.loadingText}>{message}</Text>
  </View>
);
const IconButton: React.FC<{
  onPress: () => void;
  icon: any;
  size: number;
  iconSize: number;
  backgroundColor: string;
  iconColor: string;
  borderColor?: string;
  disabled?: boolean;
  isLoading?: boolean;
  style?: any;
}> = ({
  onPress,
  icon,
  size,
  iconSize,
  backgroundColor,
  iconColor,
  borderColor,
  disabled = false,
  isLoading = false,
  style,
}) => (
  <TouchableOpacity
    activeOpacity={0.7}
    disabled={disabled}
    onPress={onPress}
    style={[
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: borderColor ? 1 : 0,
        borderColor: borderColor || "transparent",
      },
      style,
    ]}
  >
    {isLoading ? (
      <ActivityIndicator size="small" color={iconColor} />
    ) : (
      <Image
        source={icon}
        style={{
          width: iconSize,
          height: iconSize,
          tintColor: iconColor,
        }}
        resizeMode="contain"
      />
    )}
  </TouchableOpacity>
);

// مكون صورة المستخدم
const ProfileImage: React.FC<{
  image?: string;
  isLoading: boolean;
  isOwner: boolean;
  isGuest: boolean;
  size: number;
  onPress: () => void;
}> = ({ image, isLoading, isOwner, isGuest, size, onPress }) => (
  <TouchableOpacity
    activeOpacity={isOwner ? 1 : 0.7}
    onPress={onPress}
    disabled={isOwner}
    style={{ position: "relative" }}
  >
    <View style={{ position: "relative" }}>
      {image ? (
        <Image
          source={{ uri: image }}
          style={[
            styles.profileImage,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.profilePlaceholder,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#6b7280" />
          ) : (
            <Image
              source={isGuest && icons.unUser}
              style={[
                styles.profileIcon,
                {
                  width: size * 0.5,
                  height: size * 0.5,
                },
              ]}
              resizeMode="contain"
            />
          )}
        </View>
      )}
      {/* مؤشر الحالة للمالك */}
      {isOwner && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: size * 0.25,
              height: size * 0.25,
              borderRadius: size * 0.125,
            },
          ]}
        />
      )}
    </View>
  </TouchableOpacity>
);

// مكون شارة المعلومات
const InfoBadge: React.FC<{
  icon: any;
  text: string;
  bgColor: string;
  textColor: string;
  iconColor: string;
  lang: "ar" | "en" | "fr";
  isSmallScreen: boolean;
  screenWidth: number;
}> = ({
  icon,
  text,
  bgColor,
  textColor,
  iconColor,
  lang,
  isSmallScreen,
  screenWidth,
}) => {
  const fontSize = isSmallScreen ? 10 : 11;
  const paddingHorizontal = isSmallScreen ? 6 : 8;
  const paddingVertical = isSmallScreen ? 2 : 3;
  const smallIconSize = isSmallScreen ? 10 : 12;

  return (
    <View
      style={[
        styles.infoBadge,
        {
          flexDirection: lang === "ar" ? "row-reverse" : "row",
          backgroundColor: bgColor,
          paddingHorizontal,
          paddingVertical,
          maxWidth: screenWidth * 0.25,
        },
      ]}
    >
      <Image
        source={icon}
        style={{
          width: smallIconSize,
          height: smallIconSize,
          tintColor: iconColor,
          marginLeft: lang === "ar" ? 4 : 0,
          marginRight: lang === "ar" ? 0 : 4,
        }}
        resizeMode="contain"
      />
      <Text
        style={{
          color: textColor,
          fontSize,
          fontWeight: "500",
        }}
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
};

// مكون زر الإعجاب
const LikeButton: React.FC<{
  liked: boolean;
  isLoading: boolean;
  onPress: () => void;
  size: number;
  iconSize: number;
  isDisabled: boolean;
  animation: Animated.Value;
}> = ({ liked, isLoading, onPress, size, iconSize, isDisabled, animation }) => (
  <Animated.View style={{ transform: [{ scale: animation }] }}>
    <IconButton
      onPress={onPress}
      icon={liked ? icons.heartFill : icons.heart}
      size={size}
      iconSize={iconSize}
      backgroundColor={liked ? "#ec4899" : "#f3f4f6"}
      iconColor={liked ? "#ffffff" : "#6b7280"}
      borderColor={liked ? undefined : "#e5e7eb"}
      disabled={isDisabled}
      isLoading={isLoading}
      style={{ opacity: isDisabled ? 0.5 : 1 }}
    />
  </Animated.View>
);

// مكون زر المشاركة
const ShareButton: React.FC<{
  onPress: () => void;
  size: number;
  iconSize: number;
  isDisabled: boolean;
}> = ({ onPress, size, iconSize, isDisabled }) => (
  <IconButton
    onPress={onPress}
    icon={icons.shareH}
    size={size}
    iconSize={iconSize}
    backgroundColor="#fb923c"
    iconColor="#ffffff"
    disabled={isDisabled}
    style={{ opacity: isDisabled ? 0.5 : 1 }}
  />
);

const UserTopHome: React.FC<UserTopHomeProps> = ({
  lang,
  timeAgo,
  city,
  item,
  userId,
  isOwner,
  userDisplayData,
  onLikeToggle,
  onShare,
  isGuest,
  onUserPress,
  isLiked,
  loading = false,
  showShadow = true,
  translations: propTranslations,
}) => {
  // التحقق من صحة البيانات مع fallback أفضل
  if (!item?.id) {
    return <LoadingFallback message="لا توجد بيانات للعرض" />;
  }

  const likeAnimation = useRef(new Animated.Value(1)).current;
  const [liked, setLiked] = useState(isLiked ?? false);
  const [isLoadingLike, setIsLoadingLike] = useState(false);
  const [screenWidth, setScreenWidth] = useState(
    Dimensions.get("window").width
  );

  // تحسين الترجمة - استخدام prop إذا متوفر، وإلا الافتراضي
  const translations = useMemo(() => {
    if (propTranslations) return propTranslations;

    const t = translationUserTop[lang];
    return {
      loginRequired: t.loginRequired,
      productDetailsError: t.productDetailsError,
      share: t.share,
    };
  }, [lang, propTranslations]);

  // تحديث أبعاد الشاشة عند التغيير
  useEffect(() => {
    const updateSize = () => {
      const { width } = Dimensions.get("window");
      setScreenWidth(width);
    };

    const subscription = Dimensions.addEventListener("change", updateSize);
    return () => subscription?.remove?.();
  }, []);

  // الأبعاد والأحجام الديناميكية
  const screenDimensions = useMemo(() => {
    const isSmallScreen = screenWidth < 380;
    const isMediumScreen = screenWidth >= 380 && screenWidth < 414;

    return {
      screenWidth,
      isSmallScreen,
      isMediumScreen,
      profileSize: isSmallScreen ? 48 : isMediumScreen ? 52 : 56,
      actionButtonSize: isSmallScreen ? 38 : isMediumScreen ? 42 : 48,
      iconSize: isSmallScreen ? 20 : isMediumScreen ? 22 : 24,
      containerPadding: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
    };
  }, [screenWidth]);

  // جلب حالة الإعجاب فقط إذا لم تكن متوفرة - تحسين الشرط
  useEffect(() => {
    if (!isOwner && item.id && typeof isLiked !== "boolean") {
      const checkLikeStatus = async () => {
        try {
          const isLiked = await isProductLikedByUser(userId, item.id);
          setLiked(isLiked);
        } catch (error) {
          console.error("Failed to check like status:", error);
        }
      };
      checkLikeStatus();
    }
  }, [userId, item.id, isOwner, isLiked]);

  // تحديث الحالة المحلية عند تغيير isLiked
  useEffect(() => {
    if (typeof isLiked === "boolean") {
      setLiked(isLiked);
    }
  }, [isLiked]);

  const animateLike = useCallback(() => {
    Animated.sequence([
      Animated.timing(likeAnimation, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(likeAnimation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [likeAnimation]);

  const handleLikePress = useCallback(async () => {
    if (isLoadingLike) return;

    if (isGuest) {
      Toast.show({
        type: "info",
        text1: translations.loginRequired,
      });
      return;
    }

    setIsLoadingLike(true);
    try {
      const { liked: newLiked } = await toggleLike(userId, item.id);
      setLiked(newLiked);
      if (newLiked) animateLike();
      onLikeToggle?.(newLiked);
    } catch (error) {
      console.error("Failed to toggle like:", error);
      Toast.show({
        type: "error",
        text1: translations.productDetailsError,
      });
    } finally {
      setIsLoadingLike(false);
    }
  }, [
    isLoadingLike,
    isGuest,
    userId,
    item.id,
    onLikeToggle,
    animateLike,
    translations,
  ]);

  const handleSharePress = useCallback(() => {
    if (onShare) {
      onShare();
    } else {
      Toast.show({
        type: "info",
        text1: translations.share,
      });
    }
  }, [onShare, translations]);

  const handleUserPress = useCallback(() => {
    if (!isOwner) {
      router.push({
        pathname: `/screens/Profile/UserProfileScreen`,
        params: {
          userId: item.owner.id,
          full_name: item.owner.fullName,
          profile_image: item.owner.profileImage,
        },
      });
    }
  }, [onUserPress, isOwner]);

  const isActionDisabled = loading || (isGuest && !isOwner);

  return (
    <View
      style={[styles.container, { padding: screenDimensions.containerPadding }]}
    >
      <View
        style={[
          styles.content,
          {
            flexDirection: lang === "ar" ? "row-reverse" : "row",
          },
        ]}
      >
        {/* معلومات المستخدم */}
        <View
          style={[
            styles.userInfo,
            {
              flexDirection: lang === "ar" ? "row-reverse" : "row",
            },
          ]}
        >
          <ProfileImage
            image={userDisplayData.profileImage}
            isLoading={userDisplayData.isLoading}
            isOwner={isOwner}
            isGuest={isGuest}
            size={screenDimensions.profileSize}
            onPress={handleUserPress}
          />
          <View
            style={[
              styles.userDetails,
              {
                marginLeft: lang === "ar" ? 0 : 12,
                marginRight: lang === "ar" ? 12 : 0,
                alignItems: lang === "ar" ? "flex-end" : "flex-start",
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={isOwner ? 1 : 0.7}
              onPress={handleUserPress}
              disabled={isOwner}
              style={styles.userName}
            >
              <Text
                style={[
                  styles.userNameText,
                  {
                    fontSize: screenDimensions.isSmallScreen
                      ? 16
                      : screenDimensions.isMediumScreen
                      ? 17
                      : 18,
                    color: isOwner ? "#ea580c" : "#111827",
                    textAlign: lang === "ar" ? "right" : "left",
                  },
                ]}
                numberOfLines={1}
              >
                {userDisplayData.fullName}
              </Text>
            </TouchableOpacity>
            <View
              style={[
                styles.badgeContainer,
                {
                  flexDirection: lang === "ar" ? "row-reverse" : "row",
                },
              ]}
            >
              {timeAgo && (
                <InfoBadge
                  icon={icons.datePP}
                  text={timeAgo}
                  bgColor="#f9fafb"
                  textColor="#6b7280"
                  iconColor="#9ca3af"
                  lang={lang}
                  isSmallScreen={screenDimensions.isSmallScreen}
                  screenWidth={screenDimensions.screenWidth}
                />
              )}
              {city && (
                <InfoBadge
                  icon={icons.located}
                  text={city}
                  bgColor="#eff6ff"
                  textColor="#2563eb"
                  iconColor="#3b82f6"
                  lang={lang}
                  isSmallScreen={screenDimensions.isSmallScreen}
                  screenWidth={screenDimensions.screenWidth}
                />
              )}
            </View>
          </View>
        </View>

        {/* زر الإجراء */}
        <View
          style={[
            styles.actionButton,
            {
              marginLeft: lang === "ar" ? 0 : 12,
              marginRight: lang === "ar" ? 12 : 0,
            },
          ]}
        >
          {isOwner ? (
            <ShareButton
              onPress={handleSharePress}
              size={screenDimensions.actionButtonSize}
              iconSize={screenDimensions.iconSize}
              isDisabled={isActionDisabled}
            />
          ) : (
            <LikeButton
              liked={liked}
              isLoading={isLoadingLike}
              onPress={handleLikePress}
              size={screenDimensions.actionButtonSize}
              iconSize={screenDimensions.iconSize}
              isDisabled={isActionDisabled}
              animation={likeAnimation}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    marginBottom: 16,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: "#6b7280",
  },
  content: {
    alignItems: "center",
    justifyContent: "space-between",
  },
  userInfo: {
    alignItems: "center",
    flex: 1,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    marginBottom: 4,
  },
  userNameText: {
    fontWeight: "bold",
  },
  badgeContainer: {
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  actionButton: {
    // يمكن إضافة styles إضافية هنا
  },
  profileImage: {
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  profilePlaceholder: {
    borderWidth: 2,
    borderColor: "#e5e7eb",
    backgroundColor: "#f9fafb",
    justifyContent: "center",
    alignItems: "center",
  },
  profileIcon: {
    tintColor: "#9ca3af",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#10b981",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  infoBadge: {
    alignItems: "center",
    borderRadius: 12,
  },
});

export default UserTopHome;
