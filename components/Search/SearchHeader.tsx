import BackButton from "@/components/Home/Details/Backbottun";
import { translationsSearch } from "@/constants/langs/SearchLang";
import { useDynamicStyles } from "@/hooks/useDynamicStyles";
import React from "react";
import { Text, View } from "react-native";

export const SearchHeader = ({
  t,
}: {
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}) => {
  const { styles: dynamicStyles } = useDynamicStyles();
  return (
    <View style={dynamicStyles.header}>
      <BackButton />
      <View style={dynamicStyles.titleContainer}>
        <Text style={dynamicStyles.title} numberOfLines={1}>
          {t("searchTitle")}
        </Text>
      </View>
    </View>
  );
};
