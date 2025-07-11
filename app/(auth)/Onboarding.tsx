import CustomButtonAuth from "@/components/Auth/CustomButtonAuth";
import { useAuthData } from "@/hooks/useAuth";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swiper from "react-native-swiper";

// Define the onboarding content for 3 languages with expressive icons
const onboardingContent = [
  {
    id: 1,
    title: {
      ar: "مرحبًا فريق تشكم العزيز 👋",
      en: "Welcome Dear Tshakam Team 👋",
      fr: "Bienvenue Équipe Tshakam 👋",
    },
    description: {
      ar: "يسعدنا أن نعلن عن إطلاق النسخة التجريبية الداخلية من تطبيق تشكم 🎉",
      en: "We are pleased to announce the launch of the internal beta version of Tshakam app 🎉",
      fr: "Nous sommes ravis d'annoncer le lancement de la version bêta interne de l'application Tshakam 🎉",
    },
    icon: "🎊",
    bgColor: "#FF6E4E",
    secondaryIcon: "🚀",
    skip: {
      ar: "تخطي",
      en: "Skip",
      fr: "Passer",
    },
  },
  {
    id: 2,
    title: {
      ar: "النسخة التجريبية",
      en: "Beta Version",
      fr: "Version Bêta",
    },
    description: {
      ar: "هذه النسخة مخصصة لكم لتجربة التطبيق بشكل أولي، ومشاركتنا آرائكم وملاحظاتكم قبل الإطلاق الرسمي.",
      en: "This version is designed for you to test the app initially and share your opinions and feedback before the official launch.",
      fr: "Cette version est conçue pour que vous puissiez tester l'application initialement et partager vos opinions et commentaires avant le lancement officiel.",
    },
    icon: "🧪",
    bgColor: "#FF6E4E",
    secondaryIcon: "⚡",
  },
  {
    id: 3,
    title: {
      ar: "🔹 التطبيق يحتوي حاليًا على:",
      en: "🔹 The app currently includes:",
      fr: "🔹 L'application comprend actuellement :",
    },
    description: {
      ar: "• واجهة تسجيل حديثة\n• تجربة Onboarding تعرفكم على ميزات تشكم\n• إمكانية إنشاء حساب واختبار الميزات الأساسية",
      en: "• Modern registration interface\n• Onboarding experience introducing Tshakam features\n• Ability to create an account and test basic features",
      fr: "• Interface d'inscription moderne\n• Expérience d'onboarding présentant les fonctionnalités de Tshakam\n• Possibilité de créer un compte et tester les fonctionnalités de base",
    },
    icon: "📱",
    bgColor: "#FF6E4E",
    secondaryIcon: "✨",
  },
  {
    id: 4,
    title: {
      ar: "🎯 هدفنا من هذه النسخة",
      en: "🎯 Our Goal with This Version",
      fr: "🎯 Notre Objectif avec Cette Version",
    },
    description: {
      ar: "التأكد من جودة الأداء وسهولة الاستخدام وجاهزية المحتوى والواجهة لجميع اللغات (العربية، الإنجليزية، الفرنسية)",
      en: "Ensuring performance quality, ease of use, and content & interface readiness for all languages (Arabic, English, French)",
      fr: "Assurer la qualité des performances, la facilité d'utilisation et la préparation du contenu et de l'interface pour toutes les langues (arabe, anglais, français)",
    },
    icon: "🏆",
    bgColor: "#FF6E4E",
    secondaryIcon: "🌍",
  },
  {
    id: 5,
    title: {
      ar: "🙌 مشاركتكم مهمة",
      en: "🙌 Your Participation Matters",
      fr: "🙌 Votre Participation Compte",
    },
    description: {
      ar: "لا تترددوا في تجربة كل شيء، وإذا واجهتم أي مشاكل أو كانت لديكم اقتراحات، أرسلوا لنا مباشرة.\n\nشكرًا لمساهمتكم في بناء تشكم 💛",
      en: "Don't hesitate to try everything, and if you encounter any issues or have suggestions, send them to us directly.\n\nThank you for contributing to building Tshakam 💛",
      fr: "N'hésitez pas à tout essayer, et si vous rencontrez des problèmes ou avez des suggestions, envoyez-les nous directement.\n\nMerci de contribuer à la construction de Tshakam 💛",
    },
    icon: "💝",
    bgColor: "#FF6E4E",
    secondaryIcon: "🤝",
  },
];

const Onboarding = () => {
  const swiperRef = useRef<Swiper | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isLastSlide = activeIndex === onboardingContent.length - 1;
  const { lang: language, user } = useAuthData();

  const changelangS =
    language === "ar" ? "font-ZainBold" : "font-MontserratSemiBold";

  return (
    <SafeAreaView style={styles.container}>
      {/* Swiper Component for Onboarding Slides */}
      <Swiper
        ref={swiperRef}
        loop={false}
        dot={<View style={styles.dot} />}
        activeDot={<View style={styles.activeDot} />}
        onIndexChanged={(index) => setActiveIndex(index)}
        paginationStyle={styles.paginationStyle}
      >
        {onboardingContent.map((item, index) => (
          <View key={item.id} style={styles.slideContainer}>
            {/* Skip Button */}
            {item.skip && (
              <TouchableOpacity
                onPress={() => router.replace("/(auth)")}
                style={styles.skipButton}
              >
                <Text style={[styles.skipText, { fontFamily: changelangS }]}>
                  {item.skip[language]}
                </Text>
              </TouchableOpacity>
            )}

            {/* Icon Container */}
            <View style={styles.iconContainer}>
              {/* Main Icon Background */}
              <View
                style={[styles.mainIconBg, { backgroundColor: item.bgColor }]}
              >
                <Text style={styles.mainIcon}>{item.icon}</Text>
              </View>

              {/* Secondary Icon */}
              <View style={styles.secondaryIconContainer}>
                <View style={styles.secondaryIconBg}>
                  <Text style={styles.secondaryIcon}>{item.secondaryIcon}</Text>
                </View>
              </View>
            </View>

            {/* Content Container */}
            <View style={styles.contentContainer}>
              {/* Title */}
              <Text style={[styles.title, { fontFamily: changelangS }]}>
                {item.title[language]}
              </Text>

              {/* Description */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollViewContent}
                style={styles.scrollView}
              >
                <Text
                  style={[
                    styles.description,
                    {
                      fontFamily: changelangS,
                      textAlign: language === "ar" ? "right" : "left",
                    },
                  ]}
                >
                  {item.description[language]}
                </Text>
              </ScrollView>
            </View>
          </View>
        ))}
      </Swiper>

      {/* Next or Get Started Button */}
      <View style={styles.buttonContainer}>
        <CustomButtonAuth
          title={
            isLastSlide
              ? language === "ar"
                ? "ابدأ الآن"
                : language === "en"
                ? "Get Started"
                : "Commencer"
              : language === "ar"
              ? "التالي"
              : language === "en"
              ? "Next"
              : "Suivant"
          }
          onPress={() =>
            isLastSlide
              ? router.replace("/(auth)")
              : swiperRef.current?.scrollBy(1)
          }
          style={styles.button}
          textStyle={`text-xl text-white ${changelangS}`}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAFAFA",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#707070",
    marginHorizontal: 3,
  },
  activeDot: {
    width: 20,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF6E4E",
  },
  paginationStyle: {
    bottom: 120,
  },
  slideContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  skipButton: {
    width: "100%",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 20,
  },
  skipText: {
    fontSize: 18,
    color: "#FF6E4E",
  },
  iconContainer: {
    width: "100%",
    height: 280,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  mainIconBg: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  mainIcon: {
    fontSize: 60,
  },
  secondaryIconContainer: {
    position: "absolute",
    bottom: 16,
    right: "50%",
    transform: [{ translateX: 24 }],
  },
  secondaryIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  secondaryIcon: {
    fontSize: 24,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 32,
    color: "#010035",
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    color: "#707070",
  },
  buttonContainer: {
    width: "100%",
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  button: {
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#FF6E4E",
  },
});

export default Onboarding;
