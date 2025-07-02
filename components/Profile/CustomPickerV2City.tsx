import { Entypo } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import Modal from "react-native-modal";

type PickerItem = {
  value: string | number;
  label: { ar: string; en: string; fr: string };
};

type PlaceholderType =
  | {
      label: string;
      value: null;
    }
  | string;

type CustomPickerV2Props = {
  label?: string;
  items: PickerItem[];
  value: string | null;
  placeholder?: PlaceholderType;
  onValueChange: (value: string | null) => void;
  containerStyle?: object;
  language: "en" | "ar" | "fr";
  loading?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  error?: string;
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

// Dynamic sizing utility based on screen dimensions
const getDynamicSizes = () => {
  const { width, height } = Dimensions.get("window");
  const isSmallScreen = width < 360;
  const isMediumScreen = width >= 360 && width < 414;
  const isLargeScreen = width >= 414;

  return {
    // Input height
    inputHeight: isSmallScreen ? 44 : isMediumScreen ? 48 : 52,

    // Font sizes
    labelFontSize: isSmallScreen ? 14 : isMediumScreen ? 16 : 18,
    inputFontSize: isSmallScreen ? 14 : isMediumScreen ? 16 : 16,
    itemFontSize: isSmallScreen ? 14 : isMediumScreen ? 16 : 16,
    errorFontSize: isSmallScreen ? 12 : 14,

    // Spacing
    horizontalPadding: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
    verticalPadding: isSmallScreen ? 8 : isMediumScreen ? 12 : 16,
    itemPadding: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,

    // Modal dimensions
    modalWidthRatio: isSmallScreen ? 0.9 : isMediumScreen ? 0.85 : 0.8,
    modalMaxHeight: height * 0.7,
    listMaxHeight: height * 0.4,

    // Icon sizes
    chevronSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    checkSize: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    closeSize: isSmallScreen ? 20 : isMediumScreen ? 22 : 24,
  };
};

const CustomPickerV2City: React.FC<CustomPickerV2Props> = ({
  label,
  items = [],
  value,
  placeholder,
  onValueChange,
  containerStyle = {},
  language,
  loading = false,
  searchable = false,
  disabled = false,
  error,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Find the currently selected item
  const selectedItem = items.find((item) => item.value === value);

  const getPlaceholderText = () => {
    if (typeof placeholder === "object") {
      return placeholder.label;
    }
    return placeholder || translations[language]?.select || "Select";
  };

  const selectedLabel = selectedItem?.label[language] || getPlaceholderText();

  const { width, height } = useWindowDimensions();
  const textAlignment = language === "ar" ? "text-right" : "text-left";
  const isRTL = language === "ar";
  const sizes = getDynamicSizes();

  // Filter items based on search query
  const filteredItems = searchable
    ? items.filter((item) =>
        item.label[language].toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

  const handleItemSelect = (item: PickerItem) => {
    onValueChange(item.value as string);
    setIsModalVisible(false);
    setSearchQuery("");
  };

  const handleClear = () => {
    onValueChange(null);
    setIsModalVisible(false);
    setSearchQuery("");
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSearchQuery("");
  };

  // Dynamic styles
  const containerStyles = {
    marginVertical: sizes.verticalPadding / 2,
    ...containerStyle,
  };

  const inputStyles = {
    height: sizes.inputHeight,
    paddingHorizontal: sizes.horizontalPadding,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: disabled ? "#f5f5f5" : "white",
    borderColor: disabled ? "#d1d5db" : error ? "#ef4444" : "#e5e7eb",
    ...(Platform.OS === "ios" && {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
    }),
    ...(Platform.OS === "android" && {
      elevation: 1,
    }),
  };

  const modalContentStyles = {
    width: width * sizes.modalWidthRatio,
    maxHeight: sizes.modalMaxHeight,
    backgroundColor: "white",
    borderRadius: 12,
    padding: sizes.horizontalPadding,
    ...(Platform.OS === "ios" && {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
    }),
    ...(Platform.OS === "android" && {
      elevation: 20,
    }),
  };

  return (
    <View style={containerStyles}>
      {/* Label */}
      {label && (
        <Text
          style={{
            fontSize: sizes.labelFontSize,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 6,
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {label}
        </Text>
      )}

      {/* Picker Button */}
      <TouchableOpacity
        style={inputStyles}
        onPress={() => !disabled && setIsModalVisible(true)}
        disabled={disabled}
        accessibilityLabel={`${label || ""} ${selectedLabel}`}
        accessibilityRole="button"
        accessibilityHint={translations[language]?.select}
        activeOpacity={0.7}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flex: 1,
          }}
        >
          <Text
            style={{
              fontSize: sizes.inputFontSize,
              flex: 1,
              color: disabled
                ? "#9ca3af"
                : selectedItem
                ? "#374151"
                : "#6b7280",
              textAlign: isRTL ? "right" : "left",
            }}
            numberOfLines={1}
          >
            {selectedLabel}
          </Text>

          <View
            style={{ marginLeft: isRTL ? 0 : 8, marginRight: isRTL ? 8 : 0 }}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#6b7280" />
            ) : (
              <Entypo
                name="chevron-thin-down"
                size={sizes.chevronSize}
                color={disabled ? "#9ca3af" : "#374151"}
              />
            )}
          </View>
        </View>
      </TouchableOpacity>

      {/* Error Message */}
      {error && (
        <Text
          style={{
            fontSize: sizes.errorFontSize,
            color: "#ef4444",
            marginTop: 4,
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {error}
        </Text>
      )}

      {/* Modal */}
      <Modal
        isVisible={isModalVisible}
        onBackdropPress={handleModalClose}
        backdropOpacity={0.5}
        useNativeDriverForBackdrop
        hideModalContentWhileAnimating
        animationIn="slideInUp"
        animationOut="slideOutDown"
        animationInTiming={300}
        animationOutTiming={250}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 20,
          }}
        >
          <View style={modalContentStyles}>
            {/* Modal Header */}
            <View
              style={{
                flexDirection: isRTL ? "row-reverse" : "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: sizes.verticalPadding,
                paddingBottom: sizes.verticalPadding / 2,
                borderBottomWidth: 1,
                borderBottomColor: "#f3f4f6",
              }}
            >
              <Text
                style={{
                  fontSize: sizes.labelFontSize + 2,
                  fontWeight: "600",
                  color: "#111827",
                  textAlign: isRTL ? "right" : "left",
                  flex: 1,
                }}
              >
                {label || translations[language]?.select}
              </Text>
              <TouchableOpacity
                onPress={handleModalClose}
                style={{
                  padding: 4,
                  borderRadius: 6,
                }}
                accessibilityLabel="Close"
                accessibilityRole="button"
                activeOpacity={0.7}
              >
                <Entypo name="cross" size={sizes.closeSize} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            {searchable && (
              <View style={{ marginBottom: sizes.verticalPadding }}>
                <TextInput
                  style={{
                    height: sizes.inputHeight - 4,
                    backgroundColor: "#f9fafb",
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "#e5e7eb",
                    paddingHorizontal: sizes.horizontalPadding,
                    fontSize: sizes.inputFontSize,
                    textAlign: isRTL ? "right" : "left",
                  }}
                  placeholder={translations[language]?.search}
                  placeholderTextColor="#9ca3af"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            )}

            {/* Clear Button */}
            {value && (
              <TouchableOpacity
                style={{
                  paddingVertical: sizes.verticalPadding,
                  borderBottomWidth: 1,
                  borderBottomColor: "#f3f4f6",
                  alignItems: isRTL ? "flex-end" : "flex-start",
                }}
                onPress={handleClear}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontSize: sizes.inputFontSize,
                    color: "#ef4444",
                    fontWeight: "500",
                    textAlign: isRTL ? "right" : "left",
                  }}
                >
                  {translations[language]?.clear}
                </Text>
              </TouchableOpacity>
            )}

            {/* Items List */}
            {filteredItems.length > 0 ? (
              <FlatList
                data={filteredItems}
                keyExtractor={(item) => item.value.toString()}
                showsVerticalScrollIndicator={true}
                style={{ maxHeight: sizes.listMaxHeight }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      paddingVertical: sizes.itemPadding,
                      borderBottomWidth: 1,
                      borderBottomColor: "#f3f4f6",
                      backgroundColor:
                        item.value === value ? "#eff6ff" : "transparent",
                      borderRadius: item.value === value ? 6 : 0,
                      marginVertical: item.value === value ? 2 : 0,
                    }}
                    onPress={() => handleItemSelect(item)}
                    accessibilityRole="button"
                    accessibilityLabel={item.label[language]}
                    activeOpacity={0.7}
                  >
                    <View
                      style={{
                        flexDirection: isRTL ? "row-reverse" : "row",
                        alignItems: "center",
                        paddingHorizontal: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: sizes.itemFontSize,
                          flex: 1,
                          textAlign: isRTL ? "right" : "left",
                          color: item.value === value ? "#2563eb" : "#374151",
                          fontWeight: item.value === value ? "600" : "400",
                        }}
                      >
                        {item.label[language]}
                      </Text>
                      {item.value === value && (
                        <Entypo
                          name="check"
                          size={sizes.checkSize}
                          color="#2563eb"
                          style={{
                            marginLeft: isRTL ? 0 : 8,
                            marginRight: isRTL ? 8 : 0,
                          }}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <View
                style={{
                  paddingVertical: sizes.verticalPadding * 3,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: sizes.inputFontSize,
                  }}
                >
                  {searchable && searchQuery
                    ? translations[language]?.noResults
                    : translations[language]?.select}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CustomPickerV2City;

// Utility Functions
// utils/getCityName.ts
export const getCityName = (
  items: PickerItem[],
  value: string | null,
  lang: "ar" | "en" | "fr"
): string => {
  if (!value) return "";
  const item = items.find((item) => item.value === value);
  return item?.label[lang] || String(value);
};

// Generic utility for any picker items
export const getItemName = <
  T extends {
    value: string | number;
    label: { ar: string; en: string; fr: string };
  }
>(
  items: T[],
  value: string | number | null,
  lang: "ar" | "en" | "fr"
): string => {
  if (!value) return "";
  const item = items.find((item) => item.value === value);
  return item?.label[lang] || String(value);
};
