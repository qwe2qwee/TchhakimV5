import React from "react";
import { View } from "react-native";

import CardPP from "@/components/Products/CardPP";
import UserTop from "@/components/Products/UserTop";
import calculateTimeAgo from "@/constants/calculateTimeAgo";
import GetCityName from "@/constants/GetArabicCityName";
import { LangType } from "@/types/authTypes";
import { ProductList } from "@/types/product";

interface ProductCardProps {
  item: ProductList;
  language: LangType;
  unknownCityText: string;
  onDelete: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  language,
  unknownCityText,
  onDelete,
}) => {
  const timeAgo = calculateTimeAgo(item.created_at, language);
  const city = GetCityName(item.location || unknownCityText, language);

  return (
    <View style={{ marginTop: 13 }}>
      <UserTop
        timeAgo={timeAgo}
        city={city}
        item={item}
        onDelete={async () => await onDelete(item.product_id)}
      />
      <CardPP item={item} language={language} />
    </View>
  );
};
