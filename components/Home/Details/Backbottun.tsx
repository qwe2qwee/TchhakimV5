import { icons, THEME } from "@/constants";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { router } from "expo-router";
import React, { useCallback } from "react";
import {
  Image,
  ImageStyle,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface BackButtonProps {
  containerStyle?: ViewStyle | string;
  iconStyle?: ImageStyle | string;
  onBack?: () => void;
  tintColor?: string;
  justB?: boolean;
  variant?: "default" | "primary" | "ghost" | "outline";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  go?: "l" | "r";
}

interface SizeConfig {
  container: {
    width: number;
    height: number;
  };
  icon: {
    width: number;
    height: number;
  };
}

const BackButton: React.FC<BackButtonProps> = ({
  containerStyle,
  iconStyle,
  onBack,
  tintColor,
  variant = "default",
  size = "medium",
  disabled = false,
  accessibilityLabel = "Go back",
  justB = false,
  go = "l",
  testID = "back-button",
}) => {
  const { replace } = useSafeNavigate();

  const sizeConfigs: Record<string, SizeConfig> = {
    small: {
      container: { width: 36, height: 36 },
      icon: { width: 16, height: 16 },
    },
    medium: {
      container: { width: 44, height: 44 },
      icon: { width: 20, height: 20 },
    },
    large: {
      container: { width: 52, height: 52 },
      icon: { width: 24, height: 24 },
    },
  };

  const currentSize = sizeConfigs[size];

  // Get variant styles
  const getVariantStyles = () => {
    const baseStyle = {
      backgroundColor: "#FFFFFF",
      borderColor: "#E5E5E5",
      iconColor: tintColor || "#000000",
    };

    switch (variant) {
      case "primary":
        return {
          backgroundColor: "#FF6E4E",
          borderColor: "#FF6E4E",
          iconColor: "#FFFFFF",
        };
      case "ghost":
        return {
          backgroundColor: "transparent",
          borderColor: "transparent",
          iconColor: tintColor || "#FF6E4E",
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          borderColor: "#FF6E4E",
          iconColor: tintColor || "#FF6E4E",
        };
      default:
        return baseStyle;
    }
  };

  const variantStyles = getVariantStyles();

  const handleBackPress = useCallback(() => {
    if (disabled) return;

    if (onBack) {
      onBack();
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        replace("/(tabs)");
      }
    }
  }, [onBack, disabled]);

  if (justB) {
    <TouchableOpacity
      onPress={handleBackPress}
      disabled={disabled}
      style={[
        styles.touchableArea,
        currentSize.container,
        {
          backgroundColor: disabled ? "#F5F5F5" : variantStyles.backgroundColor,
          borderColor: disabled ? "#E0E0E0" : variantStyles.borderColor,
        },
        variant === "ghost" ? styles.ghostButton : styles.solidButton,
        disabled && styles.disabledButton,
      ]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Navigates to the previous screen"
      testID={testID}
    >
      <Image
        source={go === "l" ? icons.leftArrow : icons.backArrow}
        style={[
          styles.icon,
          currentSize.icon,
          {
            tintColor: disabled ? "#CCCCCC" : variantStyles.iconColor,
          },
          typeof iconStyle === "string" ? {} : iconStyle,
        ]}
        className={typeof iconStyle === "string" ? iconStyle : ""}
        resizeMode="contain"
      />
    </TouchableOpacity>;
  }

  return (
    <View
      style={[
        styles.container,
        typeof containerStyle === "string" ? {} : containerStyle,
      ]}
      className={typeof containerStyle === "string" ? containerStyle : ""}
    >
      <TouchableOpacity
        onPress={handleBackPress}
        disabled={disabled}
        style={[
          styles.touchableArea,
          currentSize.container,
          {
            backgroundColor: disabled
              ? "#F5F5F5"
              : variantStyles.backgroundColor,
            borderColor: disabled ? "#E0E0E0" : variantStyles.borderColor,
          },
          variant === "ghost" ? styles.ghostButton : styles.solidButton,
          disabled && styles.disabledButton,
        ]}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Navigates to the previous screen"
        testID={testID}
      >
        <Image
          source={go === "l" ? icons.leftArrow : icons.backArrow}
          style={[
            styles.icon,
            currentSize.icon,
            {
              tintColor: disabled ? "#CCCCCC" : variantStyles.iconColor,
            },
            typeof iconStyle === "string" ? {} : iconStyle,
          ]}
          className={typeof iconStyle === "string" ? iconStyle : ""}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: THEME.SPACING.md,
    marginBottom: 16,
    marginRight: 14,
  },
  touchableArea: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
  },
  solidButton: {
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  ghostButton: {
    shadowOpacity: 0,
    elevation: 0,
  },
  icon: {
    // Icon will be styled dynamically
  },
  disabledButton: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
});

export default BackButton;
