import { useAuthLang } from "@/hooks/useAuth";
import { Eye, EyeOff } from "lucide-react-native";
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  FadeInDown,
  FadeOutUp,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width: screenWidth } = Dimensions.get("window");

interface FormFieldProps extends TextInputProps {
  ref?: any;
  title: string;
  value: string;
  placeholder?: string;
  handleChangeText: (text: string) => void;
  error?: boolean;
  errorMessage?: string;
  otherStyles?: object;
  isPassword?: boolean;
  variant?: "default" | "outlined" | "filled";
  size?: "small" | "medium" | "large";
  // تحسينات إضافية
  debounceMs?: number;
  maxLength?: number;
  testID?: string;
}

// ✅ Cache مُحسّن مع حد أقصى للذاكرة
const MAX_CACHE_SIZE = 50;
const sizesCache = new Map<string, any>();

const getDynamicSizes = (size: "small" | "medium" | "large") => {
  const cacheKey = `${size}-${screenWidth}`;

  if (sizesCache.has(cacheKey)) {
    // نقل العنصر لآخر المجموعة (LRU)
    const value = sizesCache.get(cacheKey);
    sizesCache.delete(cacheKey);
    sizesCache.set(cacheKey, value);
    return value;
  }

  // تنظيف الكاش إذا امتلأ
  if (sizesCache.size >= MAX_CACHE_SIZE) {
    const firstKey = sizesCache.keys().next().value;
    if (firstKey !== undefined) {
      sizesCache.delete(firstKey);
    }
  }

  const isTablet = screenWidth > 768;
  const isSmallPhone = screenWidth < 375;

  const baseSizes = {
    small: {
      fontSize: isSmallPhone ? 14 : 15,
      padding: isSmallPhone ? 10 : 12,
      height: isSmallPhone ? 40 : 45,
      borderRadius: 8,
    },
    medium: {
      fontSize: isSmallPhone ? 15 : isTablet ? 18 : 16,
      padding: isSmallPhone ? 12 : isTablet ? 16 : 14,
      height: isSmallPhone ? 45 : isTablet ? 55 : 50,
      borderRadius: isTablet ? 14 : 12,
    },
    large: {
      fontSize: isSmallPhone ? 16 : isTablet ? 20 : 18,
      padding: isSmallPhone ? 14 : isTablet ? 20 : 16,
      height: isSmallPhone ? 50 : isTablet ? 65 : 60,
      borderRadius: isTablet ? 16 : 14,
    },
  };

  const result = baseSizes[size];
  sizesCache.set(cacheKey, result);
  return result;
};

// ✅ Hook مخصص للـ debounce
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// ✅ ثوابت محسّنة للأنميشن
const ANIMATION_CONFIG = {
  focus: { duration: 200 },
  spring: { damping: 15, stiffness: 200 },
  error: { damping: 12, stiffness: 180 },
} as const;

const FormFieldComponent: React.FC<FormFieldProps> = ({
  title,
  value,
  placeholder,
  handleChangeText,
  error = false,
  errorMessage,
  otherStyles = {},
  isPassword = false,
  variant = "default",
  size = "medium",
  debounceMs = 0,
  maxLength,
  testID,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // ✅ استخدام useRef لتجنب إعادة إنشاء المراجع
  const inputRef = useRef<TextInput>(null);
  const animationTimeoutRef = useRef<number | null>(null);
  const lang = useAuthLang();
  const sizes = useMemo(() => getDynamicSizes(size), [size]);

  // ✅ Debounced value للبحث أو التحقق
  const debouncedValue = useDebounce(value, debounceMs);

  // Shared animation values
  const focusAnimation = useSharedValue(0);
  const errorAnimation = useSharedValue(0);
  const labelAnimation = useSharedValue(0);

  // ✅ تحسين الأنميشن مع worklet
  const animatedContainerStyle = useAnimatedStyle(() => {
    "worklet";
    const borderColor = interpolateColor(
      error ? errorAnimation.value : focusAnimation.value,
      [0, 1],
      error ? ["#ef4444", "#dc2626"] : ["#e5e7eb", "#C8E6C9"]
    );

    return {
      borderColor,
      transform: [
        {
          scale: withSpring(isFocused ? 1.01 : 1, ANIMATION_CONFIG.spring),
        },
      ],
    };
  }, [error, isFocused]);

  const animatedLabelStyle = useAnimatedStyle(() => {
    "worklet";
    const translateY = interpolate(
      labelAnimation.value,
      [0, 1],
      [0, -sizes.height * 0.5]
    );

    const scale = interpolate(labelAnimation.value, [0, 1], [1, 0.85]);

    const color = interpolateColor(
      error ? errorAnimation.value : focusAnimation.value,
      [0, 1],
      error ? ["#ef4444", "#dc2626"] : ["#6b7280", "#FF6E4E"]
    );

    return {
      transform: [{ translateY }, { scale }],
      color,
    };
  }, [error, sizes.height]);

  // ✅ تحسين الأنميشن مع cleanup
  useEffect(() => {
    // إلغاء الأنميشن السابق
    cancelAnimation(focusAnimation);
    cancelAnimation(labelAnimation);

    focusAnimation.value = withTiming(
      isFocused ? 1 : 0,
      ANIMATION_CONFIG.focus
    );
    labelAnimation.value = withTiming(
      isFocused || value.length > 0 ? 1 : 0,
      ANIMATION_CONFIG.focus
    );
  }, [isFocused, value.length]);

  useEffect(() => {
    cancelAnimation(errorAnimation);
    errorAnimation.value = withSpring(error ? 1 : 0, ANIMATION_CONFIG.error);
  }, [error]);

  // ✅ تنظيف الموارد
  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
      cancelAnimation(focusAnimation);
      cancelAnimation(errorAnimation);
      cancelAnimation(labelAnimation);
    };
  }, []);

  // ✅ Handlers محسّنة
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setIsAnimating(true);

    // تنظيف الأنميشن بعد انتهائها
    animationTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, ANIMATION_CONFIG.focus.duration);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    setIsAnimating(true);

    animationTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, ANIMATION_CONFIG.focus.duration);
  }, []);

  const togglePassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  // ✅ تحسين handleChangeText مع validation
  const handleTextChange = useCallback(
    (text: string) => {
      if (maxLength && text.length > maxLength) {
        return;
      }
      handleChangeText(text);
    },
    [handleChangeText, maxLength]
  );

  // ✅ Memoized styles محسّنة
  const variantStyles = useMemo(() => {
    const baseStyles = {
      default: {
        backgroundColor: "#ffffff",
        borderWidth: 1.5,
      },
      outlined: {
        backgroundColor: "transparent",
        borderWidth: 2,
      },
      filled: {
        backgroundColor: "#f9fafb",
        borderWidth: 0,
        borderBottomWidth: 2,
        borderRadius: 0,
        borderTopLeftRadius: sizes.borderRadius,
        borderTopRightRadius: sizes.borderRadius,
      },
    };

    return baseStyles[variant];
  }, [variant, sizes.borderRadius]);

  const textInputStyle = useMemo(
    () => [
      styles.textInput,
      {
        fontSize: sizes.fontSize,
        paddingRight: isPassword ? 40 : 0,
      },
    ],
    [sizes.fontSize, isPassword]
  );

  const inputWrapperStyle = useMemo(
    () => [
      styles.inputWrapper,
      {
        height: sizes.height,
        borderRadius: sizes.borderRadius,
        paddingHorizontal: sizes.padding,
        ...variantStyles,
      },
    ],
    [sizes, variantStyles]
  );

  // ✅ Fixed Arabic label positioning
  const labelStyle = useMemo(
    () => [
      styles.label,
      {
        fontSize: sizes.fontSize * 0.9,
        // Proper Arabic positioning - completely to the right corner
        ...(lang === "ar"
          ? {
              right: sizes.padding,
              left: undefined, // Remove left positioning for Arabic
            }
          : {
              left: sizes.padding,
              right: undefined, // Remove right positioning for English
            }),
      },
    ],
    [sizes.fontSize, sizes.padding, lang]
  );

  const passwordToggleStyle = useMemo(
    () => [
      styles.passwordToggle,
      {
        right: sizes.padding,
        top: sizes.height / 2 - 10,
      },
    ],
    [sizes.padding, sizes.height]
  );

  const errorTextStyle = useMemo(
    () => [
      styles.errorText,
      {
        fontSize: sizes.fontSize * 0.8,
      },
    ],
    [sizes.fontSize]
  );

  return (
    <View style={[styles.container, otherStyles]} testID={testID}>
      {/* Floating Label */}
      <Animated.Text
        style={[
          labelStyle,
          animatedLabelStyle,
          // Remove the separate Arabic/English styles since we handle it in labelStyle
        ]}
      >
        {placeholder}
      </Animated.Text>

      <View style={styles.inputContainer}>
        <Animated.View style={[inputWrapperStyle, animatedContainerStyle]}>
          <TextInput
            ref={inputRef}
            style={textInputStyle}
            value={value}
            onChangeText={handleTextChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            secureTextEntry={isPassword && !showPassword}
            multiline={false}
            maxLength={maxLength}
            testID={`${testID}-input`}
            {...props}
          />
        </Animated.View>

        {/* Password toggle */}
        {isPassword && (
          <Animated.View
            style={passwordToggleStyle}
            entering={FadeInDown.duration(200)}
          >
            <TouchableOpacity
              onPress={togglePassword}
              style={styles.passwordButton}
              activeOpacity={0.7}
              testID={`${testID}-password-toggle`}
            >
              {showPassword ? (
                <EyeOff size={20} color={error ? "#ef4444" : "#6b7280"} />
              ) : (
                <Eye size={20} color={error ? "#ef4444" : "#6b7280"} />
              )}
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>

      {/* Error message */}
      {error && errorMessage && (
        <Animated.View
          entering={FadeInDown.duration(300).springify()}
          exiting={FadeOutUp.duration(200)}
          style={styles.errorContainer}
        >
          <Text style={errorTextStyle} testID={`${testID}-error`}>
            {errorMessage}
          </Text>
        </Animated.View>
      )}

      {/* Character counter */}
      {maxLength && (
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>
            {value.length}/{maxLength}
          </Text>
        </View>
      )}
    </View>
  );
};

// ✅ تحسين memo comparison
export const FormField = memo(FormFieldComponent, (prev, next) => {
  const keys: (keyof FormFieldProps)[] = [
    "value",
    "error",
    "errorMessage",
    "variant",
    "size",
    "isPassword",
    "placeholder",
    "maxLength",
  ];

  return keys.every((key) => prev[key] === next[key]);
});

// ✅ تنظيف الكاش مع إحصائيات
export const clearSizesCache = () => {
  const size = sizesCache.size;
  sizesCache.clear();
  return size;
};

// ✅ معلومات الكاش للـ debugging
export const getCacheStats = () => ({
  size: sizesCache.size,
  maxSize: MAX_CACHE_SIZE,
  keys: Array.from(sizesCache.keys()),
});

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
  },
  label: {
    position: "absolute",
    top: 0,
    zIndex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 4,
    fontWeight: "500",
  },
  // ✅ Removed separate Arabic/English label styles since we handle positioning in labelStyle useMemo
  inputContainer: {
    position: "relative",
    marginTop: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  textInput: {
    flex: 1,
    color: "#111827",
    fontWeight: "500",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  passwordToggle: {
    position: "absolute",
    zIndex: 2,
  },
  passwordButton: {
    padding: 4,
    borderRadius: 4,
  },
  errorContainer: {
    marginTop: 4,
    paddingLeft: 4,
  },
  errorText: {
    color: "#ef4444",
    fontWeight: "400",
  },
  counterContainer: {
    alignItems: "flex-end",
    marginTop: 4,
    paddingRight: 4,
  },
  counterText: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "400",
  },
});
