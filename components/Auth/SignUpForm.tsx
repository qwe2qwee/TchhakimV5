// Enhanced SignUpForm.tsx - Complete (No Animations)
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import "react-toastify/dist/ReactToastify.css";
import { z } from "zod";
import { translationSignUp } from "../../constants/langs/AuthLang";
import { useAuthStore } from "../../stores/useAuthStore";
import CodeModal from "./CodeModal";
import { FormField } from "./FormField";

const SignUpSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name is too long"),
  email: z.string().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and number"
    ),
  phone: z
    .string()
    .min(6, "Phone number is required")
    .regex(/^[\d\s\-\+\(\)]+$/, "Please enter a valid phone number"),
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

export default function SignUpForm({ onSubmit }: SignUpFormProps) {
  const [form, setForm] = useState<SignUpFormType>(initialState);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SignUpFormType, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [codeModal, setCodeModal] = useState(false); // This controls modal visibility
  const [codeError, setCodeError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);

  // Get Zustand store functions
  const lang = useAuthStore((state) => state.lang);
  const signUp = useAuthStore((state) => state.signUp);
  const verifyEmailOtp = useAuthStore((state) => state.verifyEmailOtp);
  const sendVerificationOtp = useAuthStore(
    (state) => state.sendVerificationOtp
  );
  const setAuthError = useAuthStore((state) => state.setAuthError);

  // Get authError directly without destructuring
  const supabaseError = useAuthStore((state) => state.authError);

  // Add this inside the component
  React.useEffect(() => {
    return () => {
      // Clear auth errors when component unmounts
      setAuthError(null);
    };
  }, []);

  // Properly typed refs for field navigation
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
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));

    // Real-time validation for better UX
    try {
      SignUpSchema.shape[key].parse(value);
    } catch (error) {
      if (error instanceof z.ZodError && value.length > 0) {
        const fieldError = error.errors[0]?.message;
        if (fieldError) {
          setErrors((prev) => ({ ...prev, [key]: fieldError }));
        }
      }
    }
  };

  // Enhanced field navigation
  const handleNextField = (currentField: keyof SignUpFormType) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    const nextIndex = currentIndex + 1;

    if (nextIndex < fieldOrder.length) {
      const nextField = fieldOrder[nextIndex];
      setCurrentFieldIndex(nextIndex);
      // Focus next field after a short delay
      setTimeout(() => {
        fieldRefs[nextField].current?.focus();
      }, 100);
    } else {
      // Last field, submit form
      Keyboard.dismiss();
      // if you want to handle form submission here, uncomment the next line
      // handleSubmit();
    }
  };

  const validateForm = (): boolean => {
    try {
      SignUpSchema.parse(form);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<Record<keyof SignUpFormType, string>> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as keyof SignUpFormType] = err.message;
          }
        });
        setErrors(newErrors);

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
    if (!validateForm()) return;

    setLoading(true);
    setAuthError(null);

    try {
      const result = await signUp(form.email, form.password, {
        name: form.name,
        phone: form.phone,
      });

      if (!result.success) {
        setLoading(false);
        return;
      }

      if (result.needsVerification) {
        Toast.show({
          type: "success",
          text1: "OTP sent successfully!",
          text2: "showing modal.",
        });
        setLoading(false);
        setCodeModal(true);
      }
    } catch (error) {
      console.error("Sign up error:", error);
      setLoading(false);
    }
  };

  const handleVerifyCode = async (enteredCode: string) => {
    if (!enteredCode || enteredCode.length !== 6) {
      setCodeError("Please enter a valid 6-digit code");
      return;
    }

    setOtpLoading(true);
    setCodeError(null);

    try {
      const result = await verifyEmailOtp(form.email, enteredCode, {
        name: form.name,
        phone: form.phone,
      });

      if (!result.success) {
        setCodeError(result.error || "Verification failed");
        return;
      }

      setCodeModal(false);

      Toast.show({
        type: "success",
        text1: "Account Created!",
        text2: "Welcome! Your account has been created successfully.",
      });

      router.replace("/(tabs)");
    } catch (error) {
      console.error("Verification error:", error);
      setCodeError("An unexpected error occurred. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };
  const handleCloseModal = () => {
    setCodeModal(false);
    setCodeError(null);
    setOtpLoading(false);
  };

  const handleResendCode = async () => {
    try {
      await sendVerificationOtp(form.email);
      console.log("Code resent successfully");
    } catch (error) {
      console.error("Failed to resend code:", error);
    }
  };

  // Calculate form completion percentage
  const filledFields = Object.values(form).filter(
    (value) => value.trim().length > 0
  ).length;
  const completionPercentage = (filledFields / 4) * 100;

  // Check if form is valid for submission
  const isFormValid = (() => {
    try {
      SignUpSchema.parse(form);
      return true;
    } catch {
      return false;
    }
  })();

  // Password strength calculation
  const getPasswordStrength = (password: string) => {
    let strength = 0;
    const checks = [
      password.length >= 8,
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /\d/.test(password),
      /[!@#$%^&*(),.?":{}|<>]/.test(password),
    ];
    strength = checks.filter(Boolean).length;
    return Math.min(strength, 4);
  };

  const passwordStrength = getPasswordStrength(form.password);
  const strengthColors = ["#ef4444", "#f97316", "#eab308", "#22c55e"];
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-3xl p-6 shadow-strong max-w-xl w-full self-center">
          {/* Progress indicator */}
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-2 w-4/5 m-auto">
              <Text className="text-gray-600 text-sm">Account Setup</Text>
              <Text className="text-gray-600 text-sm">
                {Math.round(completionPercentage)}%
              </Text>
            </View>
            <View className="h-2 bg-gray-200 rounded-full w-4/5 m-auto">
              <View
                className="h-2 bg-primary rounded-full"
                style={{ width: `${completionPercentage}%` }}
              />
            </View>
          </View>

          <Text className="text-textDark2 text-2xl font-sans-arabic-bold text-center mb-6">
            {translationSignUp[lang].signUp}
          </Text>

          <FormField
            title="Name"
            value={form.name}
            placeholder={translationSignUp[lang].namePlaceholder}
            handleChangeText={(v) => handleChange("name", v)}
            error={!!errors.name}
            errorMessage={errors.name}
            otherStyles="mb-2"
            returnKeyType="next"
            onSubmitEditing={() => handleNextField("name")}
            autoFocus={true}
          />

          <FormField
            title="Email"
            value={form.email}
            placeholder={translationSignUp[lang].emailPlaceholder}
            handleChangeText={(v) => handleChange("email", v)}
            error={!!errors.email}
            errorMessage={errors.email}
            otherStyles="mb-2"
            returnKeyType="next"
            onSubmitEditing={() => handleNextField("email")}
          />

          <FormField
            title="Phone"
            value={form.phone}
            placeholder={translationSignUp[lang].phonePlaceholder}
            handleChangeText={(v) => handleChange("phone", v)}
            error={!!errors.phone}
            errorMessage={errors.phone}
            otherStyles="mb-2"
            returnKeyType="next"
            onSubmitEditing={() => handleNextField("phone")}
          />

          <FormField
            title="Password"
            value={form.password}
            placeholder={translationSignUp[lang].passwordPlaceholder}
            handleChangeText={(v) => handleChange("password", v)}
            error={!!errors.password}
            errorMessage={errors.password}
            otherStyles="mb-2"
            returnKeyType="done"
            onSubmitEditing={() => handleNextField("password")}
          />

          {/* Password strength indicator */}
          {form.password.length > 0 && (
            <View className="mx-6 mb-4">
              <Text className="text-xs text-gray-600 mb-1">
                Password Strength
              </Text>
              <View className="flex-row space-x-1">
                {[1, 2, 3, 4].map((level) => (
                  <View
                    key={level}
                    className="flex-1 h-2 rounded-full"
                    style={{
                      backgroundColor:
                        passwordStrength >= level
                          ? strengthColors[passwordStrength - 1]
                          : "#e5e7eb",
                    }}
                  />
                ))}
              </View>
              {passwordStrength > 0 && (
                <Text
                  className="text-xs mt-1"
                  style={{
                    color: strengthColors[passwordStrength - 1],
                  }}
                >
                  {strengthLabels[passwordStrength - 1]}
                </Text>
              )}
            </View>
          )}

          {/* Error Display */}
          {supabaseError && (
            <View className="mx-6 mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
              <Text className="text-red-600 text-sm text-center">
                {supabaseError}
              </Text>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            className={`mx-6 mt-4 p-4 rounded-2xl ${
              isFormValid && !loading ? "bg-primary" : "bg-gray-300"
            }`}
            onPress={handleSubmit}
            disabled={!isFormValid || loading}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white text-lg font-semibold text-center">
                {translationSignUp[lang].signUp}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* OTP Verification Modal */}
      <CodeModal
        visible={codeModal}
        onClose={handleCloseModal}
        onSubmit={handleVerifyCode}
        onResend={handleResendCode}
        email={form.email}
        loading={otpLoading}
        error={codeError}
        lang={lang}
      />
    </KeyboardAvoidingView>
  );
}
