// components/SearchBar.tsx (with StyleSheet)
import {
  createSearchBarTheme,
  searchBarDetailedStyles,
  searchBarStyles,
} from "@/constants/styles/SearchBarStyles";
import { Language } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

type SearchBarProps = {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  placeholder?: string;
  lang: Language;
  theme?: "light" | "dark";
  variant?: "simple" | "detailed";
};

const SearchBar = React.memo(
  ({
    searchQuery,
    onSearchChange,
    placeholder,
    lang,
    theme = "light",
    variant = "simple",
  }: SearchBarProps) => {
    const [inputValue, setInputValue] = useState(searchQuery);
    const [isFocused, setIsFocused] = useState(false);
    const isRTL = lang === "ar";

    // اختيار الـ style بناءً على الـ variant
    const styles = React.useMemo(() => {
      switch (variant) {
        case "detailed":
          return searchBarDetailedStyles;
        default:
          return theme === "light"
            ? searchBarStyles
            : createSearchBarTheme(theme);
      }
    }, [variant, theme]);

    useEffect(() => {
      setInputValue(searchQuery);
    }, [searchQuery]);

    const handleChange = (text: string) => {
      setInputValue(text);
      onSearchChange(text);
    };

    const containerStyle = [
      styles.container,
      isFocused && styles.containerFocused,
      isRTL && styles.containerRTL,
    ];

    const textInputStyle = [
      styles.textInput,
      isRTL ? styles.textInputRTL : styles.textInputLTR,
    ];

    return (
      <View style={containerStyle}>
        <TextInput
          value={inputValue}
          onChangeText={handleChange}
          placeholder={placeholder}
          style={textInputStyle}
          placeholderTextColor={theme === "dark" ? "#9ca3af" : "#6b7280"}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
          clearButtonMode="never"
        />

        {inputValue.length > 0 && (
          <TouchableOpacity
            onPress={() => handleChange("")}
            style={styles.clearButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={theme === "dark" ? "#6b7280" : "#9ca3af"}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
