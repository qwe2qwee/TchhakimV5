// components/EmptyState.tsx
import { icons, useResponsive } from "@/constants";
import { styles } from "@/constants/styles/categoriesStyles";
import { language } from "@/types/category";
import React, { useMemo } from "react";
import { Dimensions, Image, Text, View } from "react-native";

interface EmptyStateProps {
  language?: language;
  t: any;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const EmptyState: React.FC<EmptyStateProps> = React.memo(({ language, t }) => {
  const responsive = useResponsive();

  // Memoize dynamic styles to prevent re-calculation on every render
  const dynamicStyles = useMemo(() => {
    // Responsive scaling based on screen size
    const isSmallScreen = screenWidth < 375;
    const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
    const isLargeScreen = screenWidth >= 414;

    // Scale factors for different screen sizes
    const getScaleFactor = () => {
      if (isSmallScreen) return 0.8;
      if (isMediumScreen) return 0.9;
      return 1.0;
    };

    const scaleFactor = getScaleFactor();

    // Responsive dimensions
    const containerPadding = Math.max(responsive.width(4), 16) * scaleFactor;
    const iconContainerSize = Math.min(responsive.width(18), 80) * scaleFactor;
    const iconSize = Math.min(responsive.width(9), 40) * scaleFactor;

    // Ensure minimum sizes for readability
    const minIconContainerSize = 60;
    const minIconSize = 30;

    return {
      container: {
        paddingHorizontal: containerPadding,
        paddingVertical: responsive.height(2),
        minHeight: screenHeight * 0.3,
        ...styles.emptyContainer,
      },
      iconContainer: {
        width: Math.max(iconContainerSize, minIconContainerSize),
        height: Math.max(iconContainerSize, minIconContainerSize),
        borderRadius: Math.max(iconContainerSize, minIconContainerSize) / 2,
        ...styles.emptyIconContainer,
      },
      icon: {
        width: Math.max(iconSize, minIconSize),
        height: Math.max(iconSize, minIconSize),
        ...styles.emptyIcon,
      },
      title: {
        ...styles.emptyTitle,
        fontSize: Math.max(responsive.width(4), 16) * scaleFactor,
        lineHeight: Math.max(responsive.width(5), 20) * scaleFactor,
        marginTop: responsive.height(2),
        textAlign: "center" as const,
      },
      message: {
        ...styles.emptyMessage,
        fontSize: Math.max(responsive.width(3.5), 14) * scaleFactor,
        lineHeight: Math.max(responsive.width(4.5), 18) * scaleFactor,
        marginTop: responsive.height(1),
        textAlign: "center" as const,
        paddingHorizontal: responsive.width(2),
      },
    };
  }, [responsive, screenWidth, screenHeight]);

  return (
    <View style={dynamicStyles.container}>
      <View style={styles.emptyContent}>
        <View style={dynamicStyles.iconContainer}>
          <Image
            source={icons.search}
            style={dynamicStyles.icon}
            resizeMode="contain"
            fadeDuration={0}
          />
        </View>
        <Text
          style={dynamicStyles.title}
          numberOfLines={2}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          {t.noProducts}
        </Text>
        <Text
          style={dynamicStyles.message}
          numberOfLines={3}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.8}
        >
          {t.tryAnother}
        </Text>
      </View>
    </View>
  );
});

// Add display name for debugging
EmptyState.displayName = "EmptyState";

export default EmptyState;
