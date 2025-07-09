import { modalTranslations } from "@/constants/langs/CreateLang";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Responsive helper functions
const getResponsiveSize = (size: number) => {
  const scale = screenWidth / 375; // Base width (iPhone 6/7/8)
  const newSize = size * scale;
  return Math.max(newSize, size * 0.8); // Minimum 80% of original size
};

const getResponsivePadding = () => {
  if (screenWidth < 350) return 16; // Small phones
  if (screenWidth < 400) return 20; // Medium phones
  return 24; // Large phones
};

// Custom Modal Component
export const CustomCancelModal = ({
  visible,
  onClose,
  onConfirm,
  lang,
  isDeleting,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  lang: "en" | "ar" | "fr";
  isDeleting: boolean;
}) => {
  if (!visible) return null;

  const translations = modalTranslations[lang] || modalTranslations.en;
  const isRTL = lang === "ar";
  const responsivePadding = getResponsivePadding();

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: responsivePadding,
      paddingVertical: 40,
    },
    modalContainer: {
      backgroundColor: "#FFFFFF",
      borderRadius: getResponsiveSize(20),
      padding: getResponsiveSize(24),
      width: "100%",
      maxWidth: Math.min(screenWidth - responsivePadding * 2, 400),
      minHeight: screenHeight * 0.3,
      maxHeight: screenHeight * 0.8,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.15,
      shadowRadius: 24,
      elevation: 16,
      // Ensure modal doesn't get too cramped on small screens
      ...(screenWidth < 350 && {
        padding: getResponsiveSize(20),
        borderRadius: getResponsiveSize(16),
      }),
    },
    header: {
      alignItems: "center",
      marginBottom: getResponsiveSize(24),
    },
    iconContainer: {
      width: getResponsiveSize(80),
      height: getResponsiveSize(80),
      backgroundColor: "#FFE5E0",
      borderRadius: getResponsiveSize(40),
      alignItems: "center",
      justifyContent: "center",
      marginBottom: getResponsiveSize(16),
    },
    iconText: {
      fontSize: getResponsiveSize(36),
    },
    title: {
      fontSize: getResponsiveSize(24),
      fontWeight: "700",
      color: "#010035",
      textAlign: isRTL ? "right" : "center",
      marginBottom: getResponsiveSize(8),
      // Adjust font size for very small screens
      ...(screenWidth < 350 && {
        fontSize: getResponsiveSize(20),
      }),
    },
    message: {
      color: "#707070",
      fontSize: getResponsiveSize(16),
      lineHeight: getResponsiveSize(24),
      textAlign: isRTL ? "right" : "center",
      marginBottom: getResponsiveSize(32),
      fontWeight: "400",
      // Adjust for small screens
      ...(screenWidth < 350 && {
        fontSize: getResponsiveSize(14),
        lineHeight: getResponsiveSize(20),
        marginBottom: getResponsiveSize(24),
      }),
    },
    buttonContainer: {
      flexDirection: isRTL ? "row-reverse" : "row",
      gap: getResponsiveSize(12),
      // Stack buttons vertically on very small screens
      ...(screenWidth < 320 && {
        flexDirection: "column",
        gap: getResponsiveSize(8),
      }),
    },
    continueButton: {
      flex: screenWidth < 320 ? 0 : 1,
      paddingVertical: getResponsiveSize(16),
      paddingHorizontal: getResponsiveSize(20),
      backgroundColor: "#FAFAFA",
      borderRadius: getResponsiveSize(12),
      borderWidth: 1.5,
      borderColor: "#E5E5E5",
      opacity: isDeleting ? 0.6 : 1,
      // Minimum height for touch targets
      minHeight: getResponsiveSize(48),
      justifyContent: "center",
      ...(screenWidth < 350 && {
        paddingVertical: getResponsiveSize(14),
        paddingHorizontal: getResponsiveSize(16),
      }),
    },
    continueButtonText: {
      color: "#707070",
      fontWeight: "600",
      fontSize: getResponsiveSize(16),
      textAlign: "center",
      ...(screenWidth < 350 && {
        fontSize: getResponsiveSize(14),
      }),
    },
    discardButton: {
      flex: screenWidth < 320 ? 0 : 1,
      paddingVertical: getResponsiveSize(16),
      paddingHorizontal: getResponsiveSize(20),
      backgroundColor: isDeleting ? "#FF6E4E80" : "#FF6E4E",
      borderRadius: getResponsiveSize(12),
      shadowColor: "#FF6E4E",
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: isDeleting ? 0 : 0.3,
      shadowRadius: 8,
      elevation: isDeleting ? 0 : 8,
      // Minimum height for touch targets
      minHeight: getResponsiveSize(48),
      justifyContent: "center",
      ...(screenWidth < 350 && {
        paddingVertical: getResponsiveSize(14),
        paddingHorizontal: getResponsiveSize(16),
      }),
    },
    discardButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    discardButtonText: {
      color: "#FFFFFF",
      fontWeight: "600",
      fontSize: getResponsiveSize(16),
      textAlign: "center",
      ...(screenWidth < 350 && {
        fontSize: getResponsiveSize(14),
      }),
    },
    loadingText: {
      color: "#FFFFFF",
      fontWeight: "600",
      fontSize: getResponsiveSize(16),
      marginLeft: 8,
      ...(screenWidth < 350 && {
        fontSize: getResponsiveSize(14),
      }),
    },
  });

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      animationIn="fadeIn"
      animationOut="fadeOut"
      animationInTiming={200}
      animationOutTiming={150}
      backdropOpacity={0.1}
      // Prevent modal from being pushed off screen by keyboard
      avoidKeyboard={true}
      // Better animation on different screen sizes
      useNativeDriver={true}
      hideModalContentWhileAnimating={true}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Text style={styles.iconText}>⚠️</Text>
            </View>
            <Text style={styles.title}>{translations.cancel || "Cancel"}</Text>
          </View>

          {/* Message */}
          <Text style={styles.message}>
            {translations.cancelConfirmation ||
              "Are you sure you want to cancel? All changes will be lost."}
          </Text>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            {/* Continue Editing Button */}
            <TouchableOpacity
              style={styles.continueButton}
              onPress={onClose}
              disabled={isDeleting}
              activeOpacity={0.7}
              // Better accessibility
              accessibilityLabel={
                translations.continueEditing || "Continue Editing"
              }
              accessibilityRole="button"
            >
              <Text style={styles.continueButtonText}>
                {translations.continueEditing || "Continue Editing"}
              </Text>
            </TouchableOpacity>

            {/* Discard Changes Button */}
            <TouchableOpacity
              style={styles.discardButton}
              onPress={onConfirm}
              disabled={isDeleting}
              activeOpacity={0.8}
              // Better accessibility
              accessibilityLabel={
                translations.discardChanges || "Discard Changes"
              }
              accessibilityRole="button"
            >
              {isDeleting ? (
                <View style={styles.discardButtonContent}>
                  <ActivityIndicator
                    color="#FFFFFF"
                    size="small"
                    // Scale activity indicator for smaller screens
                    style={
                      screenWidth < 350 ? { transform: [{ scale: 0.8 }] } : {}
                    }
                  />
                  <Text style={styles.loadingText}>
                    {translations.deleting || "Deleting..."}
                  </Text>
                </View>
              ) : (
                <Text style={styles.discardButtonText}>
                  {translations.discardChanges || "Discard Changes"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
