import { ProductList } from "@/types/product";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../../constants";
import {
  isProductLikedByUser,
  toggleLike,
  UserImageInfo,
} from "../../lib/supabase";

interface UserTopHomeProps {
  timeAgo: string;
  city: string;
  item: ProductList;
  userId: string;
  isOwner: boolean; // Now passed from parent
  userDisplayData: {
    fullName: string;
    profileImage?: string;
    isLoading: boolean;
  }; // Now passed from parent
  onLikeToggle?: () => void;
  onShare?: () => void;
  onUserPress?: () => void;
  isLiked?: boolean;
  loading?: boolean;
  showShadow?: boolean;
}

const UserTopHome: React.FC<UserTopHomeProps> = ({
  timeAgo,
  city,
  item,
  userId,
  isOwner, // Use the prop instead of calculating
  userDisplayData, // Use the prop instead of calculating
  onLikeToggle,
  onShare,
  onUserPress,
  isLiked = false,
  loading = false,
}) => {
  const [liked, setLiked] = useState(isLiked);
  const [userInfo, setUserInfo] = useState<UserImageInfo | null>(null);
  const [isLoadingLike, setIsLoadingLike] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [likeAnimation] = useState(new Animated.Value(1));

  // Check if product is liked by user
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

  // Like animation
  const animateLike = useCallback(() => {
    Animated.sequence([
      Animated.timing(likeAnimation, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(likeAnimation, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [likeAnimation]);

  const handleLikePress = useCallback(async () => {
    if (isLoadingLike || !item?.product_id) return;

    setIsLoadingLike(true);
    try {
      const { liked: newLiked } = await toggleLike(userId, item.product_id);
      setLiked(newLiked);

      if (newLiked) {
        animateLike();
      }

      onLikeToggle?.();
    } catch (error) {
      console.error("Failed to toggle like:", error);
      Alert.alert("خطأ", "فشل في تحديث الإعجاب. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsLoadingLike(false);
    }
  }, [isLoadingLike, item?.product_id, userId, onLikeToggle, animateLike]);

  const handleSharePress = useCallback(() => {
    if (onShare) {
      onShare();
    } else {
      Alert.alert("مشاركة", "سيتم تنفيذ وظيفة المشاركة قريباً.");
    }
  }, [onShare]);

  const handleUserPress = useCallback(() => {
    if (onUserPress && !isOwner) {
      onUserPress();
    }
  }, [onUserPress, isOwner]);

  const renderActionButton = () => {
    if (isOwner) {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={loading}
          className="flex justify-center items-center w-12 h-12 rounded-full bg-gradient-to-r from-orange-400 to-orange-500"
          onPress={handleSharePress}
          accessible={true}
          accessibilityLabel="مشاركة المنتج"
          accessibilityRole="button"
        >
          <Image
            source={icons.shareH}
            className="w-6 h-6 tint-white"
            resizeMode="contain"
          />
        </TouchableOpacity>
      );
    } else {
      return (
        <Animated.View style={{ transform: [{ scale: likeAnimation }] }}>
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={loading || isLoadingLike}
            className={`flex justify-center items-center w-12 h-12 rounded-full ${
              liked
                ? "bg-gradient-to-r from-red-400 to-pink-500"
                : "bg-gradient-to-r from-gray-100 to-gray-200"
            }`}
            onPress={handleLikePress}
            accessible={true}
            accessibilityLabel={liked ? "إلغاء الإعجاب" : "إعجاب"}
            accessibilityRole="button"
          >
            {isLoadingLike ? (
              <ActivityIndicator
                size="small"
                color={liked ? "#ffffff" : "#6b7280"}
              />
            ) : (
              <Image
                source={liked ? icons.heartFill : icons.heart}
                className={`w-6 h-6 ${liked ? "tint-white" : "tint-gray-600"}`}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </Animated.View>
      );
    }
  };

  const renderProfileImage = () => {
    const { profileImage: image } = userDisplayData;

    return (
      <TouchableOpacity
        activeOpacity={isOwner ? 1 : 0.7}
        onPress={handleUserPress}
        disabled={isOwner}
        className="relative"
      >
        <View className="relative">
          {image ? (
            <Image
              source={{ uri: image }}
              className="w-14 h-14 rounded-full border-3 border-white"
              resizeMode="cover"
            />
          ) : (
            <View className="w-14 h-14 rounded-full border-3 border-gray-200 bg-gradient-to-br from-gray-100 to-gray-200 justify-center items-center">
              {isLoadingUser ? (
                <ActivityIndicator size="small" color="#6b7280" />
              ) : (
                <Image
                  source={icons.unUser}
                  className="w-7 h-7 tint-gray-400"
                  resizeMode="contain"
                />
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderUserInfo = () => {
    const { fullName: name } = userDisplayData;

    return (
      <View className="flex-row-reverse items-center flex-1">
        {/* Profile Image */}
        {renderProfileImage()}

        {/* User Details */}
        <View className="ml-4 flex-1 items-end">
          <TouchableOpacity
            activeOpacity={isOwner ? 1 : 0.7}
            onPress={handleUserPress}
            disabled={isOwner}
          >
            <Text
              className={`font-sans-arabic-bold text-lg mb-1 ${
                isOwner ? "text-orange-600" : "text-gray-900"
              }`}
              numberOfLines={1}
            >
              {name}
            </Text>
          </TouchableOpacity>

          {/* Time and Location */}
          <View className="flex-row-reverse items-center space-x-reverse space-x-3">
            {timeAgo && (
              <View className="flex-row-reverse items-center bg-gray-50 px-2 py-1 rounded-full">
                <Image
                  source={icons.datePP}
                  className="w-3 h-3 ml-1 tint-gray-500"
                  resizeMode="contain"
                />
                <Text className="text-gray-600 text-xs font-medium">
                  {timeAgo}
                </Text>
              </View>
            )}

            {city && (
              <View className="flex-row-reverse items-center bg-blue-50 px-2 py-1 rounded-full">
                <Image
                  source={icons.located}
                  className="w-3 h-3 ml-1 tint-blue-500"
                  resizeMode="contain"
                />
                <Text
                  className="text-blue-600 text-xs font-medium"
                  numberOfLines={1}
                >
                  {city}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View
      className={`bg-white rounded-t-2xl border-b border-gray-100 p-5 mb-4 `}
    >
      <View className="flex-row-reverse items-center justify-between">
        {/* User Info Section */}
        {renderUserInfo()}

        {/* Action Button */}
        <View className="ml-4">{renderActionButton()}</View>
      </View>
    </View>
  );
};

export default UserTopHome;
