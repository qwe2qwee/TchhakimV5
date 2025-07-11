// app/modal.tsx - Responsive Code Verification Modal
import CustomOtpInputs from "@/components/Auth/CustomOtpInputs";
import { THEME, useResponsive } from "@/constants"; // Import your theme
import { translationModal } from "@/constants/langs/AuthLang";
import { useAuthActions, useAuthData } from "@/hooks/useAuth";
import { useAuthStoreStatuss } from "@/stores/useModal";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function CodeVerificationModal() {
  const [code, setCode] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);

  // Get responsive dimensions
  const { width, height, fontSize } = useResponsive();

  // Get data from Zustand store
  const { lang } = useAuthData();
  const { verifyEmailOtp } = useAuthActions();
  const sendVerificationOtp = useAuthStoreStatuss(
    (state) => state.sendVerificationOtp
  );
  const pendingUserData = useAuthStoreStatuss((state) => state.pendingUserData);

  const t = translationModal[lang] || translationModal.en;
  const isPresented = router.canGoBack();

  // Constants
  const MAX_ATTEMPTS = 3;
  const BLOCK_TIME = 300; // 5 minutes in seconds

  // Check if we have pending user data
  useEffect(() => {
    if (!pendingUserData?.email) {
      router.back();
    }
  }, [pendingUserData]);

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

      router.replace("/(tabs)");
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
      setAttempts(0);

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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getButtonColor = () => {
    if (isBlocked) return THEME.COLORS.error;
    if (code.length === 6) return THEME.COLORS.primary;
    return THEME.COLORS.textLight;
  };

  const getButtonText = () => {
    if (isBlocked) return t.blockedButton || "Blocked";
    if (otpLoading) return t.verifyingText || "Verifying...";
    return t.verifyCodeButton || "Verify Code";
  };

  const styles = {
    container: {
      flex: 1,
      backgroundColor: THEME.COLORS.background,
      paddingHorizontal: width(5), // 5% of screen width
      paddingTop: height(5), // 5% of screen height
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center" as const,
      paddingVertical: THEME.SPACING.xl,
    },
    header: {
      fontSize: fontSize(THEME.FONT_SIZE.xl),
      fontWeight: "bold" as const,
      textAlign: "center" as const,
      marginBottom: THEME.SPACING.lg,
      color: THEME.COLORS.textDark,
      paddingHorizontal: THEME.SPACING.md,
    },
    description: {
      textAlign: "center" as const,
      color: THEME.COLORS.textLight,
      fontSize: fontSize(THEME.FONT_SIZE.md),
      lineHeight: fontSize(THEME.FONT_SIZE.md) * 1.4,
      marginBottom: THEME.SPACING.xxl,
      paddingHorizontal: THEME.SPACING.lg,
    },
    warningContainer: {
      alignItems: "center" as const,
      marginBottom: THEME.SPACING.xl,
      paddingHorizontal: THEME.SPACING.md,
      paddingVertical: THEME.SPACING.lg,
      backgroundColor: "#fff3cd",
      borderRadius: THEME.BORDER_RADIUS.md,
      borderLeftWidth: 4,
      borderLeftColor: "#ffc107",
      marginHorizontal: THEME.SPACING.md,
    },
    warningText: {
      color: "#856404",
      fontSize: fontSize(THEME.FONT_SIZE.sm),
      fontWeight: "500" as const,
      textAlign: "center" as const,
    },
    blockedContainer: {
      alignItems: "center" as const,
      marginBottom: THEME.SPACING.xl,
      paddingHorizontal: THEME.SPACING.md,
      paddingVertical: THEME.SPACING.lg,
      backgroundColor: "#ffebee",
      borderRadius: THEME.BORDER_RADIUS.md,
      borderLeftWidth: 4,
      borderLeftColor: THEME.COLORS.error,
      marginHorizontal: THEME.SPACING.md,
    },
    blockedText: {
      color: "#c62828",
      fontSize: fontSize(THEME.FONT_SIZE.sm),
      fontWeight: "500" as const,
      textAlign: "center" as const,
    },
    otpContainer: {
      marginBottom: THEME.SPACING.xxl,
      alignItems: "center" as const,
      paddingHorizontal: THEME.SPACING.md,
    },
    errorContainer: {
      backgroundColor: "#ffebee",
      paddingHorizontal: THEME.SPACING.md,
      paddingVertical: THEME.SPACING.lg,
      borderRadius: THEME.BORDER_RADIUS.md,
      marginBottom: THEME.SPACING.xl,
      borderLeftWidth: 4,
      borderLeftColor: THEME.COLORS.error,
      marginHorizontal: THEME.SPACING.md,
    },
    errorText: {
      color: "#c62828",
      textAlign: "center" as const,
      fontSize: fontSize(THEME.FONT_SIZE.sm),
      fontWeight: "500" as const,
    },
    submitButton: {
      backgroundColor: getButtonColor(),
      paddingVertical: THEME.SPACING.xl,
      borderRadius: THEME.BORDER_RADIUS.lg,
      marginBottom: THEME.SPACING.xxl,
      marginHorizontal: THEME.SPACING.md,
    },
    submitButtonContent: {
      flexDirection: "row" as const,
      justifyContent: "center" as const,
      alignItems: "center" as const,
    },
    submitButtonText: {
      color:
        code.length === 6 && !isBlocked
          ? THEME.COLORS.white
          : THEME.COLORS.white,
      textAlign: "center" as const,
      fontSize: fontSize(THEME.FONT_SIZE.md),
      fontWeight: "bold" as const,
    },
    loadingText: {
      color: THEME.COLORS.white,
      marginLeft: THEME.SPACING.md,
      fontSize: fontSize(THEME.FONT_SIZE.md),
      fontWeight: "600" as const,
    },
    resendSection: {
      alignItems: "center" as const,
      borderTopWidth: 1,
      borderTopColor: THEME.COLORS.border,
      paddingTop: THEME.SPACING.xxl,
      paddingHorizontal: THEME.SPACING.md,
    },
    resendButton: {
      paddingHorizontal: THEME.SPACING.xl,
      paddingVertical: THEME.SPACING.lg,
      backgroundColor: "#f0f8ff",
      borderRadius: THEME.BORDER_RADIUS.md,
      borderWidth: 1,
      borderColor: THEME.COLORS.primary,
      minWidth: width(30), // 30% of screen width
    },
    resendButtonContent: {
      flexDirection: "row" as const,
      alignItems: "center" as const,
      justifyContent: "center" as const,
    },
    resendButtonText: {
      color: THEME.COLORS.primary,
      fontWeight: "bold" as const,
      textAlign: "center" as const,
      fontSize: fontSize(THEME.FONT_SIZE.md),
    },
    resendLoadingText: {
      marginLeft: THEME.SPACING.md,
      color: THEME.COLORS.primary,
      fontWeight: "500" as const,
      fontSize: fontSize(THEME.FONT_SIZE.md),
    },
    resendDisabledText: {
      color: THEME.COLORS.textLight,
      fontSize: fontSize(THEME.FONT_SIZE.sm),
      textAlign: "center" as const,
      paddingHorizontal: THEME.SPACING.md,
    },
    goBackContainer: {
      marginTop: THEME.SPACING.xl,
      alignItems: "center" as const,
      paddingHorizontal: THEME.SPACING.md,
    },
    goBackText: {
      color: THEME.COLORS.primary,
      fontSize: fontSize(THEME.FONT_SIZE.md),
    },
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Text style={styles.header}>
          {t.verifyEmailTitle || "Verify Email"}
        </Text>

        <Text style={styles.description}>
          {t.verifyEmailDescription?.replace(
            "{{email}}",
            pendingUserData?.email || ""
          ) || `Code sent to ${pendingUserData?.email || ""}`}
        </Text>

        {/* Attempts indicator */}
        {attempts > 0 && !isBlocked && (
          <View style={styles.warningContainer}>
            <Text style={styles.warningText}>
              {t.attemptsRemaining?.replace(
                "{{count}}",
                (MAX_ATTEMPTS - attempts).toString()
              ) || `${MAX_ATTEMPTS - attempts} attempts remaining`}
            </Text>
          </View>
        )}

        {/* Blocked indicator */}
        {isBlocked && (
          <View style={styles.blockedContainer}>
            <Text style={styles.blockedText}>
              {t.blockedMessage?.replace("{{time}}", formatTime(timeLeft)) ||
                `Account temporarily blocked. Try again in ${formatTime(
                  timeLeft
                )}`}
            </Text>
          </View>
        )}

        {/* OTP Input */}
        <View style={styles.otpContainer}>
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
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={otpLoading || code.length !== 6 || isBlocked}
          activeOpacity={0.8}
        >
          {otpLoading ? (
            <View style={styles.submitButtonContent}>
              <ActivityIndicator color={THEME.COLORS.white} size="small" />
              <Text style={styles.loadingText}>
                {t.verifyingText || "Verifying..."}
              </Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>{getButtonText()}</Text>
          )}
        </TouchableOpacity>

        {/* Resend Section */}
        <View style={styles.resendSection}>
          {canResend && !isBlocked ? (
            <TouchableOpacity
              onPress={handleResendCode}
              disabled={resendLoading}
              style={styles.resendButton}
              activeOpacity={0.7}
            >
              {resendLoading ? (
                <View style={styles.resendButtonContent}>
                  <ActivityIndicator
                    size="small"
                    color={THEME.COLORS.primary}
                  />
                  <Text style={styles.resendLoadingText}>
                    {t.sendingNewCode || "Sending..."}
                  </Text>
                </View>
              ) : (
                <Text style={styles.resendButtonText}>
                  {t.resendCodeButton || "Resend Code"}
                </Text>
              )}
            </TouchableOpacity>
          ) : (
            <Text style={styles.resendDisabledText}>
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
          <View style={styles.goBackContainer}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.goBackText}>
                ← {t.goBackButton || "Go back"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
