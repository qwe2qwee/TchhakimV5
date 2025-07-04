import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  TextInput,
  Vibration,
} from "react-native";

interface CustomOtpInputProps {
  numberOfInputs?: number;
  loading?: boolean;
  disabled?: boolean;
  secureTextEntry?: boolean;
  onChangeOtp: (otp: string) => void;
  onComplete?: (otp: string) => void;
  inputSize?: "small" | "medium" | "large";
  spacing?: number;
  autoFocus?: boolean;
  placeholder?: string;
  placeholderTextColor?: string;
  // Visual customization
  borderColor?: string;
  focusedBorderColor?: string;
  filledBorderColor?: string;
  errorBorderColor?: string;
  backgroundColor?: string;
  focusedBackgroundColor?: string;
  filledBackgroundColor?: string;
  textColor?: string;
  // Animation
  enableAnimation?: boolean;
  // Error state
  hasError?: boolean;
  // Custom styles
  containerStyle?: any;
  inputStyle?: any;
  // Accessibility
  accessibilityLabel?: string;
  // Validation
  allowedCharacters?: "numeric" | "alphabetic" | "alphanumeric";
  // Current code prop for controlled input
  code?: string;
}

export interface OtpInputRef {
  focus: () => void;
  clear: () => void;
  shake: () => void;
  getValue: () => string;
  setValue: (value: string) => void;
}

const CustomOtpInputs = forwardRef<OtpInputRef, CustomOtpInputProps>(
  (
    {
      numberOfInputs = 4,
      onChangeOtp,
      onComplete,
      loading = false,
      disabled = false,
      secureTextEntry = false,
      inputSize = "medium",
      spacing,
      autoFocus = false,
      placeholder = "",
      placeholderTextColor = "#9ca3af",
      // Visual customization
      borderColor = "#e2e8f0",
      focusedBorderColor = "#3b82f6",
      filledBorderColor = "#10b981",
      errorBorderColor = "#ef4444",
      backgroundColor = "#ffffff",
      focusedBackgroundColor = "#f8fafc",
      filledBackgroundColor = "#f0fdf4",
      textColor = "#1f2937",
      // Animation
      enableAnimation = true,
      // Error state
      hasError = false,
      // Custom styles
      containerStyle,
      inputStyle,
      // Accessibility
      accessibilityLabel = "OTP Input",
      // Validation
      allowedCharacters = "numeric",
      // Controlled input
      code,
    },
    ref
  ) => {
    const [otp, setOtp] = useState<string[]>(Array(numberOfInputs).fill(""));
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);
    const inputsRef = useRef<TextInput[]>([]);
    const shakeAnimation = useRef(new Animated.Value(0)).current;
    const fadeAnimations = useRef(
      Array(numberOfInputs)
        .fill(0)
        .map(() => new Animated.Value(1))
    ).current;

    // Get screen dimensions for responsive sizing
    const { width: screenWidth } = Dimensions.get("window");

    // Sync with external code prop
    useEffect(() => {
      if (code !== undefined) {
        const newOtp = Array(numberOfInputs).fill("");
        for (let i = 0; i < Math.min(code.length, numberOfInputs); i++) {
          newOtp[i] = code[i] || "";
        }
        setOtp(newOtp);
      }
    }, [code, numberOfInputs]);

    // Auto focus first input
    useEffect(() => {
      if (autoFocus && !loading && !disabled) {
        setTimeout(() => {
          inputsRef.current[0]?.focus();
        }, 100);
      }
    }, [autoFocus, loading, disabled]);

    // Calculate dynamic spacing and size based on screen width and number of inputs
    const calculateDynamicSpacing = () => {
      if (spacing !== undefined) return spacing;

      const availableWidth = screenWidth * 0.6;
      const totalInputWidth = numberOfInputs * getDynamicInputSize().width;
      const remainingWidth = availableWidth - totalInputWidth;

      const calculatedSpacing = Math.max(
        8,
        remainingWidth / (numberOfInputs + 1)
      );
      return Math.min(calculatedSpacing, 20);
    };

    const getDynamicInputSize = () => {
      const baseWidth = screenWidth * 0.12;
      const maxWidth = 60;
      const minWidth = 35;

      const sizes = {
        small: {
          width: Math.max(minWidth, Math.min(baseWidth * 0.8, maxWidth * 0.8)),
          height:
            Math.max(minWidth, Math.min(baseWidth * 0.8, maxWidth * 0.8)) * 1.1,
          fontSize: Math.max(14, Math.min(baseWidth * 0.4, 18)),
        },
        medium: {
          width: Math.max(minWidth, Math.min(baseWidth, maxWidth)),
          height: Math.max(minWidth, Math.min(baseWidth, maxWidth)) * 1.1,
          fontSize: Math.max(16, Math.min(baseWidth * 0.45, 22)),
        },
        large: {
          width: Math.max(minWidth, Math.min(baseWidth * 1.2, maxWidth * 1.2)),
          height:
            Math.max(minWidth, Math.min(baseWidth * 1.2, maxWidth * 1.2)) * 1.1,
          fontSize: Math.max(18, Math.min(baseWidth * 0.5, 26)),
        },
      };

      return sizes[inputSize];
    };

    const getKeyboardType = () => {
      switch (allowedCharacters) {
        case "numeric":
          return "number-pad";
        case "alphabetic":
          return "default";
        case "alphanumeric":
          return "default";
        default:
          return "number-pad";
      }
    };

    const validateInput = (text: string) => {
      switch (allowedCharacters) {
        case "numeric":
          return /^\d*$/.test(text);
        case "alphabetic":
          return /^[a-zA-Z]*$/.test(text);
        case "alphanumeric":
          return /^[a-zA-Z0-9]*$/.test(text);
        default:
          return true;
      }
    };

    const shake = () => {
      if (!enableAnimation) return;

      // Vibration feedback
      if (Platform.OS !== "web") {
        Vibration.vibrate([0, 100, 50, 100]);
      }

      // Shake animation
      Animated.sequence([
        Animated.timing(shakeAnimation, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnimation, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    };

    const animateInput = (index: number) => {
      if (!enableAnimation) return;

      Animated.sequence([
        Animated.timing(fadeAnimations[index], {
          toValue: 0.3,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnimations[index], {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    };

    useImperativeHandle(ref, () => ({
      focus: () => {
        const firstEmptyIndex = otp.findIndex((value) => !value);
        const indexToFocus = firstEmptyIndex >= 0 ? firstEmptyIndex : 0;
        inputsRef.current[indexToFocus]?.focus();
      },
      clear: () => {
        const clearedOtp = Array(numberOfInputs).fill("");
        setOtp(clearedOtp);
        onChangeOtp("");
        inputsRef.current[0]?.focus();
      },
      shake: () => {
        shake();
      },
      getValue: () => {
        return otp.join("");
      },
      setValue: (value: string) => {
        const newOtp = Array(numberOfInputs).fill("");
        for (let i = 0; i < Math.min(value.length, numberOfInputs); i++) {
          newOtp[i] = value[i] || "";
        }
        setOtp(newOtp);
        onChangeOtp(newOtp.join(""));
      },
    }));

    const handleChange = (text: string, index: number) => {
      // Validate input
      if (!validateInput(text)) {
        return;
      }

      // Handle paste operation
      if (text.length > 1) {
        const pastedText = text.slice(0, numberOfInputs);
        const updatedOtp = [...otp];

        for (
          let i = 0;
          i < pastedText.length && index + i < numberOfInputs;
          i++
        ) {
          if (validateInput(pastedText[i])) {
            updatedOtp[index + i] = pastedText[i];
            animateInput(index + i);
          }
        }

        setOtp(updatedOtp);
        onChangeOtp(updatedOtp.join(""));

        const nextIndex = Math.min(
          index + pastedText.length,
          numberOfInputs - 1
        );
        setTimeout(() => {
          inputsRef.current[nextIndex]?.focus();
        }, 100);

        if (updatedOtp.join("").length === numberOfInputs && onComplete) {
          onComplete(updatedOtp.join(""));
        }

        return;
      }

      const updatedOtp = [...otp];

      // Handle backspace
      if (!text && otp[index] && index > 0) {
        updatedOtp[index] = "";
        setOtp(updatedOtp);
        onChangeOtp(updatedOtp.join(""));
        inputsRef.current[index - 1]?.focus();
        return;
      }

      updatedOtp[index] = text;
      setOtp(updatedOtp);
      onChangeOtp(updatedOtp.join(""));

      // Animation
      if (text) {
        animateInput(index);
      }

      // Move focus to next input
      if (text && index < numberOfInputs - 1) {
        inputsRef.current[index + 1]?.focus();
      }

      // Check if OTP is complete
      if (updatedOtp.join("").length === numberOfInputs && onComplete) {
        onComplete(updatedOtp.join(""));
      }
    };

    const handleKeyPress = (nativeEvent: any, index: number) => {
      if (nativeEvent.key === "Backspace") {
        if (!otp[index] && index > 0) {
          inputsRef.current[index - 1]?.focus();
        }
      }
    };

    const handleFocus = (index: number) => {
      setFocusedIndex(index);
    };

    const handleBlur = () => {
      setFocusedIndex(-1);
    };

    const getInputStyle = (index: number) => {
      const isFocused = focusedIndex === index;
      const hasValue = otp[index] !== "";
      const dynamicSize = getDynamicInputSize();
      const dynamicSpacing = calculateDynamicSpacing();

      let currentBorderColor = borderColor;
      let currentBackgroundColor = backgroundColor;

      if (hasError) {
        currentBorderColor = errorBorderColor;
      } else if (hasValue) {
        currentBorderColor = filledBorderColor;
        currentBackgroundColor = filledBackgroundColor;
      } else if (isFocused) {
        currentBorderColor = focusedBorderColor;
        currentBackgroundColor = focusedBackgroundColor;
      }

      return [
        styles.inputBox,
        {
          width: dynamicSize.width,
          height: dynamicSize.height,
          fontSize: dynamicSize.fontSize,
          marginHorizontal: dynamicSpacing / 2,
          borderColor: currentBorderColor,
          backgroundColor: currentBackgroundColor,
          color: textColor,
        },
        (loading || disabled) && styles.inputBoxDisabled,
        inputStyle,
      ];
    };

    return (
      <Animated.View
        style={[
          styles.otpContainer,
          {
            paddingHorizontal: 10,
            transform: [{ translateX: shakeAnimation }],
          },
          containerStyle,
        ]}
      >
        {otp.map((_, index) => (
          <Animated.View key={index} style={{ opacity: fadeAnimations[index] }}>
            <TextInput
              ref={(input) => {
                if (input) {
                  inputsRef.current[index] = input;
                }
              }}
              value={otp[index]}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent, index)
              }
              onFocus={() => handleFocus(index)}
              onBlur={handleBlur}
              maxLength={1}
              keyboardType={getKeyboardType()}
              secureTextEntry={secureTextEntry}
              editable={!loading && !disabled}
              selectTextOnFocus
              blurOnSubmit={false}
              placeholder={placeholder}
              placeholderTextColor={placeholderTextColor}
              style={getInputStyle(index)}
              accessible={true}
              accessibilityLabel={`${accessibilityLabel} ${
                index + 1
              } of ${numberOfInputs}`}
              accessibilityHint={`Enter digit ${
                index + 1
              } of ${numberOfInputs}`}
              accessibilityRole="text"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="oneTimeCode"
              importantForAutofill="yes"
            />
          </Animated.View>
        ))}
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  otpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
    flexWrap: "wrap",
  },
  inputBox: {
    textAlign: "center",
    borderWidth: 2,
    borderRadius: 12,
    fontWeight: "600",
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    // Add subtle transition effect
    ...(Platform.OS === "web" && {
      transition: "all 0.2s ease-in-out",
    }),
  },
  inputBoxDisabled: {
    backgroundColor: "#f1f5f9",
    color: "#64748b",
    borderColor: "#cbd5e1",
  },
});

CustomOtpInputs.displayName = "CustomOtpInputs";

export default CustomOtpInputs;
