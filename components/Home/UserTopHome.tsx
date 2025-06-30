import { translationUserTop } from "@/constants/langs/HomeLang";
import { ProductList } from "@/types/product";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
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
  item: ProductList;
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
}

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
  isLiked = false,
  loading = false,
  showShadow = true,
}) => {
  const t = translationUserTop[lang];
  const [liked, setLiked] = useState(isLiked);
  const [isLoadingLike, setIsLoadingLike] = useState(false);
  const [likeAnimation] = useState(new Animated.Value(1));

  // Dynamic sizing based on screen width
  const screenWidth = Dimensions.get("window").width;
  const isSmallScreen = screenWidth < 380;
  const isMediumScreen = screenWidth >= 380 && screenWidth < 414;

  // Dynamic sizes
  const profileSize = isSmallScreen ? 48 : isMediumScreen ? 52 : 56;
  const actionButtonSize = isSmallScreen ? 38 : isMediumScreen ? 42 : 48;
  const iconSize = isSmallScreen ? 20 : isMediumScreen ? 22 : 24;
  const smallIconSize = isSmallScreen ? 10 : 12;
  const containerPadding = isSmallScreen ? 12 : isMediumScreen ? 16 : 20;

  useEffect(() => {
    if (!isOwner && item?.product_id) {
      const checkLikeStatus = async () => {
        try {
          const isLiked = await isProductLikedByUser(userId, item.product_id);
          setLiked(isLiked);
        } catch (error) {
          console.error("Failed to check like status:", error);
        }
      };
      checkLikeStatus();
    }
  }, [userId, item?.product_id, isOwner]);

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
    if (isLoadingLike || !item?.product_id) return;

    if (isGuest) {
      Toast.show({
        type: "info",
        text1: t.loginRequired,
      });
      return;
    }

    setIsLoadingLike(true);
    try {
      const { liked: newLiked } = await toggleLike(userId, item.product_id);
      setLiked(newLiked);
      if (newLiked) animateLike();
      onLikeToggle?.(newLiked);
    } catch (error) {
      console.error("Failed to toggle like:", error);
      Toast.show({
        type: "error",
        text1: t.productDetailsError,
      });
    } finally {
      setIsLoadingLike(false);
    }
  }, [
    isLoadingLike,
    item?.product_id,
    userId,
    isGuest,
    onLikeToggle,
    animateLike,
    t,
  ]);

  const handleSharePress = useCallback(() => {
    if (onShare) {
      onShare();
    } else {
      Toast.show({
        type: "info",
        text1: t.share,
      });
    }
  }, [onShare, t]);

  const handleUserPress = useCallback(() => {
    if (onUserPress && !isOwner) {
      onUserPress();
    }
  }, [onUserPress, isOwner]);

  const renderActionButton = () => {
    if (isOwner) {
      return (
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={loading}
          style={{
            width: actionButtonSize,
            height: actionButtonSize,
            borderRadius: actionButtonSize / 2,
            backgroundColor: "#fb923c",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={handleSharePress}
        >
          <Image
            source={icons.shareH}
            style={{
              width: iconSize,
              height: iconSize,
              tintColor: "#ffffff",
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      );
    } else {
      return (
        <Animated.View style={{ transform: [{ scale: likeAnimation }] }}>
          <TouchableOpacity
            activeOpacity={0.7}
            disabled={loading || isLoadingLike}
            style={{
              width: actionButtonSize,
              height: actionButtonSize,
              borderRadius: actionButtonSize / 2,
              backgroundColor: liked ? "#ec4899" : "#f3f4f6",
              justifyContent: "center",
              alignItems: "center",
              borderWidth: liked ? 0 : 1,
              borderColor: "#e5e7eb",
            }}
            onPress={handleLikePress}
          >
            {isLoadingLike ? (
              <ActivityIndicator
                size="small"
                color={liked ? "#ffffff" : "#6b7280"}
              />
            ) : (
              <Image
                source={liked ? icons.heartFill : icons.heart}
                style={{
                  width: iconSize,
                  height: iconSize,
                  tintColor: liked ? "#ffffff" : "#6b7280",
                }}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </Animated.View>
      );
    }
  };

  const renderProfileImage = () => {
    const { profileImage: image, isLoading } = userDisplayData;

    return (
      <TouchableOpacity
        activeOpacity={isOwner ? 1 : 0.7}
        onPress={handleUserPress}
        disabled={isOwner}
        style={{ position: "relative" }}
      >
        <View style={{ position: "relative" }}>
          {image ? (
            <Image
              source={{ uri: image }}
              style={{
                width: profileSize,
                height: profileSize,
                borderRadius: profileSize / 2,
                borderWidth: 2,
                borderColor: "#ffffff",
              }}
              resizeMode="cover"
            />
          ) : (
            <View
              style={{
                width: profileSize,
                height: profileSize,
                borderRadius: profileSize / 2,
                borderWidth: 2,
                borderColor: "#e5e7eb",
                backgroundColor: "#f9fafb",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#6b7280" />
              ) : (
                <Image
                  source={icons.unUser}
                  style={{
                    width: profileSize * 0.5,
                    height: profileSize * 0.5,
                    tintColor: "#9ca3af",
                  }}
                  resizeMode="contain"
                />
              )}
            </View>
          )}
          {/* Online indicator for non-owners */}
          {isOwner && (
            <View
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: profileSize * 0.25,
                height: profileSize * 0.25,
                borderRadius: profileSize * 0.125,
                backgroundColor: "#10b981",
                borderWidth: 2,
                borderColor: "#ffffff",
              }}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderInfoBadge = (
    icon: any,
    text: string,
    bgColor: string,
    textColor: string,
    iconColor: string
  ) => {
    const fontSize = isSmallScreen ? 10 : 11;
    const paddingHorizontal = isSmallScreen ? 6 : 8;
    const paddingVertical = isSmallScreen ? 2 : 3;

    return (
      <View
        style={{
          flexDirection: lang === "ar" ? "row-reverse" : "row",
          alignItems: "center",
          backgroundColor: bgColor,
          paddingHorizontal,
          paddingVertical,
          borderRadius: 12,
          maxWidth: screenWidth * 0.25,
        }}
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

  return (
    <View
      style={{
        backgroundColor: "#ffffff",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#f3f4f6",
        padding: containerPadding,
        marginBottom: 16,
      }}
    >
      <View
        style={{
          flexDirection: lang === "ar" ? "row-reverse" : "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* User Info */}
        <View
          style={{
            flexDirection: lang === "ar" ? "row-reverse" : "row",
            alignItems: "center",
            flex: 1,
          }}
        >
          {renderProfileImage()}
          <View
            style={{
              marginLeft: lang === "ar" ? 0 : 12,
              marginRight: lang === "ar" ? 12 : 0,
              flex: 1,
              alignItems: lang === "ar" ? "flex-end" : "flex-start",
            }}
          >
            <TouchableOpacity
              activeOpacity={isOwner ? 1 : 0.7}
              onPress={handleUserPress}
              disabled={isOwner}
              style={{ marginBottom: 4 }}
            >
              <Text
                style={{
                  fontSize: isSmallScreen ? 16 : isMediumScreen ? 17 : 18,
                  fontWeight: "bold",
                  color: isOwner ? "#ea580c" : "#111827",
                  textAlign: lang === "ar" ? "right" : "left",
                }}
                numberOfLines={1}
              >
                {userDisplayData.fullName}
              </Text>
            </TouchableOpacity>
            <View
              style={{
                flexDirection: lang === "ar" ? "row-reverse" : "row",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              {timeAgo &&
                renderInfoBadge(
                  icons.datePP,
                  timeAgo,
                  "#f9fafb",
                  "#6b7280",
                  "#9ca3af"
                )}
              {city &&
                renderInfoBadge(
                  icons.located,
                  city,
                  "#eff6ff",
                  "#2563eb",
                  "#3b82f6"
                )}
            </View>
          </View>
        </View>

        {/* Action Button */}
        <View
          style={{
            marginLeft: lang === "ar" ? 0 : 12,
            marginRight: lang === "ar" ? 12 : 0,
          }}
        >
          {renderActionButton()}
        </View>
      </View>
    </View>
  );
};

export default UserTopHome;
