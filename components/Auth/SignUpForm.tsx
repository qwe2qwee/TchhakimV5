// Performance Optimized SignUpForm with Memory & Battery Efficiency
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
  Text,
  TextInput,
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

// 🧠 Main SignUpForm Component with React.memo
const SignUpForm = memo(({ onSubmit }: SignUpFormProps) => {
  const [form, setForm] = useState<SignUpFormType>(INITIAL_STATE);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SignUpFormType, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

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
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    // 🧹 Essential cleanup to prevent memory leaks
    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  // 🎯 Optimized Supabase error handling
  useEffect(() => {
    if (supabaseError) {
      showErrorToast(t.signUpFailed, supabaseError);
      // Clear error after a short delay to prevent memory buildup
      const timer = setTimeout(() => setAuthError(null), 100);
      return () => clearTimeout(timer);
    }
  }, [supabaseError, showErrorToast, t.signUpFailed, setAuthError]);

  // 📝 Field refs (each useRef must be top-level)
  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  // 👇 Object to group field refs
  const fieldRefs = {
    name: nameRef,
    email: emailRef,
    phone: phoneRef,
    password: passwordRef,
  };

  // 🎯 Optimized debounced validation
  const debouncedValidateField = useDebouncedCallback(
    (key: keyof SignUpFormType, value: string) => {
      if (value.length > 0) {
        try {
          SignUpSchema.shape[key].parse(value);
          setErrors((prev) => ({ ...prev, [key]: undefined }));
        } catch (error) {
          if (error instanceof z.ZodError) {
            const errorMessage = error.errors[0]?.message;
            if (errorMessage) {
              setErrors((prev) => ({ ...prev, [key]: errorMessage }));
            }
          }
        }
      }
    },
    500 // Debounce delay
  );

  // 🧠 Memoized form validation
  const isFormValid = useMemo(() => {
    try {
      SignUpSchema.parse(form);
      return true;
    } catch {
      return false;
    }
  }, [form]);

  // 📊 Dynamic completion percentage calculation
  const completionPercentage = useMemo(() => {
    const filledFields = Object.values(form).filter(
      (value) => value.trim().length > 0
    ).length;
    return (filledFields / FIELD_ORDER.length) * 100; // Dynamic based on FIELD_ORDER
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

        setErrors(newErrors);

        // Show first error only
        const firstError = error.errors[0];
        showErrorToast(
          t.signUpFailed,
          firstError?.message || t.signUpFailedMessage
        );

        // Focus first error field
        const firstErrorField = FIELD_ORDER.find((field) => newErrors[field]);
        if (firstErrorField) {
          setTimeout(() => {
            fieldRefs[firstErrorField].current?.focus();
          }, 100);
        }

        return { isValid: false, errors: errorMessages };
      }
      return { isValid: false };
    }
  }, [form, showErrorToast, t.signUpFailed, t.signUpFailedMessage, fieldRefs]);

  // 📝 Optimized change handler
  const handleChange = useCallback(
    (key: keyof SignUpFormType, value: string) => {
      const processedValue = processFieldValue(key, value);

      setForm((prev) => ({ ...prev, [key]: processedValue }));

      // Clear error immediately for better UX
      if (errors[key]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }

      // Debounced validation
      debouncedValidateField(key, processedValue);
    },
    [errors, debouncedValidateField]
  );

  // 🎯 Optimized field navigation
  const handleNextField = useCallback(
    (currentField: keyof SignUpFormType) => {
      const currentIndex = FIELD_ORDER.indexOf(currentField);
      const nextIndex = currentIndex + 1;

      if (nextIndex < FIELD_ORDER.length) {
        const nextField = FIELD_ORDER[nextIndex];
        setTimeout(() => {
          fieldRefs[nextField].current?.focus();
        }, 100);
      } else {
        Keyboard.dismiss();
        if (isFormValid) {
          handleSubmit();
        }
      }
    },
    [isFormValid, fieldRefs]
  );

  const handlePrivacyPolicy = useCallback(() => {
    router.push(`/screens/TermsPage`);
  }, []);

  // 🚀 Optimized submit handler with onSubmit prop integration
  const handleSubmit = useCallback(async () => {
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

        setTimeout(() => {
          router.replace("/(tabs)");
        }, 1000);
      }
    } catch (error) {
      console.error("Sign up error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      showErrorToast(t.unexpectedError || "Unexpected Error", errorMessage);
      setLoading(false);
    }
  }, [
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
    onSubmit, // Added onSubmit to dependencies
  ]);

  // 🎨 Memoized styles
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
    <View
      className="bg-white rounded-3xl shadow-strong self-center"
      style={containerStyle}
    >
      {/* Progress Indicator */}
      <ProgressBar
        percentage={completionPercentage}
        height={RESPONSIVE_SIZES.progressHeight}
        title={t.accountSetup || "Account Setup"}
        animated={true}
      />

      {/* Form Fields */}
      <FormField
        ref={fieldRefs.name}
        title="Name"
        value={form.name}
        placeholder={t.namePlaceholder}
        handleChangeText={(v) => handleChange("name", v)}
        error={!!errors.name}
        errorMessage={errors.name}
        returnKeyType="next"
        onSubmitEditing={() => handleNextField("name")}
        autoFocus={true}
        autoCapitalize="words"
        maxLength={50}
      />

      <FormField
        ref={fieldRefs.email}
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
        ref={fieldRefs.phone}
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
        ref={fieldRefs.password}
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
        className={`mt-6 rounded-2xl ${
          isFormValid && !loading ? "bg-primary" : "bg-gray-300"
        }`}
        style={buttonStyle}
        onPress={handleSubmit}
        disabled={!isFormValid || loading}
        activeOpacity={0.8}
      >
        <View className="flex-1 items-center justify-center">
          {loading ? (
            <View className="flex-row items-center">
              <ActivityIndicator color="white" size="small" />
              <Text
                className="text-white font-semibold ml-2"
                style={{ fontSize: RESPONSIVE_SIZES.buttonFontSize }}
              >
                {t.creatingAccount}
              </Text>
            </View>
          ) : (
            <Text
              className="text-white font-semibold"
              style={{ fontSize: RESPONSIVE_SIZES.buttonFontSize }}
            >
              {t.signUp}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Privacy Policy Agreement */}
      <Text
        className="text-gray-500 text-center mt-4"
        style={{ fontSize: RESPONSIVE_SIZES.policyFontSize }}
      >
        {t.agreeText}{" "}
        <Text className="text-primary" onPress={() => handlePrivacyPolicy()}>
          {t.policiesText}
        </Text>
      </Text>
    </View>
  );
});

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;
