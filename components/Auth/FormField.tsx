import { useAuthLang } from "@/hooks/useAuth";
import { Eye, EyeOff } from "lucide-react-native";
import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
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

const { width: screenWidth } = Dimensions.get("window");

interface FormFieldProps extends TextInputProps {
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
  debounceMs?: number;
  maxLength?: number;
  testID?: string;
  isPhoneNumber?: boolean; // إضافة prop جديد للأرقام
}

// ✅ إضافة حد أقصى للذاكرة مع LRU
const MAX_CACHE_SIZE = 30; // تقليل الحجم للـ APK
const sizesCache = new Map<string, any>();

const getDynamicSizes = (size: "small" | "medium" | "large") => {
  const cacheKey = `${size}-${screenWidth}`;

  if (sizesCache.has(cacheKey)) {
    const value = sizesCache.get(cacheKey);
    sizesCache.delete(cacheKey);
    sizesCache.set(cacheKey, value);
    return value;
  }

  // تنظيف الكاش عند الامتلاء
  if (sizesCache.size >= MAX_CACHE_SIZE) {
    const firstKey = sizesCache.keys().next().value;
    if (firstKey !== undefined) {
      sizesCache.delete(firstKey);
    }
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

const FormFieldComponent = forwardRef<TextInput, FormFieldProps>(
  (
    {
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
      isPhoneNumber = false, // القيمة الافتراضية
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const lang = useAuthLang();
    const sizes = useMemo(() => getDynamicSizes(size), [size]);

    // ✅ Debounced value للبحث أو التحقق
    const debouncedValue = useDebounce(value, debounceMs);

    // ✅ Handlers محسّنة
    const handleFocus = useCallback(() => {
      setIsFocused(true);
    }, []);

    const handleBlur = useCallback(() => {
      setIsFocused(false);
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

        // إذا كان رقم هاتف، تأكد من أن النص يحتوي على أرقام فقط
        if (isPhoneNumber) {
          const numericText = text.replace(/[^0-9]/g, "");
          // إرجاع الرقم مع رمز الدولة
          const fullNumber = numericText ? `+235${numericText}` : "";
          handleChangeText(fullNumber);
        } else {
          handleChangeText(text);
        }
      },
      [handleChangeText, maxLength, isPhoneNumber]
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
          paddingLeft: isPhoneNumber ? 60 : 0, // مساحة لرمز الدولة
        },
      ],
      [sizes.fontSize, isPassword, isPhoneNumber]
    );

    const inputWrapperStyle = useMemo(
      () => [
        styles.inputWrapper,
        {
          height: sizes.height,
          borderRadius: sizes.borderRadius,
          paddingHorizontal: sizes.padding,
          borderColor: error ? "#ef4444" : isFocused ? "#C8E6C9" : "#e5e7eb",
          ...variantStyles,
        },
      ],
      [sizes, variantStyles, error, isFocused]
    );

    // ✅ Fixed Arabic label positioning
    // ✅ إضافة lang إلى dependencies
    const labelStyle = useMemo(
      () => [
        styles.label,
        {
          fontSize: sizes.fontSize * 0.9,
          color: error ? "#ef4444" : isFocused ? "#FF6E4E" : "#6b7280",
          transform: [
            {
              translateY:
                isFocused || value.length > 0 ? -sizes.height * 0.5 : 0,
            },
            { scale: isFocused || value.length > 0 ? 0.85 : 1 },
          ],
          ...(lang === "ar"
            ? { right: sizes.padding, left: undefined }
            : { left: sizes.padding, right: undefined }),
        },
      ],
      [
        sizes.fontSize,
        sizes.padding,
        sizes.height,
        lang,
        error,
        isFocused,
        value.length,
      ]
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

    // ✅ نمط رمز الدولة
    const countryCodeStyle = useMemo(
      () => [
        styles.countryCode,
        {
          left: sizes.padding,
          top: sizes.height / 2 - 12,
          fontSize: sizes.fontSize,
        },
      ],
      [sizes.padding, sizes.height, sizes.fontSize]
    );

    return (
      <View style={[styles.container, otherStyles]} testID={testID}>
        {/* Static Label */}
        <Text style={labelStyle}>{placeholder}</Text>

        <View style={styles.inputContainer}>
          <View style={inputWrapperStyle}>
            {/* رمز دولة تشاد */}
            {isPhoneNumber && (
              <View style={countryCodeStyle}>
                <View style={styles.countryCodeContainer}>
                  <Text style={styles.flag}>🇹🇩</Text>
                  <Text style={styles.code}>+235</Text>
                </View>
              </View>
            )}

            <TextInput
              ref={ref}
              style={textInputStyle}
              value={isPhoneNumber ? value.replace("+235", "") : value} // عرض الأرقام فقط
              onChangeText={handleTextChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              secureTextEntry={isPassword && !showPassword}
              multiline={false}
              maxLength={maxLength}
              keyboardType={isPhoneNumber ? "numeric" : props.keyboardType}
              testID={`${testID}-input`}
              {...props}
            />
          </View>

          {/* Password toggle */}
          {isPassword && (
            <View style={passwordToggleStyle}>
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
            </View>
          )}
        </View>

        {/* Error message */}
        {error && errorMessage && (
          <View style={styles.errorContainer}>
            <Text style={errorTextStyle} testID={`${testID}-error`}>
              {errorMessage}
            </Text>
          </View>
        )}

        {/* Character counter */}
        {maxLength && !isPhoneNumber && (
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              {value.length}/{maxLength}
            </Text>
          </View>
        )}

        {maxLength && isPhoneNumber && (
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              {value.replace("+235", "").length}/{maxLength}
            </Text>
          </View>
        )}
      </View>
    );
  }
);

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
    "isPhoneNumber", // إضافة المفتاح الجديد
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
    marginTop: 26,
    marginBottom: 0,
  },
  label: {
    position: "absolute",
    top: 0,
    zIndex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 4,
    fontWeight: "500",
  },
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
  // ✅ أنماط رمز الدولة
  countryCode: {
    position: "absolute",
    zIndex: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  countryCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 2,
    borderRightWidth: 1,
    borderRightColor: "#e5e7eb",
  },
  flag: {
    fontSize: 16,
    marginRight: 4,
  },
  code: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
});
