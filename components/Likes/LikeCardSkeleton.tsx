import React, { useEffect, useMemo } from "react";
import { Animated, Dimensions, View } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Cached responsive dimensions to avoid recalculation
const getDynamicSizes = (() => {
  let cachedSizes: any = null;

  return () => {
    if (cachedSizes) return cachedSizes;

    const isSmallScreen = screenHeight < 650 || screenWidth < 360;
    const isMediumScreen = !isSmallScreen && screenWidth < 800;

    cachedSizes = {
      containerPadding: isSmallScreen ? 12 : 16,
      containerMarginHorizontal: isSmallScreen ? 8 : 12,
      containerMarginVertical: isSmallScreen ? 6 : 8,
      borderRadius: isSmallScreen ? 12 : 16,

      imageWidth: isSmallScreen ? 110 : 130,
      imageHeight: isSmallScreen ? 110 : 130,
      imageRadius: isSmallScreen ? 12 : 16,

      contentSpacing: isSmallScreen ? 12 : 16,
      infoVerticalSpacing: isSmallScreen ? 8 : 12,

      productNameFontSize: isSmallScreen ? 16 : 18,
      descriptionFontSize: isSmallScreen ? 13 : 14,
      priceFontSize: isSmallScreen ? 16 : 18,

      profileImageSize: isSmallScreen ? 28 : 32,
      ownerNameFontSize: isSmallScreen ? 13 : 14,
      ownerLocationFontSize: isSmallScreen ? 11 : 12,
      likedDateFontSize: isSmallScreen ? 10 : 11,
    };

    return cachedSizes;
  };
})();

// Shared shimmer animation instance
const createShimmerAnimation = (() => {
  let sharedAnimation: Animated.CompositeAnimation | null = null;
  let sharedValue: Animated.Value | null = null;

  return () => {
    if (!sharedAnimation || !sharedValue) {
      sharedValue = new Animated.Value(0);
      sharedAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(sharedValue, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false, // Unfortunately can't use native driver for backgroundColor
          }),
          Animated.timing(sharedValue, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ])
      );
    }
    return { animation: sharedAnimation, value: sharedValue };
  };
})();

interface SkeletonProps {
  width: number | string;
  height: number;
  borderRadius?: number;
  marginBottom?: number;
  marginRight?: number;
  style?: any;
}

const SkeletonBox: React.FC<SkeletonProps> = React.memo(
  ({
    width,
    height,
    borderRadius = 6,
    marginBottom = 0,
    marginRight = 0,
    style,
  }) => {
    const { value: shimmerValue } = createShimmerAnimation();

    // Memoize interpolated colors
    const backgroundColor = useMemo(
      () =>
        shimmerValue.interpolate({
          inputRange: [0, 1],
          outputRange: ["#F3F4F6", "#E5E7EB"],
        }),
      [shimmerValue]
    );

    // Memoize style object
    const boxStyle = useMemo(
      () => [
        {
          width,
          height,
          backgroundColor,
          borderRadius,
          marginBottom,
          marginRight,
        },
        style,
      ],
      [
        width,
        height,
        backgroundColor,
        borderRadius,
        marginBottom,
        marginRight,
        style,
      ]
    );

    return <Animated.View style={boxStyle} />;
  }
);

const SimpleLikeCardSkeleton: React.FC = React.memo(() => {
  const { animation } = createShimmerAnimation();
  const sizes = useMemo(() => getDynamicSizes(), []);

  // Start animation only once
  useEffect(() => {
    animation.start();
    return () => animation.stop();
  }, [animation]);

  // Memoize static styles
  const containerStyle = useMemo(
    () => ({
      flexDirection: "row" as const,
      backgroundColor: "#fff",
      borderRadius: sizes.borderRadius,
      padding: sizes.containerPadding,
      marginHorizontal: sizes.containerMarginHorizontal,
      marginVertical: sizes.containerMarginVertical,
      borderWidth: 1,
      borderColor: "#e5e7eb",
      minHeight: 140,
    }),
    [sizes]
  );

  const contentSectionStyle = useMemo(
    () => ({
      flex: 1,
      paddingRight: sizes.contentSpacing,
      justifyContent: "space-between" as const,
    }),
    [sizes.contentSpacing]
  );

  const imageSectionStyle = useMemo(
    () => ({
      width: sizes.imageWidth,
      alignItems: "center" as const,
      justifyContent: "center" as const,
      position: "relative" as const,
    }),
    [sizes.imageWidth]
  );

  const likeButtonContainerStyle = useMemo(
    () => ({
      position: "absolute" as const,
      top: 8,
      right: 8,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      justifyContent: "center" as const,
      alignItems: "center" as const,
      borderWidth: 1,
      borderColor: "rgba(229, 231, 235, 0.8)",
    }),
    []
  );

  return (
    <View style={containerStyle}>
      {/* Content Section Skeleton */}
      <View style={contentSectionStyle}>
        {/* Top Content - Product Name and Description */}
        <View style={{ flex: 1, justifyContent: "flex-start" }}>
          {/* Product Name Skeleton */}
          <SkeletonBox
            width="85%"
            height={sizes.productNameFontSize + 4}
            marginBottom={sizes.infoVerticalSpacing}
            borderRadius={4}
          />

          {/* Description Skeleton - 2 lines */}
          <SkeletonBox
            width="95%"
            height={sizes.descriptionFontSize + 2}
            marginBottom={4}
            borderRadius={3}
          />
          <SkeletonBox
            width="70%"
            height={sizes.descriptionFontSize + 2}
            marginBottom={sizes.infoVerticalSpacing}
            borderRadius={3}
          />
        </View>

        {/* Middle Content - Price and Liked Date */}
        <View style={{ paddingVertical: 4 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: sizes.infoVerticalSpacing,
            }}
          >
            <SkeletonBox
              width={90}
              height={sizes.priceFontSize + 2}
              borderRadius={4}
            />
            <SkeletonBox
              width={60}
              height={sizes.likedDateFontSize + 2}
              borderRadius={3}
            />
          </View>
        </View>

        {/* Bottom Content - Owner Info */}
        <View style={{ justifyContent: "flex-end" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <SkeletonBox
              width={sizes.profileImageSize}
              height={sizes.profileImageSize}
              borderRadius={sizes.profileImageSize / 2}
              marginRight={10}
            />
            <View style={{ flex: 1, justifyContent: "center" }}>
              <SkeletonBox
                width="60%"
                height={sizes.ownerNameFontSize + 2}
                marginBottom={2}
                borderRadius={3}
              />
              <SkeletonBox
                width="45%"
                height={sizes.ownerLocationFontSize + 2}
                borderRadius={3}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Image Section Skeleton */}
      <View style={imageSectionStyle}>
        <View
          style={{
            position: "relative",
            borderRadius: sizes.imageRadius,
            overflow: "hidden",
          }}
        >
          <SkeletonBox
            width={sizes.imageWidth}
            height={sizes.imageHeight}
            borderRadius={sizes.imageRadius}
          />

          {/* Like Button Skeleton */}
          <View style={likeButtonContainerStyle}>
            <SkeletonBox width={20} height={20} borderRadius={10} />
          </View>
        </View>
      </View>
    </View>
  );
});

SimpleLikeCardSkeleton.displayName = "SimpleLikeCardSkeleton";

export default SimpleLikeCardSkeleton;
