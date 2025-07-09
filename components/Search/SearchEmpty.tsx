import { THEME } from "@/constants";
import { useDynamicStyles } from "@/hooks/useDynamicStyles";
import { SearchEmptyProps } from "@/types/search";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const SearchEmpty = ({
  error,
  searchTerm,
  onRetry,
  t,
}: SearchEmptyProps) => {
  const { theme, styles: dynamicStyles } = useDynamicStyles();

  // Create comprehensive styles using both theme and StyleSheet
  const styles = useMemo(
    () =>
      StyleSheet.create({
        emptyContainer: {
          flex: 1,
          backgroundColor: THEME.COLORS.background,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
          paddingVertical: 32,
        },
        emptyImage: {
          width: 120,
          height: 120,
          marginBottom: 24,
          opacity: 0.8,
        },
        emptyTitle: {
          fontSize: 20,
          fontWeight: "600",
          color: theme.colors.textDark,
          textAlign: "center",
          marginBottom: 12,
          lineHeight: 28,
        },
        emptySubtitle: {
          fontSize: 16,
          color: theme.colors.textLight,
          textAlign: "center",
          marginBottom: 24,
          lineHeight: 24,
          opacity: 0.8,
        },
        retryButton: {
          backgroundColor: theme.colors.primary,
          paddingHorizontal: 24,
          paddingVertical: 12,
          borderRadius: 8,
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        },
        retryButtonText: {
          color: THEME.COLORS.white,
          fontSize: 16,
          fontWeight: "600",
          textAlign: "center",
        },
        errorTitle: {
          color: theme.colors.error,
        },
      }),
    [theme]
  );

  // Memoize computed states to avoid recalculation on every render
  const searchState = useMemo(() => {
    const hasError = !!error;
    const trimmedTerm = searchTerm.trim();
    const hasSearchTerm = trimmedTerm.length > 0;
    const isSearchTooShort = hasSearchTerm && trimmedTerm.length < 2;

    return {
      hasError,
      hasSearchTerm,
      isSearchTooShort,
      trimmedTerm,
    };
  }, [error, searchTerm]);

  // Memoize content based on search state
  const content = useMemo(() => {
    const { hasError, hasSearchTerm, isSearchTooShort } = searchState;

    if (hasError) {
      return {
        title: t("searchError"),
        subtitle: error,
        accessibilityLabel: t("searchErrorA11y", "خطأ في البحث"),
      };
    }

    if (isSearchTooShort) {
      return {
        title: t("searchTooShort"),
        subtitle: t("typeMoreChars", { count: 2 }),
        accessibilityLabel: t("searchTooShortA11y", "البحث قصير جداً"),
      };
    }

    if (hasSearchTerm) {
      return {
        title: t("noResults"),
        subtitle: t("tryDifferentWords"),
        accessibilityLabel: t("noResultsA11y", "لا توجد نتائج"),
      };
    }

    return {
      title: t("startSearch"),
      subtitle: t("typeMore"),
      accessibilityLabel: t("startSearchA11y", "ابدأ البحث"),
    };
  }, [searchState, error, t]);

  return (
    <View style={styles.emptyContainer}>
      <Image
        source={require("@/assets/images/no-results.png")}
        style={styles.emptyImage}
        contentFit="contain"
        accessibilityLabel={content.accessibilityLabel}
        placeholder={{
          blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4", // Replace with actual blurhash
        }}
        transition={200}
        cachePolicy="memory-disk"
        priority="low"
      />

      <Text
        style={[styles.emptyTitle, searchState.hasError && styles.errorTitle]}
        numberOfLines={2}
        accessibilityRole="header"
      >
        {content.title}
      </Text>

      <Text
        style={styles.emptySubtitle}
        numberOfLines={3}
        accessibilityRole="text"
      >
        {content.subtitle}
      </Text>

      {searchState.hasError && onRetry && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={onRetry}
          accessibilityLabel={t("retryA11y", "إعادة المحاولة")}
          accessibilityRole="button"
          accessibilityHint={t("retryHint", "اضغط لإعادة المحاولة")}
          activeOpacity={0.7}
        >
          <Text style={styles.retryButtonText}>{t("retry")}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
