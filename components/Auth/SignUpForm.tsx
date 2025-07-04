// Updated SignUpForm with Expo Router Modal Integration
import { useAuthStoreStatuss } from "@/stores/useModal";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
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
import { z } from "zod";
import { translationSignUp } from "../../constants/langs/AuthLang";
import { useAuthStore } from "../../stores/useAuthStore";
import { FormField } from "./FormField";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";
import { ProgressBar } from "./ProgressBar";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Responsive breakpoints
const isSmallDevice = screenWidth < 350;
const isMediumDevice = screenWidth >= 350 && screenWidth < 400;
const isLargeDevice = screenWidth >= 400;

// Dynamic sizing based on device
const getDynamicSize = (small: number, medium: number, large: number) => {
  if (isSmallDevice) return small;
  if (isMediumDevice) return medium;
  return large;
};

// Enhanced Schema validation with better error messages
const SignUpSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name cannot exceed 50 characters")
    .regex(
      /^[a-zA-Z\s\u0600-\u06FF]+$/,
      "Name can only contain letters and spaces"
    ),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .toLowerCase()
    .refine((email) => email.includes("@") && email.includes("."), {
      message: "Please enter a valid email address",
    }),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, number, and special character"
    ),

  phone: z
    .string()
    .min(6, "Phone number must be at least 6 digits")
    .max(15, "Phone number cannot exceed 15 digits")
    .regex(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number")
    .transform((phone) => phone.replace(/\s+/g, "")), // Remove spaces
});

type SignUpFormType = z.infer<typeof SignUpSchema>;

const initialState: SignUpFormType = {
  name: "",
  email: "",
  password: "",
  phone: "",
};

interface SignUpFormProps {
  onSubmit?: (data: SignUpFormType) => void;
}

// Enhanced Toast Utility Hook
const useToast = () => {
  const showToast = (
    type: "success" | "error" | "info" | "warning",
    title: string,
    message?: string
  ) => {
    const visibilityTime = type === "error" ? 4000 : 3000;

    Toast.show({
      type,
      text1: title,
      text2: message,
      position: "top",
      visibilityTime,
      topOffset: getDynamicSize(40, 50, 60),
      swipeable: true,
    });
  };

  return {
    showSuccessToast: (title: string, message?: string) =>
      showToast("success", title, message),
    showErrorToast: (title: string, message?: string) =>
      showToast("error", title, message),
    showInfoToast: (title: string, message?: string) =>
      showToast("info", title, message),
    showWarningToast: (title: string, message?: string) =>
      showToast("warning", title, message),
  };
};

// Main SignUpForm Component
export default function SignUpForm({ onSubmit }: SignUpFormProps) {
  const [form, setForm] = useState<SignUpFormType>(initialState);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SignUpFormType, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  // Get Zustand store functions
  const lang = useAuthStore((state) => state.lang);

  const signUp = useAuthStore((state) => state.signUp);

  const setAuthError = useAuthStoreStatuss((state) => state.setAuthError);
  const setPendingUserData = useAuthStoreStatuss(
    (state) => state.setPendingUserData
  );
  const supabaseError = useAuthStoreStatuss((state) => state.authError);

  const t = translationSignUp[lang];

  // Toast functions
  const { showSuccessToast, showErrorToast, showInfoToast, showWarningToast } =
    useToast();

  // Keyboard listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidHideListener?.remove();
      keyboardDidShowListener?.remove();
    };
  }, []);

  // Clear auth errors when component unmounts
  useEffect(() => {
    return () => {
      setAuthError(null);
    };
  }, [setAuthError]);

  // Field refs for navigation
  const fieldRefs = {
    name: useRef<TextInput>(null),
    email: useRef<TextInput>(null),
    phone: useRef<TextInput>(null),
    password: useRef<TextInput>(null),
  };

  const fieldOrder: (keyof SignUpFormType)[] = [
    "name",
    "email",
    "phone",
    "password",
  ];

  const handleChange = (key: keyof SignUpFormType, value: string) => {
    // Trim whitespace for name and email
    const processedValue =
      key === "password" || key === "email" ? value.trim() : value;

    setForm((prev) => ({ ...prev, [key]: processedValue }));

    // Clear error for this field
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }

    // Real-time validation for better UX (debounced)
    if (processedValue.length > 0) {
      setTimeout(() => {
        try {
          SignUpSchema.shape[key].parse(processedValue);
        } catch (error) {
          if (error instanceof z.ZodError) {
            const errorMessage = error.errors[0]?.message;
            if (errorMessage) {
              setErrors((prev) => ({ ...prev, [key]: errorMessage }));
            }
          }
        }
      }, 500); // Debounce validation
    }
  };

  // Enhanced field navigation
  const handleNextField = (currentField: keyof SignUpFormType) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    const nextIndex = currentIndex + 1;

    if (nextIndex < fieldOrder.length) {
      const nextField = fieldOrder[nextIndex];
      setTimeout(() => {
        fieldRefs[nextField].current?.focus();
      }, 100);
    } else {
      Keyboard.dismiss();
      // Auto-submit if form is valid
      if (isFormReady) {
        handleSubmit();
      }
    }
  };

  const validateForm = (): boolean => {
    try {
      SignUpSchema.parse(form);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        const newErrors: Partial<Record<keyof SignUpFormType, string>> = {};

        Object.entries(fieldErrors).forEach(([key, messages]) => {
          if (messages && messages.length > 0) {
            newErrors[key as keyof SignUpFormType] = messages[0];
          }
        });

        setErrors(newErrors);

        // Show validation error toast
        const firstError = error.errors[0];
        showErrorToast(
          t.signUpFailed,
          firstError?.message || t.signUpFailedMessage
        );

        // Focus first field with error
        const firstErrorField = fieldOrder.find((field) => newErrors[field]);
        if (firstErrorField) {
          setTimeout(() => {
            fieldRefs[firstErrorField].current?.focus();
          }, 100);
        }
      }
      return false;
    }
  };

  const handleSubmit = async () => {
    // Dismiss keyboard first
    Keyboard.dismiss();

    if (!validateForm()) return;

    // Double-check for existing user (optional client-side check)
    if (form.email.length === 0 || form.password.length === 0) {
      showWarningToast(t.fieldError, "Please fill in all required fields");
      return;
    }

    setLoading(true);
    setAuthError(null);

    try {
      const result = await signUp(form.email, form.password, {
        name: form.name,
        phone: form.phone,
      });

      if (!result.success) {
        // Handle specific error types
        const errorMessage =
          result.error || "Failed to create account. Please try again.";

        if (errorMessage.toLowerCase().includes("email")) {
          showErrorToast(t.emailExists, "This email is already registered");
        } else if (errorMessage.toLowerCase().includes("phone")) {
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

      if (result.needsVerification) {
        // Store user data in Zustand for the modal
        setPendingUserData({
          email: form.email,
          name: form.name,
          phone: form.phone,
        });

        setLoading(false);

        // Show success toast
        showSuccessToast(
          t.verificationCodeSent || "Verification Code Sent",
          `${
            t.checkEmailForCode || "Check your email for verification code"
          } (${form.email})`
        );

        // Navigate to modal using Expo Router
        router.push("/modal");
      } else {
        showSuccessToast(t.AccountCreated, t.signupWelcome);
        setLoading(false);

        // Clear form on successful signup
        setForm(initialState);

        // Navigate after a short delay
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
  };

  // Calculate form completion percentage
  const filledFields = Object.values(form).filter(
    (value) => value.trim().length > 0
  ).length;
  const completionPercentage = (filledFields / 4) * 100;

  // Check if form is valid for submission
  const isFormReady = (() => {
    try {
      SignUpSchema.parse(form);
      return true;
    } catch {
      return false;
    }
  })();

  // Dynamic styling based on screen size
  const containerPadding = getDynamicSize(12, 16, 20);
  const titleFontSize = getDynamicSize(20, 22, 24);
  const buttonHeight = getDynamicSize(48, 52, 56);

  return (
    <View
      className="bg-white rounded-3xl shadow-strong self-center"
      style={{
        padding: containerPadding,
        width: "100%",
        maxWidth: getDynamicSize(340, 380, 420),
        minHeight: isKeyboardVisible ? "auto" : screenHeight * 0.7,
        marginVertical: getDynamicSize(10, 15, 20),
      }}
    >
      {/* Progress Indicator */}
      <ProgressBar
        percentage={completionPercentage}
        height={getDynamicSize(6, 8, 8)}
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

      {/* Error Display */}
      {supabaseError && (
        <View className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
          <Text
            className="text-red-600 text-center"
            style={{ fontSize: getDynamicSize(12, 13, 14) }}
          >
            {supabaseError}
          </Text>
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        className={`mt-6 rounded-2xl ${
          isFormReady && !loading ? "bg-primary" : "bg-gray-300"
        }`}
        style={{ height: buttonHeight }}
        onPress={handleSubmit}
        disabled={!isFormReady || loading}
        activeOpacity={0.8}
      >
        <View className="flex-1 items-center justify-center">
          {loading ? (
            <View className="flex-row items-center">
              <ActivityIndicator color="white" size="small" />
              <Text
                className="text-white font-semibold ml-2"
                style={{ fontSize: getDynamicSize(14, 16, 18) }}
              >
                Creating Account...
              </Text>
            </View>
          ) : (
            <Text
              className="text-white font-semibold"
              style={{ fontSize: getDynamicSize(14, 16, 18) }}
            >
              {t.signUp}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Privacy Policy Agreement */}
      <Text
        className="text-gray-500 text-center mt-4"
        style={{ fontSize: getDynamicSize(11, 12, 13) }}
      >
        {t.agreeText} <Text className="text-primary">{t.policiesText}</Text>
      </Text>
    </View>
  );
}
