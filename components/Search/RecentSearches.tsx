import { RecentSearchesProps } from "@/types/search";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";

export const RecentSearches: React.FC<RecentSearchesProps> = ({
  searches,
  onSelect,
  onDelete,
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
    <View
      style={{
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
      }}
    >
      <Text style={{ fontWeight: "bold" }}>{t("recentSearches")}</Text>
    </View>

    <FlatList
      data={searches}
      keyExtractor={(_, index) => index.toString()}
      renderItem={({ item }) => (
        <View
          style={{ flexDirection: "row", alignItems: "center", padding: 12 }}
        >
          <TouchableOpacity
            style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
            onPress={() => onSelect(item)}
          >
            <Ionicons
              name="time"
              size={16}
              color="#ff9800"
              style={{ marginLeft: 8 }}
            />
            <Text style={{ flex: 1, fontSize: 16 }}>{item}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => onDelete(item)}>
            <Ionicons name="trash-outline" size={16} color="#f44336" />
          </TouchableOpacity>
        </View>
      )}
    />
  </View>
);
