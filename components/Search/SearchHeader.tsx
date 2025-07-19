import BackButton from "@/components/Home/Details/Backbottun";
import { THEME } from "@/constants";
import { translationsSearch } from "@/constants/langs/SearchLang";
import { styles } from "@/constants/styles/categoriesStyles";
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
      <View style={[styles.headerRow, { marginBottom: 0 }]}>
        <View style={styles.headerBack}>
          <BackButton
            variant="default"
            size="medium"
            justB
            tintColor={THEME.COLORS.textDark}
          />
        </View>
        <View style={styles.headerTitle}>
          <Text style={dynamicStyles.title}>{t("searchTitle")}</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>
    </View>
  );
};
