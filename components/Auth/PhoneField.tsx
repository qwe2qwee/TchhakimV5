import { useAuthLang } from "@/hooks/useAuth";
import { Phone } from "lucide-react-native";
import React, { memo, useCallback, useMemo, useRef, useState } from "react";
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

interface PhoneFieldProps
  extends Omit<TextInputProps, "value" | "onChangeText"> {
  title: string;
  value: string;
  placeholder?: string;
  handleChangeText: (phoneNumber: string, formattedNumber: string) => void;
  error?: boolean;
  errorMessage?: string;
  otherStyles?: object;
  variant?: "default" | "outlined" | "filled";
  size?: "small" | "medium" | "large";
  testID?: string;
  showCountryCode?: boolean;
  defaultCountryCode?: string;
  formatNumber?: boolean;
  maxLength?: number;
}

// بيانات تشاد
const CHAD_COUNTRY_DATA = {
  name: "تشاد",
  nameEn: "Chad",
  code: "TD",
  dialCode: "+235",
  flag: "🇹🇩",
  maxLength: 8,
  minLength: 8,
} as const;

// ✅ Cache مُحسّن مع حد أقصى للذاكرة - آمن للإنتاج
const MAX_CACHE_SIZE = 50;
const sizesCache = new Map<string, any>();

const getDynamicSizes = (size: "small" | "medium" | "large") => {
  try {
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
  } catch (error) {
    console.warn("getDynamicSizes error:", error);
    // إرجاع قيم افتراضية آمنة في حالة الخطأ
    return {
      fontSize: 16,
      padding: 14,
      height: 50,
      borderRadius: 12,
    };
  }
};

// وظائف تنسيق الأرقام - محسنة ضد الأخطاء
const formatPhoneNumber = (number: string): string => {
  try {
    if (!number || typeof number !== "string") return "";

    const cleaned = number.replace(/\D/g, "");

    if (cleaned.length <= 2) {
      return cleaned;
    } else if (cleaned.length <= 4) {
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2)}`;
    } else if (cleaned.length <= 6) {
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
        4
      )}`;
    } else if (cleaned.length <= 8) {
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
        4,
        6
      )} ${cleaned.slice(6)}`;
    } else {
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
        4,
        6
      )} ${cleaned.slice(6, 8)}`;
    }
  } catch (error) {
    console.warn("formatPhoneNumber error:", error);
    return number || "";
  }
};

const isValidPhoneNumber = (number: string): boolean => {
  try {
    if (!number || typeof number !== "string") return false;

    const cleaned = number.replace(/\D/g, "");
    return (
      cleaned.length >= CHAD_COUNTRY_DATA.minLength &&
      cleaned.length <= CHAD_COUNTRY_DATA.maxLength
    );
  } catch (error) {
    console.warn("isValidPhoneNumber error:", error);
    return false;
  }
};

const PhoneFieldComponent: React.FC<PhoneFieldProps> = ({
  title,
  value,
  placeholder = "12 34 56 78",
  handleChangeText,
  error = false,
  errorMessage,
  otherStyles = {},
  variant = "default",
  size = "medium",
  testID,
  showCountryCode = true,
  defaultCountryCode = CHAD_COUNTRY_DATA.dialCode,
  formatNumber = true,
  maxLength = CHAD_COUNTRY_DATA.maxLength,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [countryCode] = useState(defaultCountryCode);

  const inputRef = useRef<TextInput>(null);
  const lang = useAuthLang();
  const sizes = useMemo(() => getDynamicSizes(size), [size]);

  // Handlers
  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  const handleTextChange = useCallback(
    (text: string) => {
      try {
        const cleanedNumber = text.replace(/\D/g, "");

        if (cleanedNumber.length > maxLength) {
          return;
        }

        const formattedNumber = formatNumber
          ? formatPhoneNumber(cleanedNumber)
          : cleanedNumber;

        const fullNumber = `${countryCode}${cleanedNumber}`;

        handleChangeText(cleanedNumber, fullNumber);
      } catch (error) {
        console.warn("Text change handler error:", error);
      }
    },
    [handleChangeText, countryCode, formatNumber, maxLength]
  );

  // Styles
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
        paddingRight: 40, // مساحة لأيقونة الهاتف
      },
    ],
    [sizes.fontSize]
  );

  const getBorderColor = () => {
    if (error) return "#ef4444";
    if (isFocused) return "#C8E6C9";
    return "#e5e7eb";
  };

  const inputWrapperStyle = useMemo(
    () => [
      styles.inputWrapper,
      {
        height: sizes.height,
        borderRadius: sizes.borderRadius,
        paddingHorizontal: sizes.padding,
        borderColor: getBorderColor(),
        ...variantStyles,
      },
    ],
    [sizes, variantStyles, error, isFocused]
  );

  const getLabelColor = () => {
    if (error) return "#ef4444";
    if (isFocused) return "#FF6E4E";
    return "#6b7280";
  };

  const labelStyle = useMemo(
    () => [
      styles.label,
      {
        fontSize: sizes.fontSize * 0.9,
        color: getLabelColor(),
        ...(lang === "ar"
          ? {
              right: sizes.padding,
              left: undefined,
            }
          : {
              left: sizes.padding,
              right: undefined,
            }),
        transform: [
          {
            translateY: isFocused || value.length > 0 ? -sizes.height * 0.5 : 0,
          },
          {
            scale: isFocused || value.length > 0 ? 0.85 : 1,
          },
        ],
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

  const phoneIconStyle = useMemo(
    () => [
      styles.phoneIcon,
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

  const countryCodeStyle = useMemo(
    () => [
      styles.countryCode,
      {
        fontSize: sizes.fontSize,
        paddingHorizontal: sizes.padding * 0.5,
      },
    ],
    [sizes.fontSize, sizes.padding]
  );

  // ✅ نقل الوظائف خارج Component
  const formatPhoneNumberStatic = (number: string): string => {
    if (!number || typeof number !== "string") return "";
    const cleaned = number.replace(/\D/g, "");

    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 4)
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2)}`;
    if (cleaned.length <= 6)
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
        4
      )}`;
    if (cleaned.length <= 8)
      return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
        4,
        6
      )} ${cleaned.slice(6)}`;

    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(
      4,
      6
    )} ${cleaned.slice(6, 8)}`;
  };

  // في Component
  const displayValue = useMemo(
    () => (formatNumber ? formatPhoneNumberStatic(value) : value),
    [value, formatNumber]
  );
  const isValid = isValidPhoneNumber(value);

  return (
    <View style={[styles.container, otherStyles]} testID={testID}>
      {/* Label */}
      <Text style={labelStyle}>{title}</Text>

      <View style={styles.inputContainer}>
        <View style={inputWrapperStyle}>
          {/* رمز البلد */}
          {showCountryCode && (
            <View style={styles.countrySection}>
              <Text style={styles.flagEmoji}>{CHAD_COUNTRY_DATA.flag}</Text>
              <Text style={countryCodeStyle}>{countryCode}</Text>
              <View style={styles.separator} />
            </View>
          )}

          {/* حقل إدخال الرقم */}
          <TextInput
            ref={inputRef}
            style={textInputStyle}
            value={displayValue}
            onChangeText={handleTextChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            keyboardType="numeric"
            multiline={false}
            maxLength={formatNumber ? 11 : maxLength}
            testID={`${testID}-input`}
            {...props}
          />
        </View>

        {/* أيقونة الهاتف */}
        <View style={phoneIconStyle}>
          <TouchableOpacity
            style={styles.phoneButton}
            activeOpacity={0.7}
            testID={`${testID}-phone-icon`}
          >
            <Phone
              size={20}
              color={error ? "#ef4444" : isValid ? "#10b981" : "#6b7280"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Error message */}
      {error && errorMessage && (
        <View style={styles.errorContainer}>
          <Text style={errorTextStyle} testID={`${testID}-error`}>
            {errorMessage}
          </Text>
        </View>
      )}

      {/* Character counter & Validation */}
      <View style={styles.bottomSection}>
        {/* Character counter */}
        <Text style={styles.counterText}>
          {value.length}/{maxLength}
        </Text>

        {/* Validation indicator */}
        <View style={styles.validationIndicator}>
          <View
            style={[
              styles.validationDot,
              { backgroundColor: isValid ? "#10b981" : "#ef4444" },
            ]}
          />
          <Text
            style={[
              styles.validationText,
              { color: isValid ? "#10b981" : "#ef4444" },
            ]}
          >
            {isValid
              ? lang === "ar"
                ? "صالح"
                : "Valid"
              : lang === "ar"
              ? "غير صالح"
              : "Invalid"}
          </Text>
        </View>
      </View>
    </View>
  );
};

// ✅ تحسين memo comparison
export const PhoneField = memo(PhoneFieldComponent, (prev, next) => {
  const keys: (keyof PhoneFieldProps)[] = [
    "value",
    "error",
    "errorMessage",
    "variant",
    "size",
    "title",
    "placeholder",
    "showCountryCode",
    "formatNumber",
    "maxLength",
  ];

  return keys.every((key) => prev[key] === next[key]);
});

// وظائف مساعدة
export const validateChadPhoneNumber = (number: string): boolean => {
  return isValidPhoneNumber(number);
};

export const formatChadPhoneNumber = (number: string): string => {
  return formatPhoneNumber(number);
};

// ✅ تنظيف الكاش مع معالجة الأخطاء
export const clearSizesCache = () => {
  try {
    const size = sizesCache.size;
    sizesCache.clear();
    return size;
  } catch (error) {
    console.warn("clearSizesCache error:", error);
    return 0;
  }
};

// ✅ معلومات الكاش للـ debugging - آمنة
export const getCacheStats = () => {
  try {
    return {
      size: sizesCache.size,
      maxSize: MAX_CACHE_SIZE,
      keys: Array.from(sizesCache.keys()),
    };
  } catch (error) {
    console.warn("getCacheStats error:", error);
    return {
      size: 0,
      maxSize: MAX_CACHE_SIZE,
      keys: [],
    };
  }
};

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
  countrySection: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 8,
  },
  flagEmoji: {
    fontSize: 20,
    marginRight: 4,
  },
  separator: {
    width: 1,
    height: 20,
    backgroundColor: "#d1d5db",
    marginLeft: 8,
  },
  countryCode: {
    color: "#374151",
    fontWeight: "600",
    marginLeft: 2,
  },
  textInput: {
    flex: 1,
    color: "#111827",
    fontWeight: "500",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  phoneIcon: {
    position: "absolute",
    zIndex: 2,
  },
  phoneButton: {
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
  bottomSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    paddingHorizontal: 4,
  },
  counterText: {
    fontSize: 12,
    color: "#6b7280",
    fontWeight: "400",
  },
  validationIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  validationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  validationText: {
    fontSize: 11,
    fontWeight: "500",
  },
});
