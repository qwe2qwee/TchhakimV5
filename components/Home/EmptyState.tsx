// components/EmptyState.tsx
import { icons, useResponsive } from "@/constants";
import { styles } from "@/constants/styles/categoriesStyles";
import { language } from "@/types/category";
import React from "react";
import { Image, Text, View } from "react-native";

interface EmptyStateProps {
  language?: language;
  t: any;
}

const EmptyState: React.FC<EmptyStateProps> = ({ language, t }) => {
  const responsive = useResponsive();

  return (
    <View
      style={{
        paddingHorizontal: responsive.width(6),
        ...styles.emptyContainer,
      }}
    >
      <View style={styles.emptyContent}>
        <View
          style={[
            styles.emptyIconContainer,
            {
              width: responsive.width(20),
              height: responsive.width(20),
              borderRadius: responsive.width(10),
            },
          ]}
        >
          <Image
            source={icons.search}
            style={[
              styles.emptyIcon,
              {
                width: responsive.width(10),
                height: responsive.width(10),
              },
            ]}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.emptyTitle}>{t.noProducts}</Text>
        <Text style={styles.emptyMessage}>{t.tryAnother}</Text>
      </View>
    </View>
  );
};

export default EmptyState;
