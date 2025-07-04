import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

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

  const showSuccessMessage = (message: string) => {
    Toast.show({
      type: "success",
      text1: message,
      position: "top",
      visibilityTime: 2500,
    });
  };

  const showErrorMessage = (title: string, message?: string) => {
    Toast.show({
      type: "error",
      text1: title,
      text2: message,
      position: "top",
      visibilityTime: 3000,
    });
  };

  const showInfoMessage = (title: string, message?: string) => {
    Toast.show({
      type: "info",
      text1: title,
      text2: message,
      position: "top",
      visibilityTime: 2500,
    });
  };

  const handleChange = (key: "email" | "password", value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setAuthError(null); // Clear global auth error
  };

  const validate = () => {
    let valid = true;
    let newErrors: { email?: string; password?: string } = {};

    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      newErrors.email =
        translationLogin[lang].invalidEmail ||
        "Please enter a valid email address";
      valid = false;
    }

    if (!form.password || form.password.length < 6) {
      newErrors.password =
        translationLogin[lang].invalidPassword ||
        "Password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const redirectToApp = () => {
    // Clear form after successful login
    setForm({ email: "", password: "" });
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
      const result = await signIn(form.email, form.password, lang);

      if (!result.success) {
        // Handle specific error cases with user-friendly messages
        let errorMessage =
          result.error ||
          translationLogin[lang].loginFailed ||
          "Login failed. Please try again.";

        if (errorMessage.includes("Invalid login credentials")) {
          errorMessage =
            translationLogin[lang].invalidCredentials ||
            "Invalid email or password. Please check your credentials.";
        } else if (errorMessage.includes("Email not confirmed")) {
          errorMessage =
            translationLogin[lang].emailNotConfirmed ||
            "Please verify your email address before signing in.";
        } else if (errorMessage.includes("too many requests")) {
          errorMessage =
            translationLogin[lang].tooManyRequests ||
            "Too many login attempts. Please wait a moment and try again.";
        }

        // Show error toast instead of setting form errors
        showErrorMessage(
          translationLogin[lang].loginFailed || "Login Failed",
          errorMessage
        );
        setErrors({ email: errorMessage });
        return;
      }

      // Show success message
      showSuccessMessage(translationLogin[lang].welcomeBack || "Welcome back!");

      // Navigate to main app
      redirectToApp();
    } catch (error) {
      console.error("Sign in exception:", error);
      const errorMessage =
        translationLogin[lang].unexpectedError ||
        "An unexpected error occurred. Please try again.";

      showErrorMessage(
        translationLogin[lang].loginFailed || "Login Failed",
        errorMessage
      );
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
        showSuccessMessage(
          translationLogin[lang].guestWelcome ||
            "Welcome! You're browsing as a guest."
        );
        redirectToApp();
      } else {
        const errorMessage =
          result.error ||
          translationLogin[lang].guestSessionFailed ||
          "Failed to create guest session";

        showErrorMessage(
          translationLogin[lang].guestSessionError || "Guest Sign In Failed",
          errorMessage
        );
        setErrors({ email: errorMessage });
      }
    } catch (error) {
      console.error("Guest sign in error:", error);
      const errorMessage =
        translationLogin[lang].guestSessionError ||
        "Failed to create guest session. Please try again.";

      showErrorMessage(
        translationLogin[lang].guestSessionError || "Guest Sign In Failed",
        errorMessage
      );
      setErrors({ email: errorMessage });
    } finally {
      setGuestLoading(false);
    }
  };

  const handleForgotPassword = () => {
    router.push("/screens/ForgotPasswordScreen");
  };

  const isLoading = loading || guestLoading;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="">
      <View className="bg-white rounded-3xl p-6 shadow-strong max-w-xl w-full self-center">
        {/* Show global auth error at the top */}
        {authError && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <Text className="text-red-600 text-sm text-center font-medium">
              {authError}
            </Text>
          </View>
        )}

        <FormField
          title="Email"
          value={form.email}
          placeholder={translationSignUp[lang].emailPlaceholder}
          handleChangeText={(v) => handleChange("email", v)}
          error={!!errors.email}
          editable={!isLoading}
        />
        {errors.email && (
          <Text className="text-red-500 text-xs mb-2 ml-6">{errors.email}</Text>
        )}

        <View className="relative">
          <FormField
            title="Password"
            value={form.password}
            placeholder={translationLogin[lang].passwordPlaceholder}
            handleChangeText={(v) => handleChange("password", v)}
            error={!!errors.password}
            editable={!isLoading}
            returnKeyType="go"
          />
        </View>

        {errors.password && (
          <Text className="text-red-500 text-xs mb-2 ml-6">
            {errors.password}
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
              <Text className="text-white font-sans-arabic-semibold text-lg tracking-wide ml-2">
                {translationLogin[lang].signingIn || "Signing in..."}
              </Text>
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
              <Text className="text-[#666] font-sans-arabic-semibold text-lg tracking-wide ml-2">
                {translationLogin[lang].connectingAsGuest ||
                  "Connecting as guest..."}
              </Text>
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
