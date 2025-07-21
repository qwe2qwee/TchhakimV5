import { NavTopHProps } from "@/types/home";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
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
    actionButtonSize: isSmallDevice ? 20 : isMediumDevice ? 34 : 40,
    actionIconSize: isSmallDevice ? 16 : isMediumDevice ? 18 : 20,
    horizontalPadding: isSmallDevice ? 12 : isMediumDevice ? 14 : 16,
    headerPadding: isSmallDevice ? 6 : isMediumDevice ? 8 : 10,
    buttonGap: isSmallDevice ? 6 : 8,
  };
};

const NavTopH: React.FC<NavTopHProps> = memo(
  ({ title, containerStyle = {}, logo = false, toggleSidebar }) => {
    const { push } = useSafeNavigate();

    // استخدم useMemo لتجنب إعادة حساب الأحجام في كل render
    const sizes = useMemo(() => getResponsiveSizes(), []);

    // استخدم useCallback لتجنب إعادة إنشاء الدالة في كل render
    const handleSearchPress = useCallback(() => {
      push(`/screens/search`);
    }, [push]);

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
                style={dynamicStyles.searchButton}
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
    flexDirection: "row-reverse", // هنا التغيير
    alignItems: "center",
    justifyContent: "space-between",
  },

  logoContainer: {
    justifyContent: "center",
    alignItems: "flex-end", // ليتماشى مع الجانب الأيمن
    flex: 0, // مهم حتى لا يأخذ مساحة زائدة
  },
  logo: {
    // الأبعاد ستكون في dynamicStyles
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1, // مهم حتى تدفع اللوقو لليمين
    justifyContent: "flex-start", // لضمان الأزرار تبدأ من اليسار
  },

  actionButton: {
    backgroundColor: "red",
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
    backgroundColor: "#F3F3F3",
    borderColor: "#F3F3F3",
  },
  actionIcon: {
    // الأبعاد ستكون في dynamicStyles
  },

  categoriesSection: {
    paddingVertical: 8,
  },
});

export default NavTopH;
