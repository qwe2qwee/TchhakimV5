import { icons } from "@/constants";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import SafeAreaScrollView from "./SafeAreaScrollView";
export const translation = {
  en: {
    // ... existing keys
    encouragement: "Take a moment to breathe",
  },
  ar: {
    encouragement: "خذ لحظة لتتنفس",
  },
  fr: {
    encouragement: "Prenez un moment pour respirer",
  },
};

const { width } = Dimensions.get("window");

const NotfoundPage = ({
  text,
  lang,
}: {
  text: string;
  lang: "ar" | "en" | "fr";
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const t = translation[lang] || translation.ar;

  useEffect(() => {
    // Staggered animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Soft background decorations */}
      <View style={[styles.decorationCircle, styles.decoration1]} />
      <View style={[styles.decorationCircle, styles.decoration2]} />
      <View style={[styles.decorationCircle, styles.decoration3]} />

      {/* Main content container */}
      <Animated.View
        style={[
          styles.mainContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Image container with soft background */}
        <View style={styles.imageContainer}>
          <Image
            source={icons.notFound}
            resizeMode="contain"
            style={styles.image}
          />
        </View>

        {/* Animated text section */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              transform: [{ translateY: slideAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <Text style={styles.mainText}>{text}</Text>

          {/* Decorative dots */}
          <View style={styles.dotsContainer}>
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </Animated.View>
      </Animated.View>

      {/* Gentle encouragement text */}
      <Animated.View
        style={[
          styles.encouragementContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Text style={styles.encouragementText}>{t.encouragement}</Text>
      </Animated.View>
    </SafeAreaScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FAFAFA",
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 32,
  },

  // Background decorations
  decorationCircle: {
    position: "absolute",
    borderRadius: 100,
  },
  decoration1: {
    top: 80,
    left: 32,
    width: 128,
    height: 128,
    backgroundColor: "#FF6E4E",
    opacity: 0.1,
  },
  decoration2: {
    bottom: 128,
    right: 48,
    width: 96,
    height: 96,
    backgroundColor: "#FF6E4E",
    opacity: 0.08,
  },
  decoration3: {
    top: "33%",
    right: 32,
    width: 64,
    height: 64,
    backgroundColor: "#FF6E4E",
    opacity: 0.06,
  },

  // Main container with card styling
  mainContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 32,
    marginHorizontal: 16,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  // Image styling
  imageContainer: {
    backgroundColor: "#FAFAFA",
    borderRadius: 50,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#FF6E4E",
  },
  image: {
    width: 160,
    height: 160,
    opacity: 0.9,
  },

  // Text styling
  textContainer: {
    alignItems: "center",
  },
  mainText: {
    color: "#010035",
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 28,
    marginBottom: 16,
  },

  // Decorative dots
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    borderRadius: 8,
  },
  dot1: {
    width: 8,
    height: 8,
    backgroundColor: "#FF6E4E",
    opacity: 0.6,
  },
  dot2: {
    width: 4,
    height: 4,
    backgroundColor: "#FF6E4E",
    opacity: 0.4,
  },
  dot3: {
    width: 8,
    height: 8,
    backgroundColor: "#FF6E4E",
    opacity: 0.6,
  },

  // Encouragement text
  encouragementContainer: {
    marginTop: 32,
  },
  encouragementText: {
    color: "#707070",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "300",
  },
});

export default NotfoundPage;
