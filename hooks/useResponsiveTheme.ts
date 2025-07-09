import { DEVICE_SIZES, DeviceSize, ThemeType } from "@/types/search";
import { useEffect, useMemo, useState } from "react";
import { Dimensions, PixelRatio } from "react-native";

export const useDynamicDimensions = () => {
  const [dimensions, setDimensions] = useState(() => {
    const window = Dimensions.get("window");
    return { window, screen: window };
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions((prev) => {
        if (
          Math.abs(prev.window.width - window.width) > 20 ||
          Math.abs(prev.window.height - window.height) > 20
        ) {
          return { window, screen: window };
        }
        return prev;
      });
    });

    return () => subscription?.remove();
  }, []);

  const deviceInfo = useMemo(() => {
    const { width, height } = dimensions.window;
    const pixelRatio = PixelRatio.get();

    let deviceSize: DeviceSize;
    if (width < 375) deviceSize = DEVICE_SIZES.SMALL;
    else if (width < 414) deviceSize = DEVICE_SIZES.MEDIUM;
    else if (width < 430) deviceSize = DEVICE_SIZES.LARGE;
    else deviceSize = DEVICE_SIZES.XLARGE;

    return {
      width,
      height,
      deviceSize,
      pixelRatio,
      isTablet: width > 768,
      isLandscape: width > height,
      isSmallScreen: width < 375,
      isLargeScreen: width > 414,
      hasNotch: height > 800,
      aspectRatio: height / width,
    };
  }, [dimensions.window]);

  return { dimensions: dimensions.window, deviceInfo };
};

export const getDynamicTheme = (
  deviceInfo: ReturnType<typeof useDynamicDimensions>["deviceInfo"]
): ThemeType => {
  const { width, deviceSize, isSmallScreen, isLargeScreen, hasNotch } =
    deviceInfo;

  const spacingMultipliers = {
    [DEVICE_SIZES.SMALL]: 0.8,
    [DEVICE_SIZES.MEDIUM]: 1.0,
    [DEVICE_SIZES.LARGE]: 1.1,
    [DEVICE_SIZES.XLARGE]: 1.2,
  };

  const spacingMultiplier = spacingMultipliers[deviceSize];
  const baseSpacing = width * 0.04 * spacingMultiplier;
  const baseFontSize = width * 0.035;

  return {
    colors: {
      primary: "#FF6E4E",
      secondary: "#FFFFFF",
      textLight: "#707070",
      textDark: "#000000",
      textDark2: "#010035",
      bgcolor: "#FAFAFA",
      error: "#FF4444",
      success: "#4CAF50",
      warning: "#FFA726",
      border: "#E8E8E8",
      shadow: "rgba(0, 0, 0, 0.1)",
    },
    spacing: {
      xs: Math.max(baseSpacing * 0.25, 2),
      sm: Math.max(baseSpacing * 0.5, 4),
      md: Math.max(baseSpacing, 8),
      lg: Math.max(baseSpacing * 1.5, 12),
      xl: Math.max(baseSpacing * 2, 16),
      xxl: Math.max(baseSpacing * 3, 24),
    },
    fontSize: {
      xs: Math.max(baseFontSize * 0.7, 10),
      sm: Math.max(baseFontSize * 0.85, 12),
      md: Math.max(baseFontSize, 14),
      lg: Math.max(baseFontSize * 1.15, 16),
      xl: Math.max(baseFontSize * 1.3, 18),
      xxl: Math.max(baseFontSize * 1.6, 20),
      title: isSmallScreen ? 20 : 24,
    },
    borderRadius: {
      sm: 6,
      md: 8,
      lg: 12,
    },
    layout: {
      deviceSize,
      isTablet: width > 768,
      isLandscape: width > deviceInfo.height,
      isSmallScreen,
      isLargeScreen,
      hasNotch,
      headerHeight: isSmallScreen ? 60 : 70,
      inputHeight: isSmallScreen ? 44 : 50,
      buttonMinWidth: isSmallScreen ? 80 : 90,
      containerPadding: isSmallScreen ? width * 0.04 : width * 0.05,
      cardSpacing: isSmallScreen ? baseSpacing * 0.75 : baseSpacing,
      safeAreaTop: hasNotch ? 44 : 20,
      safeAreaBottom: hasNotch ? 34 : 0,
    },
    deviceInfo,
  };
};

export const useResponsiveTheme = () => {
  const { dimensions, deviceInfo } = useDynamicDimensions();
  const theme = useMemo(() => getDynamicTheme(deviceInfo), [deviceInfo]);
  return { theme, deviceInfo };
};
