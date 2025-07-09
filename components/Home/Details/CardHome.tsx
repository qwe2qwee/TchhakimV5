import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getCategoryLabelFromUUID, icons, THEME } from "../../../constants";

import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { translationCardHome } from "@/constants/langs/HomeLang";
import { useAuthData } from "@/hooks/useAuth";
import { ChatService } from "@/lib/services/chat-list-service";
import {
  getProductLikesCount,
  getProductViewCount,
  trackProductViewOnce,
} from "@/lib/supabaseAPIS/Products";
import { useChatListStore } from "@/stores/useChatListStore";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import { useProductViewStore } from "@/stores/useProductViewStore";
import { CardHomeProps, OwnerUserData } from "@/types/home";
import Toast from "react-native-toast-message";
import { ImageAt } from "../../ui/ImageAt";
import UserTopHome from "../UserTopHome";

// 🔧 تحسين: حسابات الشاشة خارج المكون لتجنب إعادة الحساب
const { width: screenWidth } = Dimensions.get("window");
const isSmallScreen = screenWidth < 375;
const isMediumScreen = screenWidth >= 375 && screenWidth < 768;
const isLargeScreen = screenWidth >= 768;

// 🔧 تحسين: Dynamic styles مرة واحدة خارج المكون
const getDynamicStyles = () => ({
  cardPadding: isSmallScreen ? 8 : 16,
  cardMargin: isSmallScreen ? 12 : 16,
  contentPadding: isSmallScreen ? 10 : 12,
  imagePadding: isSmallScreen ? 8 : 12,
  bottomPadding: isSmallScreen ? 12 : 16,
  titleSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
  descriptionSize: isSmallScreen ? 14 : 16,
  imageHeight: isSmallScreen ? 120 : isMediumScreen ? 150 : 180,
  buttonPadding: isSmallScreen ? 8 : 12,
  buttonMinWidth: isSmallScreen ? 60 : 80,
  elementSpacing: isSmallScreen ? 4 : 4,
  sectionSpacing: isSmallScreen ? 12 : 16,
  statsPadding: isSmallScreen ? 6 : 8,
  badgePadding: isSmallScreen ? 8 : 12,
});

const dynamicStyles = getDynamicStyles();

// 🔧 تحسين: Format price function خارج المكون
const formatPrice = (price: number): string => {
  if (price >= 1_000_000) {
    return `${(price / 1_000_000).toFixed(1)}M`;
  } else if (price >= 1_000) {
    return `${(price / 1_000).toFixed(1)}K`;
  }
  return price.toString();
};

const CardHome: React.FC<CardHomeProps> = React.memo(
  ({ item, isOwnerProduct, setPhone, setModalVisible, isGuest }) => {
    const router = useRouter();
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [loadingChat, setLoadingChat] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [viewsCount, setViewsCount] = useState(0);

    const { lang: language, user } = useAuthData();
    const setChats = useChatListStore((state) => state.setChats);
    const { clearCurrentProduct, setOwnerUser, setCurrentProduct } =
      useProductDetailsStore();
    const { clear } = useProductDetailsNStore();

    // 🔧 تحسين: حسابات ثابتة مع useMemo
    const memoizedData = useMemo(() => {
      const productImages = item.images || [];
      const timeAgo = calculateTimeAgo(item.created_at, language);
      const city = GetCityName(item.city || "", language);
      const additionalPhotosCount = Math.max(0, productImages.length - 1);
      const mainImage = productImages[0];
      const secondaryImage = productImages[1];

      return {
        productImages,
        timeAgo,
        city,
        additionalPhotosCount,
        mainImage,
        secondaryImage,
      };
    }, [item.images, item.created_at, item.city, language]);

    // 🔧 تحسين: User display data مع useMemo
    const userDisplayData: OwnerUserData = useMemo(() => {
      if (isOwnerProduct) {
        return {
          fullName: user?.name || "Unknown User",
          profileImage: user?.profile?.profile_image || "",
          phone: user?.phone || "",
          isLoading: false,
        };
      } else {
        return {
          fullName: item.owner.fullName || "Unknown User",
          profileImage: item.owner.profileImage || "",
          phone: item.owner.phone || "",
          id: item.owner.id,
          isLoading: false,
        };
      }
    }, [isOwnerProduct, item.owner, user]);

    // 🔧 تحسين: Translation مع useMemo
    const t = useMemo(() => translationCardHome[language], [language]);

    // 🔧 تحسين: useEffect محسن لتجنب الاستدعاءات الغير ضرورية
    useEffect(() => {
      let isMounted = true;

      const checkAndTrackView = async () => {
        if (!item?.id) return; // فقط نتأكد من وجود المنتج

        try {
          await useProductViewStore.getState().loadViews();

          if (!isGuest && user?.id) {
            // تتبع المشاهدة بس للمستخدمين المسجلين
            const hasViewed = useProductViewStore
              .getState()
              .hasViewedRecently(user.id, item.id);
            if (!hasViewed) {
              await trackProductViewOnce(item.id, user.id, isGuest);
              await useProductViewStore.getState().trackView(user.id, item.id);
            }
          }

          // 🔧 تحسين: جلب البيانات بشكل متوازي
          const [likes, views] = await Promise.all([
            getProductLikesCount(item.id),
            getProductViewCount(item.id),
          ]);

          if (isMounted) {
            setLikeCount(likes);
            setViewsCount(views);
          }
        } catch (error) {
          console.error("Error tracking view:", error);
        }
      };

      checkAndTrackView();

      // 🔧 تحسين: تنظيف الموارد
      return () => {
        isMounted = false;
      };
    }, [item.id, user?.id, isGuest]);

    // 🔧 تحسين: useCallback لتجنب إعادة إنشاء الوظائف
    const handleSharePress = useCallback(() => {
      Toast.show({
        type: "info",
        text1: t.share,
      });
    }, [t.share]);

    const handleChatPress = useCallback(async () => {
      if (!user || user.isGuest) {
        Toast.show({ type: "error", text1: "Please log in to chat." });
        return;
      }

      setLoadingChat(true);

      try {
        const thread = await ChatService.startChat(
          item.id,
          user.id || "",
          item.owner.id || "",
          {
            name: item.owner.fullName,
            image: item.owner.profileImage || "",
          }
        );

        if (thread?.success) {
          const { chats: updatedChats } = await ChatService.getChats(
            user.id,
            1,
            20,
            true
          );
          setChats(updatedChats);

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
    }, [user, item.id, item.owner, t.chatError, setChats, router]);

    const handleCallPress = useCallback(() => {
      const phoneNumber = userDisplayData.phone;

      if (!phoneNumber) {
        Toast.show({ type: "error", text1: t.callError });
        return;
      }

      setPhone(phoneNumber);
      setModalVisible(true);
    }, [userDisplayData.phone, t.callError, setPhone, setModalVisible]);

    const handleNavigateToDetails = useCallback(async () => {
      if (!item) {
        Toast.show({ type: "error", text1: t.productDetailsError });
        return;
      }

      clearCurrentProduct();
      clear();
      setCurrentProduct(item);
      setLoadingDetails(true);

      try {
        router.push(`/screens/ProductDetailsPage`);
      } catch (error) {
        console.error("Error navigating to details:", error);
        Toast.show({ type: "error", text1: t.productDetailsError });
      } finally {
        setLoadingDetails(false);
      }
    }, [
      item,
      t.productDetailsError,
      clearCurrentProduct,
      clear,
      setCurrentProduct,
      router,
    ]);

    // 🔧 تحسين: تحسين دالة toggle like
    const handleLikeToggle = useCallback((liked: boolean) => {
      setLikeCount((prev) => (liked ? prev + 1 : Math.max(prev - 1, 0)));
    }, []);

    // 🔧 تحسين: Memoized styles objects
    const containerStyle = useMemo(
      () => ({
        backgroundColor: THEME.COLORS.white,
        borderRadius: THEME.BORDER_RADIUS.xl,
        marginHorizontal: dynamicStyles.cardMargin,
        marginBottom: dynamicStyles.sectionSpacing,
        borderWidth: 1,
        borderColor: THEME.COLORS.border,
        overflow: "hidden" as const,
      }),
      []
    );

    const titleStyle = useMemo(
      () => ({
        fontSize: dynamicStyles.titleSize,
        fontWeight: "700" as const,
        color: THEME.COLORS.textDark,
        marginBottom: dynamicStyles.elementSpacing,
        lineHeight: dynamicStyles.titleSize * 1,
      }),
      []
    );

    const descriptionStyle = useMemo(
      () => ({
        fontSize: dynamicStyles.descriptionSize,
        color: THEME.COLORS.textLight,
        lineHeight: dynamicStyles.descriptionSize * 1.4,
        marginBottom: dynamicStyles.elementSpacing,
      }),
      []
    );

    // 🔧 تحسين: Early return لتجنب الرسم الغير ضروري
    if (!item) {
      return null;
    }

    return (
      <View style={containerStyle}>
        {/* Header Section */}
        <UserTopHome
          timeAgo={memoizedData.timeAgo}
          city={memoizedData.city}
          lang={language}
          isOwner={isOwnerProduct}
          item={item}
          userId={user?.id || ""}
          onLikeToggle={handleLikeToggle}
          isGuest={isGuest}
          userDisplayData={{
            fullName: userDisplayData.fullName,
            profileImage: userDisplayData.profileImage,
            isLoading: userDisplayData.isLoading ?? false,
          }}
        />

        {/* Title and Description Section */}
        <View
          style={{
            paddingHorizontal: dynamicStyles.contentPadding,
            paddingBottom: dynamicStyles.elementSpacing,
          }}
        >
          <Text style={titleStyle} numberOfLines={2}>
            {item.title || "Product Title"}
          </Text>

          {item.description && (
            <Text style={descriptionStyle} numberOfLines={3}>
              {item.description}
            </Text>
          )}

          {/* Category Badge */}
          {item.main_category_id && (
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: THEME.COLORS.accent + "20",
                paddingHorizontal: dynamicStyles.badgePadding,
                paddingVertical: dynamicStyles.statsPadding,
                borderRadius: THEME.BORDER_RADIUS.lg,
                marginBottom: dynamicStyles.elementSpacing,
              }}
            >
              <Text
                style={{
                  fontSize: THEME.FONT_SIZE.sm,
                  color: THEME.COLORS.primary,
                  fontWeight: "600",
                }}
              >
                {getCategoryLabelFromUUID(item.main_category_id, language)}
              </Text>
            </View>
          )}
        </View>

        {/* Image Section */}
        <View
          style={{
            paddingHorizontal: dynamicStyles.imagePadding,
            paddingBottom: dynamicStyles.sectionSpacing,
          }}
        >
          <TouchableOpacity
            onPress={handleNavigateToDetails}
            disabled={loadingDetails}
            style={{
              borderRadius: THEME.BORDER_RADIUS.lg,
              overflow: "hidden",
            }}
          >
            {loadingDetails ? (
              <View
                style={{
                  height: dynamicStyles.imageHeight,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: THEME.COLORS.background,
                }}
              >
                <ActivityIndicator size="large" color={THEME.COLORS.primary} />
                <Text
                  style={{
                    color: THEME.COLORS.textLight,
                    fontSize: THEME.FONT_SIZE.sm,
                    marginTop: THEME.SPACING.md,
                  }}
                >
                  {t.loading}
                </Text>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  gap: dynamicStyles.elementSpacing,
                  height: dynamicStyles.imageHeight,
                }}
              >
                {/* Main Image */}
                <View style={{ flex: 1 }}>
                  {memoizedData.mainImage ? (
                    <ImageAt
                      source={{ uri: memoizedData.mainImage }}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: THEME.BORDER_RADIUS.lg,
                      }}
                      contentFit="cover"
                      transition={300}
                      placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                    />
                  ) : (
                    <View
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: THEME.COLORS.background,
                        borderRadius: THEME.BORDER_RADIUS.lg,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 48,
                          height: 48,
                          backgroundColor: THEME.COLORS.border,
                          borderRadius: 24,
                          justifyContent: "center",
                          alignItems: "center",
                          marginBottom: dynamicStyles.elementSpacing,
                        }}
                      >
                        <Text style={{ fontSize: 20 }}>📷</Text>
                      </View>
                      <Text
                        style={{
                          color: THEME.COLORS.textLight,
                          fontSize: THEME.FONT_SIZE.sm,
                          fontWeight: "500",
                        }}
                      >
                        {t.noImage}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Secondary Image */}
                {memoizedData.secondaryImage && (
                  <View style={{ flex: 1, position: "relative" }}>
                    <ImageAt
                      source={{ uri: memoizedData.secondaryImage }}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: THEME.BORDER_RADIUS.lg,
                      }}
                      contentFit="cover"
                      transition={300}
                      placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}
                    />

                    {memoizedData.additionalPhotosCount > 0 && (
                      <View
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: "rgba(0, 0, 0, 0.7)",
                          borderRadius: THEME.BORDER_RADIUS.lg,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <View
                          style={{
                            backgroundColor: "rgba(255, 255, 255, 0.2)",
                            borderRadius: THEME.BORDER_RADIUS.xl,
                            paddingHorizontal: dynamicStyles.badgePadding,
                            paddingVertical: dynamicStyles.statsPadding,
                            minWidth: 40,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              color: THEME.COLORS.white,
                              fontSize: THEME.FONT_SIZE.lg,
                              fontWeight: "bold",
                            }}
                          >
                            +{memoizedData.additionalPhotosCount}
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
        <View
          style={{
            paddingHorizontal: dynamicStyles.contentPadding,
            paddingBottom: dynamicStyles.bottomPadding,
          }}
        >
          {/* Price and Stats */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: dynamicStyles.sectionSpacing,
              flexWrap: "nowrap",
              gap: dynamicStyles.elementSpacing,
            }}
          >
            {/* Price */}
            <View
              style={{
                backgroundColor: THEME.COLORS.primary,
                paddingHorizontal: dynamicStyles.badgePadding,
                paddingVertical: dynamicStyles.statsPadding,
                borderRadius: THEME.BORDER_RADIUS.lg,
                minWidth: dynamicStyles.buttonMinWidth,
              }}
            >
              <Text
                style={{
                  color: THEME.COLORS.white,
                  fontWeight: "bold",
                  fontSize: dynamicStyles.titleSize,
                  textAlign: "center",
                }}
              >
                <Text style={{ fontSize: THEME.FONT_SIZE.sm, opacity: 0.9 }}>
                  XAF{" "}
                </Text>
                {formatPrice(item.price)}
              </Text>
            </View>

            {/* Stats */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: dynamicStyles.elementSpacing,
                flex: isSmallScreen ? 1 : 0,
                justifyContent: "flex-end",
              }}
            >
              {/* Views */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: THEME.COLORS.background,
                  paddingHorizontal: dynamicStyles.statsPadding,
                  paddingVertical: dynamicStyles.statsPadding,
                  borderRadius: THEME.BORDER_RADIUS.md,
                  borderWidth: 1,
                  borderColor: THEME.COLORS.border,
                  minWidth: 50,
                }}
              >
                <Image
                  source={icons.anE}
                  style={{ width: 14, height: 14, marginRight: 4 }}
                  resizeMode="contain"
                />
                <Text
                  style={{
                    color: THEME.COLORS.textLight,
                    fontSize: THEME.FONT_SIZE.sm,
                    fontWeight: "500",
                  }}
                >
                  {viewsCount || 0}
                </Text>
              </View>

              {/* Likes */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: THEME.COLORS.error + "10",
                  paddingHorizontal: dynamicStyles.statsPadding,
                  paddingVertical: dynamicStyles.statsPadding,
                  borderRadius: THEME.BORDER_RADIUS.md,
                  borderWidth: 1,
                  borderColor: THEME.COLORS.error + "20",
                  minWidth: 50,
                }}
              >
                <Text
                  style={{
                    color: THEME.COLORS.error,
                    marginRight: 4,
                    fontSize: 12,
                  }}
                >
                  ♥
                </Text>
                <Text
                  style={{
                    color: THEME.COLORS.error,
                    fontSize: THEME.FONT_SIZE.sm,
                    fontWeight: "500",
                  }}
                >
                  {likeCount || 0}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View
            style={{
              flexDirection: isSmallScreen ? "column" : "row",
              alignItems: "stretch",
              gap: dynamicStyles.elementSpacing,
            }}
          >
            {!isOwnerProduct && (
              <TouchableOpacity
                onPress={handleChatPress}
                disabled={loadingChat}
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: THEME.COLORS.success + "10",
                  paddingHorizontal: dynamicStyles.buttonPadding,
                  paddingVertical: dynamicStyles.buttonPadding,
                  borderRadius: THEME.BORDER_RADIUS.md,
                  borderWidth: 1,
                  borderColor: THEME.COLORS.success + "20",
                  minHeight: 44,
                }}
              >
                <Image
                  source={icons.chatH}
                  style={{ width: 16, height: 16, marginRight: 6 }}
                  resizeMode="contain"
                />
                <Text
                  style={{
                    color: THEME.COLORS.success,
                    fontSize: THEME.FONT_SIZE.sm,
                    fontWeight: "600",
                  }}
                >
                  {t.chat}
                </Text>
                {loadingChat && (
                  <ActivityIndicator
                    size="small"
                    color={THEME.COLORS.success}
                    style={{ marginLeft: 6 }}
                  />
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleSharePress}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#3B82F6" + "10",
                paddingHorizontal: dynamicStyles.buttonPadding,
                paddingVertical: dynamicStyles.buttonPadding,
                borderRadius: THEME.BORDER_RADIUS.md,
                borderWidth: 1,
                borderColor: "#3B82F6" + "20",
                minHeight: 44,
              }}
            >
              <Image
                source={icons.shareH}
                style={{ width: 16, height: 16, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  color: "#3B82F6",
                  fontSize: THEME.FONT_SIZE.sm,
                  fontWeight: "600",
                }}
              >
                {t.share}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCallPress}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: THEME.COLORS.secondary + "10",
                paddingHorizontal: dynamicStyles.buttonPadding,
                paddingVertical: dynamicStyles.buttonPadding,
                borderRadius: THEME.BORDER_RADIUS.md,
                borderWidth: 1,
                borderColor: THEME.COLORS.secondary + "20",
                minHeight: 44,
              }}
            >
              <Image
                source={icons.callH}
                style={{ width: 16, height: 16, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  color: THEME.COLORS.secondary,
                  fontSize: THEME.FONT_SIZE.sm,
                  fontWeight: "600",
                }}
              >
                {t.call}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }
);

// 🔧 تحسين: إضافة displayName للمكون
CardHome.displayName = "CardHome";

export default CardHome;
