import { ProductList } from "@/types/product";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, View } from "react-native";
import { icons } from "../../constants";
import { ImageAt } from "../ui/ImageAt";

type CardPPProps = {
  item: ProductList;
  language?: "en" | "ar" | "fr";
};

const { width: screenWidth } = Dimensions.get("window");

const CardPP: React.FC<CardPPProps> = ({ item, language = "en" }) => {
  const isRTL = language === "ar";

  // Format price with proper thousand separators
  const formatPrice = (price: number | string) => {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    return numPrice.toLocaleString();
  };

  // Format view count
  const formatViewCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <View style={[styles.container, isRTL && styles.containerRTL]}>
      {/* Product Information Section */}
      <View style={[styles.infoSection, isRTL && styles.infoSectionRTL]}>
        {/* Product Name */}
        <Text
          style={[styles.productName, isRTL && styles.productNameRTL]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {/* Product Description */}
        <Text
          style={[styles.description, isRTL && styles.descriptionRTL]}
          numberOfLines={2}
        >
          {item.description}
        </Text>

        {/* Price Container */}
        <View
          style={[styles.priceContainer, isRTL && styles.priceContainerRTL]}
        >
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>
              {formatPrice(item.price)}
              <Text style={styles.currencyText}> XAF</Text>
            </Text>
          </View>
        </View>
      </View>

      {/* Image and Stats Section */}
      <View style={styles.imageSection}>
        {/* Product Image Container */}
        <View style={styles.imageContainer}>
          <ImageAt
            source={item.images?.[0]}
            style={styles.productImage}
            contentFit="cover"
          />
        </View>

        {/* View Count */}
        <View
          style={[styles.viewsContainer, isRTL && styles.viewsContainerRTL]}
        >
          <Image
            source={icons.anE}
            style={[styles.viewIcon, isRTL && styles.viewIconRTL]}
            resizeMode="contain"
          />
          <Text style={styles.viewText}>
            {formatViewCount(item.views_count ?? 0)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderBottomEndRadius: 20,
    borderBottomStartRadius: 20,
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  containerRTL: {
    flexDirection: "row-reverse",
  },
  infoSection: {
    flex: 1,
    justifyContent: "space-between",
    paddingRight: 20,
    minHeight: 140, // Ensure consistent height
  },
  infoSectionRTL: {
    paddingRight: 0,
    paddingLeft: 20,
  },
  productName: {
    fontSize: screenWidth > 380 ? 19 : 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
    lineHeight: screenWidth > 380 ? 26 : 24,
  },
  productNameRTL: {
    textAlign: "right",
    fontFamily: "System",
  },
  description: {
    fontSize: screenWidth > 380 ? 15 : 14,
    color: "#6b7280",
    marginBottom: 16,
    lineHeight: 22,
    fontWeight: "400",
    flex: 1, // Take available space
  },
  descriptionRTL: {
    textAlign: "right",
    fontFamily: "System",
  },
  priceContainer: {
    alignItems: "flex-start",
    marginTop: "auto", // Push to bottom
  },
  priceContainerRTL: {
    alignItems: "flex-end",
  },
  priceBadge: {
    backgroundColor: "#FF5C39",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FF4820",
  },
  priceText: {
    fontSize: screenWidth > 380 ? 17 : 15,
    fontWeight: "700",
    color: "#ffffff",
  },
  currencyText: {
    fontSize: screenWidth > 380 ? 13 : 11,
    fontWeight: "600",
    opacity: 0.9,
  },
  imageSection: {
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 140,
  },
  imageContainer: {
    position: "relative",
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    overflow: "hidden",
  },
  productImage: {
    width: screenWidth > 380 ? 120 : 110,
    height: screenWidth > 380 ? 120 : 110,
    borderRadius: 15,
  },
  viewsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    minWidth: 60,
    justifyContent: "center",
  },
  viewsContainerRTL: {
    flexDirection: "row-reverse",
  },
  viewIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
    tintColor: "#64748b",
  },
  viewIconRTL: {
    marginRight: 0,
    marginLeft: 6,
  },
  viewText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
});

export default CardPP;
