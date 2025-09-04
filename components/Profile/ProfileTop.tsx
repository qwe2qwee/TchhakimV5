import { translationsProfile } from "@/constants/langs/ProfileLang";
import { useAuthData } from "@/hooks/useAuth";
import { useProfileImage } from "@/hooks/useProfileImage"; // استيراد Hook الجديد
import { getTotalViewsByUser } from "@/lib/supabaseAPIS/Products";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, Text, View } from "react-native";
import { formatViews, icons } from "../../constants";
import CardName from "./CardName";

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

const ProfileTop = () => {
  const { lang, user } = useAuthData();

  const isGuest = !user || user.isGuest;
  const sizes = getDynamicSizes();

  const [views, setViews] = useState<number | null>(null);
  const [isLoadingViews, setIsLoadingViews] = useState(true);

  // استخدام Hook الجديد لإدارة الصورة
  const { imageSource, imageLoading, imageError, onLoad, onError, onStart } =
    useProfileImage({
      profileImageUrl: user?.profile?.profile_image,
      fallbackIcon: icons.profileIn,
      prefetchConfig: {
        cachePolicy: "memory-disk",
        priority: "high",
      },
    });

  // Fetch views effect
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

  // Safe translation with fallback
  const t = translationsProfile[lang] || translationsProfile.en;

  // Generate a simple blurhash for profile images
  const profileBlurhash = "L6PZfSi_.AyE_3t7t7R**0o#DgR4";

  return (
    <View
      className="items-center flex-row-reverse justify-between "
      style={{
        paddingHorizontal: sizes.containerPadding,
        paddingVertical: sizes.containerPadding / 2,
      }}
    >
      <View className="flex-row-reverse">
        <View className="relative">
          <Image
            source={imageSource}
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
            onError={onError}
            onLoad={onLoad}
            onLoadStart={onStart}
          />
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
              fontFamily: "IBMPlexSansArabicSemiBold",
            }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {user?.name || t.guestUser}
          </Text>
        </View>
      </View>

      <View
        className="justify-center items-center"
        style={{
          paddingVertical: sizes.containerPadding / 2,
          minWidth: Math.max(100, screenWidth * 0.3), // Improved minimum width
        }}
      >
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
        <CardName title={t.views} icon={icons.pfire} />
      </View>
    </View>
  );
};

export default ProfileTop;
