import { CustomOtpInputProps, OtpInputRef } from "@/types/authTypes";
import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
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

const CustomOtpInputs = memo(
  forwardRef<OtpInputRef, CustomOtpInputProps>(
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
        borderColor = "#e2e8f0",
        focusedBorderColor = "#3b82f6",
        filledBorderColor = "#10b981",
        errorBorderColor = "#ef4444",
        backgroundColor = "#ffffff",
        focusedBackgroundColor = "#f8fafc",
        filledBackgroundColor = "#f0fdf4",
        textColor = "#1f2937",
        enableAnimation = true,
        hasError = false,
        containerStyle,
        inputStyle,
        accessibilityLabel = "OTP Input",
        allowedCharacters = "numeric",
        code,
      },
      ref
    ) => {
      const [otp, setOtp] = useState<string[]>(() =>
        Array(numberOfInputs).fill("")
      );
      const [focusedIndex, setFocusedIndex] = useState<number>(-1);
      const inputsRef = useRef<TextInput[]>([]);
      const shakeAnimation = useRef(new Animated.Value(0)).current;
      const fadeAnimations = useRef<Animated.Value[]>(
        Array(numberOfInputs)
          .fill(0)
          .map(() => new Animated.Value(1))
      );
      const timersRef = useRef<number[]>([]);
      const screenDimensions = useRef(Dimensions.get("window"));

      // 🔥 تحسين 1: إنشاء animations مرة واحدة فقط
      if (!fadeAnimations.current) {
        fadeAnimations.current = Array(numberOfInputs)
          .fill(0)
          .map(() => new Animated.Value(1));
      }

      // 🔥 تحسين 2: حفظ أبعاد الشاشة لتجنب استدعاء Dimensions.get() مرارًا
      const { width: screenWidth } = screenDimensions.current;

      // 🔥 تحسين 3: استخدام useMemo للحسابات الثقيلة
      const dynamicSizes = useMemo(() => {
        const baseWidth = screenWidth * 0.12;
        const maxWidth = 60;
        const minWidth = 35;

        return {
          small: {
            width: Math.max(
              minWidth,
              Math.min(baseWidth * 0.8, maxWidth * 0.8)
            ),
            height:
              Math.max(minWidth, Math.min(baseWidth * 0.8, maxWidth * 0.8)) *
              1.1,
            fontSize: Math.max(14, Math.min(baseWidth * 0.4, 18)),
          },
          medium: {
            width: Math.max(minWidth, Math.min(baseWidth, maxWidth)),
            height: Math.max(minWidth, Math.min(baseWidth, maxWidth)) * 1.1,
            fontSize: Math.max(16, Math.min(baseWidth * 0.45, 22)),
          },
          large: {
            width: Math.max(
              minWidth,
              Math.min(baseWidth * 1.2, maxWidth * 1.2)
            ),
            height:
              Math.max(minWidth, Math.min(baseWidth * 1.2, maxWidth * 1.2)) *
              1.1,
            fontSize: Math.max(18, Math.min(baseWidth * 0.5, 26)),
          },
        };
      }, [screenWidth]);

      const dynamicSpacing = useMemo(() => {
        if (spacing !== undefined) return spacing;

        const currentSize = dynamicSizes[inputSize];
        const availableWidth = screenWidth * 0.6;
        const totalInputWidth = numberOfInputs * currentSize.width;
        const remainingWidth = availableWidth - totalInputWidth;

        const calculatedSpacing = Math.max(
          8,
          remainingWidth / (numberOfInputs + 1)
        );
        return Math.min(calculatedSpacing, 20);
      }, [spacing, dynamicSizes, inputSize, numberOfInputs, screenWidth]);

      // 🔥 تحسين 4: استخدام useCallback للـ handlers
      const getKeyboardType = useCallback(() => {
        switch (allowedCharacters) {
          case "numeric":
            return "number-pad";
          case "alphabetic":
          case "alphanumeric":
            return "default";
          default:
            return "number-pad";
        }
      }, [allowedCharacters]);

      const validateInput = useCallback(
        (text: string) => {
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
        },
        [allowedCharacters]
      );

      // 🔥 تحسين 5: تحسين الـ shake animation لتقليل العمليات
      const shake = useCallback(() => {
        if (!enableAnimation) return;

        // تجنب الاهتزاز المتكرر
        shakeAnimation.stopAnimation();

        // اهتزاز خفيف للجهاز
        if (Platform.OS !== "web") {
          Vibration.vibrate(50); // تقليل مدة الاهتزاز
        }

        // أنميشن مبسّط
        Animated.sequence([
          Animated.timing(shakeAnimation, {
            toValue: 8,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: -8,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnimation, {
            toValue: 0,
            duration: 80,
            useNativeDriver: true,
          }),
        ]).start();
      }, [enableAnimation, shakeAnimation]);

      // 🔥 تحسين 6: تحسين animateInput
      const animateInput = useCallback(
        (index: number) => {
          if (!enableAnimation || !fadeAnimations.current?.[index]) return;

          const animation = fadeAnimations.current[index];
          animation.stopAnimation();

          Animated.sequence([
            Animated.timing(animation, {
              toValue: 0.5,
              duration: 75,
              useNativeDriver: true,
            }),
            Animated.timing(animation, {
              toValue: 1,
              duration: 75,
              useNativeDriver: true,
            }),
          ]).start();
        },
        [enableAnimation]
      );

      // 🔥 تحسين 7: تنظيف الـ timers
      const clearAllTimers = useCallback(() => {
        timersRef.current.forEach((timer) => clearTimeout(timer));
        timersRef.current = [];
      }, []);

      const addTimer = useCallback((timer: number) => {
        timersRef.current.push(timer);
      }, []);

      // Sync with external code prop
      useEffect(() => {
        if (code === undefined) return;

        const newOtp = Array(numberOfInputs).fill("");
        const codeLength = Math.min(code.length, numberOfInputs);

        for (let i = 0; i < codeLength; i++) {
          newOtp[i] = code[i] || "";
        }

        setOtp((prevOtp) => {
          // تجنب re-render إذا كانت القيم متشابهة
          if (JSON.stringify(prevOtp) === JSON.stringify(newOtp)) {
            return prevOtp;
          }
          return newOtp;
        });
      }, [code, numberOfInputs]);

      // Auto focus مع تنظيف
      useEffect(() => {
        if (!autoFocus || loading || disabled) return;

        const timer = setTimeout(() => {
          inputsRef.current[0]?.focus();
        }, 100);

        addTimer(timer);
        return () => clearTimeout(timer);
      }, [autoFocus, loading, disabled, addTimer]);

      // 🔥 تحسين 8: تنظيف الموارد
      useEffect(() => {
        return () => {
          clearAllTimers();
          shakeAnimation.stopAnimation();
          fadeAnimations.current?.forEach((anim) => anim.stopAnimation());
        };
      }, [clearAllTimers, shakeAnimation]);

      useImperativeHandle(
        ref,
        () => ({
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
          shake,
          getValue: () => otp.join(""),
          setValue: (value: string) => {
            const newOtp = Array(numberOfInputs).fill("");
            const valueLength = Math.min(value.length, numberOfInputs);

            for (let i = 0; i < valueLength; i++) {
              newOtp[i] = value[i] || "";
            }

            setOtp(newOtp);
            onChangeOtp(newOtp.join(""));
          },
        }),
        [otp, numberOfInputs, onChangeOtp, shake]
      );

      // 🔥 تحسين 9: handleChange محسّن
      const handleChange = useCallback(
        (text: string, index: number) => {
          if (!validateInput(text)) return;

          const updatedOtp = [...otp];

          // Handle paste operation
          if (text.length > 1) {
            const pastedText = text.slice(0, numberOfInputs);
            let hasChanges = false;

            for (
              let i = 0;
              i < pastedText.length && index + i < numberOfInputs;
              i++
            ) {
              if (
                validateInput(pastedText[i]) &&
                updatedOtp[index + i] !== pastedText[i]
              ) {
                updatedOtp[index + i] = pastedText[i];
                animateInput(index + i);
                hasChanges = true;
              }
            }

            if (hasChanges) {
              setOtp(updatedOtp);
              onChangeOtp(updatedOtp.join(""));

              const nextIndex = Math.min(
                index + pastedText.length,
                numberOfInputs - 1
              );
              const timer = setTimeout(() => {
                inputsRef.current[nextIndex]?.focus();
              }, 100);
              addTimer(timer);
            }

            if (updatedOtp.join("").length === numberOfInputs && onComplete) {
              onComplete(updatedOtp.join(""));
            }
            return;
          }

          // Handle backspace
          if (!text && otp[index] && index > 0) {
            updatedOtp[index] = "";
            setOtp(updatedOtp);
            onChangeOtp(updatedOtp.join(""));
            inputsRef.current[index - 1]?.focus();
            return;
          }

          // تجنب التحديث إذا كانت القيمة مشابهة
          if (updatedOtp[index] === text) return;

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
        },
        [
          otp,
          validateInput,
          numberOfInputs,
          onChangeOtp,
          onComplete,
          animateInput,
          addTimer,
        ]
      );

      const handleKeyPress = useCallback(
        (nativeEvent: any, index: number) => {
          if (nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
          }
        },
        [otp]
      );

      const handleFocus = useCallback((index: number) => {
        setFocusedIndex(index);
      }, []);

      const handleBlur = useCallback(() => {
        setFocusedIndex(-1);
      }, []);

      // 🔥 تحسين 10: getInputStyle محسّن مع useMemo
      const getInputStyle = useCallback(
        (index: number) => {
          const isFocused = focusedIndex === index;
          const hasValue = otp[index] !== "";
          const currentSize = dynamicSizes[inputSize];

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
              width: currentSize.width,
              height: currentSize.height,
              fontSize: currentSize.fontSize,
              marginHorizontal: dynamicSpacing / 2,
              borderColor: currentBorderColor,
              backgroundColor: currentBackgroundColor,
              color: textColor,
            },
            (loading || disabled) && styles.inputBoxDisabled,
            inputStyle,
          ];
        },
        [
          focusedIndex,
          otp,
          dynamicSizes,
          inputSize,
          dynamicSpacing,
          hasError,
          borderColor,
          backgroundColor,
          errorBorderColor,
          filledBorderColor,
          filledBackgroundColor,
          focusedBorderColor,
          focusedBackgroundColor,
          textColor,
          loading,
          disabled,
          inputStyle,
        ]
      );

      // 🔥 تحسين 11: استخدام useMemo للعناصر الثابتة
      const containerStyles = useMemo(
        () => [
          styles.otpContainer,
          {
            paddingHorizontal: 10,
            transform: [{ translateX: shakeAnimation }],
          },
          containerStyle,
        ],
        [shakeAnimation, containerStyle]
      );

      const keyboardType = useMemo(() => getKeyboardType(), [getKeyboardType]);

      return (
        <Animated.View style={containerStyles}>
          {otp.map((_, index) => (
            <Animated.View
              key={index}
              style={{ opacity: fadeAnimations.current?.[index] || 1 }}
            >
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
                keyboardType={keyboardType}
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
  )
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
    ...(Platform.OS === "web" && {
      transition: "all 0.15s ease-in-out", // تقليل مدة الانتقال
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
