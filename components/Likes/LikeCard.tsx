import { useAuth } from "@/hooks/useAuth";
import { toggleLike } from "@/lib/supabaseAPIS/Products";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { CardPPProps } from "@/types/Likes";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { THEME } from "../../constants";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Get dynamic sizes based on screen dimensions
const getDynamicSizes = () => {
  const isSmallScreen = screenHeight < 650 || screenWidth < 360;
  const isMediumScreen = !isSmallScreen && screenWidth < 800;

  return {
    containerPadding: isSmallScreen ? 12 : 16,
    containerMarginHorizontal: isSmallScreen ? 8 : 12,
    containerMarginVertical: isSmallScreen ? 6 : 8,
    borderRadius: isSmallScreen ? 12 : 16,

    // تحسين نسب الصورة والمحتوى
    imageWidth: isSmallScreen ? 110 : 130,
    imageHeight: isSmallScreen ? 110 : 130,
    imageRadius: isSmallScreen ? 12 : 16,

    // تحسين المسافات
    contentSpacing: isSmallScreen ? 12 : 16,
    infoVerticalSpacing: isSmallScreen ? 8 : 12,

    // تحسين الخطوط
    productNameFontSize: isSmallScreen ? 16 : 18,
    productNameLineHeight: isSmallScreen ? 22 : 24,

    descriptionFontSize: isSmallScreen ? 13 : 14,
    descriptionLineHeight: isSmallScreen ? 18 : 20,

    priceFontSize: isSmallScreen ? 16 : 18,
    currencyFontSize: isSmallScreen ? 12 : 14,

    profileImageSize: isSmallScreen ? 28 : 32,
    profileIconSize: isSmallScreen ? 14 : 16,
    heartIconSize: isSmallScreen ? 20 : 22,

    ownerNameFontSize: isSmallScreen ? 13 : 14,
    ownerLocationFontSize: isSmallScreen ? 11 : 12,
    likedDateFontSize: isSmallScreen ? 10 : 11,
  };
};

const SimpleLikeCard: React.FC<CardPPProps> = ({
  item,
  onProductUnliked,
  City,
}) => {
  const [isUnliking, setIsUnliking] = useState(false);
  const sizes = getDynamicSizes();

  const { setProductId } = useProductDetailsNStore();
  const { user, lang } = useAuth();
  const { push } = useSafeNavigate();
  const isRTL = lang === "ar";

  // Format price
  const formatPrice = (price: number) => {
    return price.toLocaleString();
  };

  // Format liked date
  const formatLikedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Navigate to product details
  const handleProductPress = useCallback(() => {
    if (!item.product_id) return;
    setProductId(item.product_id);
    push("/screens/ProductDetailsPageN");
  }, [item.product_id, setProductId, push]);

  // Navigate to user profile
  const handleOwnerPress = useCallback(() => {
    push({
      pathname: `/screens/Profile/UserProfileScreen`,
      params: {
        userId: item.owner.id,
        full_name: item.owner.fullName,
        profile_image: item.owner.profileImage,
        followers_count: item.owner.followers_count,
        following_count: item.owner.following_count,
      },
    });
  }, [push, item.owner]);

  // Handle unlike
  const handleUnlike = useCallback(async () => {
    Alert.alert(
      "Remove from Likes",
      "Are you sure you want to remove this item from your likes?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            if (!user?.id) return;

            setIsUnliking(true);
            try {
              const result = await toggleLike(user.id, item.product_id);
              if (result.error) {
                Alert.alert("Error", result.error.message);
              } else {
                onProductUnliked(item.product_id);
              }
            } catch (error) {
              Alert.alert("Error", "Something went wrong");
            } finally {
              setIsUnliking(false);
            }
          },
        },
      ]
    );
  }, [user?.id, item.product_id, onProductUnliked]);

  const dynamicStyles = StyleSheet.create({
    container: {
      flexDirection: isRTL ? "row-reverse" : "row",
      backgroundColor: "#fff",
      borderRadius: sizes.borderRadius,
      padding: sizes.containerPadding,
      marginHorizontal: sizes.containerMarginHorizontal,
      marginVertical: sizes.containerMarginVertical,
      borderWidth: 1,
      borderColor: "#e5e7eb",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
      minHeight: 140, // ارتفاع ثابت للكارد
    },

    // قسم المحتوى - يأخذ المساحة المتبقية
    contentSection: {
      flex: 1,
      paddingRight: isRTL ? 0 : sizes.contentSpacing,
      paddingLeft: isRTL ? sizes.contentSpacing : 0,
      justifyContent: "space-between", // توزيع المحتوى بالتساوي
    },

    // الجزء العلوي - اسم المنتج والوصف
    topContent: {
      flex: 1,
      justifyContent: "flex-start",
    },

    productName: {
      fontSize: sizes.productNameFontSize,
      fontWeight: "700",
      color: THEME.COLORS.primary,
      lineHeight: sizes.productNameLineHeight,
      textAlign: isRTL ? "right" : "left",
      marginBottom: sizes.infoVerticalSpacing,
    },

    description: {
      fontSize: sizes.descriptionFontSize,
      color: "#6b7280",
      lineHeight: sizes.descriptionLineHeight,
      textAlign: isRTL ? "right" : "left",
      marginBottom: sizes.infoVerticalSpacing,
      flex: 1,
    },

    // الجزء الأوسط - السعر وتاريخ الإعجاب
    middleContent: {
      paddingVertical: 4,
    },

    priceRow: {
      flexDirection: isRTL ? "row-reverse" : "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: sizes.infoVerticalSpacing,
    },

    priceContainer: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "baseline",
    },

    priceText: {
      fontSize: sizes.priceFontSize,
      fontWeight: "700",
      color: THEME.COLORS.primary,
    },

    currencyText: {
      fontSize: sizes.currencyFontSize,
      fontWeight: "600",
      color: THEME.COLORS.primary,
      opacity: 0.8,
      marginLeft: isRTL ? 0 : 4,
      marginRight: isRTL ? 4 : 0,
    },

    likedDate: {
      fontSize: sizes.likedDateFontSize,
      color: "#9ca3af",
      fontWeight: "500",
    },

    // الجزء السفلي - معلومات المالك
    bottomContent: {
      justifyContent: "flex-end",
    },

    ownerContainer: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
    },

    profileImage: {
      width: sizes.profileImageSize,
      height: sizes.profileImageSize,
      borderRadius: sizes.profileImageSize / 2,
      backgroundColor: "#f3f4f6",
      marginRight: isRTL ? 0 : 10,
      marginLeft: isRTL ? 10 : 0,
    },

    profilePlaceholder: {
      width: sizes.profileImageSize,
      height: sizes.profileImageSize,
      borderRadius: sizes.profileImageSize / 2,
      backgroundColor: "#e5e7eb",
      justifyContent: "center",
      alignItems: "center",
      marginRight: isRTL ? 0 : 10,
      marginLeft: isRTL ? 10 : 0,
    },

    ownerInfo: {
      flex: 1,
      justifyContent: "center",
    },

    ownerName: {
      fontSize: sizes.ownerNameFontSize,
      fontWeight: "600",
      color: "#374151",
      textAlign: isRTL ? "right" : "left",
      marginBottom: 2,
    },

    ownerLocation: {
      fontSize: sizes.ownerLocationFontSize,
      color: "#9ca3af",
      textAlign: isRTL ? "right" : "left",
    },

    // قسم الصورة - عرض ثابت
    imageSection: {
      width: sizes.imageWidth,
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    },

    imageContainer: {
      position: "relative",
      borderRadius: sizes.imageRadius,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },

    productImage: {
      width: sizes.imageWidth,
      height: sizes.imageHeight,
      borderRadius: sizes.imageRadius,
    },

    imagePlaceholder: {
      width: sizes.imageWidth,
      height: sizes.imageHeight,
      backgroundColor: "#f9fafb",
      justifyContent: "center",
      alignItems: "center",
      borderRadius: sizes.imageRadius,
      borderWidth: 1,
      borderColor: "#e5e7eb",
    },

    likeButton: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
      borderWidth: 1,
      borderColor: "rgba(229, 231, 235, 0.8)",
    },
  });

  return (
    <TouchableOpacity
      onPress={handleProductPress}
      activeOpacity={0.7}
      style={dynamicStyles.container}
    >
      {/* قسم المحتوى */}
      <View style={dynamicStyles.contentSection}>
        {/* الجزء العلوي */}
        <View style={dynamicStyles.topContent}>
          <Text
            style={dynamicStyles.productName}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.title}
          </Text>

          <Text
            style={dynamicStyles.description}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.description}
          </Text>
        </View>

        {/* الجزء الأوسط */}
        <View style={dynamicStyles.middleContent}>
          <View style={dynamicStyles.priceRow}>
            <View style={dynamicStyles.priceContainer}>
              <Text style={dynamicStyles.priceText}>
                {formatPrice(item.price)}
              </Text>
              <Text style={dynamicStyles.currencyText}>XAF</Text>
            </View>
          </View>
        </View>

        {/* الجزء السفلي */}
        <View style={dynamicStyles.bottomContent}>
          <TouchableOpacity
            onPress={handleOwnerPress}
            activeOpacity={0.7}
            style={dynamicStyles.ownerContainer}
          >
            {item.owner.profileImage ? (
              <Image
                source={{ uri: item.owner.profileImage }}
                style={dynamicStyles.profileImage}
                contentFit="cover"
              />
            ) : (
              <View style={dynamicStyles.profilePlaceholder}>
                <Ionicons
                  name="person"
                  size={sizes.profileIconSize}
                  color="#9ca3af"
                />
              </View>
            )}
            <View style={dynamicStyles.ownerInfo}>
              <Text style={dynamicStyles.ownerName} numberOfLines={1}>
                {item.owner.fullName}
              </Text>
              <Text style={dynamicStyles.ownerLocation} numberOfLines={1}>
                {City}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* قسم الصورة */}
      <View style={dynamicStyles.imageSection}>
        <View style={dynamicStyles.imageContainer}>
          {item.images?.[0] ? (
            <Image
              source={{ uri: item.images[0] }}
              style={dynamicStyles.productImage}
              contentFit="cover"
            />
          ) : (
            <View style={dynamicStyles.imagePlaceholder}>
              <Ionicons name="image-outline" size={36} color="#d1d5db" />
            </View>
          )}

          {/* زر الإعجاب */}
          <TouchableOpacity
            onPress={handleUnlike}
            disabled={isUnliking}
            style={[
              dynamicStyles.likeButton,
              { opacity: isUnliking ? 0.6 : 1 },
            ]}
            activeOpacity={0.7}
          >
            {isUnliking ? (
              <ActivityIndicator size="small" color={THEME.COLORS.primary} />
            ) : (
              <Ionicons
                name="heart"
                size={sizes.heartIconSize}
                color={THEME.COLORS.primary}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default SimpleLikeCard;
