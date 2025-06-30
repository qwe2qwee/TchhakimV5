import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../../../constants";

import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { translationCardHome } from "@/constants/langs/HomeLang";
import { ChatService } from "@/lib/services/chat-service";
import {
  getProductLikesCount,
  getProductViewCount,
  trackProductViewOnce,
} from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { useChatListStore } from "@/stores/useChatListStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { useProductViewStore } from "@/stores/useProductViewStore";
import {
  ProductList,
  ProductStructure1,
  ProductStructure2,
} from "@/types/product";
import Toast from "react-native-toast-message";
import { ImageAt } from "../../ui/ImageAt";
import UserTopHome from "../UserTopHome";

// Owner user data type for display
interface OwnerUserData {
  fullName: string;
  profileImage: string;
  phone: string;
  isGuest?: boolean;
  id?: string;
  isLoading?: boolean;
}

// Props interface
export interface CardHomeProps {
  item: ProductList;
  setPhone: (phone: string) => void;
  setModalVisible: (visible: boolean) => void;
  isOwnerProduct: boolean;
  isGuest: boolean;
  currentUserId?: string;
}

// Type guards to differentiate between product structures
const isProductStructure1 = (item: ProductList): item is ProductStructure1 => {
  return (
    "owner_full_name" in item &&
    "owner_phone" in item &&
    "owner_profile_image" in item
  );
};

const isProductStructure2 = (item: ProductList): item is ProductStructure2 => {
  return "owner" in item || "users" in item;
};

// Helper function to extract user data from different product structures
const extractUserDataFromProduct = (
  item: ProductList
): Partial<OwnerUserData> => {
  if (isProductStructure1(item)) {
    return {
      fullName: item.owner_full_name || "Unknown User",
      profileImage: item.owner_profile_image || "",
      phone: item.owner_phone || "",
    };
  }

  if (isProductStructure2(item)) {
    // Try owner first, then users
    if (item.owner) {
      return {
        fullName: item.owner.fullName || "Unknown User",
        profileImage: item.owner.profileImage || "",
        phone: item.owner.phone || "",
        id: item.owner.id,
      };
    }

    if (item.users) {
      return {
        fullName: item.users.full_name || "Unknown User",
        profileImage: item.users.profile_image || "",
        phone: "", // Phone not available in users object
        id: item.users.user_id,
      };
    }
  }

  return {
    fullName: "Unknown User",
    profileImage: "",
    phone: "",
  };
};

// Helper function to extract images from different product structures
const extractImagesFromProduct = (item: ProductList): string[] => {
  if (isProductStructure1(item)) {
    return item.images || [];
  }

  if (isProductStructure2(item)) {
    // Try images first, then product_images
    if (item.images && item.images.length > 0) {
      return item.images;
    }

    if (item.product_images && item.product_images.length > 0) {
      return item.product_images.map((img) => img.image_url);
    }
  }

  return [];
};

const CardHome: React.FC<CardHomeProps> = ({
  item,
  isOwnerProduct,
  setPhone,
  setModalVisible,
  isGuest,
}) => {
  const router = useRouter();
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { user, lang: language } = useAuthStore();
  const [loadingChat, setLoadingChat] = useState(false);

  const setChats = useChatListStore((state) => state.setChats);

  const [likeCount, setLikeCount] = useState(0);
  const [viewsCount, setViewsCount] = useState(0);
  const { clearCurrentProduct, setOwnerUser, setCurrentProduct } =
    useProductDetailsStore();
  const { clear } = useProductDetailsNStore();

  // Extract images and user data using helper functions
  const productImages = extractImagesFromProduct(item);
  const productUserData = extractUserDataFromProduct(item);

  const timeAgo = calculateTimeAgo(item.created_at, language);
  const city = GetCityName(item.location, language);

  useEffect(() => {
    const checkAndTrackView = async () => {
      if (!item || !item.product_id) return;
      if (!user?.id || isGuest) return;

      await useProductViewStore.getState().loadViews();

      const hasViewed = useProductViewStore
        .getState()
        .hasViewedRecently(user.id, item.product_id);

      if (!hasViewed) {
        await trackProductViewOnce(item.product_id, user.id, isGuest);
        await useProductViewStore
          .getState()
          .trackView(user.id, item.product_id);
      }

      getProductLikesCount(item.product_id).then(setLikeCount);
      getProductViewCount(item.product_id).then(setViewsCount);
    };

    checkAndTrackView();
  }, [item.product_id, user?.id, isGuest]);

  const t = translationCardHome[language];

  const formatPrice = (price: number): string => {
    if (price >= 1_000_000) {
      return `${(price / 1_000_000).toFixed(1)}M`;
    } else if (price >= 1_000) {
      return `${(price / 1_000).toFixed(1)}K`;
    }
    return price.toString();
  };

  // User display data logic - determines what user info to show
  const userDisplayData: OwnerUserData = React.useMemo(() => {
    if (isOwnerProduct) {
      // For owner's products, use the data from current user
      return {
        fullName: user?.name || "Unknown User",
        profileImage: user?.profile?.profile_image || "",
        phone: user?.phone || "",
        isLoading: false,
      };
    } else {
      // For other users' products, use the data that comes with the product
      return {
        fullName: productUserData.fullName || "Unknown User",
        profileImage: productUserData.profileImage || "",
        phone: productUserData.phone || "",
        isLoading: false,
      };
    }
  }, [isOwnerProduct, productUserData, user]);

  const handleSharePress = () => {
    Toast.show({
      type: "info",
      text1: t.share,
    });
  };

  const handleChatPress = async () => {
    if (!user || user.isGuest) {
      Toast.show({ type: "error", text1: "Please log in to chat." });
      return;
    }

    setLoadingChat(true);

    try {
      const thread = await ChatService.startChat(
        item.product_id,
        user.id || "",
        productUserData.id || "",
        {
          name: productUserData.fullName || "Unknown User",
          image: productUserData.profileImage || "",
        }
      );

      if (thread?.success) {
        // ✅ أعِد تحميل المحادثات بعد إنشاء واحدة جديدة

        const { chats: updatedChats } = await ChatService.getChats(
          user.id,
          1,
          20,
          true
        );
        setChats(updatedChats); // ⬅️ ه

        router.push({
          pathname: "/screens/ChatRoom/[chatId]",
          params: { chatId: thread.chatId },
        });
      } else {
        Toast.show({ type: "error", text1: thread?.error || t.chatError });
      }
    } catch (err) {
      Toast.show({ type: "error", text1: t.chatError });
    } finally {
      setLoadingChat(false);
    }
  };
  const handleCallPress = () => {
    const phoneNumber = userDisplayData.phone;

    if (!phoneNumber) {
      Toast.show({ type: "error", text1: t.callError });
      return;
    }

    setPhone(phoneNumber);
    setModalVisible(true);
  };

  const handleNavigateToDetails = async () => {
    if (!item) {
      Toast.show({ type: "error", text1: t.productDetailsError });
      return;
    }

    clearCurrentProduct();
    clear();

    setCurrentProduct(item);

    setOwnerUser({
      fullName: userDisplayData.fullName,
      profileImage: userDisplayData.profileImage,
      phone: userDisplayData.phone,
      isGuest: isGuest,
    });

    setLoadingDetails(true);
    try {
      router.push(`/screens/ProductDetailsPage`);
    } catch (error) {
      console.error("Error navigating to details:", error);
      Toast.show({ type: "error", text1: t.productDetailsError });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleLikeToggle = () => {
    setLikeCount((prev) => {
      // If already liked, decrement; if not, increment
      const isCurrentlyLiked = prev > (likeCount || 0);
      return isCurrentlyLiked ? prev - 1 : prev + 1;
    });
  };

  const additionalPhotosCount = Math.max(0, productImages.length - 1);
  const mainImage = productImages[0];
  const secondaryImage = productImages[1];

  return (
    <View className="bg-white rounded-2xl mx-3 mb-5 overflow-hidden border border-gray-50">
      {/* Header Section */}
      <UserTopHome
        timeAgo={timeAgo}
        city={city}
        lang={language}
        isOwner={isOwnerProduct}
        item={item}
        userId={user?.id || ""}
        onLikeToggle={(liked) =>
          setLikeCount((prev) => (liked ? prev + 1 : Math.max(prev - 1, 0)))
        }
        isGuest={isGuest}
        userDisplayData={{
          fullName: userDisplayData.fullName,
          profileImage: userDisplayData.profileImage,
          isLoading: userDisplayData.isLoading ?? false,
        }}
      />

      {/* Image Section */}
      <View className="px-5 pb-4">
        <TouchableOpacity
          onPress={handleNavigateToDetails}
          disabled={loadingDetails}
          className="rounded-xl overflow-hidden"
        >
          {loadingDetails ? (
            <View className="h-44 justify-center items-center bg-gradient-to-br from-gray-50 to-gray-100">
              <ActivityIndicator size="large" color="#FF6E4E" />
              <Text className="text-gray-400 text-sm mt-2">{t.loading}</Text>
            </View>
          ) : (
            <View className="flex-row gap-1.5">
              {/* Main Image */}
              <View className="flex-1">
                {mainImage ? (
                  <ImageAt
                    source={{ uri: mainImage }}
                    style={{
                      width: "100%",
                      height: 170,
                      borderRadius: 12,
                    }}
                    contentFit="cover"
                    transition={300}
                    placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                  />
                ) : (
                  <View className="w-full h-44 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl justify-center items-center">
                    <View className="w-12 h-12 bg-gray-300 rounded-full justify-center items-center mb-2">
                      <Text className="text-gray-500 text-xl">📷</Text>
                    </View>
                    <Text className="text-gray-400 text-sm font-medium">
                      {t.noImage}
                    </Text>
                  </View>
                )}
              </View>

              {/* Secondary Image with Overlay */}
              {secondaryImage && (
                <View className="flex-1 relative">
                  <ImageAt
                    source={{ uri: secondaryImage }}
                    style={{
                      width: "100%",
                      height: 170,
                      borderRadius: 12,
                    }}
                    contentFit="cover"
                    transition={300}
                    placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                  />

                  {additionalPhotosCount > 0 && (
                    <View
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.7)",
                        borderRadius: 12,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View className="bg-white/20 rounded-full px-3 py-2 backdrop-blur-sm">
                        <Text className="text-white text-lg font-bold">
                          +{additionalPhotosCount}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Bottom Section */}
      <View className="px-3 sm:px-5 pb-3 sm:pb-5">
        <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
          {/* Price and Stats */}
          <View className="flex-row items-center justify-between sm:justify-start sm:gap-4">
            <View className="bg-gradient-to-r from-orange-500 to-red-500 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-primary">
              <Text className="text-white font-bold text-sm sm:text-base">
                <Text className="text-xs opacity-90">XAF </Text>
                {formatPrice(item.price)}
              </Text>
            </View>

            <View className="flex-row items-center gap-2 sm:gap-4">
              {/* Views */}
              <View className="flex-row items-center bg-gray-50 px-1.5 sm:px-2 py-1 rounded-lg">
                <Image
                  source={icons.anE}
                  className="w-3 sm:w-3.5 h-3 sm:h-3.5 mr-1"
                  resizeMode="contain"
                />
                <Text className="text-gray-600 text-xs font-medium">
                  {viewsCount || 0}
                </Text>
              </View>

              {/* Likes */}
              <View className="flex-row items-center bg-red-50 px-1.5 sm:px-2 py-1 rounded-lg">
                <Text className="text-red-500 mr-1 text-sm">♥</Text>
                <Text className="text-red-600 text-xs font-medium">
                  {likeCount || 0}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row items-center justify-center sm:justify-end gap-2 sm:gap-5">
            {!isOwnerProduct && (
              <TouchableOpacity
                onPress={handleChatPress}
                className="flex-1 sm:flex-none flex-row items-center justify-center bg-green-50 px-2 sm:px-3 py-2 rounded-lg border border-green-100 active:bg-green-100"
              >
                <Image
                  source={icons.chatH}
                  className="w-3.5 sm:w-4 h-3.5 sm:h-4 mr-1 sm:mr-1.5"
                  resizeMode="contain"
                />
                <Text className="text-green-600 text-xs sm:text-sm font-semibold">
                  {t.chat}{" "}
                  {loadingChat && (
                    <ActivityIndicator size="small" color="#4CAF50" />
                  )}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleSharePress}
              className="flex-1 sm:flex-none flex-row items-center justify-center bg-blue-50 px-2 sm:px-3 py-2 rounded-lg border border-blue-100 active:bg-blue-100"
            >
              <Image
                source={icons.shareH}
                className="w-3.5 sm:w-4 h-3.5 sm:h-4 mr-1 sm:mr-1.5"
                resizeMode="contain"
              />
              <Text className="text-blue-600 text-xs sm:text-sm font-semibold">
                {t.share}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCallPress}
              className="flex-1 sm:flex-none flex-row items-center justify-center bg-orange-50 px-2 sm:px-3 py-2 rounded-lg border border-orange-100 active:bg-orange-100"
            >
              <Image
                source={icons.callH}
                className="w-3.5 sm:w-4 h-3.5 sm:h-4 mr-1 sm:mr-1.5"
                resizeMode="contain"
              />
              <Text className="text-orange-600 text-xs sm:text-sm font-semibold">
                {t.call}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CardHome;
