import { SearchSuggestionsProps } from "@/types/search";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  suggestions,
  onSelect,
  t,
}) => (
  <View
    style={{
      backgroundColor: "#fff",
      borderRadius: 8,
      marginTop: 8,
      maxHeight: 200,
    }}
  >
    <FlatList
      data={suggestions}
      keyExtractor={(_, index) => index.toString()}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", padding: 12 }}
          onPress={() => onSelect(item)}
        >
          <Ionicons
            name="search"
            size={16}
            color="#0066cc"
            style={{ marginLeft: 8 }}
          />
          <Text style={{ flex: 1, fontSize: 16 }}>{item}</Text>
        </TouchableOpacity>
      )}
    />
  </View>
);
