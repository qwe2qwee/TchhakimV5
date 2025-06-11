// Enhanced FormField.tsx
import { icons } from "@/constants";
import React, { useRef, useState } from "react";
import {
  Animated,
  I18nManager,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface FormFieldProps {
  title: "Name" | "Email" | "Phone" | "Password";
  value: string;
  placeholder: string;
  handleChangeText: (value: string) => void;
  label?: string;
  error?: boolean;
  editable?: boolean;
  errorMessage?: string;
  otherStyles?: string;
  inputStyle?: string;
  length?: number;
  direction?: "ltr" | "rtl";
  onSubmitEditing?: () => void;
  returnKeyType?: "next" | "done" | "go";
  autoFocus?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  title,
  value,
  placeholder,
  handleChangeText,
  label,
  error = false,
  errorMessage,
  otherStyles = "",
  inputStyle = "",
  length,
  editable = true,
  direction,
  onSubmitEditing,
  returnKeyType = "next",
  autoFocus = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [borderAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));
  const inputRef = useRef<TextInput>(null);

  const iconMap: Record<FormFieldProps["title"], any> = {
    Name: icons.profile,
    Email: icons.profile,
    Phone: icons.phone,
    Password: icons.lock,
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    // Keep focus on input after toggling
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // Enhanced animations
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(borderAnim, {
        toValue: error ? 2 : isFocused ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: isFocused || value ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused, error, value]);

  // Enhanced border color with success state
  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: ["#e5e7eb", "#FF6E4E", "#ef4444"], // gray, primary, error
  });

  // Auto-validation for email
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Show success state for valid inputs
  const isValid =
    !error &&
    value &&
    (title !== "Email" || isValidEmail(value)) &&
    (title !== "Password" || value.length >= 6);

  const isRTL = direction ? direction === "rtl" : I18nManager.isRTL;

  // Get keyboard type based on field
  const getKeyboardType = () => {
    switch (title) {
      case "Email":
        return "email-address";
      case "Phone":
        return "phone-pad";
      default:
        return "default";
    }
  };

  // Get auto-complete type
  const getAutoCompleteType = () => {
    switch (title) {
      case "Name":
        return "name";
      case "Email":
        return "email";
      case "Phone":
        return "tel";
      case "Password":
        return "password";
      default:
        return "off";
    }
  };

  return (
    <View className={`space-y-2 ${otherStyles} my-2`} style={{ width: "100%" }}>
      {label && (
        <Animated.Text
          style={{
            marginLeft: isRTL ? undefined : 16,
            marginRight: isRTL ? 16 : undefined,
            color: error ? "#ef4444" : isValid ? "#10b981" : "#374151",
            fontWeight: "600",
            fontSize: 15,
            alignSelf: isRTL ? "flex-end" : "flex-start",
            opacity: fadeAnim,
          }}
        >
          {label}
        </Animated.Text>
      )}

      <Animated.View
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
          width: "92%",
          height: 52, // Slightly taller for better touch target
          paddingHorizontal: 20,
          backgroundColor: "#fff",
          borderRadius: 16, // Less rounded for modern look
          marginHorizontal: 12,
          shadowColor: "#000",
          shadowOpacity: isFocused ? 0.08 : 0.04,
          shadowRadius: isFocused ? 8 : 2,
          shadowOffset: { width: 0, height: isFocused ? 4 : 1 },
          elevation: isFocused ? 4 : 2,
          borderWidth: 2,
          borderColor,
          transform: [
            {
              scale: borderAnim.interpolate({
                inputRange: [0, 1, 2],
                outputRange: [1, 1.02, 1],
              }),
            },
          ],
        }}
      >
        <Animated.Image
          source={iconMap[title]}
          style={{
            width: 20,
            height: 20,
            marginRight: isRTL ? 0 : 12,
            marginLeft: isRTL ? 12 : 0,
            opacity: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.6, 1],
            }),
            tintColor: error
              ? "#ef4444"
              : isValid
              ? "#10b981"
              : isFocused
              ? "#FF6E4E"
              : "#6b7280",
          }}
          resizeMode="contain"
          accessibilityLabel={`${title} icon`}
        />

        <TextInput
          ref={inputRef}
          style={{
            flex: 1,
            color: "#111827",
            fontSize: 16,
            fontWeight: "500",
            textAlign: isRTL ? "right" : "left",
            ...((inputStyle as any) || {}),
          }}
          editable={editable}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={isFocused ? "#9ca3af" : "#6b7280"}
          onChangeText={handleChangeText}
          maxLength={length}
          secureTextEntry={title === "Password" && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          autoFocus={autoFocus}
          keyboardType={getKeyboardType()}
          autoComplete={getAutoCompleteType()}
          autoCapitalize={title === "Email" ? "none" : "words"}
          autoCorrect={title !== "Email" && title !== "Password"}
          accessibilityLabel={label || title}
          accessibilityHint={placeholder}
          blurOnSubmit={returnKeyType === "done"}
          {...props}
        />

        {/* Success indicator */}
        {isValid && !isFocused && (
          <Animated.View
            style={{
              marginLeft: 8,
              opacity: fadeAnim,
            }}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: "#10b981",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{ color: "white", fontSize: 12, fontWeight: "bold" }}
              >
                ✓
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Password toggle */}
        {title === "Password" && (
          <TouchableOpacity
            onPress={togglePasswordVisibility}
            accessibilityLabel="Toggle password visibility"
            style={{
              marginLeft: 8,
              padding: 4, // Larger touch target
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
              source={showPassword ? icons.eyeHide : icons.eye}
              style={{
                width: 24,
                height: 24,
                tintColor: isFocused ? "#FF6E4E" : "#6b7280",
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Enhanced error message with slide animation */}
      {errorMessage && (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-10, 0],
                }),
              },
            ],
          }}
        >
          <View
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              marginLeft: isRTL ? undefined : 16,
              marginRight: isRTL ? 16 : undefined,
            }}
          >
            <Text style={{ color: "#ef4444", fontSize: 12, marginRight: 4 }}>
              ⚠
            </Text>
            <Text
              style={{
                color: "#ef4444",
                fontSize: 13,
                fontFamily: "IBMPlexSansArabicRegular",
                flex: 1,
              }}
            >
              {errorMessage}
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
};
