import { icons } from "@/constants";
import { translationDelModal } from "@/constants/langs/ProductsLang";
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
import Modal from "react-native-modal";

type Language = "en" | "ar" | "fr";

type DeleteModalProps = {
  isVisible: boolean;
  onClose: () => void;
  onDelete: () => Promise<void>;
  language: Language;
};

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const Delt: React.FC<DeleteModalProps> = ({
  isVisible,
  onClose,
  onDelete,
  language,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const currentText = translationDelModal[language];

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await onDelete();
    } finally {
      setIsLoading(false);
      onClose();
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="zoomIn"
      animationOut="zoomOut"
      animationInTiming={300}
      animationOutTiming={300}
      backdropOpacity={0.6}
      style={styles.modal}
    >
      <View style={styles.container}>
        {/* Icon Container with Animation Effect */}
        <View style={styles.iconContainer}>
          <Image source={icons.bin} style={styles.icon} />
        </View>

        {/* Title */}
        <Text style={[styles.title, language === "ar" && styles.arabicText]}>
          {currentText.title}
        </Text>

        {/* Subtitle */}
        <Text style={[styles.subtitle, language === "ar" && styles.arabicText]}>
          {currentText.subtitle}
        </Text>

        {/* Button Container */}
        <View
          style={[
            styles.buttonContainer,
            language === "ar" && styles.buttonContainerRTL,
          ]}
        >
          {/* Cancel Button */}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.button, styles.cancelButton]}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.cancelButtonText,
                language === "ar" && styles.arabicButtonText,
              ]}
            >
              {currentText.cancel}
            </Text>
          </TouchableOpacity>

          {/* Confirm/Delete Button */}
          <TouchableOpacity
            onPress={handleDelete}
            style={[
              styles.button,
              styles.deleteButton,
              isLoading && styles.deleteButtonLoading,
            ]}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text
                style={[
                  styles.deleteButtonText,
                  language === "ar" && styles.arabicButtonText,
                ]}
              >
                {currentText.confirm}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: "center",
    alignItems: "center",
    margin: 0,
  },
  container: {
    backgroundColor: "white",
    width: screenWidth * 0.85,
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFE5DF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  icon: {
    width: 40,
    height: 40,
    tintColor: "#FF5C39",
    resizeMode: "contain",
  },
  title: {
    fontSize: screenWidth > 380 ? 22 : 20,
    fontWeight: "700",
    color: "#1a1a1a",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: screenWidth > 380 ? 28 : 26,
  },
  subtitle: {
    fontSize: screenWidth > 380 ? 16 : 14,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: screenWidth > 380 ? 22 : 20,
    paddingHorizontal: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  buttonContainerRTL: {
    flexDirection: "row-reverse",
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  cancelButton: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cancelButtonText: {
    color: "#374151",
    fontSize: screenWidth > 380 ? 16 : 14,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#FF5C39",
    shadowColor: "#FF5C39",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  deleteButtonLoading: {
    backgroundColor: "#FF8A6B",
  },
  deleteButtonText: {
    color: "white",
    fontSize: screenWidth > 380 ? 16 : 14,
    fontWeight: "600",
  },
  arabicText: {
    textAlign: "right",
    fontFamily: "System", // You can replace with your Arabic font
  },
  arabicButtonText: {
    textAlign: "center",
    fontFamily: "System", // You can replace with your Arabic font
  },
});

export default Delt;
