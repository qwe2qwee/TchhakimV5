import { translationsLikesCard } from "@/constants/langs/LikesLang";
import { useAuth } from "@/hooks/useAuth";
import { toggleLike } from "@/lib/supabaseAPIS/Products";
import { useProductDetailsNStore } from "@/stores/usePradcutN";
import { CardPPProps } from "@/types/Likes";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Responsive dimensions based on screen size
const getResponsiveDimensions = () => {
  const isSmallScreen = screenWidth < 350;
  const isMediumScreen = screenWidth >= 350 && screenWidth < 400;
  const isLargeScreen = screenWidth >= 400;

  return {
    // Card dimensions
    cardMargin: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
    cardWidth: screenWidth - (isSmallScreen ? 24 : isMediumScreen ? 32 : 40),

    // Image dimensions
    imageHeight: isSmallScreen ? 160 : isMediumScreen ? 200 : 240,

    // Typography
    titleSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    descriptionSize: isSmallScreen ? 12 : 14,
    priceSize: isSmallScreen ? 18 : isMediumScreen ? 20 : 22,

    // Spacing
    padding: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
    smallPadding: isSmallScreen ? 8 : 12,

    // Icon sizes
    heartIconSize: isSmallScreen ? 20 : 24,
    chevronIconSize: isSmallScreen ? 14 : 16,
    profileIconSize: isSmallScreen ? 14 : 16,

    // Profile image
    profileImageSize: isSmallScreen ? 32 : isMediumScreen ? 36 : 40,
  };
};

// Default blurhash for placeholder
const defaultBlurhash =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[";

const LikeCard: React.FC<CardPPProps> = ({ item, onProductUnliked, City }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isUnliking, setIsUnliking] = useState(false);
  const [imageLoadError, setImageLoadError] = useState<{
    [key: number]: boolean;
  }>({});

  const { setProductId } = useProductDetailsNStore();
  const { lang: language, user } = useAuth();
  const dimensions = getResponsiveDimensions();
  const { push } = useSafeNavigate();

  const t = translationsLikesCard[language] || translationsLikesCard.en;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getConditionText = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "new":
        return t.new;
      case "used":
        return t.used;
      case "like_new":
      case "likenew":
        return t.likeNew;
      case "fair":
        return t.fair;
      default:
        return condition;
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "new":
        return "#10B981"; // Emerald-500
      case "like_new":
      case "likenew":
        return "#FF6E4E"; // Primary color
      case "used":
        return "#F59E0B"; // Amber-500
      case "fair":
        return "#EF4444"; // Red-500
      default:
        return "#707070"; // Text light
    }
  };

  const handleImageScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset;
    const imageIndex = Math.round(contentOffset.x / dimensions.cardWidth);
    setCurrentImageIndex(imageIndex);
  };

  const handleProductPress = () => {
    setProductId(item.product_id);
    push(`/screens/ProductDetailsPageN`);
  };

  const formatLikedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleOwnerPress = () => {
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
  };

  const handleUnlike = async () => {
    Alert.alert(
      t.confirmUnlike,
      t.confirmUnlikeMessage,
      [
        {
          text: t.cancel,
          style: "cancel",
        },
        {
          text: t.unlike,
          style: "destructive",
          onPress: async () => {
            if (!user?.id) {
              Alert.alert(t.errorUnliking, "User not found");
              return;
            }
            setIsUnliking(true);
            try {
              const result = await toggleLike(user.id, item.product_id);
              if (result.error) {
                Alert.alert(t.errorUnliking, result.error.message);
              } else {
                onProductUnliked(item.product_id);
              }
            } catch (error) {
              Alert.alert(t.errorUnliking, "Something went wrong");
            } finally {
              setIsUnliking(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleImageError = (index: number) => {
    setImageLoadError((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <View
      style={{
        width: dimensions.cardWidth,
        marginHorizontal: dimensions.cardMargin / 2,
        marginVertical: 8,
      }}
    >
      <TouchableOpacity
        onPress={handleProductPress}
        activeOpacity={0.95}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          overflow: "hidden",
        }}
      >
        {/* Image Section */}
        <View style={{ position: "relative" }}>
          {item.images && item.images.length > 0 ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleImageScroll}
                style={{ height: dimensions.imageHeight }}
                decelerationRate="fast"
                snapToInterval={dimensions.cardWidth}
                snapToAlignment="center"
              >
                {item.images.map((imageUrl, index) => (
                  <View
                    key={index}
                    style={{
                      width: dimensions.cardWidth,
                      height: dimensions.imageHeight,
                    }}
                  >
                    {!imageLoadError[index] ? (
                      <Image
                        source={{ uri: imageUrl }}
                        style={{
                          width: dimensions.cardWidth,
                          height: dimensions.imageHeight,
                          backgroundColor: "#F3F4F6",
                        }}
                        contentFit="cover"
                        placeholder={{ blurhash: defaultBlurhash }}
                        transition={500}
                        cachePolicy="memory-disk"
                        onError={() => handleImageError(index)}
                        blurRadius={0}
                        priority="high"
                      />
                    ) : (
                      <View
                        style={{
                          width: dimensions.cardWidth,
                          height: dimensions.imageHeight,
                          backgroundColor: "#F3F4F6",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <Ionicons
                          name="image-outline"
                          size={48}
                          color="#9CA3AF"
                        />
                        <Text
                          style={{
                            color: "#6B7280",
                            fontSize: 12,
                            marginTop: 8,
                          }}
                        >
                          {t.noImages}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </ScrollView>

              {/* Enhanced Image Indicators */}
              {item.images.length > 1 && (
                <View
                  style={{
                    position: "absolute",
                    bottom: 12,
                    left: 0,
                    right: 0,
                    flexDirection: "row",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      backgroundColor: "rgba(0, 0, 0, 0.6)",
                      borderRadius: 20,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    {item.images.map((_, index) => (
                      <View
                        key={index}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          marginHorizontal: 3,
                          backgroundColor:
                            index === currentImageIndex
                              ? "#FFFFFF"
                              : "rgba(255, 255, 255, 0.5)",
                          transform: [
                            { scale: index === currentImageIndex ? 1.2 : 1 },
                          ],
                        }}
                      />
                    ))}
                  </View>
                </View>
              )}
            </>
          ) : (
            <View
              style={{
                height: dimensions.imageHeight,
                backgroundColor: "#F3F4F6",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons name="image-outline" size={48} color="#9CA3AF" />
              <Text
                style={{
                  color: "#6B7280",
                  fontSize: dimensions.descriptionSize,
                  marginTop: 8,
                }}
              >
                {t.noImages}
              </Text>
            </View>
          )}

          {/* Enhanced Status Badges */}
          <View
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              flexDirection: "row",
              flexWrap: "wrap",
              maxWidth: dimensions.cardWidth - 100,
            }}
          >
            {item.is_negotiable && (
              <View
                style={{
                  backgroundColor: "#10B981",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 12,
                  marginRight: 6,
                  marginBottom: 4,
                }}
              >
                <Text
                  style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "600" }}
                >
                  {t.negotiable}
                </Text>
              </View>
            )}
            <View
              style={{
                backgroundColor: getConditionColor(item.condition),
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 12,
              }}
            >
              <Text
                style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "600" }}
              >
                {getConditionText(item.condition)}
              </Text>
            </View>
          </View>

          {/* Enhanced Like Button */}
          <View style={{ position: "absolute", top: 12, right: 12 }}>
            <TouchableOpacity
              onPress={handleUnlike}
              disabled={isUnliking}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "rgba(255, 110, 78, 0.3)",
                opacity: isUnliking ? 0.6 : 1,
              }}
            >
              {isUnliking ? (
                <ActivityIndicator size="small" color="#FF6E4E" />
              ) : (
                <Ionicons
                  name="heart"
                  size={dimensions.heartIconSize}
                  color="#FF6E4E"
                />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Enhanced Content Section */}
        <View style={{ padding: dimensions.padding }}>
          {/* Title */}
          <Text
            style={{
              fontSize: dimensions.titleSize,
              fontWeight: "700",
              color: "#010035",
              marginBottom: 8,
              lineHeight: dimensions.titleSize * 1.3,
            }}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {/* Description */}
          <Text
            style={{
              fontSize: dimensions.descriptionSize,
              color: "#707070",
              marginBottom: 12,
              lineHeight: dimensions.descriptionSize * 1.4,
            }}
            numberOfLines={3}
          >
            {item.description}
          </Text>

          {/* Liked Date */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Ionicons name="heart" size={12} color="#FF6E4E" />
            <Text
              style={{
                fontSize: 11,
                color: "#707070",
                marginLeft: 4,
                fontWeight: "500",
              }}
            >
              {t.likedOn} {formatLikedDate(item.likedAt)}
            </Text>
          </View>

          {/* Enhanced Price */}
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: dimensions.priceSize,
                fontWeight: "800",
                color: "#FF6E4E",
                letterSpacing: -0.5,
              }}
            >
              {formatPrice(item.price)}
            </Text>
          </View>

          {/* Enhanced Owner Section */}
          <TouchableOpacity
            onPress={handleOwnerPress}
            activeOpacity={0.7}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 16,
              borderTopWidth: 1,
              borderTopColor: "#F3F4F6",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
            >
              {item.owner.profileImage ? (
                <Image
                  source={{ uri: item.owner.profileImage }}
                  style={{
                    width: dimensions.profileImageSize,
                    height: dimensions.profileImageSize,
                    borderRadius: dimensions.profileImageSize / 2,
                    backgroundColor: "#F3F4F6",
                    marginRight: 12,
                  }}
                  contentFit="cover"
                  placeholder={{ blurhash: defaultBlurhash }}
                  transition={300}
                  cachePolicy="memory-disk"
                />
              ) : (
                <View
                  style={{
                    width: dimensions.profileImageSize,
                    height: dimensions.profileImageSize,
                    borderRadius: dimensions.profileImageSize / 2,
                    backgroundColor: "#E5E7EB",
                    marginRight: 12,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="person"
                    size={dimensions.profileIconSize}
                    color="#707070"
                  />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: "#010035",
                    marginBottom: 2,
                  }}
                  numberOfLines={1}
                >
                  {item.owner.fullName}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: "#707070",
                    fontWeight: "500",
                  }}
                  numberOfLines={1}
                >
                  {City}
                </Text>
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={dimensions.chevronIconSize}
              color="#707070"
            />
          </TouchableOpacity>
        </View>

        {/* Enhanced Bottom Action Button */}
        <TouchableOpacity
          onPress={handleProductPress}
          activeOpacity={0.8}
          style={{
            backgroundColor: "#FF6E4E",
            marginHorizontal: dimensions.padding,
            marginBottom: dimensions.padding,
            paddingVertical: 14,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              textAlign: "center",
              fontWeight: "700",
              fontSize: 16,
              letterSpacing: 0.5,
            }}
          >
            {t.viewDetails}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

export default LikeCard;
