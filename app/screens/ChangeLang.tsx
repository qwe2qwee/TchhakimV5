import NavTop from "@/components/Products/NavTop";
import { useAuthStore } from "@/stores/useAuthStore";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  PixelRatio,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;

// Device type detection
const isSmallDevice = width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414;
const isTablet = width >= 768;

const LANGS = [
  {
    code: "ar",
    label: "العربية",
    flag: "🇸🇦",
    nativeName: "Arabic",
  },
  {
    code: "en",
    label: "English",
    flag: "🇺🇸",
    nativeName: "English",
  },
  {
    code: "fr",
    label: "Français",
    flag: "🇫🇷",
    nativeName: "French",
  },
];

const COLORS = {
  primary: "#FF6E4E",
  secondary: "#f8f9fa",
  white: "#ffffff",
  text: "#2c3e50",
  textLight: "#7f8c8d",
  shadow: "#000000",
  gradient: ["#FF6E4E", "#FF8A65"],
};

const getLabelText = (lang: string): string => {
  switch (lang) {
    case "en":
      return "Select Language";
    case "fr":
      return "Sélectionnez la langue";
    case "ar":
      return "اختر اللغة";
    default:
      return "Select Language";
  }
};

const getSubtitleText = (lang: string): string => {
  switch (lang) {
    case "en":
      return "Choose your preferred language";
    case "fr":
      return "Choisissez votre langue préférée";
    case "ar":
      return "اختر لغتك المفضلة";
    default:
      return "Choose your preferred language";
  }
};

const ChangeLang = () => {
  const lang = useAuthStore((state) => state.lang);
  const setLang = useAuthStore((state) => state.setLang);
  const [animatedValues] = useState(LANGS.map(() => new Animated.Value(1)));
  const [screenData, setScreenData] = useState(Dimensions.get("window"));

  useEffect(() => {
    const onChange = (result: any) => {
      setScreenData(result.window);
    };
    const subscription = Dimensions.addEventListener("change", onChange);
    return () => subscription?.remove();
  }, []);

  const handleLanguagePress = (languageCode: string, index: number) => {
    // Animation for button press
    Animated.sequence([
      Animated.timing(animatedValues[index], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValues[index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setLang(languageCode as "ar" | "en" | "fr");
  };

  const LanguageButton = ({
    language,
    index,
    isSelected,
  }: {
    language: (typeof LANGS)[0];
    index: number;
    isSelected: boolean;
  }) => (
    <Animated.View
      style={[
        styles.buttonContainer,
        {
          transform: [{ scale: animatedValues[index] }],
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => handleLanguagePress(language.code, index)}
        style={[
          styles.languageButton,
          isSelected ? styles.selectedButton : styles.unselectedButton,
        ]}
        activeOpacity={0.8}
      >
        <View style={styles.buttonContent}>
          <Text style={styles.flagText}>{language.flag}</Text>
          <View style={styles.textContainer}>
            <Text
              style={[
                styles.languageLabel,
                { color: isSelected ? COLORS.primary : COLORS.white },
              ]}
            >
              {language.label}
            </Text>
            <Text
              style={[
                styles.nativeLabel,
                { color: isSelected ? COLORS.textLight : COLORS.white + "CC" },
              ]}
            >
              {language.nativeName}
            </Text>
          </View>
          {isSelected && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkText}>✓</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <NavTop title={getLabelText(lang)} />

        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>{getLabelText(lang)}</Text>
          <Text style={styles.subtitle}>{getSubtitleText(lang)}</Text>
        </View>

        {/* Language Options */}
        <View style={styles.languageGrid}>
          {LANGS.map((language, index) => (
            <LanguageButton
              key={language.code}
              language={language}
              index={index}
              isSelected={lang === language.code}
            />
          ))}
        </View>

        {/* Current Selection Display */}
        <View style={styles.currentSelection}>
          <Text style={styles.currentLabel}>
            {lang === "en" ? "Current:" : lang === "fr" ? "Actuel:" : "الحالي:"}
          </Text>
          <View style={styles.currentLangContainer}>
            <Text style={styles.currentFlag}>
              {LANGS.find((l) => l.code === lang)?.flag}
            </Text>
            <Text style={styles.currentLang}>
              {LANGS.find((l) => l.code === lang)?.label}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.secondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(10),
  },
  header: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(20),
    alignItems: "center",
    paddingHorizontal: scale(10),
  },
  title: {
    fontSize: isTablet ? moderateScale(32) : moderateScale(24),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: verticalScale(8),
    textAlign: "center",
    lineHeight: isTablet ? moderateScale(38) : moderateScale(30),
  },
  subtitle: {
    fontSize: isTablet ? moderateScale(18) : moderateScale(14),
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: isTablet ? moderateScale(24) : moderateScale(20),
    paddingHorizontal: scale(10),
  },
  languageGrid: {
    gap: verticalScale(12),
    paddingHorizontal: isTablet ? scale(20) : 0,
  },
  buttonContainer: {
    marginBottom: verticalScale(8),
  },
  languageButton: {
    borderRadius: moderateScale(16),
    paddingVertical: isTablet ? verticalScale(24) : verticalScale(18),
    paddingHorizontal: scale(20),
    minHeight: isTablet ? verticalScale(90) : verticalScale(70),
    justifyContent: "center",
    width: "100%",
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  selectedButton: {
    backgroundColor: COLORS.white,
    borderWidth: PixelRatio.roundToNearestPixel(2),
    borderColor: COLORS.primary,
  },
  unselectedButton: {
    backgroundColor: COLORS.primary,
    borderWidth: 0,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  flagText: {
    fontSize: isTablet ? moderateScale(36) : moderateScale(28),
    marginRight: scale(16),
    minWidth: scale(40),
    textAlign: "center",
  },
  textContainer: {
    flex: 1,
    alignItems: "flex-start",
    paddingRight: scale(10),
  },
  languageLabel: {
    fontSize: isTablet ? moderateScale(22) : moderateScale(18),
    fontWeight: "700",
    marginBottom: verticalScale(4),
    lineHeight: isTablet ? moderateScale(26) : moderateScale(22),
  },
  nativeLabel: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(12),
    fontWeight: "500",
    lineHeight: isTablet ? moderateScale(20) : moderateScale(16),
  },
  checkmark: {
    width: isTablet ? moderateScale(32) : moderateScale(24),
    height: isTablet ? moderateScale(32) : moderateScale(24),
    borderRadius: isTablet ? moderateScale(16) : moderateScale(12),
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    minWidth: isTablet ? moderateScale(32) : moderateScale(24),
  },
  checkmarkText: {
    color: COLORS.white,
    fontSize: isTablet ? moderateScale(18) : moderateScale(14),
    fontWeight: "bold",
  },
  currentSelection: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(20),
    padding: isTablet ? scale(24) : scale(18),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(16),
    alignItems: "center",
    alignSelf: "center",
    width: isTablet ? "80%" : "100%",
    maxWidth: scale(400),
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  currentLabel: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(12),
    color: COLORS.textLight,
    marginBottom: verticalScale(8),
    fontWeight: "500",
  },
  currentLangContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  currentFlag: {
    fontSize: isTablet ? moderateScale(28) : moderateScale(20),
    marginRight: scale(12),
  },
  currentLang: {
    fontSize: isTablet ? moderateScale(20) : moderateScale(16),
    fontWeight: "700",
    color: COLORS.primary,
    lineHeight: isTablet ? moderateScale(24) : moderateScale(20),
  },
});

export default ChangeLang;
