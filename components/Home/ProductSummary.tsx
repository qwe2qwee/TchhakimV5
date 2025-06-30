// components/ProductSummary.tsx
import { THEME } from "@/constants";
import { language } from "@/types/category";
import React from "react";
import { Text, View } from "react-native";

interface ProductSummaryProps {
  totalProducts: number;
  hasMoreData: boolean;
  language?: language;
  t: any;
}

const ProductSummary: React.FC<ProductSummaryProps> = ({
  totalProducts,
  hasMoreData,
  language,
  t,
}) => {
  const summaryText = hasMoreData
    ? `${t.totalResults || "Results"}: ${totalProducts}+`
    : `${t.totalResults || "Results"}: ${totalProducts}`;

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: THEME.COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: THEME.COLORS.border,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          color: THEME.COLORS.textLight,
          textAlign: language === "ar" ? "right" : "left",
        }}
      >
        {summaryText}
      </Text>
    </View>
  );
};

export default ProductSummary;
