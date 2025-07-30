import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthActions, useAuthData, useAuthError } from "@/hooks/useAuth";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import {
  translationLogin,
  translationSignUp,
} from "../../constants/langs/AuthLang";
import { useToast } from "../ui/toast/ToastContext";
import { FormField } from "./FormField";

// تحسين 1: استخدام React.memo لتجنب إعادة الرسم غير الضرورية
export default React.memo(function SignInForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const { showToast } = useToast();

  const { push, replace } = useSafeNavigate();

  const isOnline = useNetworkStatus();

  // ✅ استبدله بـ
  const { lang } = useAuthData();
  const { signIn, signInAsGuest, setAuthError } = useAuthActions();
  const authError = useAuthError();

  // تحسين 3: تنظيف الموارد بشكل صحيح
  useEffect(() => {
    return () => {
      setAuthError(null);
      // تنظيف أي timers أو listeners أخرى
    };
  }, [setAuthError]);

  // تحسين 4: استخدام useMemo للحسابات المكلفة
  const translations = useMemo(
    () => ({
      login: translationLogin[lang],
      signUp: translationSignUp[lang],
    }),
    [lang]
  );

  // تحسين 5: تخزين دوال Toast في useCallback
  const showSuccessMessage = useCallback((message: string) => {
    showToast(message, "success");
  }, []);

  const showErrorMessage = useCallback((title: string, message?: string) => {
    showToast(message || title, "error");
  }, []);

  // تحسين 6: تحسين دالة handleChange
  const handleChange = useCallback(
    (key: "email" | "password", value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      // تنظيف الأخطاء فقط إذا كانت موجودة
      setErrors((prev) => {
        if (prev[key]) {
          return { ...prev, [key]: undefined };
        }
        return prev;
      });
      setAuthError(null);
    },
    [setAuthError]
  );

  // تحسين 7: تحسين دالة التحقق
  const validate = useCallback(() => {
    const newErrors: { email?: string; password?: string } = {};

    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      newErrors.email =
        translations.login.invalidEmail || "Please enter a valid email address";
    }

    if (!form.password || form.password.length < 6) {
      newErrors.password =
        translations.login.invalidPassword ||
        "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form.email, form.password, translations.login]);

  // تحسين 8: تحسين دالة التوجيه
  const redirectToApp = useCallback(() => {
    setForm({ email: "", password: "" });
    // استخدام requestAnimationFrame بدلاً من setTimeout
    requestAnimationFrame(() => {
      replace("/(tabs)");
    });
  }, [replace]);

  // تحسين 9: تحسين معالجة الأخطاء
  const getErrorMessage = useCallback(
    (error: string) => {
      if (error.includes("Invalid login credentials")) {
        return (
          translations.login.invalidCredentials ||
          "Invalid email or password. Please check your credentials."
        );
      }
      if (error.includes("Email not confirmed")) {
        return (
          translations.login.emailNotConfirmed ||
          "Please verify your email address before signing in."
        );
      }
      if (error.includes("too many requests")) {
        return (
          translations.login.tooManyRequests ||
          "Too many login attempts. Please wait a moment and try again."
        );
      }
      return (
        error ||
        translations.login.loginFailed ||
        "Login failed. Please try again."
      );
    },
    [translations.login]
  );

  const handleSignIn = useCallback(async () => {
    if (!validate()) return;

    setLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signIn(form.email, form.password, lang);

      if (!result.success) {
        const errorMessage = getErrorMessage(result.error || "");
        showErrorMessage(
          translations.login.loginFailed || "Login Failed",
          errorMessage
        );
        setErrors({ email: errorMessage });
        return;
      }

      showSuccessMessage(translations.login.welcomeBack || "Welcome back!");
      redirectToApp();
    } catch (error) {
      console.error("Sign in exception:", error);
      const errorMessage =
        translations.login.unexpectedError ||
        "An unexpected error occurred. Please try again.";
      showErrorMessage(
        translations.login.loginFailed || "Login Failed",
        errorMessage
      );
      setErrors({ email: errorMessage });
    } finally {
      setLoading(false);
    }
  }, [
    validate,
    signIn,
    form.email,
    form.password,
    lang,
    getErrorMessage,
    showErrorMessage,
    showSuccessMessage,
    redirectToApp,
    translations.login,
    setAuthError,
  ]);

  const handleGuestSignIn = useCallback(async () => {
    // إذا لم يكن متصل بالإنترنت، اذهب مباشرة للصفحة الرئيسية
    if (!isOnline) {
      push("/(tabs)");
      return; // إيقاف تنفيذ باقي الكود
    }

    // إذا كان متصل بالإنترنت، قم بتسجيل الدخول كضيف
    setGuestLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signInAsGuest();

      if (result.success) {
        showSuccessMessage(
          translations.login.guestWelcome ||
            "Welcome! You're browsing as a guest."
        );
        redirectToApp();
      } else {
        const errorMessage =
          result.error ||
          translations.login.guestSessionFailed ||
          "Failed to create guest session";

        console.error("Guest sign in error:", errorMessage);
        showErrorMessage(
          translations.login.guestSessionError || "Guest Sign In Failed",
          errorMessage
        );
        setErrors({ email: errorMessage });
      }
    } catch (error) {
      console.error("Guest sign in error:", error);
      const errorMessage =
        translations.login.guestSessionError ||
        "Failed to create guest session. Please try again.";
      showErrorMessage(
        translations.login.guestSessionError || "Guest Sign In Failed",
        errorMessage
      );
      setErrors({ email: errorMessage });
    } finally {
      setGuestLoading(false);
    }
  }, [
    isOnline, // إضافة isOnline للـ dependencies
    signInAsGuest,
    showSuccessMessage,
    showErrorMessage,
    redirectToApp,
    translations.login,
    setAuthError,
    push, // إضافة router للـ dependencies
  ]);

  const handleForgotPassword = useCallback(() => {
    push("/screens/ForgotPasswordScreen");
  }, [push]);

  // تحسين 10: حساب الحالة المحسّنة
  const isLoading = useMemo(
    () => loading || guestLoading,
    [loading, guestLoading]
  );

  // تحسين 11: تجميع الأساليب المشتركة
  const buttonStyle = useMemo(
    () => ({
      base: "h-14 rounded-2xl items-center justify-center",
      primary: "bg-primary shadow-wideLight",
      primaryDisabled: "bg-primary/70 shadow-wideLight",
      secondary: "bg-[#F0F0F0] mt-3",
      secondaryDisabled: "bg-gray-300 mt-3",
    }),
    []
  );

  return (
    <View style={styles.container}>
      {/* عرض الخطأ العام */}
      {authError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{authError}</Text>
        </View>
      )}

      <FormField
        title="Email"
        value={form.email}
        placeholder={translations.signUp.emailPlaceholder}
        handleChangeText={handleChange.bind(null, "email")}
        error={!!errors.email}
        editable={!isLoading}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      {errors.email && (
        <Text style={styles.fieldErrorText}>{errors.email}</Text>
      )}

      <FormField
        title="Password"
        value={form.password}
        placeholder={translations.login.passwordPlaceholder}
        handleChangeText={handleChange.bind(null, "password")}
        error={!!errors.password}
        editable={!isLoading}
        returnKeyType="go"
        secureTextEntry={true}
        autoComplete="password"
      />

      {errors.password && (
        <Text style={styles.fieldErrorText}>{errors.password}</Text>
      )}

      {/* رابط نسيان كلمة المرور */}
      <TouchableOpacity
        style={[
          styles.forgotPasswordContainer,
          lang === "ar"
            ? { alignSelf: "flex-end" } // يمين
            : { alignSelf: "flex-start" }, // يسار
        ]}
        onPress={handleForgotPassword}
        disabled={isLoading}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.forgotPasswordText,
            lang === "ar" && { textAlign: "right" },
          ]}
        >
          {translations.login.forgotPassword}
        </Text>
      </TouchableOpacity>

      {/* زر تسجيل الدخول */}
      <TouchableOpacity
        style={[
          styles.buttonBase,
          loading ? styles.primaryButtonDisabled : styles.primaryButton,
        ]}
        onPress={handleSignIn}
        activeOpacity={0.85}
        disabled={isLoading}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.primaryButtonText}>
              {translations.login.signingIn || "Signing in..."}
            </Text>
          </View>
        ) : (
          <Text style={styles.primaryButtonText}>
            {translations.login.login}
          </Text>
        )}
      </TouchableOpacity>

      {/* زر تسجيل الدخول كضيف */}
      <TouchableOpacity
        style={[
          styles.buttonBase,
          guestLoading
            ? styles.secondaryButtonDisabled
            : styles.secondaryButton,
        ]}
        onPress={handleGuestSignIn}
        activeOpacity={0.85}
        disabled={isLoading}
      >
        {guestLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#666" size="small" />
            <Text style={styles.secondaryButtonText}>
              {translations.login.connectingAsGuest || "Connecting as guest..."}
            </Text>
          </View>
        ) : (
          <Text style={styles.secondaryButtonText}>
            {translations.login.guestLogin}
          </Text>
        )}
      </TouchableOpacity>

      {/* نص المساعدة */}
      <Text style={styles.helpText}>{translations.login.guestModeHelp}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    padding: 0,
    paddingHorizontal: 24,
    maxWidth: 576, // max-w-xl equivalent
    width: "100%",
    alignSelf: "center",
  },
  errorContainer: {
    backgroundColor: "#FEF2F2", // bg-red-50
    borderColor: "#FECACA", // border-red-200
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#DC2626", // text-red-600
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
  },
  fieldErrorText: {
    color: "#EF4444", // text-red-500
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 24,
  },
  forgotPasswordContainer: {
    marginBottom: 40,
  },
  forgotPasswordText: {
    color: "#FF6E4E", // primary color
    fontSize: 14,
    textDecorationLine: "underline",
  },
  buttonBase: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginBottom: 12,
    marginHorizontal: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: "#FF6E4E", // primary color
  },
  primaryButtonDisabled: {
    backgroundColor: "#FCA5A5", // lighter primary color for disabled state
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 18,
    letterSpacing: 0.5,
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: "#F3F4F6", // light gray background
    borderColor: "#D1D5DB",
    borderWidth: 1,
  },
  secondaryButtonDisabled: {
    backgroundColor: "#E5E7EB", // darker gray for disabled state
  },
  secondaryButtonText: {
    color: "#666666",
    fontWeight: "600",
    fontSize: 18,
    letterSpacing: 0.5,
    marginLeft: 8,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  helpText: {
    color: "#6B7280", // text-gray-500
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
});
