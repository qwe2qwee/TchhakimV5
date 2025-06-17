import { NavTopHProps } from "@/types/home";
import { useRouter } from "expo-router";
import React from "react";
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

// Dynamic sizing based on screen width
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

const NavTopH: React.FC<NavTopHProps> = ({
  title,
  containerStyle = {},
  logo = false,
  toggleSidebar,
}) => {
  const router = useRouter();
  const sizes = getResponsiveSizes();

  const handleSearchPress = () => {
    router.push(`/screens/search`);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Navigation Header */}
      <View style={[styles.header, { padding: sizes.headerPadding }]}>
        <View
          style={[
            styles.navBar,
            { paddingHorizontal: sizes.horizontalPadding },
          ]}
        >
          {/* Logo Section */}
          {logo && (
            <View style={styles.logoContainer}>
              <Image
                source={icons.logo}
                style={[
                  styles.logo,
                  {
                    width: sizes.logoSize,
                    height: sizes.logoSize,
                  },
                ]}
                resizeMode="contain"
              />
            </View>
          )}

          {/* Action Buttons */}
          <View style={[styles.actionButtons, { gap: sizes.buttonGap }]}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  width: sizes.actionButtonSize,
                  height: sizes.actionButtonSize,
                  borderRadius: sizes.actionButtonSize / 2,
                },
              ]}
              onPress={toggleSidebar}
              activeOpacity={0.7}
            >
              <Image
                source={icons.billH}
                style={[
                  styles.actionIcon,
                  {
                    width: sizes.actionIconSize,
                    height: sizes.actionIconSize,
                  },
                ]}
                tintColor="#333333"
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.searchButton,
                {
                  width: sizes.actionButtonSize,
                  height: sizes.actionButtonSize,
                  borderRadius: sizes.actionButtonSize / 2,
                },
              ]}
              onPress={handleSearchPress}
              activeOpacity={0.7}
            >
              <Image
                source={icons.searchH}
                style={[
                  styles.actionIcon,
                  {
                    width: sizes.actionIconSize,
                    height: sizes.actionIconSize,
                  },
                ]}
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
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F5F5F5",
    // padding will be set dynamically
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // paddingHorizontal will be set dynamically
  },
  logoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  logo: {
    // width, height will be set dynamically
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    // gap will be set dynamically
  },
  actionButton: {
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    // width, height, borderRadius will be set dynamically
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
    // width, height will be set dynamically
  },
  categoriesSection: {
    paddingVertical: 8,
  },
});

export default NavTopH;
