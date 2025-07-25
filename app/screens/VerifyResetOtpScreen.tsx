import Header from "@/components/comon/Header";
import { useToast } from "@/components/ui/toast/ToastContext";
import { THEME } from "@/constants";
import { translationVerifyResetOtp } from "@/constants/langs/AuthLang";
import { useAuthLang } from "@/hooks/useAuth";
import { sendOtpToReset, verifyResetOtp } from "@/lib/supabaseAPIS/Auth";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function VerifyResetOtpScreen() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const { showToast } = useToast();
  const { push } = useSafeNavigate();

  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<null | "email" | "otp">(
    null
  );

  const lang = useAuthLang();
  const t = translationVerifyResetOtp[lang];

  // Add this error messages object at the top of your component
  const errorMessages = {
    ar: {
      errorEmail: "يرجى إدخال البريد الإلكتروني",
      errorOtp: "يرجى إدخال رمز التحقق",
      success: "تم التحقق بنجاح",
      otpResent: "تم إرسال رمز التحقق مرة أخرى",
      verificationError: "حدث خطأ أثناء التحقق",
      resendError: "حدث خطأ أثناء إعادة إرسال الرمز",
    },
    en: {
      errorEmail: "Please enter your email",
      errorOtp: "Please enter the verification code",
      success: "Verification successful",
      otpResent: "Verification code sent again",
      verificationError: "Error occurred during verification",
      resendError: "Error occurred while resending code",
    },
    fr: {
      errorEmail: "Veuillez saisir votre email",
      errorOtp: "Veuillez saisir le code de vérification",
      success: "Vérification réussie",
      otpResent: "Code de vérification renvoyé",
      verificationError: "Erreur lors de la vérification",
      resendError: "Erreur lors du renvoi du code",
    },
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Updated handleVerifyOtp function
  const handleVerifyOtp = async () => {
    const errors = errorMessages[lang] || errorMessages.en;

    if (!email.trim()) {
      showToast(t.errorEmail || errors.errorEmail, "error");
      return;
    }

    if (!otp.trim()) {
      showToast(t.errorOtp || errors.errorOtp, "error");
      return;
    }

    setLoading(true);
    const result = await verifyResetOtp(email, otp, lang);
    setLoading(false);

    if (result.success) {
      showToast(t.success || errors.success, "success");
      push("/screens/SetNewPasswordScreen");
    } else {
      showToast(result.error?.message || errors.verificationError, "error");
    }
  };

  interface FormatOtpInput {
    (text: string): string;
  }

  const formatOtpInput: FormatOtpInput = (text) => {
    // Remove any non-numeric characters and limit to 6 digits
    const cleaned = text.replace(/\D/g, "");
    return cleaned.slice(0, 6);
  };

  interface HandleOtpChange {
    (text: string): void;
  }

  const handleOtpChange: HandleOtpChange = (text) => {
    const formatted = formatOtpInput(text);
    setOtp(formatted);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1, backgroundColor: THEME.COLORS.white }}>
        <Header title={""} showBackButton={true} go="r" />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Header Section */}
            <View style={styles.header}>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.subtitle}>{t.subtitle}</Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t.emailLabel}</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t.emailPlaceholder}
                  placeholderTextColor={THEME.COLORS.textLight}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  textAlign="right"
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput(null)}
                  style={[
                    styles.textInput,
                    focusedInput === "email" && styles.textInputFocused,
                    !email.trim() && styles.textInputError,
                  ]}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t.otpLabel}</Text>
                <TextInput
                  value={otp}
                  onChangeText={handleOtpChange}
                  placeholder={t.otpPlaceholder}
                  placeholderTextColor={THEME.COLORS.textLight}
                  keyboardType="numeric"
                  maxLength={6}
                  textAlign="center"
                  onFocus={() => setFocusedInput("otp")}
                  onBlur={() => setFocusedInput(null)}
                  style={[
                    styles.textInput,
                    styles.otpInput,
                    focusedInput === "otp" && styles.textInputFocused,
                    !otp.trim() && styles.textInputError,
                  ]}
                />
                <Text style={styles.otpHelper}>{t.otpHelper(otp.length)}</Text>
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleVerifyOtp}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <View style={styles.buttonContent}>
                    <ActivityIndicator
                      size="small"
                      color={THEME.COLORS.white}
                      style={styles.loader}
                    />
                    <Text style={styles.buttonText}>
                      {loading ? t.verifying : t.verifyButton}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.buttonText}>
                    {loading ? t.verifying : t.verifyButton}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {t.footerText}
                {resendTimer > 0 ? (
                  <Text
                    style={[styles.linkText, { color: THEME.COLORS.textLight }]}
                  >
                    {" "}
                    ({resendTimer}s)
                  </Text>
                ) : (
                  <Text
                    style={styles.linkText}
                    onPress={async () => {
                      setResendTimer(30);
                      const result = await sendOtpToReset(email, lang);

                      // TODO: قم هنا بإرسال OTP من جديد عبر Supabase إذا توفر endpoint لذلك
                      if (result.success) {
                        showToast(t.otpResent, "success");
                        push("/screens/VerifyResetOtpScreen");
                      } else {
                        showToast(
                          result.error?.message || "errors resent",
                          "error"
                        );
                      }
                    }}
                  >
                    {" "}
                    {t.resend}
                  </Text>
                )}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    minHeight: height * 0.8,
  },
  content: {
    flex: 1,
    paddingHorizontal: width * 0.05, // 5% of screen width
    paddingVertical: THEME.SPACING.xxl,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: THEME.SPACING.xxl * 2,
  },
  title: {
    fontSize: width > 380 ? THEME.FONT_SIZE.xl : THEME.FONT_SIZE.lg,
    fontWeight: "bold",
    color: THEME.COLORS.textDark,
    textAlign: "center",
    marginBottom: THEME.SPACING.lg,
  },
  subtitle: {
    fontSize: THEME.FONT_SIZE.md,
    color: THEME.COLORS.textLight,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: THEME.SPACING.md,
  },
  form: {
    marginBottom: THEME.SPACING.xxl * 2,
  },
  inputContainer: {
    marginBottom: THEME.SPACING.xxl,
  },
  inputLabel: {
    fontSize: THEME.FONT_SIZE.md,
    color: THEME.COLORS.textDark,
    marginBottom: THEME.SPACING.md,
    textAlign: "right",
    fontWeight: "500",
  },
  textInput: {
    borderWidth: 1,
    borderColor: THEME.COLORS.border,
    backgroundColor: THEME.COLORS.white,
    paddingHorizontal: THEME.SPACING.xl,
    paddingVertical: width > 380 ? THEME.SPACING.xl : THEME.SPACING.lg,
    borderRadius: THEME.BORDER_RADIUS.lg,
    fontSize: THEME.FONT_SIZE.md,
    color: THEME.COLORS.textDark,
    textAlign: "right",
    minHeight: 50,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textInputFocused: {
    borderColor: THEME.COLORS.primary,
    borderWidth: 2,
    shadowColor: THEME.COLORS.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  textInputError: {
    borderColor: "#FF6B6B",
  },
  otpInput: {
    fontSize: THEME.FONT_SIZE.lg,
    fontWeight: "bold",
    letterSpacing: 8,
    textAlign: "center",
  },
  otpHelper: {
    fontSize: THEME.FONT_SIZE.sm,
    color: THEME.COLORS.textLight,
    textAlign: "center",
    marginTop: THEME.SPACING.sm,
  },
  button: {
    backgroundColor: THEME.COLORS.primary,
    paddingVertical: width > 380 ? THEME.SPACING.xl : THEME.SPACING.lg,
    paddingHorizontal: THEME.SPACING.xl,
    borderRadius: THEME.BORDER_RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    shadowColor: THEME.COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: THEME.COLORS.textLight,
    shadowOpacity: 0.1,
    elevation: 1,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: THEME.COLORS.white,
    fontSize: THEME.FONT_SIZE.md,
    fontWeight: "600",
    textAlign: "center",
  },
  loader: {
    marginRight: THEME.SPACING.md,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: THEME.FONT_SIZE.sm,
    color: THEME.COLORS.textLight,
    textAlign: "center",
  },
  linkText: {
    color: THEME.COLORS.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
