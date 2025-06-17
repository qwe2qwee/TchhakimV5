import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { translationProducst } from "@/constants/langs/DetailsLang";
import { useAuthStore } from "@/stores/useAuthStore";
import { useProductDetailsStore } from "@/stores/useProductDetails";
import ImageGrid from "./ImageGrid";
import ModalUsageDemo from "./ModalUsageDemo";

interface Product {
  id: string;
  title: string;
  price: number;
  description?: string;
  images?: string[];
}

const ProductDetails: React.FC = () => {
  const { lang } = useAuthStore();
  const { currentProduct } = useProductDetailsStore();

  const t = useMemo(() => translationProducst[lang || "en"], [lang]);

  // Format price with proper currency display
  const formattedPrice = useMemo(() => {
    if (typeof currentProduct?.price !== "number") return "";

    return currentProduct.price.toLocaleString();
  }, [currentProduct?.price]);

  // Handle RTL/LTR text alignment based on language
  const isRTL = useMemo(() => lang === "ar", [lang]);

  if (!currentProduct) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {t.noProduct || "No product found"}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header Section with Price and Title */}
      <View
        style={[styles.headerContainer, isRTL && styles.headerContainerRTL]}
      >
        <View style={styles.priceContainer}>
          <Text style={styles.priceText}>
            <Text style={styles.currencyText}>{t.currency}</Text>
            {formattedPrice}
          </Text>
        </View>

        <Text
          style={[styles.titleText, isRTL && styles.titleTextRTL]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {currentProduct.title}
        </Text>
      </View>

      {/* Description Section */}
      {(currentProduct.description || t.noDescription) && (
        <View style={styles.descriptionContainer}>
          <Text
            style={[styles.descriptionText, isRTL && styles.descriptionTextRTL]}
          >
            {currentProduct.description || t.noDescription}
          </Text>
        </View>
      )}

      {/* Images Section */}
      <View style={styles.imageGridContainer}>
        <ImageGrid />
      </View>

      <ModalUsageDemo />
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingVertical: 12,
  },
  headerContainerRTL: {
    flexDirection: "row-reverse",
  },
  priceContainer: {
    backgroundColor: "#FF6E4E",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  priceText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
  currencyText: {
    fontSize: 12,
    color: "#FFFFFF",
    marginRight: 4,
  },
  titleText: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF6E4E",
    textAlign: "right",
    marginLeft: 12,
    lineHeight: 24,
  },
  titleTextRTL: {
    textAlign: "left",
    marginLeft: 0,
    marginRight: 12,
  },
  descriptionContainer: {
    marginBottom: 20,
    padding: 12,
    backgroundColor: "#FAFAFA",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#FF6E4E",
  },
  descriptionText: {
    fontSize: 16,
    color: "#707070",
    lineHeight: 24,
    textAlign: "right",
  },
  descriptionTextRTL: {
    textAlign: "left",
  },
  imageGridContainer: {
    flex: 1,
    marginTop: 8,
  },
});

export default ProductDetails;
