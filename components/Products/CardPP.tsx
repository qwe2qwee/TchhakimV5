import { ProductList } from "@/types/product";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, View } from "react-native";
import { icons } from "../../constants";
import { ImageAt } from "../ui/ImageAt";

type CardPPProps = {
  item: ProductList;
  language?: "en" | "ar" | "fr";
};

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Calculate dynamic sizes based on screen dimensions
const getDynamicSizes = () => {
  const isSmallScreen = screenWidth < 350;
  const isMediumScreen = screenWidth >= 350 && screenWidth < 400;
  const isLargeScreen = screenWidth >= 400 && screenWidth < 500;
  const isTablet = screenWidth >= 500;

  return {
    // Container dimensions
    containerPadding: isSmallScreen
      ? 14
      : isMediumScreen
      ? 16
      : isLargeScreen
      ? 20
      : 24,
    containerMarginBottom: isSmallScreen
      ? 12
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 16
      : 20,
    containerMarginHorizontal: isSmallScreen
      ? 2
      : isMediumScreen
      ? 3
      : isLargeScreen
      ? 4
      : 6,
    borderRadius: isSmallScreen
      ? 16
      : isMediumScreen
      ? 18
      : isLargeScreen
      ? 20
      : 24,
    borderWidth: isTablet ? 1.5 : 1,

    // Info section
    infoSectionPadding: isSmallScreen
      ? 12
      : isMediumScreen
      ? 16
      : isLargeScreen
      ? 20
      : 24,
    infoSectionMinHeight: isSmallScreen
      ? 120
      : isMediumScreen
      ? 130
      : isLargeScreen
      ? 140
      : 160,

    // Typography
    productNameFontSize: isSmallScreen
      ? 15
      : isMediumScreen
      ? 17
      : isLargeScreen
      ? 19
      : 22,
    productNameLineHeight: isSmallScreen
      ? 20
      : isMediumScreen
      ? 22
      : isLargeScreen
      ? 26
      : 30,
    productNameMarginBottom: isSmallScreen
      ? 6
      : isMediumScreen
      ? 8
      : isLargeScreen
      ? 10
      : 12,

    descriptionFontSize: isSmallScreen
      ? 13
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 15
      : 17,
    descriptionLineHeight: isSmallScreen
      ? 18
      : isMediumScreen
      ? 20
      : isLargeScreen
      ? 22
      : 24,
    descriptionMarginBottom: isSmallScreen
      ? 12
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 16
      : 18,

    priceFontSize: isSmallScreen
      ? 14
      : isMediumScreen
      ? 15
      : isLargeScreen
      ? 17
      : 19,
    currencyFontSize: isSmallScreen
      ? 10
      : isMediumScreen
      ? 11
      : isLargeScreen
      ? 13
      : 14,

    // Price badge
    priceBadgePaddingHorizontal: isSmallScreen
      ? 12
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 16
      : 20,
    priceBadgePaddingVertical: isSmallScreen
      ? 8
      : isMediumScreen
      ? 9
      : isLargeScreen
      ? 10
      : 12,
    priceBadgeRadius: isSmallScreen
      ? 10
      : isMediumScreen
      ? 11
      : isLargeScreen
      ? 12
      : 14,

    // Image dimensions
    imageSize: isSmallScreen
      ? 90
      : isMediumScreen
      ? 100
      : isLargeScreen
      ? 120
      : 140,
    imageRadius: isSmallScreen
      ? 12
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 16
      : 18,
    imageContainerRadius: isSmallScreen
      ? 13
      : isMediumScreen
      ? 15
      : isLargeScreen
      ? 17
      : 19,
    imageMarginBottom: isSmallScreen
      ? 8
      : isMediumScreen
      ? 10
      : isLargeScreen
      ? 12
      : 14,

    // Views container
    viewsContainerPaddingHorizontal: isSmallScreen
      ? 8
      : isMediumScreen
      ? 10
      : isLargeScreen
      ? 12
      : 14,
    viewsContainerPaddingVertical: isSmallScreen
      ? 4
      : isMediumScreen
      ? 5
      : isLargeScreen
      ? 6
      : 7,
    viewsContainerRadius: isSmallScreen
      ? 12
      : isMediumScreen
      ? 14
      : isLargeScreen
      ? 16
      : 18,
    viewsContainerMinWidth: isSmallScreen
      ? 50
      : isMediumScreen
      ? 55
      : isLargeScreen
      ? 60
      : 70,

    // View icon
    viewIconSize: isSmallScreen
      ? 14
      : isMediumScreen
      ? 15
      : isLargeScreen
      ? 16
      : 18,
    viewIconMargin: isSmallScreen
      ? 4
      : isMediumScreen
      ? 5
      : isLargeScreen
      ? 6
      : 7,
    viewTextFontSize: isSmallScreen
      ? 11
      : isMediumScreen
      ? 12
      : isLargeScreen
      ? 13
      : 14,
  };
};

const CardPP: React.FC<CardPPProps> = ({ item, language = "en" }) => {
  const isRTL = language === "ar";
  const sizes = getDynamicSizes();

  // Format price with proper thousand separators
  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    return numPrice.toLocaleString();
  };

  // Format view count
  const formatViewCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flexDirection: isRTL ? "row-reverse" : "row",
      backgroundColor: "#ffffff",
      borderBottomEndRadius: sizes.borderRadius,
      borderBottomStartRadius: sizes.borderRadius,
      padding: sizes.containerPadding,
      marginBottom: sizes.containerMarginBottom,
      marginHorizontal: sizes.containerMarginHorizontal,
      borderWidth: sizes.borderWidth,
      borderColor: "#e5e7eb",
    },
    infoSection: {
      flex: 1,
      justifyContent: "space-between",
      paddingRight: isRTL ? 0 : sizes.infoSectionPadding,
      paddingLeft: isRTL ? sizes.infoSectionPadding : 0,
      minHeight: sizes.infoSectionMinHeight,
    },
    productName: {
      fontSize: sizes.productNameFontSize,
      fontWeight: "700",
      color: "#111827",
      marginBottom: sizes.productNameMarginBottom,
      lineHeight: sizes.productNameLineHeight,
      textAlign: isRTL ? "right" : "left",
      fontFamily: isRTL ? "System" : "System", // Replace with your font families
    },
    description: {
      fontSize: sizes.descriptionFontSize,
      color: "#6b7280",
      marginBottom: sizes.descriptionMarginBottom,
      lineHeight: sizes.descriptionLineHeight,
      fontWeight: "400",
      flex: 1,
      textAlign: isRTL ? "right" : "left",
      fontFamily: isRTL ? "System" : "System", // Replace with your font families
    },
    priceContainer: {
      alignItems: isRTL ? "flex-end" : "flex-start",
      marginTop: "auto",
    },
    priceBadge: {
      backgroundColor: "#FF5C39",
      paddingHorizontal: sizes.priceBadgePaddingHorizontal,
      paddingVertical: sizes.priceBadgePaddingVertical,
      borderRadius: sizes.priceBadgeRadius,
      borderWidth: sizes.borderWidth,
      borderColor: "#FF4820",
    },
    priceText: {
      fontSize: sizes.priceFontSize,
      fontWeight: "700",
      color: "#ffffff",
    },
    currencyText: {
      fontSize: sizes.currencyFontSize,
      fontWeight: "600",
      opacity: 0.9,
    },
    imageSection: {
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: sizes.infoSectionMinHeight,
    },
    imageContainer: {
      position: "relative",
      marginBottom: sizes.imageMarginBottom,
      borderRadius: sizes.imageContainerRadius,
      borderWidth: sizes.borderWidth,
      borderColor: "#f3f4f6",
      overflow: "hidden",
    },
    productImage: {
      width: sizes.imageSize,
      height: sizes.imageSize,
      borderRadius: sizes.imageRadius,
    },
    viewsContainer: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "center",
      backgroundColor: "#f8fafc",
      paddingHorizontal: sizes.viewsContainerPaddingHorizontal,
      paddingVertical: sizes.viewsContainerPaddingVertical,
      borderRadius: sizes.viewsContainerRadius,
      borderWidth: sizes.borderWidth,
      borderColor: "#e2e8f0",
      minWidth: sizes.viewsContainerMinWidth,
      justifyContent: "center",
    },
    viewIcon: {
      width: sizes.viewIconSize,
      height: sizes.viewIconSize,
      marginRight: isRTL ? 0 : sizes.viewIconMargin,
      marginLeft: isRTL ? sizes.viewIconMargin : 0,
      tintColor: "#64748b",
    },
    viewText: {
      fontSize: sizes.viewTextFontSize,
      color: "#64748b",
      fontWeight: "600",
    },
  });

  return (
    <View style={dynamicStyles.container}>
      {/* Product Information Section */}
      <View style={dynamicStyles.infoSection}>
        {/* Product Name */}
        <Text
          style={dynamicStyles.productName}
          numberOfLines={2}
          ellipsizeMode="tail"
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {item.title}
        </Text>

        {/* Product Description */}
        <Text
          style={dynamicStyles.description}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {item.description}
        </Text>

        {/* Price Container */}
        <View style={dynamicStyles.priceContainer}>
          <View style={dynamicStyles.priceBadge}>
            <Text style={dynamicStyles.priceText}>
              {formatPrice(item.price)}
              <Text style={dynamicStyles.currencyText}> XAF</Text>
            </Text>
          </View>
        </View>
      </View>

      {/* Image and Stats Section */}
      <View style={dynamicStyles.imageSection}>
        {/* Product Image Container */}
        <View style={dynamicStyles.imageContainer}>
          <ImageAt
            source={item.images?.[0]}
            style={dynamicStyles.productImage}
            contentFit="cover"
          />
        </View>

        {/* View Count */}
        <View style={dynamicStyles.viewsContainer}>
          <Image
            source={icons.anE}
            style={dynamicStyles.viewIcon}
            resizeMode="contain"
          />
          <Text style={dynamicStyles.viewText}>
            {formatViewCount(item.views_count ?? 0)}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default CardPP;
