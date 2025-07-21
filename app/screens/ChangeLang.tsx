// ChangeLang.tsx (Simplified)
import Header from "@/components/comon/Header";
import { useAuth, useAuthData } from "@/hooks/useAuth";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const LANGUAGES = [
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
];

const COLORS = {
  primary: "#FF6E4E",
  background: "#f8f9fa",
  white: "#ffffff",
  text: "#2c3e50",
  textLight: "#7f8c8d",
};

const getHeaderTitle = (lang: string): string => {
  const titles = {
    en: "Select Language",
    fr: "Sélectionnez la langue",
    ar: "اختر اللغة",
  };
  return titles[lang as keyof typeof titles] || titles.en;
};

const ChangeLang = () => {
  const { lang } = useAuthData();
  const { setLang } = useAuth();

  const handleLanguageSelect = (languageCode: string) => {
    setLang(languageCode as "ar" | "en" | "fr");
  };

  const handleBackPress = () => {
    // Add your navigation logic here
    console.log("Back pressed");
  };

  return (
    <View style={styles.container}>
      <Header title={getHeaderTitle(lang)} />

      <ScrollView style={styles.content}>
        <View style={styles.languageList}>
          {LANGUAGES.map((language) => {
            const isSelected = lang === language.code;
            return (
              <TouchableOpacity
                key={language.code}
                style={[styles.languageItem, isSelected && styles.selectedItem]}
                onPress={() => handleLanguageSelect(language.code)}
                activeOpacity={0.7}
              >
                <Text style={styles.flag}>{language.flag}</Text>
                <Text
                  style={[
                    styles.languageText,
                    isSelected && styles.selectedText,
                  ]}
                >
                  {language.label}
                </Text>
                {isSelected && (
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  languageList: {
    paddingTop: 20,
    gap: 12,
  },
  languageItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
  },
  selectedItem: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },
  flag: {
    fontSize: 24,
    marginRight: 16,
  },
  languageText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text,
  },
  selectedText: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default ChangeLang;
