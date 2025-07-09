import { Image } from "expo-image";
import React from "react";
import {
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

interface CardNameProps {
  icon: ImageSourcePropType | string;
  title: string;
  userId?: string;
  isGuest?: boolean;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  showBadge?: boolean;
  badgeCount?: number;
}

const CardName: React.FC<CardNameProps> = ({
  icon,
  title,
  userId,
  isGuest = false,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  style,
  textStyle,
  showBadge = false,
  badgeCount = 0,
}) => {
  const containerStyle = [
    styles.container,
    styles[`container_${variant}`],
    styles[`container_${size}`],
    disabled && styles.containerDisabled,
    style,
  ];

  const textStyleCombined = [
    styles.text,
    styles[`text_${size}`],
    variant === "secondary" && styles.text_secondary,
    disabled && styles.textDisabled,
    textStyle,
  ];

  const iconSize = size === "small" ? 12 : size === "large" ? 20 : 16;

  const renderContent = () => (
    <View style={containerStyle}>
      <Text style={textStyleCombined}>{title}</Text>

      <Image
        source={icon}
        style={[styles.icon, { width: iconSize, height: iconSize }]}
        contentFit="contain"
        transition={200}
        placeholder={{ blurhash: "LGE[j@_3~qxu%MofxufQ_3t7WBs:" }}
        cachePolicy="memory-disk"
      />

      {/* Badge للإشعارات */}
      {showBadge && badgeCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {badgeCount > 99 ? "99+" : badgeCount}
          </Text>
        </View>
      )}

      {/* مؤشر Guest */}
      {isGuest && (
        <View style={styles.guestIndicator}>
          <Text style={styles.guestText}>ضيف</Text>
        </View>
      )}
    </View>
  );

  if (onPress && !disabled) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
        android_ripple={{ color: "rgba(255, 255, 255, 0.2)" }}
      >
        {renderContent()}
      </Pressable>
    );
  }

  return renderContent();
};

// نظام الألوان المخصص
const colors = {
  primary: "#FF6E4E",
  secondary: "#FFFFFF",
  textLight: "#707070",
  textDark: "#000000",
  textDark2: "#010035",
  bgcolor: "#FAFAFA",
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderRadius: 9999,
    position: "relative",
    shadowColor: colors.textDark2,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },

  // أحجام مختلفة
  container_small: {
    paddingVertical: 1,
    paddingHorizontal: 8,
  },
  container_medium: {
    paddingVertical: 2,
    paddingHorizontal: 14,
  },
  container_large: {
    paddingVertical: 4,
    paddingHorizontal: 18,
  },

  // ألوان مختلفة
  container_primary: {
    backgroundColor: colors.primary,
  },
  container_secondary: {
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  container_success: {
    backgroundColor: "#4CAF50",
  },
  container_warning: {
    backgroundColor: "#FF9800",
  },
  container_danger: {
    backgroundColor: "#F44336",
  },

  containerDisabled: {
    backgroundColor: colors.textLight,
    opacity: 0.6,
  },

  text: {
    color: colors.secondary,
    fontFamily: "System",
    fontWeight: "500",
  },

  text_small: {
    fontSize: 12,
  },
  text_medium: {
    fontSize: 14,
  },
  text_large: {
    fontSize: 16,
  },

  textDisabled: {
    opacity: 0.7,
  },

  // نص للثانوي (خلفية بيضاء)
  text_secondary: {
    color: colors.textDark2,
  },

  icon: {
    marginRight: 4,
  },

  // Badge للإشعارات
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.secondary,
  },

  badgeText: {
    color: colors.secondary,
    fontSize: 10,
    fontWeight: "bold",
  },

  // مؤشر Guest
  guestIndicator: {
    position: "absolute",
    bottom: -2,
    left: -2,
    backgroundColor: colors.bgcolor,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: colors.textLight,
  },

  guestText: {
    color: colors.textDark2,
    fontSize: 8,
    fontWeight: "bold",
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});

export default CardName;
