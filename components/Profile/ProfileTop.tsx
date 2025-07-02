import { getTotalViewsByUser } from "@/lib/supabaseAPIS/Products";
import { useAuthStore } from "@/stores/useAuthStore";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, Text, View } from "react-native";
import { formatViews, icons } from "../../constants";
import CardName from "./CardName";
import { ImageSkeleton } from "./ImageSkeleton";

// Get screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Calculate dynamic sizes based on screen width
const getDynamicSizes = () => {
  const isSmallScreen = screenWidth < 350;
  const isMediumScreen = screenWidth >= 350 && screenWidth < 400;
  const isLargeScreen = screenWidth >= 400;

  return {
    // Profile image size
    imageSize: isSmallScreen ? 40 : isMediumScreen ? 48 : 56,

    // Margins and paddings
    imageMargin: isSmallScreen ? 8 : isMediumScreen ? 12 : 16,
    containerPadding: isSmallScreen ? 8 : isMediumScreen ? 12 : 16,

    // Text sizes
    nameTextSize: isSmallScreen ? 14 : isMediumScreen ? 16 : 18,
    viewsTextSize: isSmallScreen ? 18 : isMediumScreen ? 22 : 26,

    // Indicator sizes
    activityIndicatorSize: isSmallScreen
      ? ("small" as const)
      : ("small" as const),
    errorTextSize: isSmallScreen ? 10 : 12,
  };
};

// Translations for labels
const translations = {
  en: {
    views: "Views",
    loading: "Loading...",
  },
  ar: {
    views: "مشاهدات",
    loading: "جاري التحميل...",
  },
  fr: {
    views: "Vues",
    loading: "Chargement...",
  },
};

const ProfileTop = () => {
  const user = useAuthStore((state) => state.user);
  const lang = useAuthStore((state) => state.lang);

  const isGuest = !user || user.isGuest;
  const sizes = getDynamicSizes();

  const [views, setViews] = useState<number | null>(null);
  const [isLoadingViews, setIsLoadingViews] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Prefetch the image when component mounts
  useEffect(() => {
    const profileImageUrl = user?.profile?.profile_image;
    if (profileImageUrl && profileImageUrl.trim() !== "") {
      // Prefetch the image to cache it
      Image.prefetch([profileImageUrl], {
        cachePolicy: "memory-disk",
      }).catch(() => {
        console.log("Failed to prefetch profile image");
        setImageError(true);
      });
    }
  }, [user?.profile?.profile_image]);

  useEffect(() => {
    const fetchViews = async () => {
      try {
        setIsLoadingViews(true);
        const total = await getTotalViewsByUser(user?.id || "", isGuest);
        setViews(total);
      } catch (error) {
        console.error("Error fetching views:", error);
        setViews(0);
      } finally {
        setIsLoadingViews(false);
      }
    };

    fetchViews();
  }, [user?.id, isGuest]);

  const t = translations[lang];

  // Generate a simple blurhash for profile images
  const profileBlurhash = "L6PZfSi_.AyE_3t7t7R**0o#DgR4";

  // Determine the image source
  const getImageSource = () => {
    const profileImageUrl = user?.profile?.profile_image;

    // Check if we have a valid profile image URL and no error occurred
    if (!imageError && profileImageUrl && profileImageUrl.trim() !== "") {
      console.log("Using profile image:", profileImageUrl);
      return { uri: profileImageUrl };
    }

    // Use the fallback icon
    return icons.profileIn;
  };

  const handleImageError = (error: any) => {
    console.error("Image loading error:", error);
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = (event: any) => {
    setImageError(false);
    setImageLoading(false);
  };

  const handleImageLoadStart = () => {
    console.log("Image loading started");
    setImageLoading(true);
  };

  return (
    <View
      className="items-center flex-row-reverse justify-between"
      style={{
        paddingHorizontal: sizes.containerPadding,
        paddingVertical: sizes.containerPadding / 2,
      }}
    >
      <View className="flex-row-reverse">
        <View className="relative">
          <Image
            source={getImageSource()}
            style={{
              width: sizes.imageSize,
              height: sizes.imageSize,
              borderRadius: sizes.imageSize / 2,
              marginLeft: sizes.imageMargin,
              backgroundColor: "#f0f0f0",
            }}
            contentFit="cover"
            placeholder={{ blurhash: profileBlurhash }}
            transition={200}
            cachePolicy="memory-disk"
            priority="high"
            allowDownscaling={true}
            onError={handleImageError}
            onLoad={handleImageLoad}
            onLoadStart={handleImageLoadStart}
          />

          {/* Loading skeleton overlay */}
          {imageLoading && !imageError && (
            <ImageSkeleton
              size={sizes.imageSize}
              marginLeft={sizes.imageMargin}
            />
          )}

          {/* Error indicator */}
          {imageError && (
            <View
              className="absolute inset-0 bg-red-100 justify-center items-center"
              style={{
                width: sizes.imageSize,
                height: sizes.imageSize,
                borderRadius: sizes.imageSize / 2,
                marginLeft: sizes.imageMargin,
              }}
            >
              <Text
                className="text-red-500"
                style={{ fontSize: sizes.errorTextSize }}
              >
                !
              </Text>
            </View>
          )}
        </View>

        <View
          className="pt-1"
          style={{ paddingTop: sizes.containerPadding / 4 }}
        >
          <Text
            className="text-primary font-sans-arabic-semibold"
            style={{
              marginLeft: sizes.imageMargin,
              fontSize: sizes.nameTextSize,
            }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {user?.name || "Guest User"}
          </Text>
        </View>
      </View>

      <View
        className="justify-center items-center"
        style={{
          paddingVertical: sizes.containerPadding / 2,
          minWidth: screenWidth * 0.3, // Ensure minimum width for views section
        }}
      >
        <CardName
          title={t.views}
          icon={icons.pfire}
          isGuest={isGuest}
          userId={user?.id || ""}
        />

        {isLoadingViews ? (
          <View
            className="justify-center items-center"
            style={{ height: sizes.viewsTextSize + 8 }}
          >
            <ActivityIndicator
              size={sizes.activityIndicatorSize}
              color="#666"
            />
          </View>
        ) : (
          <Text
            className="font-sans-arabic-light text-black"
            style={{ fontSize: sizes.viewsTextSize }}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatViews(views || 0, lang)}
          </Text>
        )}
      </View>
    </View>
  );
};

export default ProfileTop;
