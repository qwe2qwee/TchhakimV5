import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  translationLogin,
  translationSignUp,
} from "../../constants/langs/AuthLang";
import { useAuthStore } from "../../stores/useAuthStore";
import { FormField } from "./FormField";

export default function SignInForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  const router = useRouter();

  // Proper Zustand store access - individual selectors
  const lang = useAuthStore((state) => state.lang);
  const signIn = useAuthStore((state) => state.signIn);
  const signInAsGuest = useAuthStore((state) => state.signInAsGuest);
  const setAuthError = useAuthStore((state) => state.setAuthError);
  const authError = useAuthStore((state) => state.authError);

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      setAuthError(null);
    };
  }, []);

  const handleChange = (key: "email" | "password", value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setAuthError(null); // Clear global auth error
  };

  const validate = () => {
    let valid = true;
    let newErrors: { email?: string; password?: string } = {};

    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
      valid = false;
    }

    if (!form.password || form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const showSuccessMessage = (message: string) => {
    Alert.alert("Success", message, [{ text: "OK" }]);
  };

  const redirectToApp = () => {
    // Small delay to ensure state is updated
    setTimeout(() => {
      router.replace("/(tabs)");
    }, 100);
  };

  const handleSignIn = async () => {
    if (!validate()) return;

    setLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signIn(form.email, form.password);

      if (!result.success) {
        // Handle specific error cases with user-friendly messages
        let errorMessage = result.error || "Login failed. Please try again.";

        if (errorMessage.includes("Invalid login credentials")) {
          errorMessage =
            "Invalid email or password. Please check your credentials.";
        } else if (errorMessage.includes("Email not confirmed")) {
          errorMessage = "Please verify your email address before signing in.";
        } else if (errorMessage.includes("too many requests")) {
          errorMessage =
            "Too many login attempts. Please wait a moment and try again.";
        }

        setErrors({ email: errorMessage });
        return;
      }

      // Show success message
      showSuccessMessage("Welcome back!");

      // Navigate to main app
      redirectToApp();
    } catch (error) {
      console.error("Sign in exception:", error);
      const errorMessage = "An unexpected error occurred. Please try again.";
      setErrors({ email: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    setGuestLoading(true);
    setErrors({});
    setAuthError(null);

    try {
      const result = await signInAsGuest();

      if (result.success) {
        showSuccessMessage("Welcome! You're browsing as a guest.");
        redirectToApp();
      } else {
        const errorMessage = result.error || "Failed to create guest session";
        setErrors({ email: errorMessage });
      }
    } catch (error) {
      console.error("Guest sign in error:", error);
      const errorMessage = "Failed to create guest session. Please try again.";
      setErrors({ email: errorMessage });
    } finally {
      setGuestLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (form.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      Alert.alert(
        "Reset Password",
        `Send password reset link to ${form.email}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Send",
            onPress: () => {
              // TODO: Implement password reset
              Alert.alert(
                "Info",
                "Password reset functionality will be implemented soon."
              );
            },
          },
        ]
      );
    } else {
      Alert.alert(
        "Email Required",
        "Please enter your email address first, then try forgot password."
      );
    }
  };

  const isLoading = loading || guestLoading;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="">
      <View className="bg-white rounded-3xl p-6 shadow-strong max-w-xl w-full self-center">
        <Text className="text-textDark2 text-2xl font-sans-arabic-bold text-center mb-6">
          {translationLogin[lang].login}
        </Text>

        <FormField
          title="Email"
          value={form.email}
          placeholder={translationSignUp[lang].emailPlaceholder}
          handleChangeText={(v) => handleChange("email", v)}
          error={!!errors.email}
          otherStyles="mb-2"
          editable={!isLoading}
        />
        {errors.email && (
          <Text className="text-red-500 text-xs mb-2 ml-6">{errors.email}</Text>
        )}

        <FormField
          title="Password"
          value={form.password}
          placeholder={translationLogin[lang].passwordPlaceholder}
          handleChangeText={(v) => handleChange("password", v)}
          error={!!errors.password}
          otherStyles="mb-2"
          editable={!isLoading}
        />
        {errors.password && (
          <Text className="text-red-500 text-xs mb-2 ml-6">
            {errors.password}
          </Text>
        )}

        {/* Show global auth error */}
        {authError && (
          <Text className="text-red-500 text-xs mb-2 ml-6 text-center">
            {authError}
          </Text>
        )}

        {/* Forgot Password Link */}
        <TouchableOpacity
          className="self-end mb-4"
          onPress={handleForgotPassword}
          disabled={isLoading}
        >
          <Text className="text-primary text-sm underline">
            {translationLogin[lang].forgotPassword}
          </Text>
        </TouchableOpacity>

        {/* Sign In Button */}
        <TouchableOpacity
          className={`h-14 rounded-2xl items-center justify-center shadow-wideLight ${
            loading ? "bg-primary/70" : "bg-primary"
          }`}
          onPress={handleSignIn}
          activeOpacity={0.85}
          disabled={isLoading}
        >
          {loading ? (
            <View className="flex-row items-center justify-center">
              <ActivityIndicator color="#fff" size="small" />
            </View>
          ) : (
            <Text className="text-white font-sans-arabic-semibold text-lg tracking-wide">
              {translationLogin[lang].login}
            </Text>
          )}
        </TouchableOpacity>

        {/* Guest Sign In Button */}
        <TouchableOpacity
          className={`h-14 rounded-2xl items-center justify-center mt-3 ${
            guestLoading ? "bg-gray-300" : "bg-[#F0F0F0]"
          }`}
          onPress={handleGuestSignIn}
          activeOpacity={0.85}
          disabled={isLoading}
        >
          {guestLoading ? (
            <View className="flex-row items-center justify-center">
              <ActivityIndicator color="#666" size="small" />
            </View>
          ) : (
            <Text className="text-[#666] font-sans-arabic-semibold text-lg tracking-wide">
              {translationLogin[lang].guestLogin}
            </Text>
          )}
        </TouchableOpacity>

        {/* Help Text */}
        <Text className="text-gray-500 text-xs text-center mt-4">
          {translationLogin[lang].guestModeHelp}
        </Text>
      </View>
    </ScrollView>
  );
}
