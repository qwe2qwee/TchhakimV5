import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  I18nManager,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Scaling helpers
const scale = (size: number) => (screenWidth / 320) * size;
const verticalScale = (size: number) => (screenHeight / 568) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

const isSmallScreen = screenWidth < 375;
const isMediumScreen = screenWidth >= 375 && screenWidth < 414;

interface Props {
  birthDay: string;
  onDateChange: (date: Date) => void;
  lang: "en" | "ar" | "fr";
}

const BirthdayPicker: React.FC<Props> = ({ birthDay, onDateChange, lang }) => {
  const [show, setShow] = useState(false);
  const isRTL = lang === "ar" || I18nManager.isRTL;

  const translations = useMemo(
    () => ({
      en: { label: "Birthday", select: "Select your birthday" },
      ar: { label: "تاريخ الميلاد", select: "اختر تاريخ ميلادك" },
      fr: { label: "Date de naissance", select: "Sélectionnez votre date" },
    }),
    []
  );

  const t = translations[lang] || translations.en;

  const currentDate = birthDay ? new Date(birthDay) : new Date("2000-01-01");

  // Responsive sizes
  const containerMarginBottom = verticalScale(16);
  const sideMargin = moderateScale(16);
  const labelFontSize = isSmallScreen
    ? moderateScale(12)
    : isMediumScreen
    ? moderateScale(13)
    : moderateScale(14);
  const labelMarginBottom = verticalScale(4);
  const buttonPadding = moderateScale(12);
  const buttonBorderRadius = moderateScale(10);
  const dateTextFontSize = isSmallScreen
    ? moderateScale(14)
    : isMediumScreen
    ? moderateScale(15)
    : moderateScale(16);

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          marginBottom: containerMarginBottom,
          paddingHorizontal: sideMargin,
          width: "100%",
        },
        label: {
          fontSize: labelFontSize,
          color: "#333333",
          marginBottom: labelMarginBottom,
          textAlign: isRTL ? "right" : "left",
          fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
        },
        dateButton: {
          padding: buttonPadding,
          borderRadius: buttonBorderRadius,
          backgroundColor: "#f2f2f2",
          minHeight: moderateScale(44),
          justifyContent: "center",
          alignItems: isRTL ? "flex-end" : "flex-start",
          ...Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
            },
            android: {
              elevation: 1,
            },
          }),
        },
        dateText: {
          fontSize: dateTextFontSize,
          color: birthDay ? "#333333" : "#999999",
          textAlign: isRTL ? "right" : "left",
          fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
        },
      }),
    [
      containerMarginBottom,
      sideMargin,
      labelFontSize,
      labelMarginBottom,
      buttonPadding,
      buttonBorderRadius,
      dateTextFontSize,
      isRTL,
      birthDay,
    ]
  );

  const onChange = useCallback(
    (event: any, selectedDate?: Date) => {
      if (Platform.OS === "android") {
        setShow(false);
      }
      if (selectedDate) {
        onDateChange(selectedDate);
      }
    },
    [onDateChange]
  );

  return (
    <View style={dynamicStyles.container}>
      <Text style={dynamicStyles.label}>{t.label}</Text>
      <TouchableOpacity
        onPress={() => setShow(true)}
        style={dynamicStyles.dateButton}
        activeOpacity={0.7}
        accessible={true}
        accessibilityLabel={birthDay || t.select}
        accessibilityRole="button"
      >
        <Text style={dynamicStyles.dateText}>{birthDay || t.select}</Text>
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={currentDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={new Date()}
          onChange={onChange}
        />
      )}
    </View>
  );
};

export default BirthdayPicker;
