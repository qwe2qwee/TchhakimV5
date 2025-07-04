// app/modal.tsx - Enhanced Code Verification Modal
import CustomOtpInputs from "@/components/Auth/CustomOtpInputs";
import { translationModal } from "@/constants/langs/AuthLang";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAuthStoreStatuss } from "@/stores/useModal";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Dimensions,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function CodeVerificationModal() {
  const [code, setCode] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  // Get data from Zustand store
  const lang = useAuthStore((state) => state.lang);
  const verifyEmailOtp = useAuthStore((state) => state.verifyEmailOtp);
  const sendVerificationOtp = useAuthStoreStatuss(
    (state) => state.sendVerificationOtp
  );
  const pendingUserData = useAuthStoreStatuss((state) => state.pendingUserData);

  const t = translationModal[lang] || translationModal.en;
  const isPresented = router.canGoBack();

  // Constants
  const MAX_ATTEMPTS = 3;
  const BLOCK_TIME = 300; // 5 minutes in seconds

  // Animation on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Check if we have pending user data
  useEffect(() => {
    if (!pendingUserData?.email) {
      router.back();
    }
  }, [pendingUserData]);

  // Handle Android back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        handleClose();
        return true;
      }
    );

    return () => backHandler.remove();
  }, []);

  // Countdown timer with blocking logic
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      if (isBlocked) {
        setIsBlocked(false);
        setAttempts(0);
      }
      setCanResend(true);
    }
  }, [timeLeft, isBlocked]);

  // Reset on modal open
  useEffect(() => {
    setCode("");
    setTimeLeft(60);
    setCanResend(false);
    setError(null);
    setAttempts(0);
    setIsBlocked(false);
  }, []);

  // Clear error when code changes
  useEffect(() => {
    if (error && code.length > 0) {
      setError(null);
    }
  }, [code, error]);

  const handleSubmit = async () => {
    if (code.length !== 6) {
      setError(t.invalidCodeError || "Please enter a valid 6-digit code");
      return;
    }

    if (!pendingUserData?.email) {
      setError(t.missingDataError || "Missing email data. Please try again.");
      return;
    }

    if (isBlocked) {
      setError(
        t.blockedError || "Too many attempts. Please wait before trying again."
      );
      return;
    }

    setOtpLoading(true);
    setError(null);

    try {
      const result = await verifyEmailOtp(
        pendingUserData.email,
        code,
        {
          name: pendingUserData.name,
          phone: pendingUserData.phone ?? "",
        },
        lang
      );

      if (!result.success) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        if (newAttempts >= MAX_ATTEMPTS) {
          setIsBlocked(true);
          setTimeLeft(BLOCK_TIME);
          setCanResend(false);
          setError(
            t.tooManyAttemptsError ||
              "Too many failed attempts. Please wait 5 minutes before trying again."
          );
        } else {
          const remainingAttempts = MAX_ATTEMPTS - newAttempts;
          const errorMessage = `${
            result.error || "Invalid code"
          }. ${remainingAttempts} attempts remaining.`;
          setError(errorMessage);
        }

        // Clear the code input
        setCode("");

        Toast.show({
          type: "error",
          text1: t.verificationFailed || "Verification Failed",
          text2: result.error || "Please check your code and try again.",
          position: "top",
          visibilityTime: 4000,
        });
        return;
      }

      // Success
      Toast.show({
        type: "success",
        text1: t.accountVerified || "Account Verified",
        text2:
          t.welcomeMessage ||
          "Welcome! Your account has been created successfully.",
        position: "top",
        visibilityTime: 4000,
      });

      // Animate out before navigation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        router.replace("/(tabs)");
      });
    } catch (error) {
      console.error("Verification error:", error);
      const errorMessage =
        t.unexpectedError || "An unexpected error occurred. Please try again.";
      setError(errorMessage);
      setCode("");

      Toast.show({
        type: "error",
        text1: t.verificationError || "Verification Error",
        text2: errorMessage,
        position: "top",
        visibilityTime: 4000,
      });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend || resendLoading || !pendingUserData?.email || isBlocked)
      return;

    setResendLoading(true);
    try {
      await sendVerificationOtp(pendingUserData.email);
      setCode("");
      setTimeLeft(60);
      setCanResend(false);
      setError(null);
      setAttempts(0); // Reset attempts on new code

      Toast.show({
        type: "success",
        text1: t.codeSent || "Code Sent",
        text2:
          t.newCodeSent?.replace("{{email}}", pendingUserData.email) ||
          `New verification code sent to ${pendingUserData.email}`,
        position: "top",
        visibilityTime: 4000,
      });
    } catch (err) {
      console.error("Resend error:", err);
      Toast.show({
        type: "error",
        text1: t.resendFailed || "Failed to Resend",
        text2: t.resendFailedMessage || "Please try again later.",
        position: "top",
        visibilityTime: 4000,
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.back();
    });
  }, [fadeAnim, slideAnim]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getButtonColor = () => {
    if (isBlocked) return "#ff6b6b";
    if (code.length === 6) return "#007AFF";
    return "#ccc";
  };

  const getButtonText = () => {
    if (isBlocked) return t.blockedButton || "Blocked";
    if (otpLoading) return t.verifyingText || "Verifying...";
    return t.verifyCodeButton || "Verify Code";
  };

  return (
    <Animated.View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#00000040",
        opacity: fadeAnim,
      }}
    >
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />

      {/* Dismiss modal when pressing outside */}
      <TouchableOpacity
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
        onPress={handleClose}
        activeOpacity={1}
      />

      {/* Modal Content */}
      <Animated.View
        style={{
          backgroundColor: "white",
          borderRadius: 20,
          padding: 20,
          width: "90%",
          maxWidth: 400,
          maxHeight: screenHeight * 0.8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* Close Button */}
        <TouchableOpacity
          onPress={handleClose}
          style={{
            position: "absolute",
            top: -10,
            right: -10,
            padding: 10,
            backgroundColor: "#f0f0f0",
            borderRadius: 20,
            zIndex: 1,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
            elevation: 3,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "bold", color: "#666" }}>
            ✕
          </Text>
        </TouchableOpacity>

        {/* Header */}
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: 10,
            color: "#333",
          }}
        >
          {t.verifyEmailTitle || "Verify Email"}
        </Text>

        <Text
          style={{
            textAlign: "center",
            color: "#666",
            fontSize: 16,
            lineHeight: 22,
            marginBottom: 30,
          }}
        >
          {t.verifyEmailDescription?.replace(
            "{{email}}",
            pendingUserData?.email || ""
          ) || `Code sent to ${pendingUserData?.email || ""}`}
        </Text>

        {/* Attempts indicator */}
        {attempts > 0 && !isBlocked && (
          <View
            style={{
              alignItems: "center",
              marginBottom: 15,
              padding: 8,
              backgroundColor: "#fff3cd",
              borderRadius: 8,
              borderLeftWidth: 4,
              borderLeftColor: "#ffc107",
            }}
          >
            <Text style={{ color: "#856404", fontSize: 14, fontWeight: "500" }}>
              {t.attemptsRemaining?.replace(
                "{{count}}",
                (MAX_ATTEMPTS - attempts).toString()
              ) || `${MAX_ATTEMPTS - attempts} attempts remaining`}
            </Text>
          </View>
        )}

        {/* Blocked indicator */}
        {isBlocked && (
          <View
            style={{
              alignItems: "center",
              marginBottom: 15,
              padding: 12,
              backgroundColor: "#ffebee",
              borderRadius: 8,
              borderLeftWidth: 4,
              borderLeftColor: "#f44336",
            }}
          >
            <Text
              style={{
                color: "#c62828",
                fontSize: 14,
                fontWeight: "500",
                textAlign: "center",
              }}
            >
              {t.blockedMessage?.replace("{{time}}", formatTime(timeLeft)) ||
                `Account temporarily blocked. Try again in ${formatTime(
                  timeLeft
                )}`}
            </Text>
          </View>
        )}

        {/* OTP Input */}
        <View style={{ marginBottom: 20, alignItems: "center" }}>
          <CustomOtpInputs
            numberOfInputs={6}
            onChangeOtp={setCode}
            loading={otpLoading}
            disabled={isBlocked}
            code={code}
          />
        </View>

        {/* Error Message */}
        {error && (
          <View
            style={{
              backgroundColor: "#ffebee",
              padding: 12,
              borderRadius: 8,
              marginBottom: 15,
              borderLeftWidth: 4,
              borderLeftColor: "#f44336",
            }}
          >
            <Text
              style={{
                color: "#c62828",
                textAlign: "center",
                fontSize: 14,
                fontWeight: "500",
              }}
            >
              {error}
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={{
            backgroundColor: getButtonColor(),
            padding: 15,
            borderRadius: 12,
            marginBottom: 20,
            shadowColor:
              code.length === 6 && !isBlocked ? "#007AFF" : "transparent",
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 2,
          }}
          onPress={handleSubmit}
          disabled={otpLoading || code.length !== 6 || isBlocked}
          activeOpacity={0.8}
        >
          {otpLoading ? (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator color="white" size="small" />
              <Text
                style={{
                  color: "white",
                  marginLeft: 10,
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                {t.verifyingText || "Verifying..."}
              </Text>
            </View>
          ) : (
            <Text
              style={{
                color: code.length === 6 && !isBlocked ? "white" : "#666",
                textAlign: "center",
                fontSize: 16,
                fontWeight: "bold",
              }}
            >
              {getButtonText()}
            </Text>
          )}
        </TouchableOpacity>

        {/* Resend Section */}
        <View
          style={{
            alignItems: "center",
            borderTopWidth: 1,
            borderTopColor: "#eee",
            paddingTop: 20,
          }}
        >
          {canResend && !isBlocked ? (
            <TouchableOpacity
              onPress={handleResendCode}
              disabled={resendLoading}
              style={{
                padding: 12,
                backgroundColor: "#f0f8ff",
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#007AFF",
                minWidth: 120,
              }}
              activeOpacity={0.7}
            >
              {resendLoading ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ActivityIndicator size="small" color="#007AFF" />
                  <Text
                    style={{
                      marginLeft: 8,
                      color: "#007AFF",
                      fontWeight: "500",
                    }}
                  >
                    {t.sendingNewCode || "Sending..."}
                  </Text>
                </View>
              ) : (
                <Text
                  style={{
                    color: "#007AFF",
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  {t.resendCodeButton || "Resend Code"}
                </Text>
              )}
            </TouchableOpacity>
          ) : (
            <Text style={{ color: "#666", fontSize: 14, textAlign: "center" }}>
              {isBlocked
                ? t.blockedResendMessage?.replace(
                    "{{time}}",
                    formatTime(timeLeft)
                  ) || `Resend blocked. Try again in ${formatTime(timeLeft)}`
                : t.resendAvailableIn?.replace(
                    "{{time}}",
                    formatTime(timeLeft)
                  ) || `Resend available in ${formatTime(timeLeft)}`}
            </Text>
          )}
        </View>

        {/* Go Back Link */}
        {isPresented && (
          <View style={{ marginTop: 15, alignItems: "center" }}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={{ color: "#007AFF", fontSize: 16 }}>
                ← {t.goBackButton || "Go back"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}
