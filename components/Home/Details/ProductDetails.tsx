import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { isTextRTL } from "@/constants";
import { translationProducst } from "@/constants/langs/DetailsLang";
import { useAuthData } from "@/hooks/useAuth";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import ImageGrid from "./ImageGrid";

// 🧠 Responsive Hook
const useResponsive = () => {
  const { width } = useWindowDimensions();
  if (width < 380) return "small";
  if (width < 768) return "medium";
  return "large";
};

const ProductDetails: React.FC = () => {
  const { lang } = useAuthData();
  const { currentProduct } = useProductDetailsStore();
  const screenSize = useResponsive();

  const t = useMemo(() => translationProducst[lang || "en"], [lang]);

  const formattedPrice = useMemo(() => {
    if (typeof currentProduct?.price !== "number") return "";
    return currentProduct.price.toLocaleString();
  }, [currentProduct?.price]);

  const titleIsRTL = useMemo(
    () => isTextRTL(currentProduct?.title || ""),
    [currentProduct?.title]
  );

  const descriptionIsRTL = useMemo(
    () => isTextRTL(currentProduct?.description || ""),
    [currentProduct?.description]
  );

  if (!currentProduct) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {t.noProduct || "No product found"}
        </Text>
      </View>
    );
  }

  const fontSizes = {
    title: screenSize === "small" ? 22 : screenSize === "medium" ? 25 : 28,
    price: screenSize === "small" ? 12 : 14,
    description: screenSize === "small" ? 14 : 16,
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Title & Price */}
      <View
        style={[
          styles.headerContainer,
          { flexDirection: titleIsRTL ? "row-reverse" : "row" },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.titleText,
              { fontSize: fontSizes.title },
              titleIsRTL ? styles.titleTextRTL : styles.titleTextLTR,
            ]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {currentProduct.title}
          </Text>
        </View>

        <View style={styles.priceContainer}>
          <Text
            style={[
              styles.priceText,
              { fontSize: fontSizes.price, lineHeight: fontSizes.price + 4 },
            ]}
          >
            <Text style={styles.currencyText}>{t.currency}</Text>
            {formattedPrice}
          </Text>
        </View>
      </View>

      {/* Description */}
      <View style={[styles.descriptionContainer]}>
        <Text
          style={[
            styles.descriptionText,
            {
              textAlign: descriptionIsRTL ? "right" : "left",
              fontSize: fontSizes.description,
            },
          ]}
        >
          {currentProduct.description || t.noDescription}
        </Text>
      </View>

      {/* Images */}
      <View style={styles.imageGridContainer}>
        <ImageGrid />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  contentContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: "#707070",
    textAlign: "center",
  },
  headerContainer: {
    marginBottom: 9,
    paddingVertical: 0,
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleText: {
    fontWeight: "bold",
    color: "#FF6E4E",
    lineHeight: 26,
    marginBottom: 4,
  },
  titleTextRTL: {
    textAlign: "right",
    marginRight: 8,
  },
  titleTextLTR: {
    textAlign: "left",
    marginLeft: 8,
  },
  priceContainer: {
    backgroundColor: "#FF6E4E",
    paddingHorizontal: 4,

    paddingVertical: 6,
    borderRadius: 4,
    minWidth: 80,
    alignItems: "center",
    elevation: 2,
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  priceText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    textAlign: "center",
  },
  currencyText: {
    fontSize: 12,
    color: "#FFFFFF",
    marginRight: 4,
  },
  descriptionContainer: {
    marginBottom: 18,
    paddingTop: 0,
    paddingHorizontal: 8,
    borderColor: "#FF6E4E",
  },
  descriptionText: {
    color: "#505050",
    lineHeight: 28,
  },
  imageGridContainer: {
    flex: 1,
  },
});

export default ProductDetails;
