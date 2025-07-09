import { THEME, useResponsive } from "@/constants";
import { styles } from "@/constants/styles/categoriesStyles";
import {
  END_MESSAGES,
  ListFooterProps,
  TranslationObject,
} from "@/types/category";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

const ListFooter: React.FC<ListFooterProps> = ({
  hasMoreData,
  loadingMore,
  handleLoadMore,
  language,
  t,
}) => {
  const responsive = useResponsive();

  // Helper function to get translation text
  const getTranslation = (key: string): string => {
    if (typeof t === "function") {
      return t(key);
    }
    return (t as TranslationObject)[key as keyof TranslationObject] || key;
  };

  // Shared FooterMessage component to reduce code duplication
  const FooterMessage = ({ children }: { children: React.ReactNode }) => (
    <View style={{ paddingVertical: responsive.height(4) }}>
      <View
        style={[
          styles.footerContainer,
          {
            marginHorizontal: responsive.width(4),
            paddingVertical: responsive.height(2),
            borderRadius: responsive.width(3),
          },
        ]}
      >
        {children}
      </View>
    </View>
  );

  // No more data state
  if (!hasMoreData) {
    return (
      <FooterMessage>
        <Text style={styles.endMessage}>{END_MESSAGES[language || "ar"]}</Text>
      </FooterMessage>
    );
  }

  // Loading more state
  if (loadingMore) {
    return (
      <FooterMessage>
        <ActivityIndicator size="small" color={THEME.COLORS.primary} />
        <Text style={styles.loadingText}>{getTranslation("loading")}</Text>
      </FooterMessage>
    );
  }

  // Load more button state
  return (
    <TouchableOpacity
      onPress={handleLoadMore}
      style={{
        marginHorizontal: responsive.width(4),
        marginVertical: responsive.height(3),
        ...styles.loadMoreButton,
      }}
    >
      <LinearGradient
        colors={[THEME.COLORS.primary, THEME.COLORS.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.loadMoreGradient,
          {
            paddingVertical: responsive.height(2),
            paddingHorizontal: responsive.width(4),
            borderRadius: responsive.width(3),
          },
        ]}
      >
        <Text style={styles.loadMoreText}>{getTranslation("loadingMore")}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default ListFooter;
