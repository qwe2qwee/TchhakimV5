import Header from "@/components/comon/Header";
import { translationsA } from "@/constants/langs/translationAbout";
import { useAuth } from "@/hooks/useAuth";
import { Entypo, Feather, Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { I18nManager, ScrollView, StyleSheet, Text, View } from "react-native";

export default function AboutTchakam() {
  const { lang } = useAuth();
  const t = translationsA[lang];
  const isRTL = lang === "ar";

  useEffect(() => {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }, [isRTL]);

  const dynamicStyles = StyleSheet.create({
    container: {
      flexGrow: 1,
      backgroundColor: "#fff",
      paddingHorizontal: 16,
    },
    section: {
      paddingVertical: 18,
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
      backgroundColor: "#f04c2315",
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
      fontSize: 18,
      fontWeight: "700",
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
    <ScrollView contentContainerStyle={dynamicStyles.container}>
      <Header title={""} showBackButton={true} go="r" />

      {sections.map((section, index) => (
        <View key={index} style={dynamicStyles.section}>
          <View style={dynamicStyles.row}>
            <View style={dynamicStyles.iconContainer}>
              <View style={dynamicStyles.iconBackground}>
                <View style={dynamicStyles.icon}>{section.icon}</View>
              </View>
            </View>
            <View style={dynamicStyles.textWrapper}>
              <Text style={dynamicStyles.title}>{section.title}</Text>
              <Text style={dynamicStyles.description}>
                {section.description}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
