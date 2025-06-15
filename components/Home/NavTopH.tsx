import { useRouter } from "expo-router";
import React from "react";
import {
  GestureResponderEvent,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { icons } from "../../constants";
import ProductCategories from "./ProductCategories";

interface NavTopHProps {
  title: string;
  containerStyle?: any;
  logo?: boolean;
  toggleSidebar: (event: GestureResponderEvent) => void;
}

const NavTopH: React.FC<NavTopHProps> = ({
  title,
  containerStyle = {},
  logo = false,
  toggleSidebar,
}) => {
  const router = useRouter();

  const handleSearchPress = () => {
    router.push(`/screens/search`);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Navigation sHeader */}
      <View style={styles.header}>
        <View style={styles.navBar}>
          {/* Logo Section */}
          {logo && (
            <View style={styles.logoContainer}>
              <Image
                source={icons.logo}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={toggleSidebar}
              activeOpacity={0.7}
            >
              <Image
                source={icons.billH}
                style={styles.actionIcon}
                tintColor="#333333"
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.searchButton]}
              onPress={handleSearchPress}
              activeOpacity={0.7}
            >
              <Image
                source={icons.searchH}
                style={styles.actionIcon}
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

    padding: 10,

    borderBottomColor: "#F5F5F5",
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  logoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  logo: {
    width: 36,
    height: 36,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
    width: 20,
    height: 20,
  },
  categoriesSection: {
    paddingVertical: 8,
  },
});

export default NavTopH;
