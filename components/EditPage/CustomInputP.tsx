import React, { useMemo } from "react";
import {
  Dimensions,
  Image,
  Platform,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { icons } from "../../constants";

// Screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Scaling utilities
const scale = (size: number) => (screenWidth / 320) * size;
const verticalScale = (size: number) => (screenHeight / 568) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Screen category
const isSmallScreen = screenWidth < 375;
const isMediumScreen = screenWidth >= 375 && screenWidth < 414;

interface CustomInputPProps extends TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  className?: string;
  type?: "d" | "p" | "f";
  edit?: boolean;
  lang?: "ar" | "en" | "fr";
}

const CustomInputP: React.FC<CustomInputPProps> = ({
  value,
  onChangeText,
  placeholder,
  className = "",
  type,
  edit = true,
  lang = "en",
  ...rest
}) => {
  const isRTL = lang === "ar";

  const iconSource = useMemo(() => {
    switch (type) {
      case "d":
        return icons.dateIn;
      case "p":
        return icons.profileIn;
      case "f":
        return icons.phoneIn;
      default:
        return undefined;
    }
  }, [type]);

  const containerHeight = moderateScale(44);
  const iconSize = moderateScale(16);
  const fontSize = isSmallScreen
    ? moderateScale(14)
    : isMediumScreen
    ? moderateScale(15)
    : moderateScale(16);

  const horizontalPadding = moderateScale(12);
  const marginBottom = verticalScale(16);

  const containerStyle = useMemo(
    () => ({
      borderWidth: 1,
      borderColor: "#D8D6D6",
      borderRadius: containerHeight / 2,
      flexDirection: (isRTL ? "row-reverse" : "row") as "row" | "row-reverse",
      paddingHorizontal: horizontalPadding,
      marginBottom: marginBottom,
      width: "100%" as const, // صححت هنا من "100" إلى "100%"
      height: containerHeight,
      alignItems: "center" as const,
      minWidth: scale(250),
      maxWidth: screenWidth > 600 ? 400 : screenWidth,
    }),
    [isRTL, containerHeight, horizontalPadding, marginBottom]
  );

  const iconStyle = useMemo(
    () => ({
      width: iconSize,
      height: iconSize,
      marginHorizontal: moderateScale(4),
    }),
    [iconSize]
  );

  const textInputStyle = useMemo(
    () => ({
      flex: 1,
      height: containerHeight,
      fontSize,
      color: "#000",
      textAlign: isRTL ? ("right" as "right") : ("left" as "left"),
      paddingVertical: Platform.OS === "ios" ? 0 : verticalScale(2),
      minHeight: Platform.OS === "android" ? containerHeight - 8 : undefined,
    }),
    [fontSize, isRTL, containerHeight]
  );

  return (
    <View style={[containerStyle]} className={className}>
      {iconSource && (
        <Image source={iconSource} style={iconStyle} resizeMode="contain" />
      )}
      <TextInput
        style={textInputStyle}
        value={value}
        editable={edit}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999999"
        {...rest}
      />
    </View>
  );
};

export default CustomInputP;
