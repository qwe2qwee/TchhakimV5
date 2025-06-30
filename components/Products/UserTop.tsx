import { useEditStore } from "@/stores/EditStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { ProductList } from "@/types/product";
import { useRouter } from "expo-router";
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
import { icons } from "../../constants";
import Delt from "./Delt";

type UserTopProps = {
  timeAgo: string;
  city: string;
  item: ProductList;
  onDelete: () => Promise<void>;
};

const { width: screenWidth } = Dimensions.get("window");

const UserTop: React.FC<UserTopProps> = ({ timeAgo, city, item, onDelete }) => {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { setProductData, clearProductData } = useEditStore.getState();
  const language = useAuthStore((state) => state.lang);

  const isRTL = language === "ar";

  const handleEditPress = () => {
    clearProductData();
    setProductData(item);
    router.push(`/screens/[edit]`);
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

  return (
    <>
      <View style={[styles.container, isRTL && styles.containerRTL]}>
        {/* User Info Section */}
        <View style={[styles.userSection, isRTL && styles.userSectionRTL]}>
          {/* Profile Image */}
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: user?.profile?.profile_image || icons?.profile }}
              style={styles.profileImage}
              resizeMode="cover"
            />
            {/* Online Status Indicator */}
            <View style={styles.onlineIndicator} />
          </View>

          {/* User Details */}
          <View style={[styles.userDetails, isRTL && styles.userDetailsRTL]}>
            <Text style={[styles.userName, isRTL && styles.userNameRTL]}>
              {user?.profile?.full_name}
            </Text>

            {/* Time and Location */}
            <View style={[styles.metaInfo, isRTL && styles.metaInfoRTL]}>
              {/* Time Info */}
              <View style={[styles.metaItem, isRTL && styles.metaItemRTL]}>
                <Image
                  source={icons?.datePP}
                  style={styles.metaIcon}
                  resizeMode="contain"
                />
                <Text style={styles.metaText}>{timeAgo}</Text>
              </View>

              {/* Location Info */}
              <View style={[styles.metaItem, isRTL && styles.metaItemRTL]}>
                <Image
                  source={icons?.located}
                  style={styles.metaIcon}
                  resizeMode="contain"
                />
                <Text style={styles.metaText}>{city}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons Section */}
        <View
          style={[styles.actionsSection, isRTL && styles.actionsSectionRTL]}
        >
          {/* Edit Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleEditPress}
            style={[styles.actionButton, styles.editButton]}
          >
            <Image
              source={icons.pin}
              style={styles.actionIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleDeletePress}
            style={[styles.actionButton, styles.deleteButton]}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator color="#FF5C39" size="small" />
            ) : (
              <Image
                source={icons.bin}
                style={styles.actionIcon}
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
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginHorizontal: 4, // Added for better spacing from screen edges
    backgroundColor: "#ffffff",
    borderTopEndRadius: 16,
    borderTopStartRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  containerRTL: {
    flexDirection: "row-reverse",
  },
  userSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 16, // Added spacing between user section and actions
  },
  userSectionRTL: {
    flexDirection: "row-reverse",
    marginRight: 0,
    marginLeft: 16,
  },
  profileImageContainer: {
    position: "relative",
    marginRight: 5, // Increased from 12
  },
  profileImage: {
    width: 50, // Slightly larger
    height: 50,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "#f3f4f6",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14, // Slightly larger
    height: 14,
    borderRadius: 7,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  userDetails: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  userDetailsRTL: {
    alignItems: "flex-end",
    marginRight: 10,
    marginLeft: 0,
  },
  userName: {
    fontSize: screenWidth > 380 ? 17 : 15, // Slightly larger
    fontWeight: "600",
    color: "#111827",
    marginBottom: 6, // Increased spacing
  },
  userNameRTL: {
    textAlign: "right",
    fontFamily: "System",
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4, // Increased from 16
  },
  metaInfoRTL: {
    flexDirection: "row-reverse",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaItemRTL: {
    flexDirection: "row-reverse",
  },
  metaIcon: {
    width: 16, // Slightly larger
    height: 16,
    marginRight: 6, // Increased spacing
    tintColor: "#6b7280",
  },
  metaText: {
    fontSize: 13, // Slightly larger
    color: "#6b7280",
    fontWeight: "500",
  },
  actionsSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7, // Increased spacing between buttons
  },
  actionsSectionRTL: {
    flexDirection: "row-reverse",
  },
  actionButton: {
    width: 44, // Larger touch target
    height: 44,
    borderRadius: 22,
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
    width: 20, // Slightly larger icons
    height: 20,
    tintColor: "#374151",
  },
});

export default UserTop;
