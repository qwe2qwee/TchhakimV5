import { translationProducts } from "@/constants/lang";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  ColorValue,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import Toast from "react-native-toast-message";

interface PhoneNumberModalProps {
  phoneNumber: string | null;
  isVisible: boolean;
  onClose: () => void;
  lang: "ar" | "en" | "fr"; // Language code
}

const PhoneNumberModal: React.FC<PhoneNumberModalProps> = React.memo(
  ({ phoneNumber, isVisible, onClose, lang = "en" }) => {
    const [copied, setCopied] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const copyTimeoutRef = useRef<number | null>(null);

    // استخدام useMemo لتجنب إعادة حساب الترجمات في كل render
    const translations = useMemo(() => translationProducts[lang], [lang]);

    // تحسين showToast باستخدام useCallback لتجنب إعادة الإنشاء
    const showToast = useCallback(
      (type: "success" | "error", message: string) => {
        Toast.show({
          type,
          text1:
            type === "success" ? translations.title : translations.copyError,
          text2: message,
        });
      },
      [translations.title, translations.copyError]
    );

    // تحسين animateButton باستخدام useCallback
    const animateButton = useCallback(() => {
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
    }, [scaleAnim]);

    // تحسين copyToClipboard باستخدام useCallback
    const copyToClipboard = useCallback(async () => {
      if (!phoneNumber) {
        showToast("error", translations.noPhoneNumber);
        return;
      }

      try {
        animateButton();
        await Clipboard.setStringAsync(phoneNumber);
        setCopied(true);
        showToast("success", translations.copied || "Phone number copied!");
      } catch (error) {
        console.error("Error copying to clipboard: ", error);
        showToast("error", translations.copyError);
      } finally {
        // تنظيف الـ timeout السابق إذا كان موجود
        if (copyTimeoutRef.current) {
          clearTimeout(copyTimeoutRef.current);
        }
        // إعادة ضبط حالة النسخ بعد ثانيتين
        copyTimeoutRef.current = setTimeout(() => {
          setCopied(false);
          copyTimeoutRef.current = null;
        }, 2000);
      }
    }, [
      phoneNumber,
      animateButton,
      showToast,
      translations.noPhoneNumber,
      translations.copied,
      translations.copyError,
    ]);

    // تحسين إدارة الموارد - تنظيف الـ timeout عند إلغاء المكون
    React.useEffect(() => {
      return () => {
        if (copyTimeoutRef.current) {
          clearTimeout(copyTimeoutRef.current);
        }
      };
    }, []);

    // تحسين إدارة الـ copied state عند إغلاق المودال
    React.useEffect(() => {
      if (!isVisible && copied) {
        setCopied(false);
        if (copyTimeoutRef.current) {
          clearTimeout(copyTimeoutRef.current);
          copyTimeoutRef.current = null;
        }
      }
    }, [isVisible, copied]);

    // تحسين الألوان باستخدام useMemo
    const gradientColors = useMemo<[ColorValue, ColorValue]>(
      () => (copied ? ["#4ade80", "#22c55e"] : ["#3b82f6", "#2563eb"]),
      [copied]
    );

    // تحسين النص باستخدام useMemo
    const copyButtonText = useMemo(
      () =>
        copied
          ? "✓ " + (translations.copied || "Copied!")
          : translations.copyButton,
      [copied, translations.copied, translations.copyButton]
    );

    // تحسين محتوى المودال
    const modalContent = useMemo(() => {
      if (!phoneNumber) {
        return (
          <View className="items-center mb-8">
            <View className="bg-red-50 rounded-xl p-6 border-2 border-red-100">
              <Text className="text-lg text-red-600 text-center font-medium">
                {translations.noPhoneNumber}
              </Text>
            </View>
          </View>
        );
      }

      return (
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
              colors={gradientColors}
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
                  {copyButtonText}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      );
    }, [
      phoneNumber,
      translations.noPhoneNumber,
      scaleAnim,
      gradientColors,
      copyToClipboard,
      copied,
      copyButtonText,
    ]);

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
              {translations.title}
            </Text>
          </View>

          {/* Content */}
          {modalContent}

          {/* Close Button */}
          <TouchableOpacity
            className="bg-gray-100 rounded-xl py-4 px-6 border-2 border-gray-200"
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text className="text-gray-700 text-center font-semibold text-lg">
              {translations.closeButton}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }
);

// إضافة displayName للمكون لتسهيل التطوير
PhoneNumberModal.displayName = "PhoneNumberModal";

export default PhoneNumberModal;
