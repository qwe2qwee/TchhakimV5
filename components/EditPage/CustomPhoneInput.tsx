import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  Image,
  Platform,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
} from "react-native";
import { icons } from "../../constants";

// Screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Scaling utilities
const scale = (size: number) => (screenWidth / 320) * size;
const verticalScale = (size: number) => (screenHeight / 568) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Screen category
const isSmallScreen = screenWidth < 375;
const isMediumScreen = screenWidth >= 375 && screenWidth < 414;

// بيانات تشاد
const CHAD_COUNTRY_DATA = {
  name: "تشاد",
  nameEn: "Chad",
  code: "TD",
  dialCode: "+235",
  flag: "🇹🇩",
  maxLength: 8, // طول الرقم بدون رمز البلد
  minLength: 8,
};

interface CustomPhoneInputProps
  extends Omit<TextInputProps, "value" | "onChangeText"> {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  className?: string;
  edit?: boolean;
  lang?: "ar" | "en" | "fr";
  showCountryCode?: boolean;
  formatNumber?: boolean;
}

// وظائف تنسيق الأرقام
const formatPhoneNumber = (number: string): string => {
  const cleaned = number.replace(/\D/g, "");

  if (cleaned.length <= 2) {
    return cleaned;
  } else if (cleaned.length <= 4) {
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2)}`;
  } else if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4)}`;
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
};

const isValidPhoneNumber = (number: string): boolean => {
  const cleaned = number.replace(/\D/g, "");
  return (
    cleaned.length >= CHAD_COUNTRY_DATA.minLength &&
    cleaned.length <= CHAD_COUNTRY_DATA.maxLength
  );
};

const CustomPhoneInput: React.FC<CustomPhoneInputProps> = ({
  value,
  onChangeText,
  placeholder = "12 34 56 78",
  className = "",
  edit = true,
  lang = "en",
  showCountryCode = true,
  formatNumber = true,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const isRTL = lang === "ar";

  // تنظيف القيمة للحصول على الرقم فقط (بدون رمز البلد)
  const cleanedValue = useMemo(() => {
    if (value.startsWith(CHAD_COUNTRY_DATA.dialCode)) {
      return value.replace(CHAD_COUNTRY_DATA.dialCode, "");
    }
    return value.replace(/\D/g, "");
  }, [value]);

  // معالجة تغيير النص
  const handleTextChange = useCallback(
    (text: string) => {
      // إزالة كل شيء عدا الأرقام
      const cleaned = text.replace(/\D/g, "");

      // تحديد الطول الأقصى
      if (cleaned.length > CHAD_COUNTRY_DATA.maxLength) {
        return;
      }

      // إرسال الرقم الكامل مع رمز البلد
      const fullNumber = `${CHAD_COUNTRY_DATA.dialCode}${cleaned}`;
      onChangeText(fullNumber);
    },
    [onChangeText]
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  // تحديد النص المعروض
  const displayValue = useMemo(() => {
    return formatNumber ? formatPhoneNumber(cleanedValue) : cleanedValue;
  }, [cleanedValue, formatNumber]);

  // التحقق من صحة الرقم
  const isValid = useMemo(() => {
    return isValidPhoneNumber(cleanedValue);
  }, [cleanedValue]);

  const containerHeight = moderateScale(44);
  const iconSize = moderateScale(16);
  const fontSize = isSmallScreen
    ? moderateScale(14)
    : isMediumScreen
    ? moderateScale(15)
    : moderateScale(16);

  const horizontalPadding = moderateScale(12);
  const marginBottom = verticalScale(16);

  const containerStyle = useMemo(
    () => ({
      borderWidth: 1,
      borderColor: isFocused ? (isValid ? "#C8E6C9" : "#ef4444") : "#D8D6D6",
      borderRadius: containerHeight / 2,
      flexDirection: (isRTL ? "row-reverse" : "row") as "row" | "row-reverse",
      paddingHorizontal: horizontalPadding,
      marginBottom: marginBottom,
      width: "100%" as const,
      height: containerHeight,
      alignItems: "center" as const,
      minWidth: scale(250),
      maxWidth: screenWidth > 600 ? 400 : screenWidth,
      backgroundColor: "#fff",
    }),
    [
      isRTL,
      containerHeight,
      horizontalPadding,
      marginBottom,
      isFocused,
      isValid,
    ]
  );

  const iconStyle = useMemo(
    () => ({
      width: iconSize,
      height: iconSize,
      marginHorizontal: moderateScale(4),
      tintColor: isFocused ? (isValid ? "#10b981" : "#ef4444") : "#999999",
    }),
    [iconSize, isFocused, isValid]
  );

  const textInputStyle = useMemo(
    () => ({
      flex: 1,
      height: containerHeight,
      fontSize,
      color: "#000",
      textAlign: "left" as const,
      paddingVertical: Platform.OS === "ios" ? 0 : verticalScale(2),
      minHeight: Platform.OS === "android" ? containerHeight - 8 : undefined,
    }),
    [fontSize, isRTL, containerHeight]
  );

  const countryCodeStyle = useMemo(
    () => ({
      fontSize: fontSize - 1,
      color: "#374151",
      fontWeight: "600" as TextStyle["fontWeight"],
      marginHorizontal: moderateScale(4),
    }),
    [fontSize]
  );

  const flagStyle = useMemo(
    () => ({
      fontSize: moderateScale(16),
      marginHorizontal: moderateScale(2),
    }),
    []
  );

  const separatorStyle = useMemo(
    () => ({
      width: 1,
      height: moderateScale(20),
      backgroundColor: "#d1d5db",
      marginHorizontal: moderateScale(6),
    }),
    []
  );

  return (
    <View style={[containerStyle]} className={className}>
      {/* أيقونة الهاتف - ثابتة على اليسار دائمًا */}
      <View style={{ marginEnd: moderateScale(8) }}>
        <Image source={icons.phoneIn} style={iconStyle} resizeMode="contain" />
      </View>

      {/* باقي المحتوى - يتغير حسب اتجاه اللغة */}
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {/* رمز البلد */}
        {showCountryCode && (
          <>
            <Text style={flagStyle}>{CHAD_COUNTRY_DATA.flag}</Text>
            <Text style={countryCodeStyle}>{CHAD_COUNTRY_DATA.dialCode}</Text>
            <View style={separatorStyle} />
          </>
        )}

        {/* حقل إدخال الرقم */}
        <TextInput
          style={textInputStyle}
          value={displayValue}
          editable={edit}
          onChangeText={handleTextChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor="#999999"
          keyboardType="numeric"
          maxLength={11}
          {...rest}
        />
      </View>
    </View>
  );
};

export default CustomPhoneInput;
