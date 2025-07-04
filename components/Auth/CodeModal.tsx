// CodeModal using absolute positioning instead of react-native-modal
import { translationModal } from "@/constants/langs/AuthLang";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CustomOtpInputs from "./CustomOtpInputs";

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

const CodeModal: React.FC<CodeModalProps> = ({
  visible,
  onClose,
  onSubmit,
  onResend,
  loading = false,
  load = false,
  error,
  email = "",
  lang = "en",
}) => {
  const [code, setCode] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));

  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;
  const t = translationModal[lang] || translationModal.en;

  // Animation effects
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  // Countdown timer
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

  // Reset when modal opens
  useEffect(() => {
    if (visible) {
      setCode("");
      setTimeLeft(60);
      setCanResend(false);
    }
  }, [visible]);

  const handleSubmit = () => {
    if (code.length === 6) {
      onSubmit(code);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const handleResendCode = async () => {
    if (!canResend || resendLoading || !onResend) return;

    setResendLoading(true);
    try {
      await onResend();
      setCode("");
      setTimeLeft(60);
      setCanResend(false);
    } catch (err) {
      console.error("Resend error:", err);
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 999,
        opacity: fadeAnim,
      }}
    >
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
          transform: [{ scale: scaleAnim }],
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
            borderRadius: 15,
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
          {t.verifyEmailDescription?.replace("{{email}}", email) ||
            `Code sent to ${email}`}
        </Text>

        {/* OTP Input */}
        <View style={{ marginBottom: 20, alignItems: "center" }}>
          <CustomOtpInputs
            numberOfInputs={6}
            onChangeOtp={setCode}
            loading={loading}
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
            backgroundColor: code.length === 6 ? "#007AFF" : "#ccc",
            padding: 15,
            borderRadius: 10,
            marginBottom: 20,
            shadowColor: code.length === 6 ? "#007AFF" : "transparent",
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 2,
          }}
          onPress={handleSubmit}
          disabled={loading || code.length !== 6}
          activeOpacity={0.8}
        >
          {loading ? (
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
                color: code.length === 6 ? "white" : "#666",
                textAlign: "center",
                fontSize: 16,
                fontWeight: "bold",
              }}
            >
              {t.verifyCodeButton || "Verify Code"}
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
          {canResend ? (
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
            <Text style={{ color: "#666", fontSize: 14 }}>
              {t.resendAvailableIn?.replace("{{time}}", formatTime(timeLeft)) ||
                `Resend available in ${formatTime(timeLeft)}`}
            </Text>
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
};

export default CodeModal;
