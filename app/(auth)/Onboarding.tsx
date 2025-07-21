import CustomButtonAuth from "@/components/Auth/CustomButtonAuth";
import { useToast } from "@/components/ui/toast/ToastContext";
import { onboardingContent } from "@/constants/langs/AuthLang";
import { Onboardingstyles } from "@/constants/styles/onboarding.style";
import { useAuthActions, useAuthData } from "@/hooks/useAuth";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSafeNavigate } from "@/utils/useSafeNavigate";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swiper from "react-native-swiper";

// Define the onboarding content for 3 languages with expressive icons

const Onboarding = () => {
  const swiperRef = useRef<Swiper | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const isLastSlide = activeIndex === onboardingContent.length - 1;
  const { lang: language, user } = useAuthData();
  const { signInAsGuest } = useAuthActions();
  const isOnline = useNetworkStatus();
  const { showToast } = useToast();
  const { replace } = useSafeNavigate();

  const changelangS =
    language === "ar" ? "font-ZainBold" : "font-MontserratSemiBold";

  const handleGetStarted = useCallback(async () => {
    setLoading(true);

    try {
      // إذا لم يكن متصل بالإنترنت، اذهب مباشرة للصفحة الرئيسية
      if (!isOnline) {
        replace("/(tabs)");
        return;
      }

      // إذا كان متصل بالإنترنت، قم بتسجيل الدخول كضيف
      const result = await signInAsGuest();

      if (result.success) {
        showToast(
          language === "ar"
            ? "مرحباً! أنت تتصفح كضيف"
            : language === "en"
            ? "Welcome! You're browsing as a guest"
            : "Bienvenue! Vous naviguez en tant qu'invité",
          "success"
        );
        replace("/(tabs)");
      } else {
        // في حالة فشل تسجيل الدخول كضيف، اذهب للصفحة الرئيسية
        console.error("Guest sign in failed:", result.error);
        replace("/(tabs)");
      }
    } catch (error) {
      console.error("Error during guest sign in:", error);
      // في حالة حدوث خطأ، اذهب للصفحة الرئيسية
      replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  }, [isOnline, signInAsGuest, showToast, language]);

  const handleButtonPress = useCallback(() => {
    if (isLastSlide) {
      handleGetStarted();
    } else {
      swiperRef.current?.scrollBy(1);
    }
  }, [isLastSlide, handleGetStarted]);

  return (
    <SafeAreaView style={Onboardingstyles.container}>
      {/* Swiper Component for Onboarding Slides */}
      <Swiper
        ref={swiperRef}
        loop={false}
        dot={<View style={Onboardingstyles.dot} />}
        activeDot={<View style={Onboardingstyles.activeDot} />}
        onIndexChanged={(index) => setActiveIndex(index)}
        paginationStyle={Onboardingstyles.paginationStyle}
      >
        {onboardingContent.map((item, index) => (
          <View key={item.id} style={Onboardingstyles.slideContainer}>
            {/* Skip Button */}
            {item.skip && (
              <TouchableOpacity
                onPress={() => replace("/(auth)")}
                style={Onboardingstyles.skipButton}
              >
                <Text
                  style={[
                    Onboardingstyles.skipText,
                    { fontFamily: changelangS },
                  ]}
                >
                  {item.skip[language]}
                </Text>
              </TouchableOpacity>
            )}

            {/* Icon Container */}
            <View style={Onboardingstyles.iconContainer}>
              {/* Main Icon Background */}
              <View
                style={[
                  Onboardingstyles.mainIconBg,
                  { backgroundColor: item.bgColor },
                ]}
              >
                <Text style={Onboardingstyles.mainIcon}>{item.icon}</Text>
              </View>

              {/* Secondary Icon */}
              <View style={Onboardingstyles.secondaryIconContainer}>
                <View style={Onboardingstyles.secondaryIconBg}>
                  <Text style={Onboardingstyles.secondaryIcon}>
                    {item.secondaryIcon}
                  </Text>
                </View>
              </View>
            </View>

            {/* Content Container */}
            <View style={Onboardingstyles.contentContainer}>
              {/* Title */}
              <Text
                style={[Onboardingstyles.title, { fontFamily: changelangS }]}
              >
                {item.title[language]}
              </Text>

              {/* Description */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={Onboardingstyles.scrollViewContent}
                style={Onboardingstyles.scrollView}
              >
                <Text
                  style={[
                    Onboardingstyles.description,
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
      <View style={Onboardingstyles.buttonContainer}>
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
          onPress={handleButtonPress}
          style={Onboardingstyles.button}
          textStyle={`text-xl text-white ${changelangS}`}
          disabled={loading}
        />

        {/* Loading Indicator */}
        {loading && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="small" color="#FF6E4E" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Onboarding;
