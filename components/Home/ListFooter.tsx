import { THEME, useResponsive } from "@/constants";
import { styles } from "@/constants/styles/categoriesStyles";
import { language } from "@/types/category";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface ListFooterProps {
  hasMoreData: boolean;
  loadingMore: boolean;
  handleLoadMore: () => void;
  language?: language;
  t: any;
}

const ListFooter: React.FC<ListFooterProps> = ({
  hasMoreData,
  loadingMore,
  handleLoadMore,
  language,
  t,
}) => {
  const responsive = useResponsive();

  const END_MESSAGES = {
    ar: "لا توجد منتجات أخرى",
    en: "No more products",
    fr: "Aucun autre produit",
  };

  if (!hasMoreData) {
    return (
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
          <Text style={styles.endMessage}>
            {END_MESSAGES[language || "ar"]}
          </Text>
        </View>
      </View>
    );
  }

  if (loadingMore) {
    return (
      <View style={{ paddingVertical: responsive.height(4) }}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={THEME.COLORS.primary} />
          <Text style={styles.loadingText}>{t.loading}</Text>
        </View>
      </View>
    );
  }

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
        <Text style={styles.loadMoreText}>{t.loadingMore}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default ListFooter;
