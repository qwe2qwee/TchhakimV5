import { translationBuyModal } from "@/constants/langs/CreateLang";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import icons from "../../constants/icons";

// Define a type for the props to make the modal reusable
type SuccessModalProps = {
  isVisible: boolean;
  onClose: () => void;
  language: "ar" | "en" | "fr"; // Support for multiple languages
};

const BuyModal = ({ isVisible, onClose, language }: SuccessModalProps) => {
  const { title, subtitle, buttonTitle } = translationBuyModal[language];

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropColor="#000000"
      backdropOpacity={0.5}
      style={styles.modal}
    >
      <View style={styles.container}>
        {/* Close button positioned at top right */}
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>

        {/* Illustration with background circle */}
        <View style={styles.imageContainer}>
          <View style={styles.imageBackground}>
            <Image source={icons.Illustration} style={styles.image} />
          </View>
        </View>

        {/* Content Section */}
        <View style={styles.contentContainer}>
          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>{subtitle}</Text>

          {/* Action Button */}
          <TouchableOpacity
            onPress={onClose}
            style={styles.actionButton}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>{buttonTitle}</Text>
          </TouchableOpacity>
        </View>

        {/* Decorative element */}
        <View style={styles.decorativeBar} />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
  },
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 0,
    width: "100%",
    maxWidth: 350,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: "hidden",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FAFAFA",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  closeButtonText: {
    fontSize: 20,
    color: "#707070",
    fontWeight: "300",
    lineHeight: 20,
  },
  imageContainer: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 20,
    backgroundColor: "#FAFAFA",
  },
  imageBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FF6E4E",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    tintColor: "#FF6E4E",
  },
  contentContainer: {
    paddingHorizontal: 32,
    paddingVertical: 32,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#010035",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 15,
    color: "#707070",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  actionButton: {
    backgroundColor: "#FF6E4E",
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    minWidth: 140,
    shadowColor: "#FF6E4E",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  decorativeBar: {
    height: 4,
    backgroundColor: "#FF6E4E",
    width: "100%",
  },
});

export default BuyModal;
