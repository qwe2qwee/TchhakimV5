import { categoryOptions, chadCities } from "@/constants";
import { formLabels } from "@/constants/langs/CreateLang";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import CustomPickerV2 from "./CustomPickerV2";

// Import your data (assuming these are in separate files)

type Language = "en" | "ar" | "fr";

const ClassifiedAdForm: React.FC = () => {
  const [language, setLanguage] = useState<Language>("en");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedCategory1, setSelectedCategory1] = useState<string | null>(
    null
  );
  const [selectedCategory2, setSelectedCategory2] = useState<string | null>(
    null
  );
  const [selectedCategory3, setSelectedCategory3] = useState<string | null>(
    null
  );

  // Reset dependent categories when parent category changes
  useEffect(() => {
    setSelectedCategory2(null);
    setSelectedCategory3(null);
  }, [selectedCategory1]);

  useEffect(() => {
    setSelectedCategory3(null);
  }, [selectedCategory2]);

  // Get category 2 options based on selected category 1
  const getCategory2Options = () => {
    if (!selectedCategory1) return [];
    return categoryOptions.category2[selectedCategory1] || [];
  };

  // Get category 3 options based on selected category 2
  const getCategory3Options = () => {
    if (!selectedCategory2) return [];
    return categoryOptions.category3[selectedCategory2] || [];
  };

  const languageOptions = [
    { label: { ar: "العربية", en: "Arabic", fr: "Arabe" }, value: "ar" },
    { label: { ar: "الإنجليزية", en: "English", fr: "Anglais" }, value: "en" },
    { label: { ar: "الفرنسية", en: "French", fr: "Français" }, value: "fr" },
  ];

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="p-4">
        <Text
          className={`text-2xl font-bold text-gray-900 mb-6 ${
            language === "ar" ? "text-right" : "text-left"
          }`}
        >
          {formLabels[language].title}
        </Text>

        {/* Language Selector */}
        <CustomPickerV2
          label={formLabels[language].language}
          items={languageOptions}
          value={language}
          onValueChange={(value) => setLanguage(value as Language)}
          language={language}
          required
        />

        {/* City Picker */}
        <CustomPickerV2
          label={formLabels[language].city}
          items={chadCities}
          value={selectedCity}
          onValueChange={setSelectedCity}
          language={language}
          searchable={true}
          required
          placeholder={formLabels[language].city}
        />

        {/* Main Category */}
        <CustomPickerV2
          label={formLabels[language].category1}
          items={categoryOptions.category1}
          value={selectedCategory1}
          onValueChange={setSelectedCategory1}
          language={language}
          required
          placeholder={formLabels[language].category1}
        />

        {/* Sub Category - Only show if main category is selected */}
        {selectedCategory1 && (
          <CustomPickerV2
            label={formLabels[language].category2}
            items={getCategory2Options()}
            value={selectedCategory2}
            onValueChange={setSelectedCategory2}
            language={language}
            placeholder={formLabels[language].category2}
          />
        )}

        {/* Specific Item - Only show if sub category is selected */}
        {selectedCategory2 && getCategory3Options().length > 0 && (
          <CustomPickerV2
            label={formLabels[language].category3}
            items={getCategory3Options()}
            value={selectedCategory3}
            onValueChange={setSelectedCategory3}
            language={language}
            placeholder={formLabels[language].category3}
          />
        )}

        {/* Debug Info */}
        <View className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
          <Text className="text-sm text-gray-600 mb-2">Selected Values:</Text>
          <Text className="text-xs text-gray-500">
            City: {selectedCity || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 1: {selectedCategory1 || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 2: {selectedCategory2 || "None"}
          </Text>
          <Text className="text-xs text-gray-500">
            Category 3: {selectedCategory3 || "None"}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default ClassifiedAdForm;
