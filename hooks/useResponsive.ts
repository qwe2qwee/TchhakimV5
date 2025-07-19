import { useWindowDimensions } from "react-native";

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isSmallScreen = height < 650 || width < 360;
  const isMediumScreen = !isSmallScreen && height < 800;
  const isLargeScreen = height >= 800;

  return {
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
    width,
    height,
  };
}
