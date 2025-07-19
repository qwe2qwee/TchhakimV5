import { Dimensions } from "react-native";

// 🔧 تحسين: حسابات الشاشة خارج المكون لتجنب إعادة الحساب
const { width: screenWidth, height } = Dimensions.get("window");
const isSmallScreen = height < 650 || screenWidth < 360;
const isMediumScreen = !isSmallScreen && height < 800;
const isLargeScreen = height >= 800;

// 🔧 تحسين: Dynamic styles مرة واحدة خارج المكون
export const getDynamicStyles = () => ({
  cardPadding: isSmallScreen ? 8 : 16,
  cardMargin: isSmallScreen ? 12 : 13,
  contentPadding: isSmallScreen ? 10 : 12,
  imagePadding: isSmallScreen ? 8 : 12,
  bottomPadding: isSmallScreen ? 12 : 16,
  titleSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
  descriptionSize: isSmallScreen ? 14 : 16,
  imageHeight: isSmallScreen ? 100 : isMediumScreen ? 130 : 160,
  buttonPadding: isSmallScreen ? 6 : 8,
  buttonMinWidth: isSmallScreen ? 40 : 70,
  elementSpacing: isSmallScreen ? 4 : 4,
  sectionSpacing: isSmallScreen ? 12 : 16,
  statsPadding: isSmallScreen ? 2 : isMediumScreen ? 5 : 7,
  statsPaddingP: isSmallScreen ? 2 : isMediumScreen ? 5 : 7,

  badgePadding: isSmallScreen ? 4 : 8,
});

export const formatNumberShort = (num: number): string => {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  } else if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
};
