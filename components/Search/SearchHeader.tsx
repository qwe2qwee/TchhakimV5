import { translationsSearch } from "@/constants/langs/SearchLang";
import { styles } from "@/constants/styles/categoriesStyles";
import { useDynamicStyles } from "@/hooks/useDynamicStyles";
import React from "react";
import { View } from "react-native";

export const SearchHeader = ({
  t,
}: {
  t: (key: keyof typeof translationsSearch, param?: any) => string;
}) => {
  const { styles: dynamicStyles } = useDynamicStyles();
  return (
    <View style={dynamicStyles.header}>
      <View
        style={[styles.headerRow, { marginBottom: 0, backgroundColor: "red" }]}
      >
        <View style={styles.headerBack}></View>
      </View>
    </View>
  );
};
