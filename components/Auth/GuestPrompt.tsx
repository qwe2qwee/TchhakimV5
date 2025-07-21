import { translationGust } from "@/constants/langs/AuthLang";
import {
  FontScalingConfig,
  ResponsiveDimensions,
  ThemeColors,
} from "@/types/authTypes";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo } from "react";
import {
  FlexAlignType,
  PixelRatio,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Types
interface GuestPromptProps {
  messageKey?: keyof (typeof translationGust)["en"];
  icon?: keyof typeof Ionicons.glyphMap;
  lang?: string;
  onPressOverride?: () => void;
  theme?: ThemeColors;
}

// Theme configurations
const lightTheme: ThemeColors = {
  background: "#FFFFFF",
  surface: "#F7F7F7",
  primary: "#FF6E4E",
  onPrimary: "#FFFFFF",
  text: "#222222",
  textSecondary: "#717171",
};

const darkTheme: ThemeColors = {
  background: "#000000",
  surface: "#1C1C1C",
  primary: "#FF6E4E",
  onPrimary: "#FFFFFF",
  text: "#FFFFFF",
  textSecondary: "#CCCCCC",
};

// Utility functions
const getResponsiveDimensions = (screenWidth: number): ResponsiveDimensions => {
  const densityFactor = PixelRatio.get();
  const fontScale = PixelRatio.getFontScale();

  // تحديد فئة الشاشة
  const screenCategory =
    screenWidth < 360 ? "small" : screenWidth < 768 ? "medium" : "large";

  // قيم أساسية حسب فئة الشاشة
  const baseValues = {
    small: { padding: 16, iconSize: 24, titleSize: 20, subtitleSize: 14 },
    medium: { padding: 24, iconSize: 32, titleSize: 24, subtitleSize: 15 },
    large: { padding: 32, iconSize: 40, titleSize: 28, subtitleSize: 16 },
  };

  const base = baseValues[screenCategory];

  return {
    horizontalPadding: base.padding * (densityFactor < 2 ? 1 : 1.2),
    verticalPadding: base.padding * 1.2,
    iconContainerSize: base.iconSize * 2.5,
    iconSize: base.iconSize,
    titleFontSize: Math.max(base.titleSize / fontScale, 16),
    titleLineHeight: base.titleSize * 1.3,
    subtitleFontSize: Math.max(base.subtitleSize / fontScale, 12),
    subtitleLineHeight: base.subtitleSize * 1.4,
    buttonHeight: screenCategory === "small" ? 44 : 48,
    buttonWidth: screenCategory === "small" ? 140 : 160,
    buttonFontSize: Math.max(base.subtitleSize / fontScale, 14),
    contentMaxWidth: screenCategory === "large" ? 400 : screenWidth * 0.9,
    sectionSpacing: base.padding * 1.5,
    titleSpacing: 8,
    iconSpacing: base.padding,
  };
};

const getFontConfig = (
  locale: string,
  screenWidth: number
): FontScalingConfig => {
  const isArabic = locale === "ar";

  return {
    shouldAdjustFontSize: screenWidth < 320,
    minimumFontScale: isArabic ? 0.85 : 0.8, // نص عربي يحتاج مساحة أكبر
    allowFontScaling: screenWidth >= 320,
  };
};

const getFlexAlignment = (isRTL: boolean): FlexAlignType =>
  isRTL ? "flex-end" : "flex-start";

const getAccessibilityProps = (strings: any) => ({
  accessible: true,
  accessibilityLabel: strings.signIn,
  accessibilityRole: "button" as const,
  accessibilityHint: strings.signInHint || "Tap to sign in",
  accessibilityState: { disabled: false },
});

// Static styles that never change - better performance on Android
const createStaticStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      backgroundColor: colors.background,
    },
    iconContainer: {
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    button: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      color: colors.onPrimary,
      fontFamily: "sans-arabic-semibold",
    },
    title: {
      color: colors.text,
      fontFamily: "sans-arabic-semibold",
    },
    subtitle: {
      color: colors.textSecondary,
      fontFamily: "sans-arabic-regular",
    },
  });

export const GuestPrompt = React.memo(
  ({
    messageKey = "defaultTitle",
    icon = "lock-closed-outline",
    lang = "en",
    onPressOverride,
    theme,
  }: GuestPromptProps) => {
    const { push } = useSafeNavigate();

    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const colorScheme = useColorScheme();

    // Determine theme colors
    const themeColors = useMemo(() => {
      if (theme) return theme;
      return colorScheme === "dark" ? lightTheme : lightTheme;
    }, [theme, colorScheme]);

    // Static styles with theme
    const staticStyles = useMemo(
      () => createStaticStyles(themeColors),
      [themeColors]
    );

    // Memoize locale and RTL detection to avoid recalculation
    const { locale, isRTL } = useMemo(() => {
      const code = lang.split("-")[0];
      const detectedLocale = Object.keys(translationGust).includes(code)
        ? (code as keyof typeof translationGust)
        : "en";
      return {
        locale: detectedLocale,
        isRTL: detectedLocale === "ar",
      };
    }, [lang]);

    // Memoize strings to avoid object recreation
    const strings = useMemo(() => translationGust[locale], [locale]);

    // Safe translation getter with error handling
    const safeGetTranslation = useCallback(
      (key: string, fallback: string): string => {
        try {
          return strings[key as keyof typeof strings] || fallback;
        } catch (error) {
          console.warn(`Translation key "${key}" not found, using fallback`);
          return fallback;
        }
      },
      [strings]
    );

    // Safe title and subtitle with fallbacks
    const title = useMemo(
      () => safeGetTranslation(messageKey, "Welcome"),
      [safeGetTranslation, messageKey]
    );

    const subtitle = useMemo(
      () => safeGetTranslation("defaultSubtitle", "Please sign in to continue"),
      [safeGetTranslation]
    );

    // Font scaling configuration
    const fontScalingConfig: FontScalingConfig = useMemo(
      () => getFontConfig(locale, screenWidth),
      [locale, screenWidth]
    );

    // Responsive dimensions based on screen size
    const responsiveDimensions: ResponsiveDimensions = useMemo(
      () => getResponsiveDimensions(screenWidth),
      [screenWidth]
    );

    // Memoize navigation handler to prevent recreation on every render
    const handleSignInPress = useCallback(() => {
      push({
        pathname: "/(auth)",
        params: { page: "sign-in" },
      });
    }, [push]);

    // Memoize the final press handler
    const handlePress = useCallback(() => {
      if (onPressOverride) {
        onPressOverride();
      } else {
        handleSignInPress();
      }
    }, [onPressOverride, handleSignInPress]);

    // Layout values
    const justifyContentValue: "flex-start" | "center" =
      screenHeight < 600 ? "flex-start" : "center";

    const alignItemsValue: "flex-start" | "flex-end" = isRTL
      ? "flex-end"
      : "flex-start";

    const textAlignValue: "left" | "right" = isRTL ? "right" : "left";

    // Dynamic styles that depend on props/state
    const dynamicStyles = useMemo(
      () => ({
        container: {
          flexGrow: 1,
          alignItems: alignItemsValue,
          paddingHorizontal: responsiveDimensions.horizontalPadding,
          paddingTop: responsiveDimensions.verticalPadding,
          paddingBottom: responsiveDimensions.verticalPadding,
          justifyContent: justifyContentValue,
        },
        contentWrapper: {
          marginBottom: responsiveDimensions.sectionSpacing,
          maxWidth: responsiveDimensions.contentMaxWidth,
        },
        iconContainer: {
          ...staticStyles.iconContainer,
          width: responsiveDimensions.iconContainerSize,
          height: responsiveDimensions.iconContainerSize,
          borderRadius: responsiveDimensions.iconContainerSize / 2,
          marginBottom: responsiveDimensions.iconSpacing,
        },
        title: {
          ...staticStyles.title,
          textAlign: textAlignValue,
          fontSize: responsiveDimensions.titleFontSize,
          lineHeight: responsiveDimensions.titleLineHeight,
          marginBottom: responsiveDimensions.titleSpacing,
          maxWidth: responsiveDimensions.contentMaxWidth,
        },
        subtitle: {
          ...staticStyles.subtitle,
          textAlign: textAlignValue,
          fontSize: responsiveDimensions.subtitleFontSize,
          lineHeight: responsiveDimensions.subtitleLineHeight,
          maxWidth: responsiveDimensions.contentMaxWidth,
        },
        button: {
          ...staticStyles.button,
          height: responsiveDimensions.buttonHeight,
          alignSelf: alignItemsValue,
          width: responsiveDimensions.buttonWidth,
          marginTop: responsiveDimensions.sectionSpacing,
        },
        buttonText: {
          ...staticStyles.buttonText,
          fontSize: responsiveDimensions.buttonFontSize,
        },
      }),
      [
        isRTL,
        responsiveDimensions,
        screenHeight,
        alignItemsValue,
        justifyContentValue,
        textAlignValue,
        staticStyles,
      ]
    );

    // ScrollView props for better performance
    const scrollViewProps = useMemo(
      () => ({
        style: staticStyles.scrollView,
        contentContainerStyle: dynamicStyles.container,
        bounces: false,
        showsVerticalScrollIndicator: false,
        removeClippedSubviews: true,
        keyboardShouldPersistTaps: "handled" as const,
        initialNumToRender: 1,
        maxToRenderPerBatch: 1,
        updateCellsBatchingPeriod: 50,
        windowSize: 2,
      }),
      [staticStyles.scrollView, dynamicStyles.container]
    );

    // Accessibility props
    const accessibilityProps = useMemo(
      () => getAccessibilityProps(strings),
      [strings]
    );

    return (
      <SafeAreaView style={staticStyles.safeArea}>
        <ScrollView {...scrollViewProps}>
          {/* Content Container */}
          <View
            style={dynamicStyles.contentWrapper}
            className={`justify-center ${isRTL ? "items-end" : "items-start"}`}
          >
            {/* Icon Container */}
            <View style={dynamicStyles.iconContainer}>
              <Ionicons
                name={icon}
                size={responsiveDimensions.iconSize}
                color={themeColors.text}
              />
            </View>

            {/* Title */}
            <Text
              style={dynamicStyles.title}
              numberOfLines={2}
              adjustsFontSizeToFit={fontScalingConfig.shouldAdjustFontSize}
              minimumFontScale={fontScalingConfig.minimumFontScale}
              allowFontScaling={fontScalingConfig.allowFontScaling}
            >
              {title}
            </Text>

            {/* Subtitle */}
            <Text
              style={dynamicStyles.subtitle}
              numberOfLines={3}
              adjustsFontSizeToFit={fontScalingConfig.shouldAdjustFontSize}
              minimumFontScale={fontScalingConfig.minimumFontScale}
              allowFontScaling={fontScalingConfig.allowFontScaling}
            >
              {subtitle}
            </Text>
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            style={dynamicStyles.button}
            onPress={handlePress}
            activeOpacity={0.8}
            testID="sign-in-button"
            {...accessibilityProps}
          >
            <Text style={dynamicStyles.buttonText}>
              {safeGetTranslation("signIn", "Sign In")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }
);

// Display name for debugging
GuestPrompt.displayName = "GuestPrompt";

// Export types for external use
export type {
  FontScalingConfig,
  GuestPromptProps,
  ResponsiveDimensions,
  ThemeColors,
};
