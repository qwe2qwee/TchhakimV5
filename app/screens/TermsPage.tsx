import NavTop from "@/components/Products/NavTop";
import { icons } from "@/constants";
import { translationTerms } from "@/constants/langs/Terms";
import { useAuthStore } from "@/stores/useAuthStore";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  PixelRatio,
  ScrollView,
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

export default function TermsPage() {
  const { lang } = useAuthStore();
  const t = translationTerms[lang];
  const [screenData, setScreenData] = useState(Dimensions.get("window"));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set()
  );

  useEffect(() => {
    const onChange = (result: any) => {
      setScreenData(result.window);
    };
    const subscription = Dimensions.addEventListener("change", onChange);
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Check if the language is RTL (Arabic)
  const isRTL = lang === "ar";

  const toggleSection = (index: number) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedSections(newExpanded);
  };

  const renderSection = (
    title: string,
    content: string,
    index: number,
    isExpandable = false
  ) => (
    <Animated.View
      key={index}
      style={[
        styles.sectionContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {title && (
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => isExpandable && toggleSection(index)}
          activeOpacity={isExpandable ? 0.7 : 1}
        >
          <View style={styles.sectionNumberContainer}>
            <Text style={styles.sectionNumber}>{index + 1}</Text>
          </View>
          <Text
            style={[
              styles.sectionTitle,
              { textAlign: isRTL ? "right" : "left", flex: 1 },
            ]}
          >
            {title}
          </Text>
          {isExpandable && (
            <View style={styles.expandIcon}>
              <Text style={styles.expandIconText}>
                {expandedSections.has(index) ? "−" : "+"}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {(!isExpandable || expandedSections.has(index)) && (
        <Animated.View style={styles.contentWrapper}>
          <Text
            style={[
              styles.sectionContent,
              {
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              },
            ]}
          >
            {content}
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );

  // Enhanced sections with all content from translations
  const sections = [
    {
      title: t.sectionOneTitle || "Introduction",
      content: t.introduction,
      expandable: false,
    },
    {
      title: t.sectionTwoTitle || "Article One",
      content: t.articleOne,
      expandable: false,
    },
    {
      title:
        lang === "en"
          ? "Commission Payment Policy"
          : lang === "ar"
          ? "سياسة دفع العمولة"
          : "Politique de paiement de la commission",
      content: t.commissionPolicy,
      expandable: true,
    },
  ];

  const renderQuickNavigation = () => (
    <Animated.View
      style={[
        styles.quickNavContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text
        style={[styles.quickNavTitle, { textAlign: isRTL ? "right" : "left" }]}
      >
        {lang === "en"
          ? "Quick Navigation"
          : lang === "ar"
          ? "التنقل السريع"
          : "Navigation rapide"}
      </Text>
      <View style={styles.quickNavButtons}>
        {sections.map((section, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickNavButton}
            onPress={() => {
              // In a real implementation, you'd scroll to the section
              console.log(`Navigate to section ${index}`);
            }}
          >
            <Text style={styles.quickNavButtonText}>{section.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );

  const renderCompanyInfo = () => (
    <Animated.View
      style={[
        styles.companyInfoContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.companyInfoCard}>
        <Text
          style={[
            styles.companyInfoTitle,
            { textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {lang === "en"
            ? "About Tachkum Platform"
            : lang === "ar"
            ? "حول منصة تشكم"
            : "À propos de la plateforme Tachkum"}
        </Text>
        <Text
          style={[
            styles.companyInfoText,
            { textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {lang === "en"
            ? "Tech Valley General Trading and Technology"
            : lang === "ar"
            ? "مؤسسة تك فالي للتجارة العامة والتكنولوجيا"
            : "Tech Valley General Trading and Technology"}
        </Text>
        <Text
          style={[
            styles.companyInfoLocation,
            { textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {lang === "en"
            ? "Headquarters: N'Djamena, Chad"
            : lang === "ar"
            ? "المقر الرئيسي: انجمينا، تشاد"
            : "Siège social : N'Djamena, Tchad"}
        </Text>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <NavTop title={""} />

        {/* Header Section */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoWrapper}>
              <Image
                source={icons.logo}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.mainTitle, { textAlign: "center" }]}>
              {t.title}
            </Text>
            <View style={styles.titleUnderline} />
          </View>
        </Animated.View>

        {/* Company Information */}
        {renderCompanyInfo()}

        {/* Quick Navigation */}
        {renderQuickNavigation()}

        {/* Content Sections */}
        <View style={styles.contentContainer}>
          {sections.map((section, index) =>
            renderSection(
              section.title,
              section.content,
              index,
              section.expandable
            )
          )}
        </View>

        {/* Important Notice */}
        <Animated.View
          style={[
            styles.importantNotice,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.noticeHeader}>
            <Text style={styles.noticeIcon}>⚠️</Text>
            <Text
              style={[
                styles.noticeTitle,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {lang === "en"
                ? "Important Notice"
                : lang === "ar"
                ? "إشعار مهم"
                : "Avis important"}
            </Text>
          </View>
          <Text
            style={[styles.noticeText, { textAlign: isRTL ? "right" : "left" }]}
          >
            {lang === "en"
              ? "These terms are subject to the laws and regulations of the Republic of Chad. By using our platform, you agree to these terms."
              : lang === "ar"
              ? "تخضع هذه الشروط للقوانين والأنظمة المعمول بها في جمهورية تشاد. باستخدامك لمنصتنا، فإنك توافق على هذه الشروط."
              : "Ces conditions sont soumises aux lois et règlements de la République du Tchad. En utilisant notre plateforme, vous acceptez ces conditions."}
          </Text>
        </Animated.View>

        {/* Footer */}
        <Animated.View
          style={[
            styles.footer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.footerDivider} />
          <Text style={[styles.footerText, { textAlign: "center" }]}>
            {t.footerText || "Thank you for reading our terms and conditions"}
          </Text>
          <Text style={styles.lastUpdated}>
            {t.lastUpdated || "Last updated: January 2025"}
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(40),
  },
  header: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(30),
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: moderateScale(24),
    borderBottomRightRadius: moderateScale(24),
    elevation: 3,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrapper: {
    width: isTablet ? moderateScale(140) : moderateScale(112),
    height: isTablet ? moderateScale(100) : moderateScale(80),
    backgroundColor: COLORS.secondary,
    borderRadius: moderateScale(20),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },
  logo: {
    width: isTablet ? moderateScale(120) : moderateScale(96),
    height: isTablet ? moderateScale(80) : moderateScale(64),
  },
  mainTitle: {
    fontSize: isTablet ? moderateScale(28) : moderateScale(24),
    fontWeight: "700",
    color: COLORS.primary,
    marginBottom: verticalScale(8),
    lineHeight: isTablet ? moderateScale(34) : moderateScale(30),
  },
  titleUnderline: {
    width: scale(60),
    height: verticalScale(3),
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(2),
  },
  companyInfoContainer: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(24),
  },
  companyInfoCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(16),
    padding: isTablet ? scale(24) : scale(18),
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  companyInfoTitle: {
    fontSize: isTablet ? moderateScale(18) : moderateScale(16),
    fontWeight: "600",
    color: COLORS.primary,
    marginBottom: verticalScale(8),
  },
  companyInfoText: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(14),
    fontWeight: "500",
    color: COLORS.text,
    marginBottom: verticalScale(4),
  },
  companyInfoLocation: {
    fontSize: isTablet ? moderateScale(14) : moderateScale(12),
    color: COLORS.textLight,
  },
  quickNavContainer: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(20),
  },
  quickNavTitle: {
    fontSize: isTablet ? moderateScale(18) : moderateScale(16),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: verticalScale(12),
  },
  quickNavButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(8),
  },
  quickNavButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickNavButtonText: {
    fontSize: isTablet ? moderateScale(12) : moderateScale(11),
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  contentContainer: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(24),
    gap: verticalScale(20),
  },
  sectionContainer: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(16),
    padding: isTablet ? scale(24) : scale(18),
    marginBottom: verticalScale(8),
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(12),
  },
  sectionNumberContainer: {
    width: isTablet ? moderateScale(36) : moderateScale(32),
    height: isTablet ? moderateScale(36) : moderateScale(32),
    borderRadius: isTablet ? moderateScale(18) : moderateScale(16),
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  sectionNumber: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(14),
    fontWeight: "700",
    color: COLORS.white,
  },
  sectionTitle: {
    fontSize: isTablet ? moderateScale(20) : moderateScale(18),
    fontWeight: "600",
    color: COLORS.text,
    lineHeight: isTablet ? moderateScale(26) : moderateScale(24),
  },
  expandIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: scale(8),
  },
  expandIconText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: COLORS.primary,
  },
  contentWrapper: {
    overflow: "hidden",
  },
  sectionContent: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(15),
    lineHeight: isTablet ? moderateScale(26) : moderateScale(24),
    color: COLORS.textSecondary,
    fontWeight: "400",
  },
  importantNotice: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(20),
  },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  noticeIcon: {
    fontSize: moderateScale(20),
    marginRight: scale(8),
  },
  noticeTitle: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(14),
    fontWeight: "600",
    color: COLORS.warning,
  },
  noticeText: {
    fontSize: isTablet ? moderateScale(14) : moderateScale(13),
    lineHeight: isTablet ? moderateScale(22) : moderateScale(20),
    color: COLORS.textSecondary,
    backgroundColor: COLORS.secondary,
    padding: scale(12),
    borderRadius: moderateScale(8),
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  footer: {
    paddingHorizontal: isTablet ? scale(40) : scale(20),
    paddingTop: verticalScale(32),
    alignItems: "center",
  },
  footerDivider: {
    width: "60%",
    height: PixelRatio.roundToNearestPixel(1),
    backgroundColor: COLORS.border,
    marginBottom: verticalScale(20),
  },
  footerText: {
    fontSize: isTablet ? moderateScale(16) : moderateScale(14),
    fontWeight: "500",
    color: COLORS.textLight,
    marginBottom: verticalScale(8),
    lineHeight: isTablet ? moderateScale(22) : moderateScale(20),
  },
  lastUpdated: {
    fontSize: isTablet ? moderateScale(14) : moderateScale(12),
    color: COLORS.textLight,
    fontWeight: "400",
  },
});
