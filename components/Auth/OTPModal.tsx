import CustomOtpInputs from "@/components/Auth/CustomOtpInputs";
import { useAuthActions, useAuthData } from "@/hooks/useAuth";
import { useAuthStoreStatuss } from "@/stores/useModal";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import Toast from "react-native-toast-message";

interface OTPModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function OTPModal({ isVisible, onClose }: OTPModalProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const router = useRouter();

  // Get data from stores
  const { lang } = useAuthData();
  const { verifyEmailOtp } = useAuthActions();
  const sendVerificationOtp = useAuthStoreStatuss(
    (state) => state.sendVerificationOtp
  );
  const pendingUserData = useAuthStoreStatuss((state) => state.pendingUserData);

  // دوال عرض الرسائل
  const showSuccessMessage = useCallback((message: string) => {
    Toast.show({
      type: "success",
      text1: message,
      position: "top",
      visibilityTime: 2500,
    });
  }, []);

  const showErrorMessage = useCallback((title: string, message?: string) => {
    Toast.show({
      type: "error",
      text1: title,
      text2: message,
      position: "top",
      visibilityTime: 3000,
    });
  }, []);

  // دالة التوجيه بعد النجاح
  const redirectToApp = useCallback(() => {
    router.replace("/(tabs)");
  }, [router]);
  // Countdown timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // Reset on modal open
  useEffect(() => {
    if (isVisible) {
      setCode("");
      setTimeLeft(60);
      setCanResend(false);
    }
  }, [isVisible]);

  const handleSubmit = useCallback(async () => {
    if (code.length !== 6) {
      showErrorMessage("خطأ", "يرجى إدخال رمز مكون من 6 أرقام");
      return;
    }

    if (!pendingUserData?.email) {
      showErrorMessage("خطأ", "بيانات البريد الإلكتروني مفقودة");
      return;
    }

    setLoading(true);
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

      if (result.success) {
        showSuccessMessage("تم التحقق من الحساب بنجاح");
        onClose();
        redirectToApp();
      } else {
        showErrorMessage("خطأ", result.error || "الرمز غير صحيح");
        setCode("");
      }
    } catch (error) {
      console.error("Verification error:", error);
      showErrorMessage("خطأ", "حدث خطأ غير متوقع");
      setCode("");
    } finally {
      setLoading(false);
    }
  }, [
    code,
    pendingUserData,
    lang,
    verifyEmailOtp,
    showSuccessMessage,
    showErrorMessage,
    onClose,
    redirectToApp,
  ]);

  const handleResendCode = useCallback(async () => {
    if (!canResend || resendLoading || !pendingUserData?.email) return;

    setResendLoading(true);
    try {
      await sendVerificationOtp(pendingUserData.email);
      setCode("");
      setTimeLeft(60);
      setCanResend(false);
      showSuccessMessage("تم إرسال رمز جديد");
    } catch (error) {
      console.error("Resend error:", error);
      showErrorMessage("خطأ", "فشل في إرسال الرمز");
    } finally {
      setResendLoading(false);
    }
  }, [
    canResend,
    resendLoading,
    pendingUserData,
    sendVerificationOtp,
    showSuccessMessage,
    showErrorMessage,
  ]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      style={{ margin: 0, justifyContent: "center", alignItems: "center" }}
    >
      <View
        style={{
          backgroundColor: "white",
          borderRadius: 20,
          padding: 20,
          width: "90%",
          maxWidth: 400,
        }}
      >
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
          تحقق من البريد الإلكتروني
        </Text>

        <Text
          style={{
            textAlign: "center",
            color: "#666",
            fontSize: 16,
            marginBottom: 30,
          }}
        >
          تم إرسال رمز التحقق إلى {pendingUserData?.email || ""}
        </Text>

        {/* OTP Input */}
        <View style={{ marginBottom: 20, alignItems: "center" }}>
          <CustomOtpInputs
            numberOfInputs={6}
            onChangeOtp={setCode}
            loading={loading}
            code={code}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={{
            backgroundColor: code.length === 6 ? "#007AFF" : "#ccc",
            padding: 15,
            borderRadius: 12,
            marginBottom: 20,
          }}
          onPress={handleSubmit}
          disabled={loading || code.length !== 6}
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
                جاري التحقق...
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
              تحقق من الرمز
            </Text>
          )}
        </TouchableOpacity>

        {/* Resend Section */}
        <View style={{ alignItems: "center" }}>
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
              }}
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
                    جاري الإرسال...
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
                  إعادة إرسال الرمز
                </Text>
              )}
            </TouchableOpacity>
          ) : (
            <Text style={{ color: "#666", fontSize: 14, textAlign: "center" }}>
              إعادة الإرسال متاحة خلال {formatTime(timeLeft)}
            </Text>
          )}
        </View>

        {/* Close Button */}
        <TouchableOpacity
          onPress={onClose}
          style={{
            marginTop: 15,
            padding: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#007AFF", fontSize: 16 }}>إغلاق</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}
