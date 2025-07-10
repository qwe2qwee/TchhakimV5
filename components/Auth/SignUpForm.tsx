// Ultra-Performance Optimized SignUpForm with Advanced Battery & Memory Efficiency
import { SignUpSchema } from "@/constants/Schemas";
import { useAuthActions, useAuthData } from "@/hooks/useAuth";
import { useAuthStoreStatuss } from "@/stores/useModal";
import {
  FIELD_ORDER,
  INITIAL_STATE,
  SignUpFormProps,
  SignUpFormType,
} from "@/types/authTypes";
import { router } from "expo-router";
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Dimensions,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { useDebouncedCallback } from "use-debounce";
import { z } from "zod";
import { translationSignUp } from "../../constants/langs/AuthLang";
import { FormField } from "./FormField";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";
import { ProgressBar } from "./ProgressBar";

// 📱 Get screen dimensions once and cache
const SCREEN_DIMENSIONS = Dimensions.get("window");
const { width: screenWidth, height: screenHeight } = SCREEN_DIMENSIONS;

// 🎯 Pre-calculate responsive breakpoints (avoid recalculation)
const DEVICE_TYPE = {
  isSmall: screenWidth < 350,
  isMedium: screenWidth >= 350 && screenWidth < 400,
  isLarge: screenWidth >= 400,
};

// 🚀 Memoized dynamic sizing function
const getDynamicSize = (small: number, medium: number, large: number) => {
  if (DEVICE_TYPE.isSmall) return small;
  if (DEVICE_TYPE.isMedium) return medium;
  return large;
};

// 📏 Pre-calculate common sizes to avoid repeated calculations
const RESPONSIVE_SIZES = {
  containerPadding: getDynamicSize(12, 16, 20),
  titleFontSize: getDynamicSize(20, 22, 24),
  buttonHeight: getDynamicSize(48, 52, 56),
  toastTopOffset: getDynamicSize(40, 50, 60),
  marginVertical: getDynamicSize(10, 15, 20),
  maxWidth: getDynamicSize(340, 380, 420),
  progressHeight: getDynamicSize(6, 8, 8),
  buttonFontSize: getDynamicSize(14, 16, 18),
  policyFontSize: getDynamicSize(11, 12, 13),
};

// 🎯 Define which fields need debounced validation (performance optimization)
const DEBOUNCED_FIELDS = new Set<keyof SignUpFormType>(["email", "password"]);

// 🎯 Memoized Toast Hook with better UX
const useToast = () => {
  const showToast = useCallback(
    (
      type: "success" | "error" | "info" | "warning",
      title: string,
      message?: string
    ) => {
      const visibilityTime = type === "error" ? 4000 : 3000;

      // Hide previous toast to prevent overlap
      Toast.hide();

      Toast.show({
        type,
        text1: title,
        text2: message,
        position: "top",
        visibilityTime,
        topOffset: RESPONSIVE_SIZES.toastTopOffset,
        swipeable: true,
      });
    },
    []
  );

  return useMemo(
    () => ({
      showSuccessToast: (title: string, message?: string) =>
        showToast("success", title, message),
      showErrorToast: (title: string, message?: string) =>
        showToast("error", title, message),
      showInfoToast: (title: string, message?: string) =>
        showToast("info", title, message),
      showWarningToast: (title: string, message?: string) =>
        showToast("warning", title, message),
    }),
    [showToast]
  );
};

// 🎯 Memoized Field Processing Functions
const processFieldValue = (
  key: keyof SignUpFormType,
  value: string
): string => {
  // Only trim for non-password and non-phone fields
  return key === "password" || key === "phone" || key === "email"
    ? value.trim()
    : value;
};

// 🎯 Optimized individual field validation
const validateSingleField = (
  key: keyof SignUpFormType,
  value: string
): string | null => {
  try {
    SignUpSchema.shape[key].parse(value);
    return null;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return error.errors[0]?.message || null;
    }
    return null;
  }
};

// 🧠 Main SignUpForm Component with React.memo
const SignUpForm = memo(({ onSubmit }: SignUpFormProps) => {
  const [form, setForm] = useState<SignUpFormType>(INITIAL_STATE);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SignUpFormType, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  // 🎯 Use refs for validation state to avoid unnecessary re-renders
  const validationCacheRef = useRef<{
    lastForm: SignUpFormType;
    isValid: boolean;
    completionPercentage: number;
  }>({
    lastForm: INITIAL_STATE,
    isValid: false,
    completionPercentage: 0,
  });

  // 🎯 Ref for tracking if component is mounted (prevent state updates after unmount)
  const isMountedRef = useRef(true);

  // 🏪 Zustand store selectors (stable references)
  const { lang } = useAuthData();
  const { signUp } = useAuthActions();
  const setAuthError = useAuthStoreStatuss((state) => state.setAuthError);
  const setPendingUserData = useAuthStoreStatuss(
    (state) => state.setPendingUserData
  );
  const supabaseError = useAuthStoreStatuss((state) => state.authError);

  // 🌐 Memoized translations
  const t = useMemo(() => translationSignUp[lang], [lang]);

  // 🍞 Toast functions
  const { showSuccessToast, showErrorToast, showInfoToast, showWarningToast } =
    useToast();

  // ⌨️ Optimized keyboard listeners with cleanup
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        if (isMountedRef.current) {
          setKeyboardVisible(true);
        }
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        if (isMountedRef.current) {
          setKeyboardVisible(false);
        }
      }
    );

    // 🧹 Essential cleanup to prevent memory leaks
    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  // 🎯 Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // 🎯 Optimized Supabase error handling
  useEffect(() => {
    if (supabaseError && isMountedRef.current) {
      showErrorToast(t.signUpFailed, supabaseError);
      // Clear error after a short delay to prevent memory buildup
      const timer = setTimeout(() => {
        if (isMountedRef.current) {
          setAuthError(null);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [supabaseError, showErrorToast, t.signUpFailed, setAuthError]);

  // 🎯 Optimized debounced validation (only for specific fields)
  const debouncedValidateField = useDebouncedCallback(
    (key: keyof SignUpFormType, value: string) => {
      if (value.length > 0 && isMountedRef.current) {
        const errorMessage = validateSingleField(key, value);
        setErrors((prev) => {
          // Only update if error actually changed
          if (prev[key] !== errorMessage) {
            return { ...prev, [key]: errorMessage || undefined };
          }
          return prev;
        });
      }
    },
    500 // Debounce delay
  );

  // 🎯 Immediate validation for non-debounced fields
  const validateFieldImmediate = useCallback(
    (key: keyof SignUpFormType, value: string) => {
      if (value.length > 0) {
        const errorMessage = validateSingleField(key, value);
        setErrors((prev) => {
          // Only update if error actually changed
          if (prev[key] !== errorMessage) {
            return { ...prev, [key]: errorMessage || undefined };
          }
          return prev;
        });
      }
    },
    []
  );

  // 🧠 Optimized form validation with caching
  const { isValid: isFormValid, completionPercentage } = useMemo(() => {
    const cache = validationCacheRef.current;

    // Check if form changed since last validation
    const formChanged = JSON.stringify(form) !== JSON.stringify(cache.lastForm);

    if (!formChanged) {
      return {
        isValid: cache.isValid,
        completionPercentage: cache.completionPercentage,
      };
    }

    // Calculate completion percentage
    const filledFields = Object.values(form).filter(
      (value) => value.trim().length > 0
    ).length;
    const newCompletionPercentage = (filledFields / FIELD_ORDER.length) * 100;

    // Validate form
    let isValid = false;
    try {
      SignUpSchema.parse(form);
      isValid = true;
    } catch {
      isValid = false;
    }

    // Update cache
    cache.lastForm = { ...form };
    cache.isValid = isValid;
    cache.completionPercentage = newCompletionPercentage;

    return {
      isValid,
      completionPercentage: newCompletionPercentage,
    };
  }, [form]);

  // 🎯 Enhanced form validation function
  const validateForm = useCallback((): {
    isValid: boolean;
    errors?: string[];
  } => {
    try {
      SignUpSchema.parse(form);
      setErrors({});
      return { isValid: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        const newErrors: Partial<Record<keyof SignUpFormType, string>> = {};
        const errorMessages: string[] = [];

        // Batch error processing
        Object.entries(fieldErrors).forEach(([key, messages]) => {
          if (messages && messages.length > 0) {
            newErrors[key as keyof SignUpFormType] = messages[0];
            errorMessages.push(messages[0]);
          }
        });

        // Only update errors if they actually changed
        setErrors((prev) => {
          if (JSON.stringify(prev) !== JSON.stringify(newErrors)) {
            return newErrors;
          }
          return prev;
        });

        // Show first error only
        const firstError = error.errors[0];
        showErrorToast(
          t.signUpFailed,
          firstError?.message || t.signUpFailedMessage
        );

        return { isValid: false, errors: errorMessages };
      }
      return { isValid: false };
    }
  }, [form, showErrorToast, t.signUpFailed, t.signUpFailedMessage]);

  // 📝 Optimized change handler with early return
  const handleChange = useCallback(
    (key: keyof SignUpFormType, value: string) => {
      const processedValue = processFieldValue(key, value);

      // Early return if value hasn't changed
      if (form[key] === processedValue) {
        return;
      }

      setForm((prev) => ({ ...prev, [key]: processedValue }));

      // Clear error immediately for better UX (only if it exists)
      if (errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }

      // Use debounced validation for specific fields, immediate for others
      if (DEBOUNCED_FIELDS.has(key)) {
        debouncedValidateField(key, processedValue);
      } else {
        validateFieldImmediate(key, processedValue);
      }
    },
    [form, errors, debouncedValidateField, validateFieldImmediate]
  );

  // 🎯 Optimized field navigation
  const handleNextField = useCallback(
    (currentField: keyof SignUpFormType) => {
      const currentIndex = FIELD_ORDER.indexOf(currentField);
      const nextIndex = currentIndex + 1;

      if (nextIndex >= FIELD_ORDER.length) {
        Keyboard.dismiss();
        if (isFormValid) {
          handleSubmit();
        }
      }
      // No action for non-last fields to reduce unnecessary operations
    },
    [isFormValid]
  );

  const handlePrivacyPolicy = useCallback(() => {
    router.push(`/screens/TermsPage`);
  }, []);

  // 🚀 Optimized submit handler with onSubmit prop integration
  const handleSubmit = useCallback(async () => {
    if (loading) return; // Prevent double submission

    Keyboard.dismiss();

    const validationResult = validateForm();
    if (!validationResult.isValid) {
      showWarningToast(t.fieldError, "Please fix the errors and try again");
      return;
    }

    setLoading(true);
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

      if (!isMountedRef.current) return; // Component unmounted

      if (!result.success) {
        const errorMessage =
          result.error || "Failed to create account. Please try again.";
        const lowerError = errorMessage.toLowerCase();

        if (lowerError.includes("email")) {
          showErrorToast(t.emailExists, "This email is already registered");
        } else if (lowerError.includes("phone")) {
          showErrorToast(
            t.phoneExists,
            "This phone number is already registered"
          );
        } else {
          showErrorToast(t.signUpFailed, errorMessage);
        }

        setLoading(false);
        return;
      }

      // Call onSubmit prop if provided (for flexibility)
      if (onSubmit) {
        onSubmit(form);
      }

      if (result.needsVerification) {
        setPendingUserData({
          email: form.email,
          name: form.name,
          phone: form.phone,
        });

        setLoading(false);
        showSuccessToast(
          t.verificationCodeSent || "Verification Code Sent",
          `${
            t.checkEmailForCode || "Check your email for verification code"
          } (${form.email})`
        );

        router.push("/modal");
      } else {
        showSuccessToast(t.AccountCreated, t.signupWelcome);
        setLoading(false);
        setForm(INITIAL_STATE);

        // Reset validation cache
        validationCacheRef.current = {
          lastForm: INITIAL_STATE,
          isValid: false,
          completionPercentage: 0,
        };

        setTimeout(() => {
          if (isMountedRef.current) {
            router.replace("/(tabs)");
          }
        }, 1000);
      }
    } catch (error) {
      if (!isMountedRef.current) return; // Component unmounted

      console.error("Sign up error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      showErrorToast(t.unexpectedError || "Unexpected Error", errorMessage);
      setLoading(false);
    }
  }, [
    loading,
    validateForm,
    form,
    showWarningToast,
    showErrorToast,
    showSuccessToast,
    signUp,
    lang,
    t,
    setAuthError,
    setPendingUserData,
    onSubmit,
  ]);

  // 🎨 Memoized styles with deep comparison prevention
  const containerStyle = useMemo(
    () => ({
      padding: RESPONSIVE_SIZES.containerPadding,
      width: "100%" as const,
      maxWidth: RESPONSIVE_SIZES.maxWidth,
      minHeight: isKeyboardVisible ? undefined : screenHeight * 0.7,
      marginVertical: RESPONSIVE_SIZES.marginVertical,
    }),
    [isKeyboardVisible]
  );

  const buttonStyle = useMemo(
    () => ({ height: RESPONSIVE_SIZES.buttonHeight }),
    []
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Progress Indicator */}
      <ProgressBar
        percentage={completionPercentage}
        height={RESPONSIVE_SIZES.progressHeight}
        title={t.accountSetup || "Account Setup"}
        animated={true}
      />

      {/* Form Fields */}
      <FormField
        title="Name"
        value={form.name}
        placeholder={t.namePlaceholder}
        handleChangeText={(v) => handleChange("name", v)}
        error={!!errors.name}
        errorMessage={errors.name}
        returnKeyType="next"
        onSubmitEditing={() => handleNextField("name")}
        autoCapitalize="words"
        maxLength={50}
      />

      <FormField
        title="Email"
        value={form.email}
        placeholder={t.emailPlaceholder}
        handleChangeText={(v) => handleChange("email", v)}
        error={!!errors.email}
        errorMessage={errors.email}
        returnKeyType="next"
        onSubmitEditing={() => handleNextField("email")}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        maxLength={100}
      />

      <FormField
        title="Phone"
        value={form.phone}
        placeholder={t.phonePlaceholder}
        handleChangeText={(v) => handleChange("phone", v)}
        error={!!errors.phone}
        errorMessage={errors.phone}
        returnKeyType="next"
        onSubmitEditing={() => handleNextField("phone")}
        keyboardType="phone-pad"
        maxLength={15}
      />

      <FormField
        title="Password"
        value={form.password}
        placeholder={t.passwordPlaceholder}
        handleChangeText={(v) => handleChange("password", v)}
        error={!!errors.password}
        errorMessage={errors.password}
        returnKeyType="done"
        onSubmitEditing={() => handleNextField("password")}
        isPassword={true}
        maxLength={128}
      />

      {/* Password Strength Indicator */}
      <PasswordStrengthIndicator password={form.password} lang={lang} />

      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          buttonStyle,
          isFormValid && !loading
            ? styles.submitButtonActive
            : styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={!isFormValid || loading}
        activeOpacity={0.8}
      >
        <View style={styles.buttonContent}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="white" size="small" />
              <Text
                style={[
                  styles.buttonText,
                  { fontSize: RESPONSIVE_SIZES.buttonFontSize },
                ]}
              >
                {t.creatingAccount}
              </Text>
            </View>
          ) : (
            <Text
              style={[
                styles.buttonText,
                { fontSize: RESPONSIVE_SIZES.buttonFontSize },
              ]}
            >
              {t.signUp}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Privacy Policy Agreement */}
      <Text
        style={[
          styles.policyText,
          { fontSize: RESPONSIVE_SIZES.policyFontSize },
        ]}
      >
        {t.agreeText}{" "}
        <Text style={styles.policyLink} onPress={handlePrivacyPolicy}>
          {t.policiesText}
        </Text>
      </Text>
    </View>
  );
});

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    alignSelf: "center",
  },
  submitButton: {
    marginTop: 24,
    borderRadius: 16,
  },
  submitButtonActive: {
    backgroundColor: "#FF6E4E",
  },
  submitButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  buttonContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  policyText: {
    color: "#6B7280",
    textAlign: "center",
    marginTop: 16,
  },
  policyLink: {
    color: "#FF6E4E",
  },
});
