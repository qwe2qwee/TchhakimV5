import Header from "@/components/comon/Header";
import { useToast } from "@/components/ui/toast/ToastContext";
import { THEME } from "@/constants";
import { translationNewPassword } from "@/constants/langs/AuthLang";
import { useAuthLang } from "@/hooks/useAuth";
import { resetPasswordAfterOtp } from "@/lib/supabaseAPIS/Auth";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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

// Error messages in multiple languages
const errorMessages = {
  ar: {
    enterNewPassword: "يرجى إدخال كلمة المرور الجديدة",
    passwordMismatch: "كلمتا المرور غير متطابقتين",
    passwordTooShort: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
    resetSuccess: "تم إعادة تعيين كلمة المرور بنجاح",
    resetError: "حدث خطأ أثناء إعادة تعيين كلمة المرور",
  },
  en: {
    enterNewPassword: "Please enter the new password",
    passwordMismatch: "Passwords do not match",
    passwordTooShort: "Password must be at least 6 characters",
    resetSuccess: "Password reset successfully",
    resetError: "Error occurred while resetting password",
  },
  fr: {
    enterNewPassword: "Veuillez saisir le nouveau mot de passe",
    passwordMismatch: "Les mots de passe ne correspondent pas",
    passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères",
    resetSuccess: "Mot de passe réinitialisé avec succès",
    resetError: "Erreur lors de la réinitialisation du mot de passe",
  },
};

export default function SetNewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<
    null | "password" | "confirm"
  >(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { showToast } = useToast();
  const { replace } = useSafeNavigate();

  const lang = useAuthLang();
  const t = translationNewPassword[lang];
  const errors = errorMessages[lang] || errorMessages.en; // Fallback to English if language not found

  const mapFeedback = (key: string) => {
    const feedbackMap: { [key: string]: string } = {
      "8 أحرف على الأقل": t.feedbackLength,
      "حرف كبير": t.feedbackUpper,
      "حرف صغير": t.feedbackLower,
      رقم: t.feedbackNumber,
      "رمز خاص": t.feedbackSymbol,
      "At least 8 characters": t.feedbackLength,
      "Uppercase letter": t.feedbackUpper,
      "Lowercase letter": t.feedbackLower,
      Number: t.feedbackNumber,
      "Special character": t.feedbackSymbol,
    };

    return feedbackMap[key] || key;
  };

  interface PasswordStrengthResult {
    strength: number;
    feedback: string[];
  }

  const passwordStrength = (password: string): PasswordStrengthResult => {
    let strength = 0;
    let feedback: string[] = [];

    if (password.length >= 8) {
      strength += 1;
    } else {
      feedback.push("8 أحرف على الأقل");
    }

    if (/[A-Z]/.test(password)) {
      strength += 1;
    } else {
      feedback.push("حرف كبير");
    }

    if (/[a-z]/.test(password)) {
      strength += 1;
    } else {
      feedback.push("حرف صغير");
    }

    if (/[0-9]/.test(password)) {
      strength += 1;
    } else {
      feedback.push("رقم");
    }

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      strength += 1;
    } else {
      feedback.push("رمز خاص");
    }

    return { strength, feedback };
  };

  const getStrengthColor = (strength: number): string => {
    if (strength <= 2) return THEME.COLORS.error;
    if (strength <= 3) return "#F59E0B";
    if (strength <= 4) return "#10B981";
    return THEME.COLORS.success;
  };

  const getStrengthText = (strength: number): string => {
    if (strength <= 2) return "ضعيفة";
    if (strength <= 3) return "متوسطة";
    if (strength <= 4) return "قوية";
    return "قوية جداً";
  };

  const handleResetPassword = async () => {
    if (!password.trim()) {
      showToast(errors.enterNewPassword, "error");
      return;
    }

    if (password !== confirm) {
      showToast(errors.passwordMismatch, "error");
      return;
    }

    if (password.length < 6) {
      showToast(errors.passwordTooShort, "error");
      return;
    }

    setLoading(true);
    const result = await resetPasswordAfterOtp(password, lang);
    setLoading(false);

    if (result.success) {
      showToast(t.confirmLabel || errors.resetSuccess, "success");
      replace("/(auth)");
    } else {
      showToast(result.error?.message || errors.resetError, "error");
    }
  };

  const { strength, feedback } = passwordStrength(password);
  const isPasswordMatch = password && confirm && password === confirm;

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
              <View style={styles.iconContainer}>
                <Ionicons
                  name="lock-closed"
                  size={32}
                  color={THEME.COLORS.primary}
                />
              </View>
              <Text style={styles.title}>{t.title}</Text>
              <Text style={styles.subtitle}>{t.subtitle}</Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t.passwordLabel}</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    placeholder={t.passwordPlaceholder}
                    placeholderTextColor={THEME.COLORS.textLight}
                    textAlign="right"
                    onFocus={() => setFocusedInput("password")}
                    onBlur={() => setFocusedInput(null)}
                    style={[
                      styles.textInput,
                      styles.passwordInput,
                      focusedInput === "password" && styles.textInputFocused,
                      !password.trim() && styles.textInputError,
                    ]}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color={THEME.COLORS.textLight}
                    />
                  </TouchableOpacity>
                </View>

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBar}>
                      {[...Array(5)].map((_, i) => (
                        <View
                          key={i}
                          style={[
                            styles.strengthSegment,
                            i < strength && {
                              backgroundColor: getStrengthColor(strength),
                            },
                          ]}
                        />
                      ))}
                    </View>
                    <Text
                      style={[
                        styles.strengthText,
                        { color: getStrengthColor(strength) },
                      ]}
                    >
                      {getStrengthText(strength)}
                    </Text>
                  </View>
                )}

                {/* Password Requirements */}
                {password.length > 0 && feedback.length > 0 && (
                  <View style={styles.requirementsContainer}>
                    <Text style={styles.requirementsTitle}>
                      {t.requirementsTitle}
                    </Text>
                    {feedback.map((req, index) => (
                      <Text key={index} style={styles.requirementItem}>
                        • {mapFeedback(req)}
                      </Text>
                    ))}
                  </View>
                )}
              </View>

              {/* Confirm Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{t.confirmLabel}</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    secureTextEntry={!showConfirmPassword}
                    value={confirm}
                    onChangeText={setConfirm}
                    placeholder={t.confirmPlaceholder}
                    placeholderTextColor={THEME.COLORS.textLight}
                    textAlign="right"
                    onFocus={() => setFocusedInput("confirm")}
                    onBlur={() => setFocusedInput(null)}
                    style={[
                      styles.textInput,
                      styles.passwordInput,
                      focusedInput === "confirm" && styles.textInputFocused,
                      !confirm.trim() && styles.textInputError,
                      confirm && !isPasswordMatch && styles.textInputError,
                    ]}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeIcon}
                  >
                    <Ionicons
                      name={showConfirmPassword ? "eye-off" : "eye"}
                      size={20}
                      color={THEME.COLORS.textLight}
                    />
                  </TouchableOpacity>
                </View>

                {/* Password Match Indicator */}
                {confirm.length > 0 && (
                  <View style={styles.matchContainer}>
                    <Ionicons
                      name={
                        isPasswordMatch ? "checkmark-circle" : "close-circle"
                      }
                      size={16}
                      color={
                        isPasswordMatch
                          ? THEME.COLORS.success
                          : THEME.COLORS.error
                      }
                    />
                    <Text
                      style={[
                        styles.matchText,
                        {
                          color: isPasswordMatch
                            ? THEME.COLORS.success
                            : THEME.COLORS.error,
                        },
                      ]}
                    >
                      {isPasswordMatch ? t.passwordMatch : t.passwordNotMatch}
                    </Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleResetPassword}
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
                      {loading ? t.resetting : t.resetButton}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.buttonText}>{t.resetButton}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {t.footerText}
                <Text
                  style={styles.linkText}
                  onPress={() => replace("/(auth)")}
                >
                  {t.loginLink}
                </Text>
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
    paddingHorizontal: width * 0.05,
    paddingVertical: THEME.SPACING.xxl,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: THEME.SPACING.xxl * 2,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: THEME.SPACING.xl,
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
  passwordContainer: {
    position: "relative",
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
  passwordInput: {
    paddingLeft: 50,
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
    borderColor: THEME.COLORS.error,
  },
  eyeIcon: {
    position: "absolute",
    left: THEME.SPACING.xl,
    top: "50%",
    transform: [{ translateY: -10 }],
  },
  strengthContainer: {
    marginTop: THEME.SPACING.md,
  },
  strengthBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: THEME.SPACING.sm,
  },
  strengthSegment: {
    height: 4,
    flex: 1,
    backgroundColor: THEME.COLORS.border,
    marginHorizontal: 1,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: THEME.FONT_SIZE.sm,
    textAlign: "center",
    fontWeight: "600",
  },
  requirementsContainer: {
    marginTop: THEME.SPACING.md,
    padding: THEME.SPACING.lg,
    backgroundColor: "#FEF3F2",
    borderRadius: THEME.BORDER_RADIUS.md,
  },
  requirementsTitle: {
    fontSize: THEME.FONT_SIZE.sm,
    color: THEME.COLORS.error,
    fontWeight: "600",
    marginBottom: THEME.SPACING.sm,
    textAlign: "right",
  },
  requirementItem: {
    fontSize: THEME.FONT_SIZE.sm,
    color: THEME.COLORS.error,
    textAlign: "right",
    marginBottom: 2,
  },
  matchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: THEME.SPACING.md,
  },
  matchText: {
    fontSize: THEME.FONT_SIZE.sm,
    marginLeft: THEME.SPACING.sm,
    fontWeight: "500",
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
