import { useAuthData } from "@/hooks/useAuth";
import { useEditStore } from "@/stores/EditStore";
import { ProductList } from "@/types/product";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { icons, THEME } from "../../constants";
import Delt from "./Delt";

type UserTopProps = {
  timeAgo: string;
  city: string;
  item: ProductList;
  onDelete: () => Promise<void>;
};

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Dynamic sizing based on screen width
const getResponsiveSize = () => {
  const baseWidth = 375; // iPhone SE width as base
  const scale = screenWidth / baseWidth;

  const isSmallScreen = screenHeight < 650 || screenWidth < 360;
  const isMediumScreen = !isSmallScreen && screenWidth < 800;
  const isLargeScreen = screenHeight >= 800;

  return {
    // Clamp scale between 0.8 and 1.2 for reasonable limits
    scale: Math.max(0.8, Math.min(scale, 1.2)),
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
  };
};

const UserTop: React.FC<UserTopProps> = ({ timeAgo, city, item, onDelete }) => {
  const { push } = useSafeNavigate();

  const responsiveSize = getResponsiveSize();

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { setProductData, clearProductData } = useEditStore.getState();
  const { lang: language, user } = useAuthData();

  const isRTL = language === "ar";

  const handleEditPress = () => {
    clearProductData();
    setProductData(item);
    push(`/screens/[edit]`);
  };

  const handleDeletePress = () => {
    setDeleteModalVisible(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await onDelete();
      setDeleteModalVisible(false);
    } catch (error) {
      console.error("Failed to delete product:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Dynamic styles based on screen size
  const dynamicStyles = StyleSheet.create({
    container: {
      paddingVertical: responsiveSize.isSmallScreen
        ? 12
        : responsiveSize.isMediumScreen
        ? 16
        : 20,
      paddingHorizontal: responsiveSize.isSmallScreen
        ? 12
        : responsiveSize.isMediumScreen
        ? 16
        : 20,
    },
    profileImage: {
      width: responsiveSize.isSmallScreen
        ? 40
        : responsiveSize.isMediumScreen
        ? 45
        : 50,
      height: responsiveSize.isSmallScreen
        ? 40
        : responsiveSize.isMediumScreen
        ? 45
        : 50,
      borderRadius: responsiveSize.isSmallScreen
        ? 20
        : responsiveSize.isMediumScreen
        ? 22.5
        : 25,
    },
    onlineIndicator: {
      width: responsiveSize.isSmallScreen
        ? 10
        : responsiveSize.isMediumScreen
        ? 12
        : 14,
      height: responsiveSize.isSmallScreen
        ? 10
        : responsiveSize.isMediumScreen
        ? 12
        : 14,
      borderRadius: responsiveSize.isSmallScreen
        ? 5
        : responsiveSize.isMediumScreen
        ? 6
        : 7,
    },
    userName: {
      fontSize: responsiveSize.isSmallScreen
        ? 14
        : responsiveSize.isMediumScreen
        ? 15
        : 17,
      marginBottom: responsiveSize.isSmallScreen
        ? 4
        : responsiveSize.isMediumScreen
        ? 5
        : 6,
    },
    metaText: {
      fontSize: responsiveSize.isSmallScreen
        ? 11
        : responsiveSize.isMediumScreen
        ? 12
        : 13,
    },
    metaIcon: {
      width: responsiveSize.isSmallScreen
        ? 12
        : responsiveSize.isMediumScreen
        ? 14
        : 16,
      height: responsiveSize.isSmallScreen
        ? 12
        : responsiveSize.isMediumScreen
        ? 14
        : 16,
      marginRight: responsiveSize.isSmallScreen
        ? 4
        : responsiveSize.isMediumScreen
        ? 5
        : 6,
    },
    actionButton: {
      width: responsiveSize.isSmallScreen
        ? 36
        : responsiveSize.isMediumScreen
        ? 40
        : 44,
      height: responsiveSize.isSmallScreen
        ? 36
        : responsiveSize.isMediumScreen
        ? 40
        : 44,
      borderRadius: responsiveSize.isSmallScreen
        ? 18
        : responsiveSize.isMediumScreen
        ? 20
        : 22,
    },
    actionIcon: {
      width: responsiveSize.isSmallScreen
        ? 16
        : responsiveSize.isMediumScreen
        ? 18
        : 20,
      height: responsiveSize.isSmallScreen
        ? 16
        : responsiveSize.isMediumScreen
        ? 18
        : 20,
    },
    profileImageContainer: {
      marginRight: responsiveSize.isSmallScreen
        ? 8
        : responsiveSize.isMediumScreen
        ? 10
        : 12,
    },
    userSection: {
      marginRight: responsiveSize.isSmallScreen
        ? 8
        : responsiveSize.isMediumScreen
        ? 12
        : 16,
    },
    actionsSection: {
      gap: responsiveSize.isSmallScreen
        ? 6
        : responsiveSize.isMediumScreen
        ? 8
        : 10,
    },
    metaInfo: {
      gap: responsiveSize.isSmallScreen
        ? 2
        : responsiveSize.isMediumScreen
        ? 3
        : 4,
    },
  });

  return (
    <>
      <View
        style={[
          styles.container,
          dynamicStyles.container,
          isRTL && styles.containerRTL,
        ]}
      >
        {/* User Info Section */}
        <View
          style={[
            styles.userSection,
            dynamicStyles.userSection,
            isRTL && styles.userSectionRTL,
          ]}
        >
          {/* Profile Image */}
          <View
            style={[
              styles.profileImageContainer,
              dynamicStyles.profileImageContainer,
              isRTL && styles.profileImageContainerRTL,
            ]}
          >
            <Image
              source={{ uri: user?.profile?.profile_image || icons?.profile }}
              style={[styles.profileImage, dynamicStyles.profileImage]}
              resizeMode="cover"
            />
            {/* Online Status Indicator */}
            <View
              style={[styles.onlineIndicator, dynamicStyles.onlineIndicator]}
            />
          </View>

          {/* User Details */}
          <View style={[styles.userDetails, isRTL && styles.userDetailsRTL]}>
            <Text
              style={[
                styles.userName,
                dynamicStyles.userName,
                isRTL && styles.userNameRTL,
              ]}
              numberOfLines={1}
            >
              {user?.profile?.full_name}
            </Text>

            {/* Time and Location */}
            <View
              style={[
                styles.metaInfo,
                dynamicStyles.metaInfo,
                isRTL && styles.metaInfoRTL,
              ]}
            >
              {/* Time Info */}
              <View style={[styles.metaItem, isRTL && styles.metaItemRTL]}>
                <Image
                  source={icons?.datePP}
                  style={[
                    styles.metaIcon,
                    dynamicStyles.metaIcon,
                    isRTL && styles.metaIconRTL,
                  ]}
                  resizeMode="contain"
                />
                <Text
                  style={[styles.metaText, dynamicStyles.metaText]}
                  numberOfLines={1}
                >
                  {timeAgo}
                </Text>
              </View>

              {/* Location Info */}
              <View style={[styles.metaItem, isRTL && styles.metaItemRTL]}>
                <Image
                  source={icons?.located}
                  style={[
                    styles.metaIcon,
                    dynamicStyles.metaIcon,
                    isRTL && styles.metaIconRTL,
                  ]}
                  resizeMode="contain"
                />
                <Text
                  style={[styles.metaText, dynamicStyles.metaText]}
                  numberOfLines={1}
                >
                  {city}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons Section */}
        <View
          style={[
            styles.actionsSection,
            dynamicStyles.actionsSection,
            isRTL && styles.actionsSectionRTL,
          ]}
        >
          {/* Edit Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleEditPress}
            style={[
              styles.actionButton,
              dynamicStyles.actionButton,
              styles.editButton,
            ]}
          >
            <Image
              source={icons.pin}
              style={[styles.actionIcon, dynamicStyles.actionIcon]}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleDeletePress}
            style={[
              styles.actionButton,
              dynamicStyles.actionButton,
              styles.deleteButton,
            ]}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator
                color="#FF5C39"
                size={responsiveSize.isSmallScreen ? "small" : "small"}
              />
            ) : (
              <Image
                source={icons.bin}
                style={[styles.actionIcon, dynamicStyles.actionIcon]}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Delete Confirmation Modal */}
      <Delt
        isVisible={isDeleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onDelete={handleDeleteConfirm}
        language={language}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 4,
    backgroundColor: "#ffffff",
    borderTopEndRadius: THEME.BORDER_RADIUS.sm,
    borderTopStartRadius: THEME.BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    minHeight: 60, // Ensure minimum height for very small screens
  },
  containerRTL: {
    flexDirection: "row-reverse",
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0, // Prevent overflow
  },
  userSectionRTL: {
    flexDirection: "row-reverse",
    marginRight: 0,
    marginLeft: 16,
  },
  profileImageContainer: {
    position: "relative",
    flexShrink: 0, // Prevent shrinking
  },
  profileImageContainerRTL: {
    marginRight: 0,
    marginLeft: 12,
  },
  profileImage: {
    borderWidth: 2,
    borderColor: "#f3f4f6",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 1,
    right: 1,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  userDetails: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
    minWidth: 0, // Allow text truncation
  },
  userDetailsRTL: {
    alignItems: "flex-end",
    marginRight: 10,
    marginLeft: 0,
  },
  userName: {
    fontWeight: "600",
    color: "#111827",
  },
  userNameRTL: {
    textAlign: "right",
    fontFamily: "System",
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap", // Allow wrapping on very small screens
  },
  metaInfoRTL: {
    flexDirection: "row-reverse",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1, // Allow shrinking
    minWidth: 0, // Allow text truncation
  },
  metaItemRTL: {
    flexDirection: "row-reverse",
  },
  metaIcon: {
    tintColor: "#6b7280",
    flexShrink: 0, // Don't shrink icons
  },
  metaIconRTL: {
    marginRight: 0,
    marginLeft: 6,
  },
  metaText: {
    color: "#6b7280",
    fontWeight: "500",
    flexShrink: 1, // Allow text to shrink
  },
  actionsSection: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0, // Don't shrink action buttons
  },
  actionsSectionRTL: {
    flexDirection: "row-reverse",
  },
  actionButton: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  editButton: {
    backgroundColor: "#EFF6FF",
    borderColor: "#DBEAFE",
  },
  deleteButton: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  actionIcon: {
    tintColor: "#374151",
  },
});

export default UserTop;
