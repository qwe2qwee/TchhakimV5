import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthActions, useAuthData, useAuthError } from "@/hooks/useAuth";
import { useAuthStoreStatuss } from "@/stores/useModal";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import { translationSignUp } from "../../constants/langs/AuthLang";
import { useToast } from "../ui/toast/ToastContext";
import { FormField } from "./FormField";

type FieldKey = "name" | "email" | "phone" | "password";

export default React.memo(function SignUpForm() {
  // State
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>(
    {}
  );
  const [loading, setLoading] = useState(false);

  // Toast
  const { showToast } = useToast();
  const showSuccessMessage = useCallback(
    (msg: string) => showToast(msg, "success"),
    [showToast]
  );
  const showErrorMessage = useCallback(
    (msg: string) => showToast(msg, "error"),
    [showToast]
  );

  // Navigation & Auth
  const { push, replace } = useSafeNavigate();
  const { lang } = useAuthData();
  const { signUp, setAuthError } = useAuthActions();
  const authError = useAuthError();
  const supabaseError = useAuthStoreStatuss((state) => state.authError);

  // Translations
  const translations = useMemo(
    () => translationSignUp[lang] || translationSignUp.en,
    [lang]
  );

  // Cleanup on unmount
  useEffect(() => () => setAuthError(null), [setAuthError]);

  // ✅ تحسين validation
  const validateField = useCallback(
    (key: FieldKey, value?: string) => {
      const fieldValue = value !== undefined ? value : form[key];
      let message: string | undefined;

      switch (key) {
        case "name":
          if (
            !fieldValue?.toString().trim() ||
            fieldValue.toString().trim().length < 2
          ) {
            message = translations.nameRequired;
          }
          break;
        case "email":
          if (
            !fieldValue ||
            !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fieldValue.toString())
          ) {
            message = translations.invalidEmail;
          }
          break;
        case "phone":
          if (
            !fieldValue?.toString().trim() ||
            fieldValue.toString().trim().length < 8
          ) {
            message = translations.phoneRequired;
          }
          break;
        case "password":
          if (!fieldValue || fieldValue.toString().length < 6) {
            message = translations.passwordTooShort;
          }
          break;
      }

      setErrors((prev) => {
        if (prev[key] === message) return prev;
        return { ...prev, [key]: message };
      });

      return !message;
    },
    [form, translations]
  );

  // General validator uses field validator
  const validate = useCallback(() => {
    (Object.keys(form) as FieldKey[]).forEach((key) => validateField(key));
    return Object.values(errors).every((e) => !e);
  }, [form, errors, validateField]);

  // ✅ تحسين handleChange
  const handleChange = useCallback(
    (key: FieldKey, value: string) => {
      setForm((prev) => {
        if (prev[key] === value) return prev; // منع التحديث غير الضروري
        return { ...prev, [key]: value };
      });
      if (errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }
      setAuthError(null);
    },
    [errors, setAuthError]
  );

  const handlePhoneChange = useCallback(
    (raw: string, formatted: string) => {
      setForm((prev) => ({ ...prev, phone: formatted }));
      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
      setAuthError(null);
    },
    [errors, setAuthError]
  );

  const handleBlur = useCallback(
    (key: FieldKey) => {
      setTouched((prev) => ({ ...prev, [key]: true }));
      validateField(key);
    },
    [validateField]
  );

  const redirectToApp = useCallback(() => {
    setForm({ name: "", email: "", phone: "", password: "" });
    replace("/(tabs)");
  }, [replace]);

  const getErrorMessage = useCallback(
    (err: string) => {
      if (err.includes("email")) return translations.emailExists;
      if (err.includes("phone")) return translations.phoneExists;
      return err;
    },
    [translations]
  );

  const handleSignUp = useCallback(async () => {
    // mark all touched
    setTouched({ name: true, email: true, phone: true, password: true });
    // validate all
    (Object.keys(form) as FieldKey[]).forEach((key) => validateField(key));
    if (!validate()) {
      return;
    }

    setLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signUp(
        form.email,
        form.password,
        { name: form.name, phone: form.phone },
        lang
      );

      if (!result.success) {
        showErrorMessage(
          getErrorMessage(result.error || translations.signUpFailed)
        );
      } else if (result.needsVerification) {
        showSuccessMessage(translations.verificationCodeSent);
        useAuthStoreStatuss.getState().setPendingUserData({
          email: form.email,
          name: form.name,
          phone: form.phone,
        });
        push("/modal");
      } else {
        showSuccessMessage(translations.AccountCreated);
        redirectToApp();
      }
    } catch {
      showErrorMessage(translations.unexpectedError);
    } finally {
      setLoading(false);
    }
  }, [
    form,
    errors,
    validate,
    validateField,
    signUp,
    lang,
    getErrorMessage,
    showErrorMessage,
    showSuccessMessage,
    redirectToApp,
    translations,
    push,
    setAuthError,
  ]);

  const isFormValid = useMemo(
    () =>
      form.name.trim().length >= 2 &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email) &&
      form.phone.trim().length >= 8 &&
      form.password.length >= 6,
    [form]
  );

  return (
    <View style={styles.container}>
      {/* عرض الخطأ العام */}
      {(authError || supabaseError) && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {getErrorMessage(authError || supabaseError || "")}
          </Text>
        </View>
      )}

      {/* Name */}
      <FormField
        title={translations.namePlaceholder}
        value={form.name}
        placeholder={translations.namePlaceholder}
        onBlur={() => handleBlur("name")}
        handleChangeText={(v) => handleChange("name", v)}
        error={!!(touched.name && errors.name)}
        editable={!loading}
        autoCapitalize="words"
        returnKeyType="next"
      />
      {touched.name && errors.name && (
        <Text style={styles.fieldErrorText}>{errors.name}</Text>
      )}

      {/* Email */}
      <FormField
        title={translations.emailPlaceholder}
        value={form.email}
        placeholder={translations.emailPlaceholder}
        handleChangeText={(v) => handleChange("email", v)}
        onBlur={() => handleBlur("email")}
        error={!!(touched.email && errors.email)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
      />
      {touched.email && errors.email && (
        <Text style={styles.fieldErrorText}>{errors.email}</Text>
      )}

      {/* Phone */}
      <FormField
        title="Phone"
        value={form.phone}
        placeholder={translations.phonePlaceholder}
        handleChangeText={handleChange.bind(null, "phone")}
        error={!!errors.phone}
        onBlur={() => handleBlur("phone")}
        editable={!loading}
        isPhoneNumber
        maxLength={8}
        keyboardType="phone-pad"
        returnKeyType="next"
      />
      {touched.phone && errors.phone && (
        <Text style={styles.fieldErrorText}>{errors.phone}</Text>
      )}

      {/* Password */}
      <FormField
        title={translations.passwordPlaceholder}
        value={form.password}
        placeholder={translations.passwordPlaceholder}
        handleChangeText={(v) => handleChange("password", v)}
        onBlur={() => handleBlur("password")}
        error={!!(touched.password && errors.password)}
        secureTextEntry
        maxLength={18}
        autoComplete="password"
        returnKeyType="done"
      />
      {touched.password && errors.password && (
        <Text style={styles.fieldErrorText}>{errors.password}</Text>
      )}

      {/* Submit */}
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
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.buttonText}>
              {translations.creatingAccount}
            </Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>{translations.signUp}</Text>
        )}
      </TouchableOpacity>

      {/* Policy */}
      <Text style={styles.policyText}>
        {translations.agreeText}{" "}
        <Text
          style={styles.policyLink}
          onPress={() => push("/screens/TermsPage")}
        >
          {translations.policiesText}
        </Text>
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    width: "100%",
    maxWidth: 576,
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
    paddingVertical: 12,
    paddingHorizontal: 20,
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
