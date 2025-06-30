import { icons } from "@/constants";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface NavTopProps {
  title: string;
  containerS?: string;
  logo?: boolean;
  language?: "en" | "ar" | "fr";
  showShadow?: boolean;
  backgroundColor?: string;
  onBackPress?: () => void; // Custom back handler
  rightComponent?: React.ReactNode; // Optional right side component
}

const { width: screenWidth } = Dimensions.get("window");

const NavTop: React.FC<NavTopProps> = ({
  title,
  containerS,
  logo = false,
  language = "en",
  showShadow = true,
  backgroundColor = "#ffffff",
  onBackPress,
  rightComponent,
}) => {
  const isRTL = language === "ar";

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor },
        showShadow && styles.containerWithBorder,
      ]}
    >
      {/* Status Bar Spacer for iOS */}
      {Platform.OS === "ios" && (
        <View style={{ height: StatusBar.currentHeight || 0 }} />
      )}

      {/* Navigation Header */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        {/* Left Section - Back Button or Logo */}
        <View style={[styles.leftSection, isRTL && styles.rightSection]}>
          {logo ? (
            <View style={styles.logoContainer}>
              <Image
                source={icons.logo}
                style={[styles.logo, containerS && { width: 40, height: 40 }]}
                resizeMode="contain"
              />
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
              activeOpacity={0.6}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Image
                source={icons.backArrow}
                style={[styles.backIcon, isRTL && styles.backIconRTL]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Center Section - Title */}
        <View style={styles.centerSection}>
          <Text
            style={[styles.title, isRTL && styles.titleRTL]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
        </View>

        {/* Right Section - Optional Component */}
        <View style={[styles.rightSection, isRTL && styles.leftSection]}>
          {rightComponent || <View style={styles.placeholder} />}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    zIndex: 1000,
  },
  containerWithBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 64,
  },
  headerRTL: {
    flexDirection: "row-reverse",
  },
  leftSection: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  rightSection: {
    flex: 1,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  centerSection: {
    flex: 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  logoContainer: {
    padding: 6,
    backgroundColor: "#fef2f2",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fee2e2",
  },
  logo: {
    width: 36,
    height: 36,
    tintColor: "#FF5C39",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  backIcon: {
    width: 22,
    height: 22,
    tintColor: "#374151",
  },
  backIconRTL: {
    transform: [{ scaleX: -1 }], // Flip horizontally for RTL
  },
  title: {
    fontSize: screenWidth > 380 ? 21 : 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  titleRTL: {
    fontFamily: "System", // Replace with your Arabic font
    textAlign: "center",
  },
  placeholder: {
    width: 44,
    height: 44,
  },
});

export default NavTop;
