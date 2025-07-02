import NavTop from "@/components/Products/NavTop";
import { useAuthStore } from "@/stores/useAuthStore";
import { FontAwesome } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Linking,
  PixelRatio,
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
const isTablet = width >= 768;

const COLORS = {
  primary: "#FF6E4E",
  background: "#f8f9fa",
  white: "#ffffff",
  text: "#1a202c",
  textSecondary: "#4a5568",
  textLight: "#718096",
  whatsapp: "#25D366",
  whatsappDark: "#128C7E",
  email: "#0072C6",
  emailDark: "#005a9e",
  border: "#e2e8f0",
  success: "#48bb78",
  cardBg: "#ffffff",
};

export default function SupportPage() {
  const { lang } = useAuthStore();
  const [screenData, setScreenData] = useState(Dimensions.get("window"));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));
  const [buttonScales] = useState([
    new Animated.Value(1),
    new Animated.Value(1),
  ]);

  const isRTL = lang === "ar";

  const translations = {
    en: {
      title: "Support",
      subtitle: "How can we help you?",
      whatsapp: "Chat on WhatsApp",
      whatsappDesc: "Get instant support via WhatsApp",
      email: "Send us an Email",
      emailDesc: "Send us a detailed message",
      available: "Available 24/7",
      response: "Quick response time",
    },
    ar: {
      title: "الدعم",
      subtitle: "كيف يمكننا مساعدتك؟",
      whatsapp: "تحدث معنا عبر واتساب",
      whatsappDesc: "احصل على دعم فوري عبر واتساب",
      email: "أرسل لنا بريد إلكتروني",
      emailDesc: "أرسل لنا رسالة مفصلة",
      available: "متاح ٢٤/٧",
      response: "وقت استجابة سريع",
    },
    fr: {
      title: "Assistance",
      subtitle: "Comment pouvons-nous vous aider?",
      whatsapp: "Discuter sur WhatsApp",
      whatsappDesc: "Obtenez une assistance instantanée via WhatsApp",
      email: "Envoyez-nous un e-mail",
      emailDesc: "Envoyez-nous un message détaillé",
      available: "Disponible 24h/24 et 7j/7",
      response: "Temps de réponse rapide",
    },
  };

  const t = translations[lang] || translations.en;

  const whatsappNumber = "+966542206327";
  const emailAddress = "‫techvalley.td@gmail.com";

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

  const animateButton = (index: number) => {
    Animated.sequence([
      Animated.timing(buttonScales[index], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScales[index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const openWhatsApp = async () => {
    animateButton(0);
    const url = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          lang === "ar" ? "خطأ" : lang === "fr" ? "Erreur" : "Error",
          lang === "ar"
            ? "واتساب غير مثبت."
            : lang === "fr"
            ? "WhatsApp n'est pas installé."
            : "WhatsApp is not installed."
        );
      }
    } catch (error) {
      Alert.alert(
        lang === "ar" ? "خطأ" : lang === "fr" ? "Erreur" : "Error",
        lang === "ar"
          ? "حدث خطأ في فتح واتساب."
          : lang === "fr"
          ? "Erreur lors de l'ouverture de WhatsApp."
          : "Error opening WhatsApp."
      );
    }
  };

  const openEmail = () => {
    animateButton(1);
    const url = `mailto:${emailAddress}`;
    Linking.openURL(url).catch(() =>
      Alert.alert(
        lang === "ar" ? "خطأ" : lang === "fr" ? "Erreur" : "Error",
        lang === "ar"
          ? "لم يتم العثور على تطبيق بريد إلكتروني لإرسال الرسالة."
          : lang === "fr"
          ? "Aucune application de messagerie trouvée pour envoyer le message."
          : "No email app found to send message."
      )
    );
  };

  const SupportButton = ({
    onPress,
    backgroundColor,
    icon,
    title,
    description,
    badge,
    index,
  }: {
    onPress: () => void;
    backgroundColor: string;
    icon: string;
    title: string;
    description: string;
    badge: string;
    index: number;
  }) => (
    <Animated.View
      style={[
        styles.buttonContainer,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: buttonScales[index] },
          ],
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.supportButton,
          { backgroundColor },
          isRTL && styles.rtlButton,
        ]}
        activeOpacity={0.8}
      >
        <View style={styles.buttonContent}>
          <View
            style={[styles.iconContainer, isRTL && styles.rtlIconContainer]}
          >
            <FontAwesome
              name={icon as any}
              size={isTablet ? moderateScale(28) : moderateScale(24)}
              color={COLORS.white}
            />
          </View>

          <View
            style={[styles.textContainer, isRTL && styles.rtlTextContainer]}
          >
            <Text
              style={[
                styles.buttonTitle,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {title}
            </Text>
            <Text
              style={[
                styles.buttonDescription,
                { textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {description}
            </Text>
          </View>

          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <NavTop title={t.title} />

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
          <Text
            style={[styles.title, { textAlign: isRTL ? "center" : "center" }]}
          >
            {t.title}
          </Text>
          <Text
            style={[
              styles.subtitle,
              { textAlign: isRTL ? "center" : "center" },
            ]}
          >
            {t.subtitle}
          </Text>
          <View style={styles.titleUnderline} />
        </Animated.View>

        {/* Support Options */}
        <View style={styles.supportContainer}>
          <SupportButton
            onPress={openWhatsApp}
            backgroundColor={COLORS.whatsapp}
            icon="whatsapp"
            title={t.whatsapp}
            description={t.whatsappDesc}
            badge={t.available}
            index={0}
          />

          <SupportButton
            onPress={openEmail}
            backgroundColor={COLORS.email}
            icon="envelope"
            title={t.email}
            description={t.emailDesc}
            badge={t.response}
            index={1}
          />
        </View>

        {/* Contact Info */}
        <Animated.View
          style={[
            styles.contactInfo,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text
            style={[
              styles.contactTitle,
              { textAlign: isRTL ? "center" : "center" },
            ]}
          >
            {lang === "ar"
              ? "معلومات الاتصال"
              : lang === "fr"
              ? "Informations de contact"
              : "Contact Information"}
          </Text>

          <View style={styles.contactDetails}>
            <View style={styles.contactItem}>
              <FontAwesome
                name="whatsapp"
                size={moderateScale(16)}
                color={COLORS.whatsapp}
              />
              <Text
                style={[
                  styles.contactText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {whatsappNumber}
              </Text>
            </View>

            <View style={styles.contactItem}>
              <FontAwesome
                name="envelope"
                size={moderateScale(14)}
                color={COLORS.email}
              />
              <Text
                style={[
                  styles.contactText,
                  { textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {emailAddress}
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: isTablet ? scale(40) : scale(20),
  },
  header: {
    marginTop: verticalScale(32),
    marginBottom: verticalScale(40),
    alignItems: "center",
  },
  title: {
    fontSize: isTablet ? moderateScale(32) : moderateScale(28),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: verticalScale(8),
    lineHeight: isTablet ? moderateScale(38) : moderateScale(34),
  },
  subtitle: {
    fontSize: isTablet ? moderateScale(18) : moderateScale(16),
    color: COLORS.textLight,
    marginBottom: verticalScale(16),
    lineHeight: isTablet ? moderateScale(24) : moderateScale(22),
  },
  titleUnderline: {
    width: scale(60),
    height: verticalScale(3),
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(2),
  },
  supportContainer: {
    gap: verticalScale(20),
    marginBottom: verticalScale(40),
  },
  buttonContainer: {
    marginBottom: verticalScale(4),
  },
  supportButton: {
    borderRadius: moderateScale(16),
    paddingVertical: isTablet ? verticalScale(24) : verticalScale(20),
    paddingHorizontal: scale(20),
    minHeight: isTablet ? verticalScale(100) : verticalScale(80),
  },
  rtlButton: {
    flexDirection: "row-reverse",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContainer: {
    width: isTablet ? moderateScale(56) : moderateScale(48),
    height: isTablet ? moderateScale(56) : moderateScale(48),
    borderRadius: isTablet ? moderateScale(28) : moderateScale(24),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(16),
  },
  rtlIconContainer: {
    marginRight: 0,
    marginLeft: scale(16),
  },
  textContainer: {
    flex: 1,
    alignItems: "flex-start",
  },
  rtlTextContainer: {
    alignItems: "flex-end",
  },
  buttonTitle: {
    fontSize: isTablet ? moderateScale(20) : moderateScale(18),
    fontWeight: "700",
    color: COLORS.white,
    marginBottom: verticalScale(4),
    lineHeight: isTablet ? moderateScale(24) : moderateScale(22),
  },
  buttonDescription: {
    fontSize: isTablet ? moderateScale(14) : moderateScale(12),
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500",
    lineHeight: isTablet ? moderateScale(18) : moderateScale(16),
  },
  badgeContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(12),
    borderWidth: PixelRatio.roundToNearestPixel(1),
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  badgeText: {
    fontSize: isTablet ? moderateScale(12) : moderateScale(10),
    fontWeight: "600",
    color: COLORS.white,
  },
  contactInfo: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(16),
    padding: isTablet ? scale(24) : scale(20),
    alignItems: "center",
  },
  contactTitle: {
    fontSize: isTablet ? moderateScale(18) : moderateScale(16),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: verticalScale(16),
  },
  contactDetails: {
    gap: verticalScale(12),
    width: "100%",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(8),
  },
  contactText: {
    fontSize: isTablet ? moderateScale(14) : moderateScale(12),
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
});
