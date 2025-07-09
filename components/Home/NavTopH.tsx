import { NavTopHProps } from "@/types/home";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo } from "react";
import {
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../../constants";
import ProductCategories from "./ProductCategories";

const { width: screenWidth } = Dimensions.get("window");

// استخدم useMemo لتجنب إعادة الحساب في كل render
const getResponsiveSizes = () => {
  const isSmallDevice = screenWidth < 350;
  const isMediumDevice = screenWidth < 400;

  return {
    logoSize: isSmallDevice ? 28 : isMediumDevice ? 32 : 36,
    actionButtonSize: isSmallDevice ? 36 : isMediumDevice ? 40 : 44,
    actionIconSize: isSmallDevice ? 16 : isMediumDevice ? 18 : 20,
    horizontalPadding: isSmallDevice ? 12 : isMediumDevice ? 16 : 20,
    headerPadding: isSmallDevice ? 6 : isMediumDevice ? 8 : 10,
    buttonGap: isSmallDevice ? 6 : 8,
  };
};

const NavTopH: React.FC<NavTopHProps> = memo(
  ({ title, containerStyle = {}, logo = false, toggleSidebar }) => {
    const router = useRouter();

    // استخدم useMemo لتجنب إعادة حساب الأحجام في كل render
    const sizes = useMemo(() => getResponsiveSizes(), []);

    // استخدم useCallback لتجنب إعادة إنشاء الدالة في كل render
    const handleSearchPress = useCallback(() => {
      router.push(`/screens/search`);
    }, [router]);

    // استخدم useMemo لتجنب إعادة إنشاء الـ styles في كل render
    const dynamicStyles = useMemo(
      () => ({
        header: {
          ...styles.header,
          padding: sizes.headerPadding,
        },
        navBar: {
          ...styles.navBar,
          paddingHorizontal: sizes.horizontalPadding,
        },
        logo: {
          ...styles.logo,
          width: sizes.logoSize,
          height: sizes.logoSize,
        },
        actionButtons: {
          ...styles.actionButtons,
          gap: sizes.buttonGap,
        },
        actionButton: {
          ...styles.actionButton,
          width: sizes.actionButtonSize,
          height: sizes.actionButtonSize,
          borderRadius: sizes.actionButtonSize / 2,
        },
        searchButton: {
          ...styles.actionButton,
          ...styles.searchButton,
          width: sizes.actionButtonSize,
          height: sizes.actionButtonSize,
          borderRadius: sizes.actionButtonSize / 2,
        },
        actionIcon: {
          ...styles.actionIcon,
          width: sizes.actionIconSize,
          height: sizes.actionIconSize,
        },
      }),
      [sizes]
    );

    return (
      <View style={[styles.container, containerStyle]}>
        {/* Navigation Header */}
        <View style={dynamicStyles.header}>
          <View style={dynamicStyles.navBar}>
            {/* Logo Section */}
            {logo && (
              <View style={styles.logoContainer}>
                <Image
                  source={icons.logo}
                  style={dynamicStyles.logo}
                  resizeMode="contain"
                />
              </View>
            )}

            {/* Action Buttons */}
            <View style={dynamicStyles.actionButtons}>
              <TouchableOpacity
                style={dynamicStyles.actionButton}
                onPress={toggleSidebar}
                activeOpacity={0.7}
              >
                <Image
                  source={icons.billH}
                  style={dynamicStyles.actionIcon}
                  tintColor="#333333"
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={dynamicStyles.searchButton}
                onPress={handleSearchPress}
                activeOpacity={0.7}
              >
                <Image
                  source={icons.searchH}
                  style={dynamicStyles.actionIcon}
                  tintColor="#333333"
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.categoriesSection}>
          <ProductCategories />
        </View>
      </View>
    );
  }
);

// إعطاء اسم للمكون المُحسن (مفيد للـ debugging)
NavTopH.displayName = "NavTopH";

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  logo: {
    // الأبعاد ستكون في dynamicStyles
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  searchButton: {
    backgroundColor: "#FF6E4E",
    borderColor: "#FF6E4E",
  },
  actionIcon: {
    // الأبعاد ستكون في dynamicStyles
  },
  categoriesSection: {
    paddingVertical: 8,
  },
});

export default NavTopH;
