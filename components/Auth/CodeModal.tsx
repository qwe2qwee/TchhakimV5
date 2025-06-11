// CodeModal.tsx

import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { icons } from "../../constants";
import CustomOtpInputs from "./CustomOtpInputs";
// Import your toast library or custom toast util:
import { translationModal } from "@/constants/langs/AuthLang";
import Toast from "react-native-toast-message"; // or your own
// Import translation hook:

interface CodeModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
  onResend?: () => Promise<void>;
  loading?: boolean;
  error?: string | null;
  email?: string;
  load?: boolean;
  lang: "en" | "ar" | "fr";
}

const { width: screenWidth } = Dimensions.get("window");

const CodeModal: React.FC<CodeModalProps> = ({
  visible,
  onClose,
  onSubmit,
  onResend,
  loading,
  load,
  error,
  email = "",
  lang,
}) => {
  const [code, setCode] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const t = translationModal[lang] || translationModal.en;

  t.cancelVerificationTitle;

  // Animation values
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const successAnimation = useRef(new Animated.Value(0)).current;
  const logoAnimation = useRef(new Animated.Value(0)).current;
  const contentAnimation = useRef(new Animated.Value(0)).current;

  // Debug logs
  useEffect(() => {
    console.log("CodeModal visible prop changed:", visible);
    console.log("CodeModal props:", { visible, email, loading, error });
  }, [visible, email, loading, error]);

  // Countdown timer effect
  useEffect(() => {
    if (visible && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
  }, [visible, timeLeft]);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      setCode("");
      setTimeLeft(60);
      setCanResend(false);

      // Reset animations
      logoAnimation.setValue(0);
      contentAnimation.setValue(0);
      successAnimation.setValue(0);
      shakeAnimation.setValue(0);

      // Start entrance animation
      const timer = setTimeout(() => {
        Animated.sequence([
          Animated.timing(logoAnimation, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.back(1.1)),
            useNativeDriver: true,
          }),
          Animated.timing(contentAnimation, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();
      }, 100);

      return () => clearTimeout(timer);
    } else {
      // Reset animations when modal closes
      logoAnimation.setValue(0);
      contentAnimation.setValue(0);
      successAnimation.setValue(0);
      shakeAnimation.setValue(0);
    }
  }, [visible]);

  // Error shake animation
  useEffect(() => {
    if (error && visible) {
      Animated.sequence([
        Animated.timing(shakeAnimation, {
          toValue: 8,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: -8,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 4,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start();

      // Show error toast as well (optional):
      if (error) {
        Toast.show({
          type: "error",
          text1: t.resendFailed, // or a more specific key if desired
          text2: error,
        });
      }
    }
  }, [error, visible, t, shakeAnimation]);

  // Success animation when code is complete
  useEffect(() => {
    if (code.length === 6 && visible) {
      Animated.spring(successAnimation, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      successAnimation.setValue(0);
    }
  }, [code, visible]);

  const handleSubmit = () => {
    if (code.length === 6) {
      onSubmit(code);
      setOtpSent(true);
    }
  };

  const handleClose = () => {
    Alert.alert(t.cancelVerificationTitle, t.cancelVerificationMessage, [
      { text: t.continueVerification, style: "cancel" },
      {
        text: t.cancelButton,
        style: "destructive",
        onPress: () => {
          setCode("");
          setTimeLeft(60);
          setCanResend(false);
          onClose();
        },
      },
    ]);
  };

  const handleResendCode = async () => {
    if (!canResend || resendLoading || !onResend) return;

    setResendLoading(true);

    try {
      // Show a toast indicating sending started
      Toast.show({
        type: "info",
        text1: t.sendingNewCode,
      });

      await onResend();

      // Reset timer
      setCode("");
      setTimeLeft(60);
      setCanResend(false);

      // Show success toast
      Toast.show({
        type: "success",
        text1: t.newCodeSentSuccess,
      });

      // Trigger a small success animation on the UI if desired
      Animated.sequence([
        Animated.timing(successAnimation, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(successAnimation, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err) {
      // Show error toast
      Toast.show({
        type: "error",
        text1: t.resendFailed,
      });
    } finally {
      setResendLoading(false);
    }
  };

  const isSubmitDisabled = loading || code.length !== 6;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Animated styles
  const logoScale = logoAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });
  const logoTranslateY = logoAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 0],
  });
  const contentOpacity = contentAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const contentTranslateY = contentAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });
  const successScale = successAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02],
  });

  return (
    <Modal
      isVisible={visible}
      useNativeDriver={true}
      onBackdropPress={handleClose}
      onSwipeComplete={handleClose}
      swipeDirection="down"
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={400}
      animationOutTiming={300}
      backdropOpacity={0.5}
      backdropTransitionInTiming={300}
      backdropTransitionOutTiming={300}
      avoidKeyboard={true}
      style={{
        margin: 0,
        justifyContent: "center",
        alignItems: "center",
      }}
      supportedOrientations={["portrait", "landscape"]}
      propagateSwipe={true}
    >
      <Animated.View
        className="bg-white rounded-3xl mx-4 overflow-hidden"
        style={{
          width: Math.min(screenWidth - 32, 400),
          maxHeight: "90%",
          transform: [{ translateX: shakeAnimation }],
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 20,
          },
          shadowOpacity: 0.25,
          shadowRadius: 25,
          elevation: 25,
        }}
      >
        {/* Header */}
        <View className="relative">
          {/* Background effect */}
          <View
            className="absolute inset-0"
            style={{
              backgroundColor: "#f8fafc",
              opacity: 0.8,
            }}
          />

          <View className="px-6 pt-8 pb-6 relative">
            <TouchableOpacity
              onPress={handleClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
              activeOpacity={0.7}
            >
              <Image source={icons.close} className="w-4 h-4" />
            </TouchableOpacity>

            {/* Animated Logo */}
            <Animated.View
              style={{
                transform: [
                  { scale: logoScale },
                  { translateY: logoTranslateY },
                ],
                alignItems: "center",
              }}
            >
              <View
                className="bg-white rounded-2xl p-4 mb-4"
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.15,
                  shadowRadius: 12,
                  elevation: 8,
                }}
              >
                <Image source={icons.sendpassLogo} className="w-16 h-20" />
              </View>
            </Animated.View>

            <Animated.View
              style={{
                opacity: contentOpacity,
                transform: [{ translateY: contentTranslateY }],
              }}
            >
              <Text className="text-3xl font-bold text-center mb-3 text-gray-900">
                {t.verifyEmailTitle}
              </Text>
              <Text className="text-center text-gray-600 text-base leading-6 px-2">
                {t.verifyEmailDescription.replace("{{email}}", email)}
              </Text>
            </Animated.View>
          </View>
        </View>

        {/* Content */}
        <Animated.View
          style={{
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          }}
          className="px-6 pb-8"
        >
          {/* OTP Input */}
          <View className="mb-6">
            <CustomOtpInputs
              numberOfInputs={6}
              onChangeOtp={setCode}
              loading={loading}
            />
          </View>

          {/* Error handled via toast in useEffect */}

          {/* Submit Button */}
          <TouchableOpacity
            className={`rounded-2xl py-4 px-8 mb-6 ${
              isSubmitDisabled ? "bg-gray-200" : "bg-blue-600"
            }`}
            onPress={handleSubmit}
            disabled={isSubmitDisabled}
            activeOpacity={0.8}
            style={{
              shadowColor: isSubmitDisabled ? "transparent" : "#3B82F6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: isSubmitDisabled ? 0 : 6,
            }}
          >
            {loading ? (
              <View className="flex-row items-center justify-center">
                <ActivityIndicator color="#fff" size="small" />
                <Text className="text-white font-semibold text-base ml-3">
                  {t.verifyingText}
                </Text>
              </View>
            ) : (
              <Text
                className={`font-semibold text-base text-center ${
                  isSubmitDisabled ? "text-gray-500" : "text-white"
                }`}
              >
                {t.verifyCodeButton} {load ? "..." : ""}
              </Text>
            )}
          </TouchableOpacity>

          {/* Resend Section */}
          <View className="items-center border-t border-gray-100 pt-6">
            {canResend ? (
              <TouchableOpacity
                className="py-3 px-6 bg-gray-50 rounded-xl"
                disabled={loading || resendLoading}
                onPress={handleResendCode}
                activeOpacity={0.7}
                style={{
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                {resendLoading ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator color="#3B82F6" size="small" />
                    <Text className="text-blue-600 text-sm ml-2 font-medium">
                      {t.sendingNewCode}
                    </Text>
                  </View>
                ) : (
                  <Text className="text-blue-600 text-sm font-semibold">
                    {t.resendCodeButton}
                  </Text>
                )}
              </TouchableOpacity>
            ) : (
              <View className="bg-gray-50 px-4 py-2 rounded-full">
                <Text className="text-gray-600 text-sm font-medium">
                  {t.resendAvailableIn.replace(
                    "{{time}}",
                    formatTime(timeLeft)
                  )}
                </Text>
              </View>
            )}
          </View>

          {/* Help Text */}
          <Text className="text-xs text-gray-500 text-center mt-4 leading-5">
            {t.havingTrouble}
          </Text>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

CodeModal.displayName = "CodeModal";

export default CodeModal;
