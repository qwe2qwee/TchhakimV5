import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import { THEME } from "../../constants";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// نفس منطق الأحجام من الكارت الأصلي
const getDynamicSizes = () => {
  const isSmallScreen = screenHeight < 650 || screenWidth < 360;
  const isMediumScreen = !isSmallScreen && screenWidth < 800;
  const isLargeScreen = screenHeight >= 800;

  return {
    containerPadding: isSmallScreen
      ? 14
      : isMediumScreen
      ? 16
      : isLargeScreen
      ? 20
      : 24,
    containerMarginHorizontal: isSmallScreen
      ? 2
      : isMediumScreen
      ? 3
      : isLargeScreen
      ? 4
      : 6,

    // User section
    profileSize: isSmallScreen ? 40 : isMediumScreen ? 45 : 50,
    userNameWidth: isSmallScreen ? 100 : isMediumScreen ? 120 : 140,
    userNameHeight: isSmallScreen ? 14 : isMediumScreen ? 15 : 17,
    metaHeight: isSmallScreen ? 10 : isMediumScreen ? 11 : 12,
    actionBtnSize: isSmallScreen ? 36 : isMediumScreen ? 40 : 44,

    // Card content
    titleHeight: isSmallScreen ? 15 : isMediumScreen ? 17 : 19,
    descHeight: isSmallScreen ? 13 : isMediumScreen ? 14 : 15,
    priceWidth: isSmallScreen ? 80 : isMediumScreen ? 90 : 100,
    priceHeight: isSmallScreen ? 28 : isMediumScreen ? 30 : 32,
    imageSize: isSmallScreen
      ? 90
      : isMediumScreen
      ? 100
      : isLargeScreen
      ? 120
      : 140,
    viewBadgeWidth: isSmallScreen ? 50 : isMediumScreen ? 55 : 60,
    viewBadgeHeight: isSmallScreen ? 20 : isMediumScreen ? 22 : 24,
  };
};

const CardProductSkeleton = () => {
  const opacity = useRef(new Animated.Value(0.4)).current;
  const sizes = getDynamicSizes();

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacity]);

  const SkeletonBox = ({ style }: { style: any }) => (
    <Animated.View style={[style, { opacity }]} />
  );

  return (
    <View
      style={[
        styles.cardContainer,
        {
          marginHorizontal: sizes.containerMarginHorizontal,
        },
      ]}
    >
      {/* UserTop Skeleton */}
      <View
        style={[
          styles.userTopContainer,
          {
            padding: sizes.containerPadding,
          },
        ]}
      >
        <View style={styles.userSection}>
          {/* Profile Image */}
          <SkeletonBox
            style={[
              styles.profileImage,
              {
                width: sizes.profileSize,
                height: sizes.profileSize,
                borderRadius: sizes.profileSize / 2,
              },
            ]}
          />

          {/* User Info */}
          <View style={styles.userInfo}>
            <SkeletonBox
              style={[
                styles.userName,
                {
                  width: sizes.userNameWidth,
                  height: sizes.userNameHeight,
                },
              ]}
            />
            <View style={styles.metaRow}>
              <SkeletonBox
                style={[
                  styles.metaItem,
                  {
                    width: 60,
                    height: sizes.metaHeight,
                  },
                ]}
              />
              <SkeletonBox
                style={[
                  styles.metaItem,
                  {
                    width: 50,
                    height: sizes.metaHeight,
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <SkeletonBox
            style={[
              styles.actionBtn,
              {
                width: sizes.actionBtnSize,
                height: sizes.actionBtnSize,
                borderRadius: sizes.actionBtnSize / 2,
              },
            ]}
          />
          <SkeletonBox
            style={[
              styles.actionBtn,
              {
                width: sizes.actionBtnSize,
                height: sizes.actionBtnSize,
                borderRadius: sizes.actionBtnSize / 2,
              },
            ]}
          />
        </View>
      </View>

      {/* CardPP Skeleton */}
      <View
        style={[
          styles.cardContent,
          {
            padding: sizes.containerPadding,
          },
        ]}
      >
        {/* Info Section */}
        <View style={styles.infoSection}>
          {/* Product Name */}
          <SkeletonBox
            style={[
              styles.titleLine,
              {
                height: sizes.titleHeight,
              },
            ]}
          />
          <SkeletonBox
            style={[
              styles.titleLine,
              {
                width: "60%",
                height: sizes.titleHeight,
              },
            ]}
          />

          {/* Description */}
          <SkeletonBox
            style={[
              styles.descLine,
              {
                height: sizes.descHeight,
              },
            ]}
          />
          <SkeletonBox
            style={[
              styles.descLine,
              {
                width: "80%",
                height: sizes.descHeight,
              },
            ]}
          />

          {/* Price Badge */}
          <View style={styles.priceContainer}>
            <SkeletonBox
              style={[
                styles.priceTag,
                {
                  width: sizes.priceWidth,
                  height: sizes.priceHeight,
                },
              ]}
            />
          </View>
        </View>

        {/* Image Section */}
        <View style={styles.imageSection}>
          <SkeletonBox
            style={[
              styles.productImage,
              {
                width: sizes.imageSize,
                height: sizes.imageSize,
              },
            ]}
          />
          <SkeletonBox
            style={[
              styles.viewBadge,
              {
                width: sizes.viewBadgeWidth,
                height: sizes.viewBadgeHeight,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#fff",
    borderBottomEndRadius: THEME.BORDER_RADIUS.sm,
    borderBottomStartRadius: THEME.BORDER_RADIUS.sm,
    borderTopEndRadius: THEME.BORDER_RADIUS.sm,
    borderTopStartRadius: THEME.BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
    overflow: "hidden",
  },

  // UserTop Skeleton Styles
  userTopContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderTopEndRadius: THEME.BORDER_RADIUS.sm,
    borderTopStartRadius: THEME.BORDER_RADIUS.sm,
    borderBottomWidth: 0,
    minHeight: 60,
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  profileImage: {
    backgroundColor: "#e5e7eb",
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
    justifyContent: "center",
  },
  userName: {
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
  },
  metaItem: {
    backgroundColor: "#f3f4f6",
    borderRadius: 3,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  // CardPP Skeleton Styles
  cardContent: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomEndRadius: THEME.BORDER_RADIUS.sm,
    borderBottomStartRadius: THEME.BORDER_RADIUS.sm,
    borderTopWidth: 0,
  },
  infoSection: {
    flex: 1,
    justifyContent: "space-between",
    paddingRight: 20,
    minHeight: 120,
  },
  titleLine: {
    width: "85%",
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    marginBottom: 4,
  },
  descLine: {
    width: "100%",
    backgroundColor: "#f3f4f6",
    borderRadius: 3,
    marginBottom: 2,
  },
  priceContainer: {
    marginTop: "auto",
    alignItems: "flex-start",
  },
  priceTag: {
    backgroundColor: "#e5e7eb",
    borderRadius: THEME.BORDER_RADIUS.sm,
  },
  imageSection: {
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 120,
  },
  productImage: {
    backgroundColor: "#e5e7eb",
    borderRadius: 16,
    marginBottom: 12,
  },
  viewBadge: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
});

export default CardProductSkeleton;
