// screens/Create/components/CategoryPickerSection.tsx
import CustomPickerV2 from "@/components/Create/CustomPickerV2";
import { categoryOptions, chadCities } from "@/constants";
import { formLabels } from "@/constants/langs/CreateLang";
import { useCreateProductStore } from "@/stores/useCreatePorduct";
import { LangType } from "@/types/authTypes";
import React from "react";
import { Text, View } from "react-native";

interface CategoryPickerSectionProps {
  lang: LangType;
  category2Options: any[];
  category3Options: any[];
  onFieldChange: (fieldName: string, value: any) => void;
}

export const CategoryPickerSection: React.FC<CategoryPickerSectionProps> = ({
  lang,
  category2Options,
  category3Options,
  onFieldChange,
}) => {
  const { city, category1, category2, category3 } = useCreateProductStore();

  return (
    <View className="p-4">
      {/* City Picker */}
      <View className="mb-4">
        <CustomPickerV2
          label={formLabels[lang].city}
          items={chadCities}
          value={city}
          onValueChange={(value) => onFieldChange("city", value)}
          language={lang}
          searchable={true}
          placeholder={formLabels[lang].city}
        />
      </View>

      {/* Main Category */}
      <View className="mb-4">
        <CustomPickerV2
          label={formLabels[lang].category1}
          items={categoryOptions.category1}
          value={category1}
          onValueChange={(value) => onFieldChange("category1", value)}
          language={lang}
          placeholder={formLabels[lang].category1}
        />
      </View>

      {/* Sub Category */}
      {category1 ? (
        <View className="mb-4">
          <CustomPickerV2
            label={formLabels[lang].category2}
            items={category2Options}
            value={category2}
            onValueChange={(value) => onFieldChange("category2", value)}
            language={lang}
            placeholder={formLabels[lang].category2}
          />
        </View>
      ) : (
        <Text className="text-sm text-gray-500 mb-4">
          {lang === "ar"
            ? "يرجى اختيار الفئة الرئيسية أولاً لعرض الفئات الفرعية"
            : "Please select a main category to see subcategories"}
        </Text>
      )}

      {/* Specific Item */}
      {category2 && category3Options.length > 0 ? (
        <View className="mb-4">
          <CustomPickerV2
            label={formLabels[lang].category3}
            items={category3Options}
            value={category3}
            onValueChange={(value) => onFieldChange("category3", value)}
            language={lang}
            placeholder={formLabels[lang].category3}
          />
        </View>
      ) : category1 && category2Options.length > 0 ? (
        <Text className="text-sm text-gray-500 mb-4">
          {lang === "ar"
            ? "يرجى اختيار الفئة الفرعية لعرض العناصر المحددة"
            : "Please select a subcategory to see specific items"}
        </Text>
      ) : null}
    </View>
  );
};
