import { icons } from "@/constants";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import BackButton from "../Home/Details/Backbottun";

interface NavTopProps {
  title: string;
  containerS?: string;
  logo?: boolean;
  language?: "en" | "ar" | "fr";
  showShadow?: boolean;
  backgroundColor?: string;
  onBackPress?: () => void; // Custom back handler
  rightComponent?: React.ReactNode; // Optional right side component
}

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Calculate dynamic sizes based on screen dimensions
const getDynamicSizes = () => {
  const isSmallScreen = screenWidth < 350;
  const isMediumScreen = screenWidth >= 350 && screenWidth < 400;
  const isLargeScreen = screenWidth >= 400;
  const isTablet = screenWidth >= 768;

  return {
    // Container dimensions
    headerHeight: isSmallScreen ? 56 : isMediumScreen ? 64 : isTablet ? 72 : 68,
    paddingHorizontal: isSmallScreen
      ? 16
      : isMediumScreen
      ? 20
      : isTablet
      ? 32
      : 24,
    paddingVertical: isSmallScreen
      ? 12
      : isMediumScreen
      ? 16
      : isTablet
      ? 20
      : 18,

    // Logo dimensions
    logoSize: isSmallScreen ? 32 : isMediumScreen ? 36 : isTablet ? 44 : 40,
    logoContainerPadding: isSmallScreen
      ? 4
      : isMediumScreen
      ? 6
      : isTablet
      ? 8
      : 7,
    logoContainerRadius: isSmallScreen
      ? 10
      : isMediumScreen
      ? 12
      : isTablet
      ? 16
      : 14,

    // Back button dimensions
    backButtonSize: isSmallScreen
      ? 40
      : isMediumScreen
      ? 44
      : isTablet
      ? 52
      : 48,
    backIconSize: isSmallScreen ? 18 : isMediumScreen ? 22 : isTablet ? 28 : 24,
    backButtonRadius: isSmallScreen
      ? 20
      : isMediumScreen
      ? 22
      : isTablet
      ? 26
      : 24,

    // Title text
    titleFontSize: isSmallScreen
      ? 17
      : isMediumScreen
      ? 19
      : isTablet
      ? 24
      : 21,
    centerPadding: isSmallScreen
      ? 12
      : isMediumScreen
      ? 20
      : isTablet
      ? 32
      : 24,

    // Hit slop for touch targets
    hitSlop: isSmallScreen ? 8 : isMediumScreen ? 12 : isTablet ? 16 : 14,

    // Border width
    borderWidth: isTablet ? 1.5 : 1,
  };
};

const NavTop: React.FC<NavTopProps> = ({
  title,
  containerS,
  logo = false,
  language = "en",
  showShadow = true,
  backgroundColor = "#ffffff",
  onBackPress,
  rightComponent,
}) => {
  const isRTL = language === "ar";
  const sizes = getDynamicSizes();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      backgroundColor: backgroundColor,
      zIndex: 1000,
    },
    containerWithBorder: {
      borderBottomWidth: sizes.borderWidth,
      borderBottomColor: "#f1f5f9",
    },
    header: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: sizes.paddingHorizontal,
      paddingVertical: sizes.paddingVertical,
      minHeight: sizes.headerHeight,
    },
    leftSection: {
      flex: 1,
      alignItems: isRTL ? "flex-end" : "flex-start",
      justifyContent: "center",
    },
    rightSection: {
      flex: 1,
      alignItems: isRTL ? "flex-start" : "flex-end",
      justifyContent: "center",
    },
    centerSection: {
      flex: 2,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: sizes.centerPadding,
    },
    logoContainer: {
      padding: sizes.logoContainerPadding,
      backgroundColor: "#fef2f2",
      borderRadius: sizes.logoContainerRadius,
      borderWidth: sizes.borderWidth,
      borderColor: "#fee2e2",
    },
    logo: {
      width: containerS ? sizes.logoSize - 4 : sizes.logoSize,
      height: containerS ? sizes.logoSize - 4 : sizes.logoSize,
      tintColor: "#FF5C39",
    },
    backButton: {
      width: sizes.backButtonSize,
      height: sizes.backButtonSize,
      borderRadius: sizes.backButtonRadius,
      backgroundColor: "#f8fafc",
      justifyContent: "center",
      alignItems: "center",
      borderWidth: sizes.borderWidth,
      borderColor: "#e2e8f0",
    },
    backIcon: {
      width: sizes.backIconSize,
      height: sizes.backIconSize,
      tintColor: "#374151",
      transform: isRTL ? [{ scaleX: -1 }] : [],
    },
    title: {
      fontSize: sizes.titleFontSize,
      fontWeight: "700",
      color: "#111827",
      textAlign: "center",
      letterSpacing: 0.3,
      fontFamily: isRTL ? "System" : "System", // Replace with your font families
    },
    placeholder: {
      width: sizes.backButtonSize,
      height: sizes.backButtonSize,
    },
  });

  return (
    <View
      style={[
        dynamicStyles.container,
        showShadow && dynamicStyles.containerWithBorder,
      ]}
    >
      {/* Status Bar Spacer */}
      {Platform.OS === "ios" && (
        <View style={{ height: StatusBar.currentHeight || 0 }} />
      )}

      {/* Navigation Header */}
      <View style={dynamicStyles.header}>
        {/* Left Section - Back Button or Logo */}
        <View style={dynamicStyles.leftSection}>
          {logo ? (
            <View style={dynamicStyles.logoContainer}>
              <Image
                source={icons.logo}
                style={dynamicStyles.logo}
                resizeMode="contain"
              />
            </View>
          ) : (
            <BackButton variant="primary" />
          )}
        </View>

        {/* Center Section - Title */}
        <View style={dynamicStyles.centerSection}>
          <Text
            style={dynamicStyles.title}
            numberOfLines={1}
            ellipsizeMode="tail"
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {title}
          </Text>
        </View>

        {/* Right Section - Optional Component */}
        <View style={dynamicStyles.rightSection}>
          {rightComponent || <View style={dynamicStyles.placeholder} />}
        </View>
      </View>
    </View>
  );
};

export default NavTop;
