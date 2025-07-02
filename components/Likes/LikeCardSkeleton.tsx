import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, View } from "react-native";

const { width: screenWidth } = Dimensions.get("window");

// Same responsive dimensions logic as LikeCard
const getResponsiveDimensions = () => {
  const isSmallScreen = screenWidth < 350;
  const isMediumScreen = screenWidth >= 350 && screenWidth < 400;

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

    // Profile image
    profileImageSize: isSmallScreen ? 32 : isMediumScreen ? 36 : 40,
  };
};

interface SkeletonProps {
  width: number;
  height: number;
  borderRadius?: number;
  marginBottom?: number;
  marginRight?: number;
}

const SkeletonBox: React.FC<SkeletonProps> = ({
  width,
  height,
  borderRadius = 8,
  marginBottom = 0,
  marginRight = 0,
}) => {
  const shimmerValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(shimmerValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );

    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, [shimmerValue]);

  const backgroundColor = shimmerValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["#E5E7EB", "#F3F4F6"],
  });

  return (
    <Animated.View
      style={{
        width,
        height,
        backgroundColor,
        borderRadius,
        marginBottom,
        marginRight,
      }}
    />
  );
};

const LikeCardSkeleton: React.FC = () => {
  const dimensions = getResponsiveDimensions();

  return (
    <View
      style={{
        width: dimensions.cardWidth,
        marginHorizontal: dimensions.cardMargin / 2,
        marginVertical: 8,
      }}
    >
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          overflow: "hidden",
        }}
      >
        {/* Image Section Skeleton */}
        <View style={{ position: "relative" }}>
          <SkeletonBox
            width={dimensions.cardWidth}
            height={dimensions.imageHeight}
            borderRadius={0}
          />

          {/* Status Badges Skeleton */}
          <View
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              flexDirection: "row",
            }}
          >
            <SkeletonBox
              width={60}
              height={20}
              borderRadius={12}
              marginRight={6}
            />
            <SkeletonBox width={45} height={20} borderRadius={12} />
          </View>

          {/* Like Button Skeleton */}
          <View style={{ position: "absolute", top: 12, right: 12 }}>
            <SkeletonBox width={40} height={40} borderRadius={20} />
          </View>

          {/* Image Indicators Skeleton */}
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
                backgroundColor: "rgba(0, 0, 0, 0.3)",
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              {[1, 2, 3].map((_, index) => (
                <View
                  key={index}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    marginHorizontal: 3,
                    backgroundColor: "rgba(255, 255, 255, 0.5)",
                  }}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Content Section Skeleton */}
        <View style={{ padding: dimensions.padding }}>
          {/* Title Skeleton */}
          <SkeletonBox
            width={dimensions.cardWidth * 0.8}
            height={dimensions.titleSize * 1.3}
            marginBottom={4}
          />
          <SkeletonBox
            width={dimensions.cardWidth * 0.6}
            height={dimensions.titleSize * 1.3}
            marginBottom={8}
          />

          {/* Description Skeleton */}
          <SkeletonBox
            width={dimensions.cardWidth * 0.9}
            height={dimensions.descriptionSize * 1.4}
            marginBottom={4}
          />
          <SkeletonBox
            width={dimensions.cardWidth * 0.7}
            height={dimensions.descriptionSize * 1.4}
            marginBottom={4}
          />
          <SkeletonBox
            width={dimensions.cardWidth * 0.5}
            height={dimensions.descriptionSize * 1.4}
            marginBottom={12}
          />

          {/* Liked Date Skeleton */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <SkeletonBox
              width={12}
              height={12}
              borderRadius={6}
              marginRight={4}
            />
            <SkeletonBox width={100} height={11} />
          </View>

          {/* Price Skeleton */}
          <View style={{ marginBottom: 16 }}>
            <SkeletonBox width={120} height={dimensions.priceSize} />
          </View>

          {/* Owner Section Skeleton */}
          <View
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
              <SkeletonBox
                width={dimensions.profileImageSize}
                height={dimensions.profileImageSize}
                borderRadius={dimensions.profileImageSize / 2}
                marginRight={12}
              />
              <View style={{ flex: 1 }}>
                <SkeletonBox width={120} height={14} marginBottom={2} />
                <SkeletonBox width={80} height={12} />
              </View>
            </View>
            <SkeletonBox width={16} height={16} />
          </View>
        </View>

        {/* Bottom Action Button Skeleton */}
        <View
          style={{
            marginHorizontal: dimensions.padding,
            marginBottom: dimensions.padding,
          }}
        >
          <SkeletonBox
            width={dimensions.cardWidth - dimensions.padding * 2}
            height={42}
            borderRadius={12}
          />
        </View>
      </View>
    </View>
  );
};

export default LikeCardSkeleton;
