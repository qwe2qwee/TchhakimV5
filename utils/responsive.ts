// 🗂️ 3. utils/responsive.ts
import { Dimensions, PixelRatio, Platform } from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export const scale = (size: number) => (screenWidth / 375) * size;
export const verticalScale = (size: number) => (screenHeight / 812) * size;
export const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const fontScale = PixelRatio.getFontScale();

export const responsiveFontSize = (size: number) => {
  const newSize = moderateScale(size);
  if (Platform.OS === "ios") {
    return Math.max(newSize / fontScale, 12);
  }
  return Math.max(newSize, 12);
};

export const isSmallDevice = screenWidth < 350;
export const isMediumDevice = screenWidth >= 350 && screenWidth < 400;
export const isLarge = screenWidth >= 400;

// ___________________________________________
