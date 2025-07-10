import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface ColorScheme {
  primary: string;
  secondary: string;
  textLight: string;
  textDark: string;
  textDark2: string;
  bgcolor: string;
}

interface EmptyProductsStateProps {
  lang: "ar" | "en" | "fr";
  onRefresh?: () => void;
  showRefreshButton?: boolean;
  colors?: ColorScheme;
}

const EmptyProductsState: React.FC<EmptyProductsStateProps> = ({
  lang,
  onRefresh,
  showRefreshButton = true,
  colors = {
    primary: "#FF6E4E",
    secondary: "#FFFFFF",
    textLight: "#707070",
    textDark: "#000000",
    textDark2: "#010035",
    bgcolor: "#FAFAFA",
  },
}) => {
  const isRTL = lang === "ar";

  const getTexts = () => {
    switch (lang) {
      case "ar":
        return {
          title: "لا توجد منتجات",
          subtitle: "لم يتم العثور على أي منتجات حالياً",
          description: "تحقق من اتصالك بالإنترنت أو قم بتحديث الصفحة",
          refreshButton: "إعادة تحميل",
          noProductsYet: "لا توجد منتجات بعد",
          checkLater: "تحقق لاحقاً للحصول على منتجات جديدة",
        };
      case "fr":
        return {
          title: "Aucun produit",
          subtitle: "Aucun produit trouvé actuellement",
          description:
            "Vérifiez votre connexion Internet ou rafraîchissez la page",
          refreshButton: "Actualiser",
          noProductsYet: "Pas encore de produits",
          checkLater: "Vérifiez plus tard pour de nouveaux produits",
        };
      default: // 'en'
        return {
          title: "No Products",
          subtitle: "No products found currently",
          description: "Check your internet connection or refresh the page",
          refreshButton: "Refresh",
          noProductsYet: "No products yet",
          checkLater: "Check back later for new products",
        };
    }
  };

  const texts = getTexts();

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 40,
      minHeight: screenHeight * 0.5,
      backgroundColor: colors.bgcolor,
    },
    title: {
      fontSize: Math.min(screenWidth * 0.06, 24),
      fontWeight: "bold",
      color: colors.textDark,
      marginBottom: 8,
      width: "100%",
      textAlign: isRTL ? "right" : "left",
    },
    subtitle: {
      fontSize: Math.min(screenWidth * 0.04, 16),
      color: colors.textLight,
      marginBottom: 12,
      width: "100%",
      textAlign: isRTL ? "right" : "left",
    },
    description: {
      fontSize: Math.min(screenWidth * 0.035, 14),
      color: colors.textLight,
      lineHeight: 20,
      marginBottom: 24,
      width: "100%",
      textAlign: isRTL ? "right" : "left",
    },
    refreshButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 25,
      shadowColor: colors.primary,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
      marginBottom: 32,
    },
    refreshButtonText: {
      color: colors.secondary,
      fontSize: 16,
      fontWeight: "600",
    },
    alternativeTitle: {
      fontSize: Math.min(screenWidth * 0.045, 18),
      fontWeight: "600",
      color: colors.primary,
      marginBottom: 8,
      width: "100%",
      textAlign: isRTL ? "right" : "left",
    },
    alternativeSubtitle: {
      fontSize: Math.min(screenWidth * 0.035, 14),
      color: colors.textLight,
      width: "100%",
      textAlign: isRTL ? "right" : "left",
    },
    emptyIconOverlay: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: colors.secondary,
      borderRadius: 50,
      padding: 2,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
  });

  return (
    <View
      style={[dynamicStyles.container, { direction: isRTL ? "rtl" : "ltr" }]}
    >
      <View style={styles.content}>
        {/* Empty Box Icon */}
        <View style={styles.iconContainer}>
          <Ionicons
            name="cube-outline"
            size={screenWidth * 0.2}
            color="#E0E0E0"
          />
          <View style={dynamicStyles.emptyIconOverlay}>
            <Ionicons
              name="close-circle"
              size={screenWidth * 0.08}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Title */}
        <Text style={dynamicStyles.title}>{texts.title}</Text>

        {/* Subtitle */}
        <Text style={dynamicStyles.subtitle}>{texts.subtitle}</Text>

        {/* Description */}
        <Text style={dynamicStyles.description}>{texts.description}</Text>

        {/* Refresh Button */}
        {showRefreshButton && onRefresh && (
          <TouchableOpacity
            style={dynamicStyles.refreshButton}
            onPress={onRefresh}
            activeOpacity={0.7}
          >
            <Ionicons
              name="refresh"
              size={20}
              color={colors.secondary}
              style={[
                styles.refreshIcon,
                { marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 },
              ]}
            />
            <Text style={dynamicStyles.refreshButtonText}>
              {texts.refreshButton}
            </Text>
          </TouchableOpacity>
        )}

        {/* Alternative message for when there are simply no products */}
        <View style={styles.alternativeMessage}>
          <Text style={dynamicStyles.alternativeTitle}>
            {texts.noProductsYet}
          </Text>
          <Text style={dynamicStyles.alternativeSubtitle}>
            {texts.checkLater}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    maxWidth: 300,
    backgroundColor: "#Fafafa",
    width: "100%",
  },
  iconContainer: {
    position: "relative",
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  refreshIcon: {
    // Dynamic margin handled in component
  },
  alternativeMessage: {
    alignItems: "center",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    width: "100%",
  },
});

export default EmptyProductsState;
