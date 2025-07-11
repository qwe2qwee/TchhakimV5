import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import { useAuthActions, useAuthData, useAuthError } from "@/hooks/useAuth";
import { useAuthStoreStatuss } from "@/stores/useModal";
import { translationSignUp } from "../../constants/langs/AuthLang";
import { FormField } from "./FormField";

// استخدام React.memo لتحسين الأداء
export default React.memo(function SignUpForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);

  const router = useRouter();

  const { lang } = useAuthData();
  const { signUp, setAuthError } = useAuthActions();
  const authError = useAuthError();

  // استدعاء أجزاء من Zustand store
  const setPendingUserData = useAuthStoreStatuss(
    (state) => state.setPendingUserData
  );
  const supabaseError = useAuthStoreStatuss((state) => state.authError);

  // تنظيف الموارد عند إلغاء التحميل
  useEffect(() => {
    return () => {
      setAuthError(null);
    };
  }, [setAuthError]);

  // ترجمة النصوص
  const translations = useMemo(
    () => translationSignUp[lang] || translationSignUp["en"],
    [lang]
  );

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

  // دالة تغيير قيم الحقول
  const handleChange = useCallback(
    (key: "name" | "email" | "phone" | "password", value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      // مسح الأخطاء عند الكتابة
      if (errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }
      setAuthError(null);
    },
    [errors, setAuthError]
  );

  const handleBlur = useCallback(
    (key: "name" | "email" | "phone" | "password") => {
      const value = form[key];
      const newErrors = { ...errors };

      if (key === "name" && (!value || value.trim().length < 2)) {
        newErrors.name = translations.nameRequired || "Name is required";
      }

      if (
        key === "email" &&
        (!value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))
      ) {
        newErrors.email =
          translations.invalidEmail || "Please enter a valid email";
      }

      if (key === "phone" && (!value || value.trim().length < 8)) {
        newErrors.phone =
          translations.phoneRequired || "Phone number is required";
      }

      if (key === "password" && (!value || value.length < 6)) {
        newErrors.password =
          translations.passwordTooShort ||
          "Password must be at least 6 characters";
      }

      setErrors(newErrors);
    },
    [form, errors, translations]
  );

  // دالة التحقق من صحة البيانات
  const validate = useCallback(() => {
    const newErrors: {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
    } = {};

    // التحقق من الاسم
    if (!form.name || form.name.trim().length < 2) {
      newErrors.name = translations.nameRequired || "Name is required";
    }

    // التحقق من البريد الإلكتروني
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      newErrors.email =
        translations.invalidEmail || "Please enter a valid email";
    }

    // التحقق من رقم الهاتف
    if (!form.phone || form.phone.length < 8) {
      newErrors.phone =
        translations.phoneRequired || "Phone number is required";
    }

    // التحقق من كلمة المرور
    if (!form.password || form.password.length < 6) {
      newErrors.password =
        translations.passwordTooShort ||
        "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, translations]);

  // دالة التوجيه بعد النجاح
  const redirectToApp = useCallback(() => {
    setForm({ name: "", email: "", phone: "", password: "" });
    router.replace("/(tabs)");
  }, [router]);

  // دالة معالجة الأخطاء
  const getErrorMessage = useCallback(
    (error: string) => {
      if (error.includes("email")) {
        return translations.emailExists || "This email is already registered";
      }
      if (error.includes("phone")) {
        return (
          translations.phoneExists || "This phone number is already registered"
        );
      }
      return error || translations.signUpFailed || "Registration failed";
    },
    [translations]
  );

  // دالة التسجيل
  const handleSignUp = useCallback(async () => {
    if (!validate()) return;

    setLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signUp(
        form.email,
        form.password,
        {
          name: form.name,
          phone: form.phone,
        },
        lang
      );

      if (!result.success) {
        const errorMessage = getErrorMessage(result.error || "");
        showErrorMessage(
          translations.signUpFailed || "Registration Failed",
          errorMessage
        );
        return;
      }

      if (result.needsVerification) {
        showSuccessMessage(
          translations.verificationCodeSent ||
            "Verification code sent to your email"
        );

        setPendingUserData({
          email: form.email,
          name: form.name,
          phone: form.phone,
        });

        router.push("/modal");
      } else {
        showSuccessMessage(
          translations.AccountCreated || "Account created successfully!"
        );
        redirectToApp();
      }
    } catch (error) {
      console.error("Sign up error:", error);
      const errorMessage =
        translations.unexpectedError || "An unexpected error occurred";
      showErrorMessage(
        translations.signUpFailed || "Registration Failed",
        errorMessage
      );
    } finally {
      setLoading(false);
    }
  }, [
    validate,
    signUp,
    form,
    lang,
    getErrorMessage,
    showErrorMessage,
    showSuccessMessage,
    redirectToApp,
    translations,
    setAuthError,
    router,
  ]);

  // دالة الانتقال لصفحة الشروط
  const handlePrivacyPolicy = useCallback(() => {
    router.push("/screens/TermsPage");
  }, [router]);

  // حساب ما إذا كان النموذج صالح
  const isFormValid = useMemo(() => {
    return (
      form.name.trim().length >= 2 &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email) &&
      form.phone.length >= 8 &&
      form.password.length >= 6
    );
  }, [form]);

  return (
    <View style={styles.container}>
      {/* عرض الخطأ العام */}
      {authError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{authError}</Text>
        </View>
      )}

      {/* حقل الاسم */}
      <FormField
        title="Name"
        value={form.name}
        onBlur={() => handleBlur("name")}
        placeholder={translations.namePlaceholder}
        handleChangeText={handleChange.bind(null, "name")}
        error={!!errors.name}
        editable={!loading}
        autoCapitalize="words"
        returnKeyType="next"
      />
      {errors.name && <Text style={styles.fieldErrorText}>{errors.name}</Text>}

      {/* حقل البريد الإلكتروني */}
      <FormField
        title="Email"
        value={form.email}
        placeholder={translations.emailPlaceholder}
        handleChangeText={handleChange.bind(null, "email")}
        error={!!errors.email}
        onBlur={() => handleBlur("email")}
        editable={!loading}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
      />
      {errors.email && (
        <Text style={styles.fieldErrorText}>{errors.email}</Text>
      )}

      {/* حقل رقم الهاتف */}
      <FormField
        title="Phone"
        value={form.phone}
        placeholder={translations.phonePlaceholder}
        handleChangeText={handleChange.bind(null, "phone")}
        error={!!errors.phone}
        onBlur={() => handleBlur("phone")}
        editable={!loading}
        keyboardType="phone-pad"
        returnKeyType="next"
      />
      {errors.phone && (
        <Text style={styles.fieldErrorText}>{errors.phone}</Text>
      )}

      {/* حقل كلمة المرور */}
      <FormField
        title="Password"
        value={form.password}
        placeholder={translations.passwordPlaceholder}
        handleChangeText={handleChange.bind(null, "password")}
        error={!!errors.password}
        editable={!loading}
        onBlur={() => handleBlur("password")}
        secureTextEntry={true}
        returnKeyType="done"
        autoComplete="password"
      />
      {errors.password && (
        <Text style={styles.fieldErrorText}>{errors.password}</Text>
      )}

      {/* زر التسجيل */}
      <TouchableOpacity
        style={[
          styles.buttonBase,
          isFormValid && !loading
            ? styles.submitButtonActive
            : styles.submitButtonDisabled,
        ]}
        onPress={handleSignUp}
        disabled={!isFormValid || loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.buttonText}>
              {translations.creatingAccount || "Creating account..."}
            </Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>
            {translations.signUp || "Sign Up"}
          </Text>
        )}
      </TouchableOpacity>

      {/* نص الشروط والسياسات */}
      <Text style={styles.policyText}>
        {translations.agreeText || "By signing up, you agree to our"}{" "}
        <Text style={styles.policyLink} onPress={handlePrivacyPolicy}>
          {translations.policiesText || "Terms & Privacy Policy"}
        </Text>
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    maxWidth: 576,
    width: "100%",
    alignSelf: "center",
  },
  errorContainer: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
  },
  fieldErrorText: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 24,
  },
  buttonBase: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginTop: 24,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonActive: {
    backgroundColor: "#FF6E4E",
  },
  submitButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  buttonText: {
    color: "#FFFFFF",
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
  policyText: {
    color: "#6B7280",
    fontSize: 12,
    textAlign: "center",
    marginTop: 16,
  },
  policyLink: {
    color: "#FF6E4E",
    textDecorationLine: "underline",
  },
});
