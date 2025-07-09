// components/SearchBar.tsx
import { Language } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

type SearchBarProps = {
  searchQuery: string;
  onSearchChange: (text: string) => void; // debounced function
  placeholder?: string;
  lang: Language;
};

const SearchBar = React.memo(
  ({ searchQuery, onSearchChange, placeholder, lang }: SearchBarProps) => {
    const [inputValue, setInputValue] = useState(searchQuery);
    const [isFocused, setIsFocused] = useState(false);
    const isRTL = lang === "ar";

    // تأكد من تزامن القيمة مع prop الخارجي
    useEffect(() => {
      setInputValue(searchQuery);
    }, [searchQuery]);

    // على كل كتابة: نحدث UI ثم نشغل debounced
    const handleChange = (text: string) => {
      setInputValue(text);
      onSearchChange(text); // هذا هو debounced
    };

    return (
      <View
        className={`mx-4 my-2 flex-row items-center bg-gray-100 rounded-lg ${
          isFocused ? "border border-blue-500" : ""
        }`}
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
        }}
      >
        <TextInput
          value={inputValue}
          onChangeText={handleChange}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 text-base"
          style={{ textAlign: isRTL ? "right" : "left" }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
          clearButtonMode="never"
        />

        {inputValue.length > 0 && (
          <TouchableOpacity onPress={() => handleChange("")} className="px-3">
            <Ionicons name="close-circle" size={20} color="#9ca3af" />
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
