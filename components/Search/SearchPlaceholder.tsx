import { THEME } from "@/constants";
import { useDynamicStyles } from "@/hooks/useDynamicStyles";
import { SearchPlaceholderProps } from "@/types/search";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

const SearchPlaceholder = ({ t }: SearchPlaceholderProps) => {
  const { theme } = useDynamicStyles();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: THEME.COLORS.background,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
          paddingVertical: 32,
        },
        image: {
          width: 120,
          height: 120,
          marginBottom: 24,
          opacity: 0.8,
        },
        title: {
          fontSize: 20,
          fontWeight: "600",
          color: theme.colors.textDark,
          textAlign: "center",
          marginBottom: 12,
          lineHeight: 28,
        },
        subtitle: {
          fontSize: 16,
          color: theme.colors.textLight,
          textAlign: "center",
          marginBottom: 24,
          lineHeight: 24,
          opacity: 0.8,
        },
      }),
    [theme]
  );

  return (
    <View style={styles.container}>
      <Image
        source={require("@/assets/images/search-placeholder.png")}
        style={styles.image}
        contentFit="contain"
        accessibilityLabel={t("startSearchA11y", "ابدأ البحث")}
        placeholder={{
          blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4", // إذا عندك بلورهاش خاص
        }}
        transition={200}
        cachePolicy="memory-disk"
        priority="low"
      />

      <Text style={styles.title} accessibilityRole="header">
        {t("startSearchh")}
      </Text>

      <Text style={styles.subtitle} accessibilityRole="text">
        {t("typeMoree")}
      </Text>
    </View>
  );
};

export default SearchPlaceholder;
