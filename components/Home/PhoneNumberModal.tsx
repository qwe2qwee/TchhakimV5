import { translationProducts } from "@/constants/lang";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import Toast from "react-native-toast-message";

interface PhoneNumberModalProps {
  phoneNumber: string | null;
  isVisible: boolean;
  onClose: () => void;
  lang: "ar" | "en" | "fr"; // Language code
}

const PhoneNumberModal: React.FC<PhoneNumberModalProps> = ({
  phoneNumber,
  isVisible,
  onClose,
  lang = "en",
}) => {
  const [copied, setCopied] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(1));

  const t = translationProducts[lang]; // Get translations for the selected language

  // Show a toast for success or error
  const showToast = (type: "success" | "error", message: string) => {
    Toast.show({
      type,
      text1: type === "success" ? t.title : t.copyError,
      text2: message,
    });
  };

  // Animation for copy button feedback
  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Function to copy phone number to clipboard
  const copyToClipboard = async () => {
    if (!phoneNumber) {
      showToast("error", t.noPhoneNumber);
      return;
    }

    try {
      animateButton();
      await Clipboard.setStringAsync(phoneNumber);
      setCopied(true);
      showToast("success", t.copied || "Phone number copied!");
    } catch (error) {
      console.error("Error copying to clipboard: ", error);
      showToast("error", t.copyError);
    } finally {
      // Reset the copied state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver={true}
      animationOutTiming={300}
      backdropOpacity={0.6}
      style={{ margin: 20 }}
    >
      <View className="bg-white rounded-3xl p-8 mx-4">
        {/* Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-1 bg-gray-300 rounded-full mb-6" />
          <Text className="text-2xl font-bold text-gray-900 text-center">
            {t.title}
          </Text>
        </View>

        {/* Content */}
        {phoneNumber ? (
          <View className="items-center">
            {/* Phone Number Display */}
            <View className="bg-gray-50 rounded-xl p-6 mb-8 w-full border-2 border-gray-100">
              <Text className="text-xl font-mono text-gray-800 text-center tracking-wider">
                {phoneNumber}
              </Text>
            </View>

            {/* Copy Button */}

            <Animated.View
              style={{ transform: [{ scale: scaleAnim }], width: "100%" }}
            >
              <LinearGradient
                colors={
                  copied
                    ? ["#4ade80", "#22c55e"] // green gradient
                    : ["#3b82f6", "#2563eb"] // blue gradient
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  borderRadius: 16,
                  marginBottom: 16,
                  width: "100%",
                }}
              >
                <TouchableOpacity
                  onPress={copyToClipboard}
                  activeOpacity={0.8}
                  disabled={copied}
                  style={{
                    paddingVertical: 16,
                    paddingHorizontal: 24,
                    width: "100%",
                    alignItems: "center",
                  }}
                >
                  <Text className="text-white text-center font-bold text-lg">
                    {copied ? "✓ " + (t.copied || "Copied!") : t.copyButton}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          </View>
        ) : (
          <View className="items-center mb-8">
            <View className="bg-red-50 rounded-xl p-6 border-2 border-red-100">
              <Text className="text-lg text-red-600 text-center font-medium">
                {t.noPhoneNumber}
              </Text>
            </View>
          </View>
        )}

        {/* Close Button */}
        <TouchableOpacity
          className="bg-gray-100 rounded-xl py-4 px-6 border-2 border-gray-200"
          onPress={onClose}
          activeOpacity={0.7}
        >
          <Text className="text-gray-700 text-center font-semibold text-lg">
            {t.closeButton}
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default PhoneNumberModal;
