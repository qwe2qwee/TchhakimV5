import BackButton from "@/components/Home/Details/Backbottun";
import { useToast } from "@/components/ui/toast/ToastContext";
import { THEME } from "@/constants";
import { translationForgotPassword } from "@/constants/langs/AuthLang";
import { useAuthLang } from "@/hooks/useAuth";
import { sendOtpToReset } from "@/lib/supabaseAPIS/Auth";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { router } from "expo-router";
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
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const lang = useAuthLang();
  const t = translationForgotPassword[lang];
  const { showToast } = useToast();
  const { push } = useSafeNavigate();

  const handleSendOtp = async () => {
    if (!email.trim()) {
      showToast(t.errorEmptyEmail, "error");
      return;
    }

    setLoading(true);
    const result = await sendOtpToReset(email, lang);
    setLoading(false);

    if (result.success) {
      showToast(t.sendCode, "success");
      push("/screens/VerifyResetOtpScreen");
    } else {
      showToast(result.error?.message || "failed verying", "error");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SafeAreaView style={{ flex: 1 }}>
          <BackButton go="l" variant="primary" />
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
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={[
                    styles.textInput,
                    isFocused && styles.textInputFocused,
                    !email.trim() && styles.textInputError,
                  ]}
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleSendOtp}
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
                    <Text style={styles.buttonText}>{t.sending}</Text>
                  </View>
                ) : (
                  <Text style={styles.buttonText}>{t.sendCode}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {t.rememberPassword}{" "}
                <Text style={styles.linkText} onPress={() => router.back()}>
                  {t.backToLogin}
                </Text>
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.COLORS.background,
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
