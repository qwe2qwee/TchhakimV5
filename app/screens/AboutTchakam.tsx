import Header from "@/components/comon/Header";
import { icons } from "@/constants";
import { translationsA } from "@/constants/langs/translationAbout";
import { useAuth } from "@/hooks/useAuth";
import { Entypo, Feather, Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  Dimensions,
  I18nManager,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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

export default function AboutTchakam() {
  const { lang } = useAuth();
  const t = translationsA[lang];
  const isRTL = lang === "ar";

  useEffect(() => {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }, [isRTL]);

  const COLORS = {
    primary: "#FF6E4E",
    secondary: "#f8f9fa",
    white: "#ffffff",
    background: "#fafbfc",
    text: "#1a202c",
    textSecondary: "#4a5568",
    textLight: "#718096",
    border: "#e2e8f0",
    shadow: "#000000",
    accent: "#FF8A65",
    cardBg: "#ffffff",
    success: "#48bb78",
    warning: "#ed8936",
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flexGrow: 1,
      backgroundColor: "#fff",
      marginTop: verticalScale(16),
    },
    section: {
      paddingVertical: 18,
      paddingHorizontal: 16,
    },
    icon: {
      position: "absolute",
    },
    row: {
      flexDirection: isRTL ? "row-reverse" : "row",
      alignItems: "flex-start",
    },
    iconContainer: {
      [isRTL ? "marginLeft" : "marginRight"]: 16,
      marginTop: 2,
    },
    iconBackground: {
      width: 40,
      height: 40,
      backgroundColor: "#f8f9fa",
      borderRadius: 999,
      position: "relative",
      justifyContent: "center",
      alignItems: "center",
    },
    textWrapper: {
      flex: 1,
      paddingTop: 2,
    },
    title: {
      fontSize: 16,
      fontWeight: "700",
      fontFamily: "IBMPlexSansArabicLight",

      color: "#1a1a1a",
      marginBottom: 8,
      textAlign: isRTL ? "right" : "left",
      lineHeight: 24,
    },
    description: {
      fontSize: 15,
      color: "#666666",
      lineHeight: 24,
      textAlign: isRTL ? "right" : "left",
      letterSpacing: 0.2,
    },
    logoWrapper: {
      width: moderateScale(100),
      height: moderateScale(100),
      margin: "auto",
      minWidth: moderateScale(112),
      minHeight: moderateScale(80),
      marginTop: verticalScale(24),
      borderRadius: moderateScale(20),
      alignItems: "center",
      justifyContent: "center",
      marginBottom: verticalScale(16),
    },
    logo: {
      width: isTablet ? moderateScale(120) : moderateScale(160),
      height: isTablet ? moderateScale(80) : moderateScale(160),
    },
  });

  const sections = [
    {
      icon: <Entypo name="shopping-bag" size={26} color="#f04c23" />,
      title: t.section1_title,
      description: t.section1_text,
    },
    {
      icon: <Feather name="search" size={26} color="#f04c23" />,
      title: t.section2_title,
      description: t.section2_text,
    },
    {
      icon: <Ionicons name="people-outline" size={26} color="#f04c23" />,
      title: t.section3_title,
      description: t.section3_text,
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Header title={"about"} showBackButton={true} go="r" />
      <View style={dynamicStyles.logoWrapper}>
        <Image
          source={icons.TchakimMain}
          style={dynamicStyles.logo}
          resizeMode="contain"
        />
      </View>
      <ScrollView contentContainerStyle={dynamicStyles.container}>
        {sections.map((section, index) => (
          <View key={index} style={dynamicStyles.section}>
            <View style={dynamicStyles.row}>
              <View style={dynamicStyles.iconContainer}>
                <View style={dynamicStyles.iconBackground}>
                  <View style={dynamicStyles.icon}>{section.icon}</View>
                </View>
              </View>
              <View style={dynamicStyles.textWrapper}>
                <Text
                  style={dynamicStyles.title}
                  className="font-sans-arabic-light"
                >
                  {section.title}
                </Text>
                <Text style={dynamicStyles.description}>
                  {section.description}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
