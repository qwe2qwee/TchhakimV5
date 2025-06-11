import { Entypo } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

type PickerItem = {
  value: string | number;
  label: { ar: string; en: string; fr: string };
};

type CustomPickerV2Props = {
  label?: string;
  items: PickerItem[];
  value: string | null;
  placeholder?: string;
  onValueChange: (value: string | null) => void;
  containerStyle?: object;
  language: "en" | "ar" | "fr";
  searchable?: boolean;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  maxHeight?: number;
};

const translations = {
  en: {
    select: "Select",
    search: "Search...",
    noResults: "No results found",
    clear: "Clear",
  },
  ar: {
    select: "اختار",
    search: "البحث...",
    noResults: "لا توجد نتائج",
    clear: "مسح",
  },
  fr: {
    select: "Sélectionner",
    search: "Rechercher...",
    noResults: "Aucun résultat trouvé",
    clear: "Effacer",
  },
};

const CustomPickerV2: React.FC<CustomPickerV2Props> = ({
  label,
  items = [],
  value,
  placeholder,
  onValueChange,
  containerStyle = {},
  language,
  searchable = false,
  disabled = false,
  error,
  required = false,
  maxHeight = 60,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Find the currently selected item
  const selectedItem = items.find((item) => item.value === value);
  const selectedLabel =
    selectedItem?.label[language] ||
    placeholder ||
    translations[language]?.select ||
    "Select";

  const { width } = useWindowDimensions();
  const textAlignment = language === "ar" ? "text-right" : "text-left";
  const isRTL = language === "ar";

  // Filter items based on search query
  const filteredItems = useMemo(() => {
    if (!searchQuery) return items;
    return items.filter((item) =>
      item.label[language].toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [items, searchQuery, language]);

  const handleClearSelection = () => {
    onValueChange(null);
  };

  const handleItemSelect = (item: PickerItem) => {
    onValueChange(item.value as string);
    setIsModalVisible(false);
    setSearchQuery(""); // Clear search when closing
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSearchQuery(""); // Clear search when closing
  };

  return (
    <View style={containerStyle} className="my-2">
      {label && (
        <View
          className={`flex-row items-center mb-1 ${
            isRTL ? "flex-row-reverse" : ""
          }`}
        >
          <Text
            className={`text-base text-primary font-sans-arabic-medium ${textAlignment}`}
          >
            {label}
          </Text>
          {required && <Text className="text-red-500 ml-1 text-base">*</Text>}
        </View>
      )}

      <View className="relative">
        <TouchableOpacity
          className={`h-12 bg-white rounded-lg border-[1px] flex-row items-center justify-between px-3 ${
            error
              ? "border-red-500"
              : disabled
              ? "border-gray-300 bg-gray-100"
              : "border-[#eeecec] focus:border-blue-500"
          }`}
          onPress={() => !disabled && setIsModalVisible(true)}
          disabled={disabled}
        >
          <Text
            className={`text-base flex-1 ${
              selectedItem ? "text-gray-900" : "text-gray-500"
            } ${textAlignment}`}
            numberOfLines={1}
          >
            {selectedLabel}
          </Text>

          <View
            className={`flex-row items-center ${
              isRTL ? "flex-row-reverse" : ""
            }`}
          >
            {selectedItem && !disabled && (
              <TouchableOpacity
                onPress={handleClearSelection}
                className="mr-2 p-1"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Entypo name="cross" size={16} color="#6b7280" />
              </TouchableOpacity>
            )}
            <Entypo
              name="chevron-thin-down"
              size={16}
              color={disabled ? "#9ca3af" : "#374151"}
            />
          </View>
        </TouchableOpacity>

        {error && (
          <Text className={`text-red-500 text-sm mt-1 ${textAlignment}`}>
            {error}
          </Text>
        )}
      </View>

      <Modal
        transparent
        visible={isModalVisible}
        animationType="slide"
        onRequestClose={handleModalClose}
      >
        <SafeAreaView className="flex-1 bg-black/50">
          <View className="flex-1 justify-end">
            <View
              style={{
                width: width,
                maxHeight: `${maxHeight}%`,
                minHeight: "40%",
              }}
              className="bg-white rounded-t-3xl"
            >
              {/* Header */}
              <View
                className={`flex-row items-center justify-between p-4 border-b border-gray-200 ${
                  isRTL ? "flex-row-reverse" : ""
                }`}
              >
                <Text
                  className={`text-lg font-semibold text-gray-900 ${textAlignment}`}
                >
                  {label || translations[language]?.select}
                </Text>
                <TouchableOpacity
                  onPress={handleModalClose}
                  className="p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Entypo name="cross" size={24} color="#374151" />
                </TouchableOpacity>
              </View>

              {/* Search Input */}
              {searchable && (
                <View className="p-4 border-b border-gray-100">
                  <View
                    className={`flex-row items-center bg-gray-100 rounded-lg px-3 py-2 ${
                      isRTL ? "flex-row-reverse" : ""
                    }`}
                  >
                    <Entypo name="magnifying-glass" size={20} color="#6b7280" />
                    <TextInput
                      className={`flex-1 text-base text-gray-900 ${
                        isRTL ? "text-right mr-3" : "ml-3"
                      }`}
                      placeholder={translations[language]?.search}
                      placeholderTextColor="#9ca3af"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      textAlign={isRTL ? "right" : "left"}
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity
                        onPress={() => setSearchQuery("")}
                        className="p-1"
                        hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                      >
                        <Entypo name="cross" size={16} color="#6b7280" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}

              {/* Items List */}
              <View className="flex-1">
                {filteredItems.length > 0 ? (
                  <FlatList
                    data={filteredItems}
                    keyExtractor={(item) => item.value.toString()}
                    showsVerticalScrollIndicator={true}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        className={`py-4 px-4 border-b border-gray-100 flex-row items-center ${
                          item.value === value ? "bg-blue-50" : "bg-white"
                        }`}
                        onPress={() => handleItemSelect(item)}
                      >
                        <Text
                          className={`text-base flex-1 ${
                            item.value === value
                              ? "text-blue-600 font-medium"
                              : "text-gray-900"
                          } ${textAlignment}`}
                        >
                          {item.label[language]}
                        </Text>
                        {item.value === value && (
                          <Entypo name="check" size={20} color="#2563eb" />
                        )}
                      </TouchableOpacity>
                    )}
                    keyboardShouldPersistTaps="handled"
                  />
                ) : (
                  <View className="flex-1 justify-center items-center p-8">
                    <Entypo name="magnifying-glass" size={48} color="#d1d5db" />
                    <Text className="text-center text-gray-500 text-base mt-4">
                      {translations[language]?.noResults}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default CustomPickerV2;
