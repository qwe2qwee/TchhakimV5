// components/CategorySelector.tsx
import { styles } from "@/constants/styles/categoriesStyles";
import { CategoryLevel, language } from "@/types/category";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface CategorySelectorProps {
  level: CategoryLevel;
  selectedValue: string | null;
  categoryData: { value: string; label: Record<string, string> }[];
  onCategoryChange: (level: CategoryLevel, value: string | null) => void;
  language?: language;
  t: any;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
  level,
  selectedValue,
  categoryData,
  onCategoryChange,
  language,
  t,
}) => {
  if (categoryData.length === 0) return null;

  return (
    <View style={styles.categorySelectorContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScrollContent}
      >
        {categoryData.map((item) => {
          const isSelected: boolean =
            selectedValue === item.value ||
            (level === 2 && item.value === "all" && !selectedValue);

          return (
            <TouchableOpacity
              key={item.value}
              onPress={() => onCategoryChange(level, item.value)}
              style={[
                styles.categoryButton,
                isSelected
                  ? styles.categoryButtonSelected
                  : styles.categoryButtonDefault,
              ]}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  isSelected
                    ? styles.categoryButtonTextSelected
                    : styles.categoryButtonTextDefault,
                ]}
              >
                {item.value === "all"
                  ? t.selectAll
                  : item.label[language || "ar"]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default CategorySelector;
