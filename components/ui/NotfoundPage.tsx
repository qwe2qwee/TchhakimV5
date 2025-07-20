import { icons } from "@/constants";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, View } from "react-native";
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
  const t = translation[lang] || translation.ar;

  return (
    <SafeAreaScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.mainContainer}>
        <Image
          source={icons.notFound}
          resizeMode="contain"
          style={styles.image}
        />
        <Text style={styles.mainText}>{text}</Text>
      </View>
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
  mainContainer: {
    alignItems: "center",
  },
  image: {
    width: 160,
    height: 160,
    marginBottom: 24,
  },
  mainText: {
    color: "#010035",
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 28,
  },
});

export default NotfoundPage;
