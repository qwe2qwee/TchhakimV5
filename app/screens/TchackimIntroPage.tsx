import NavTop from "@/components/Products/NavTop";
import { translationAbout } from "@/constants/langs/ProfileLang";
import { useAuthStore } from "@/stores/useAuthStore";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TchackimIntroPage() {
  const { lang } = useAuthStore();
  const { width, height } = useWindowDimensions();

  // Dynamic sizing based on screen dimensions
  const isTablet = width >= 768;
  const isLargeScreen = width >= 1024;
  const containerPadding = Math.max(16, width * 0.05);

  const t = translationAbout[lang];

  // Dynamic styles based on screen size
  const dynamicStyles = StyleSheet.create({
    container: {
      paddingHorizontal: containerPadding,
      paddingVertical: Math.max(20, height * 0.03),
      paddingBottom: Math.max(40, height * 0.06),
      backgroundColor: "#ffffff",
      minHeight: height,
    },
    title: {
      fontSize: isLargeScreen ? 32 : isTablet ? 28 : Math.max(22, width * 0.06),
      fontWeight: "bold",
      marginBottom: Math.max(16, height * 0.025),
      textAlign: "center",
      color: "#1a1a1a",
      letterSpacing: 0.5,
      lineHeight: isLargeScreen
        ? 40
        : isTablet
        ? 36
        : Math.max(28, width * 0.075),
    },
    paragraph: {
      fontSize: isLargeScreen ? 18 : isTablet ? 17 : Math.max(15, width * 0.04),
      lineHeight: isLargeScreen
        ? 28
        : isTablet
        ? 26
        : Math.max(22, width * 0.06),
      marginBottom: Math.max(16, height * 0.025),
      textAlign: lang === "ar" ? "right" : "left",
      color: "#374151",
      paddingHorizontal: isTablet ? 20 : 0,
    },
    sectionTitle: {
      fontSize: isLargeScreen
        ? 22
        : isTablet
        ? 20
        : Math.max(17, width * 0.045),
      fontWeight: "700",
      marginTop: Math.max(20, height * 0.025),
      marginBottom: Math.max(12, height * 0.015),
      color: "#111827",
      textAlign: lang === "ar" ? "right" : "left",
      letterSpacing: 0.3,
    },
    subsectionTitle: {
      fontSize: isLargeScreen
        ? 20
        : isTablet
        ? 18
        : Math.max(16, width * 0.042),
      fontWeight: "600",
      marginTop: Math.max(16, height * 0.02),
      marginBottom: Math.max(10, height * 0.012),
      color: "#1f2937",
      textAlign: lang === "ar" ? "right" : "left",
      letterSpacing: 0.2,
    },
    bullet: {
      fontSize: isLargeScreen
        ? 16
        : isTablet
        ? 15
        : Math.max(14, width * 0.037),
      lineHeight: isLargeScreen
        ? 24
        : isTablet
        ? 22
        : Math.max(20, width * 0.055),
      marginLeft: lang === "ar" ? 0 : Math.max(12, width * 0.03),
      marginRight: lang === "ar" ? Math.max(12, width * 0.03) : 0,
      marginBottom: Math.max(6, height * 0.008),
      color: "#4b5563",
      textAlign: lang === "ar" ? "right" : "left",
      paddingHorizontal: isTablet ? 10 : 5,
    },
    stepBullet: {
      fontSize: isLargeScreen
        ? 15
        : isTablet
        ? 14
        : Math.max(13, width * 0.035),
      lineHeight: isLargeScreen
        ? 22
        : isTablet
        ? 20
        : Math.max(18, width * 0.05),
      marginLeft: lang === "ar" ? 0 : Math.max(12, width * 0.03),
      marginRight: lang === "ar" ? Math.max(12, width * 0.03) : 0,
      marginBottom: Math.max(4, height * 0.006),
      color: "#4b5563",
      textAlign: lang === "ar" ? "right" : "left",
      paddingHorizontal: isTablet ? 10 : 5,
    },
    note: {
      fontSize: isLargeScreen
        ? 14
        : isTablet
        ? 13
        : Math.max(12, width * 0.032),
      lineHeight: isLargeScreen
        ? 20
        : isTablet
        ? 18
        : Math.max(16, width * 0.045),
      marginTop: Math.max(12, height * 0.015),
      marginBottom: Math.max(16, height * 0.02),
      color: "#6b7280",
      textAlign: lang === "ar" ? "right" : "left",
      paddingHorizontal: isTablet ? 20 : 10,
      fontStyle: "italic",
      backgroundColor: "#f9fafb",
      padding: Math.max(12, width * 0.03),
      borderRadius: 8,
      borderLeftWidth: lang === "ar" ? 0 : 3,
      borderRightWidth: lang === "ar" ? 3 : 0,
      borderLeftColor: "#3b82f6",
      borderRightColor: "#3b82f6",
    },
    whyPoint: {
      fontSize: isLargeScreen
        ? 16
        : isTablet
        ? 15
        : Math.max(14, width * 0.037),
      lineHeight: isLargeScreen
        ? 24
        : isTablet
        ? 22
        : Math.max(20, width * 0.055),
      marginBottom: Math.max(8, height * 0.01),
      color: "#059669",
      textAlign: lang === "ar" ? "right" : "left",
      paddingHorizontal: isTablet ? 10 : 5,
      fontWeight: "500",
    },
    footer: {
      marginTop: Math.max(30, height * 0.04),
      fontSize: isLargeScreen
        ? 14
        : isTablet
        ? 13
        : Math.max(12, width * 0.032),
      textAlign: "center",
      color: "#9ca3af",
      fontStyle: "italic",
      lineHeight: isLargeScreen
        ? 20
        : isTablet
        ? 18
        : Math.max(16, width * 0.045),
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <ScrollView
        contentContainerStyle={dynamicStyles.container}
        showsVerticalScrollIndicator={false}
        bounces={true}
        alwaysBounceVertical={false}
      >
        <NavTop title={""} />

        {/* Main Title */}
        <Text style={dynamicStyles.title}>{t.title}</Text>

        {/* Description */}
        <Text style={dynamicStyles.paragraph}>{t.description}</Text>

        {/* Target Audience */}
        <Text style={dynamicStyles.sectionTitle}>{t.targetTitle}</Text>
        {t.target.map((item, index) => (
          <Text key={index} style={dynamicStyles.bullet}>
            {lang === "ar" ? "•" : "•"} {item}
          </Text>
        ))}

        {/* Features */}
        <Text style={dynamicStyles.sectionTitle}>{t.featuresTitle}</Text>
        {t.features.map((item, index) => (
          <Text key={index} style={dynamicStyles.bullet}>
            {lang === "ar" ? "•" : "•"} {item}
          </Text>
        ))}

        {/* Plus Features Section */}
        <Text style={dynamicStyles.sectionTitle}>{t.plusFeatures.title}</Text>
        <Text style={dynamicStyles.paragraph}>{t.plusFeatures.subtitle}</Text>
        {t.plusFeatures.items.map((item, index) => (
          <Text key={index} style={dynamicStyles.bullet}>
            {lang === "ar" ? "•" : "•"} {item}
          </Text>
        ))}

        {/* How to Activate Plus */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.plusFeatures.howToActivateTitle}
        </Text>
        {t.plusFeatures.steps.map((step, index) => (
          <Text key={index} style={dynamicStyles.stepBullet}>
            {index + 1}. {step}
          </Text>
        ))}

        {/* Plus Features Note */}
        <Text style={dynamicStyles.note}>{t.plusFeatures.note}</Text>

        {/* About Platform Section */}
        <Text style={dynamicStyles.sectionTitle}>
          {t.aboutPlatform.whatIs.title}
        </Text>
        <Text style={dynamicStyles.paragraph}>
          {t.aboutPlatform.whatIs.description}
        </Text>

        {/* Mission */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.aboutPlatform.mission.title}
        </Text>
        <Text style={dynamicStyles.paragraph}>
          {t.aboutPlatform.mission.description}
        </Text>

        {/* Goal */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.aboutPlatform.goal.title}
        </Text>
        <Text style={dynamicStyles.paragraph}>
          {t.aboutPlatform.goal.description}
        </Text>

        {/* Categories */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.aboutPlatform.categories.title}
        </Text>
        <Text style={dynamicStyles.paragraph}>
          {t.aboutPlatform.categories.description}
        </Text>
        {t.aboutPlatform.categories.list.map((category, index) => (
          <Text key={index} style={dynamicStyles.bullet}>
            {lang === "ar" ? "•" : "•"} {category}
          </Text>
        ))}

        {/* Vision */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.aboutPlatform.vision.title}
        </Text>
        <Text style={dynamicStyles.paragraph}>
          {t.aboutPlatform.vision.description}
        </Text>

        {/* Why Tchackim */}
        <Text style={dynamicStyles.subsectionTitle}>
          {t.aboutPlatform.why.title}
        </Text>
        {t.aboutPlatform.why.points.map((point, index) => (
          <Text key={index} style={dynamicStyles.whyPoint}>
            {point}
          </Text>
        ))}

        {/* Footer */}
        <Text style={dynamicStyles.footer}>{t.copyright}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
