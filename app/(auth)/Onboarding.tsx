import CustomButtonAuth from "@/components/Auth/CustomButtonAuth";
import { onboardingContent } from "@/constants/langs/AuthLang";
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
