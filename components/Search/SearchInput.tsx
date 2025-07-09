import { SearchInputProps } from "@/types/search";
import { Ionicons } from "@expo/vector-icons";
import React, { forwardRef } from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export const SearchInput = forwardRef<TextInput, SearchInputProps>(
  (
    {
      searchTerm,
      loading,
      onTextChange,
      onSearch,
      onClear,
      onFocus,
      onBlur,
      t,
    },
    ref
  ) => {
    return (
      <View
        style={{
          flexDirection: "row",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderRadius: 8,
            padding: 3,
          }}
        >
          <Ionicons
            name="search"
            size={20}
            color="#999"
            style={{ marginHorizontal: 8 }}
          />

          <TextInput
            ref={ref}
            style={{ flex: 1, height: 40 }}
            placeholder={t("searchPlaceholder")}
            value={searchTerm}
            onChangeText={onTextChange}
            onSubmitEditing={onSearch}
            onFocus={onFocus}
            onBlur={onBlur}
            returnKeyType="search"
          />

          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={onClear}>
              <Ionicons
                name="close-circle"
                size={20}
                color="#999"
                style={{ marginHorizontal: 8 }}
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: 12,
          }}
          onPress={onSearch}
          disabled={loading || searchTerm.trim().length < 2}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <Text>{t("searchButton")}</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }
);
